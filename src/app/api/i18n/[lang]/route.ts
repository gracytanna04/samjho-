// GET /api/i18n/<lang>?part=str:ui | concepts | misc | pack:<id> | story:<id>
// → { lang, part, leaves: { path: text }, complete }
//
// VISITORS never make this server call Sarvam. They get:
//   - safety lines (promise, RUKO, verdicts, safe steps, 1930, golden rules): the LOCKED,
//     person-checked line, otherwise English (+ the locked Hindi line if there is one)
//   - everything else: the FROZEN line (translated, QA-passed, already paid for), otherwise
//     whatever this server translated in a recent admin run, otherwise nothing (English shows)
//
// THE ONE-TIME ADMIN RUN (header x-samjho-admin = SAMJHO_ADMIN_TOKEN, sent by
// scripts/freeze-translations.mjs) translates the missing lines with Sarvam, keeps glossary terms,
// back-translates lessons and safety lines to check the meaning survived, and returns the QA
// details. Safety lines are returned only as CANDIDATES for a person to check; never shown.
// The key never leaves the server. Nothing here logs text.

import { timingSafeEqual } from "node:crypto";
import { connection, NextResponse } from "next/server";
import { getServerConfig } from "@/server/config";
import { translateKeepingGlossary, translateText, pool } from "@/server/translate/sarvamTranslate";
import { qaCheck, needsQa } from "@/server/translate/qa";
import { frozenLine, lockedLine } from "@/server/translate/store";
import { spendTranslate } from "@/server/speech/limits";
import { matrixEntry } from "@/config/languages";
import { EXTRA_LANGS } from "@/i18n/extra/registry";
import { CORE_PARTS, PACK_IDS, STORY_IDS, englishLeaves, isPart } from "@/i18n/extra/sources";
import { keepsPlaceholders, type Leaves } from "@/i18n/extra/leaves";
import { isSafetyCritical, safetyFallback } from "@/i18n/extra/safetyCore";
import { SpeechError } from "@/lib/speechErrors";

export const maxDuration = 60;

/** Lines this server instance translated in an admin run (non-safety, QA-passed). Free to reuse. */
const memory = new Map<string, string>();
const memKey = (lang: string, en: string) => `${lang}\u0000${en}`;

function isAdmin(request: Request, token: string | null): boolean {
  const given = request.headers.get("x-samjho-admin");
  if (!token || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}

type QaRow = { en: string; t: string; back?: string; ok: boolean; reasons: string[]; safety: boolean };

export async function GET(request: Request, ctx: { params: Promise<{ lang: string }> }) {
  await connection();
  const { lang } = await ctx.params;
  const part = new URL(request.url).searchParams.get("part") ?? "";

  // The English source (public app text, no key, no cost), for the freeze script.
  if (lang === "en") {
    if (part === "list") return NextResponse.json({ parts: [...CORE_PARTS, ...PACK_IDS.map((i) => `pack:${i}`), ...STORY_IDS.map((i) => `story:${i}`)] });
    if (isPart(part)) return NextResponse.json({ lang, part, leaves: englishLeaves(part) });
  }
  if (!(EXTRA_LANGS as readonly string[]).includes(lang) || !isPart(part)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const config = getServerConfig();
  if (!config.translate) return NextResponse.json({ error: "translation_off" }, { status: 503 });
  const admin = isAdmin(request, config.adminToken);

  const english = englishLeaves(part);
  const out: Leaves = {};
  const todo: [string, string, boolean][] = [];
  const safetyPaths: string[] = [];
  let complete = true;
  for (const [path, en] of Object.entries(english)) {
    const safety = isSafetyCritical(part, path, en);
    if (safety) {
      safetyPaths.push(path);
      const locked = lockedLine(lang, part, path, en);
      out[path] = locked ?? safetyFallback(en, lockedLine("hi", part, path, en));
      if (!locked && admin) todo.push([path, en, true]); // make a candidate for a person to check
      continue;
    }
    const t = frozenLine(lang, part, path, en) ?? memory.get(memKey(lang, en));
    if (t) out[path] = t;
    else if (admin) todo.push([path, en, false]);
    else complete = false;
  }

  if (!admin) {
    return NextResponse.json(
      { lang, part, leaves: out, complete },
      { headers: { "cache-control": complete ? "public, s-maxage=31536000, stale-while-revalidate=604800" : "no-store" } },
    );
  }

  // ---- admin run: translate, check, report ----
  const sarvam = config.sarvam!;
  const target = matrixEntry(lang)!.sttCode;
  let chars = 0;
  let budgetHit = false;
  const spend = (n: number) => {
    if (budgetHit || !spendTranslate(n, config.limits.dailyTranslateChars)) {
      budgetHit = true;
      return false;
    }
    chars += n;
    return true;
  };
  const qa: Record<string, QaRow> = {};
  const candidates: Leaves = {};
  await pool(todo, 6, async ([path, en, safety]) => {
    try {
      const t = await translateKeepingGlossary(en, "en-IN", target, sarvam, spend);
      if (t === null) {
        qa[path] = { en, t: "", ok: false, reasons: ["glossary term lost even when protected"], safety };
        complete = false;
        return;
      }
      if (!keepsPlaceholders(en, t)) {
        qa[path] = { en, t, ok: false, reasons: ["template placeholder lost"], safety };
        complete = false;
        return;
      }
      let row: QaRow = { en, t, ok: true, reasons: [], safety };
      if (needsQa(part, safety)) {
        if (!spend(t.length)) throw new SpeechError("budget_exhausted");
        const back = await translateText(t, target, "en-IN", sarvam);
        row = { en, t, back, ...qaCheck(en, t, back), safety };
      }
      qa[path] = row;
      if (!row.ok) {
        complete = false;
        return;
      }
      if (safety) candidates[path] = t;
      else {
        memory.set(memKey(lang, en), t);
        out[path] = t;
      }
    } catch {
      complete = false;
    }
  });

  return NextResponse.json(
    { lang, part, leaves: out, complete, candidates, qa, safetyPaths, chars, budget: budgetHit ? "exhausted" : "ok" },
    { headers: { "cache-control": "no-store" } },
  );
}
