// GET /api/i18n/<lang>?part=str:ui | concepts | misc | pack:<id> | story:<id>
// → { lang, part, leaves: { path: translated text }, complete }
// Machine-translates the app's own English text into an extra language with Sarvam.
// Each line is translated once: frozen translations (src/i18n/extra/frozen.json) are used
// first, then this server's memory, and complete answers are cached by the CDN for a year,
// so the translation bill is paid once per line, not per visitor. The key never leaves the server.

import { connection, NextResponse } from "next/server";
import { getServerConfig } from "@/server/config";
import { translateText, pool } from "@/server/translate/sarvamTranslate";
import { spendTranslate } from "@/server/speech/limits";
import { matrixEntry } from "@/config/languages";
import { EXTRA_LANGS } from "@/i18n/extra/registry";
import { CORE_PARTS, PACK_IDS, STORY_IDS, englishLeaves, isPart } from "@/i18n/extra/sources";
import { keepsPlaceholders, type Leaves } from "@/i18n/extra/leaves";
import frozenJson from "@/i18n/extra/frozen.json";

export const maxDuration = 60;

type Frozen = Record<string, Record<string, Record<string, { en: string; t: string }>>>;
const frozen = frozenJson as Frozen;
const memory = new Map<string, string>();

export async function GET(request: Request, ctx: { params: Promise<{ lang: string }> }) {
  await connection();
  const { lang } = await ctx.params;
  const part = new URL(request.url).searchParams.get("part") ?? "";
  // The English source (public app text, no key, no cost) so scripts/freeze-translations.mjs
  // can pair every translation with the exact English line it came from.
  if (lang === "en") {
    if (part === "list") return NextResponse.json({ parts: [...CORE_PARTS, ...PACK_IDS.map((i) => `pack:${i}`), ...STORY_IDS.map((i) => `story:${i}`)] });
    if (isPart(part)) return NextResponse.json({ lang, part, leaves: englishLeaves(part) });
  }
  if (!(EXTRA_LANGS as readonly string[]).includes(lang) || !isPart(part)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const config = getServerConfig();
  if (!config.translate || !config.sarvam) return NextResponse.json({ error: "translation_off" }, { status: 503 });
  const sarvam = config.sarvam;
  const target = matrixEntry(lang)!.sttCode;

  const english = englishLeaves(part);
  const out: Leaves = {};
  let complete = true;
  let budgetHit = false;
  const todo: [string, string][] = [];
  for (const [path, en] of Object.entries(english)) {
    const f = frozen[lang]?.[part]?.[path];
    const m = memory.get(`${lang}\u0000${en}`);
    if (f && f.en === en) out[path] = f.t;
    else if (m) out[path] = m;
    else todo.push([path, en]);
  }

  await pool(todo, 6, async ([path, en]) => {
    if (budgetHit || !spendTranslate(en.length, config.limits.dailyTranslateChars)) {
      budgetHit = true;
      complete = false;
      return;
    }
    try {
      const t = await translateText(en, "en-IN", target, sarvam);
      if (!keepsPlaceholders(en, t)) {
        complete = false; // the English line stays; try again another time
        return;
      }
      memory.set(`${lang}\u0000${en}`, t);
      out[path] = t;
    } catch {
      complete = false;
    }
  });

  return NextResponse.json(
    { lang, part, leaves: out, complete, budget: budgetHit ? "exhausted" : "ok" },
    { headers: { "cache-control": complete ? "public, s-maxage=31536000, stale-while-revalidate=604800" : "no-store" } },
  );
}
