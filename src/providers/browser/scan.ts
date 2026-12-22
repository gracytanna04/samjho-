"use client";

// Browser side of the screenshot check.
//  - Checks type and size before uploading (the server checks again from the bytes).
//  - Re-draws the picture at most 1600 px wide as JPEG: smaller upload, lower AI cost,
//    and photo metadata (location, phone model) is dropped. Falls back to the original.
//  - Re-validates the server's reply. Any problem → a plain error code, never a verdict.

import { validateScanExtraction, type ScanExtraction } from "@/engine/aiOutput";
import type { LinkFinding, LinkReason } from "@/engine/linkCheck";

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ACCEPT_ATTR = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp";
export const CLIENT_MAX_BYTES = 5 * 1024 * 1024;

export type ScanError =
  | "unsupported_type" | "too_large" | "too_small" | "missing" | "rate_limited" | "budget_exhausted" | "unreadable" | "ai_off" | "failed";

export type ScanResponse = { ok: true; extraction: ScanExtraction; links: LinkFinding[] } | { ok: false; error: ScanError };

export function precheckFile(file: File | null | undefined): ScanError | null {
  if (!file) return "missing";
  const typeOk = ACCEPTED_TYPES.includes(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
  if (!typeOk) return "unsupported_type";
  if (file.size > 4 * CLIENT_MAX_BYTES) return "too_large"; // huge camera photos are shrunk below; refuse only absurd sizes
  if (file.size < 1024) return "too_small";
  return null;
}

async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob && blob.size > 1024 ? blob : file;
  } catch {
    return file;
  }
}

const LINK_REASONS: LinkReason[] = ["shortener", "ip_address", "odd_tld", "bank_lookalike", "punycode", "userinfo", "apk", "messaging_link", "not_https"];

function validLinks(raw: unknown): LinkFinding[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((l): l is LinkFinding =>
      typeof l === "object" && l !== null && typeof (l as LinkFinding).host === "string" && Array.isArray((l as LinkFinding).reasons) &&
      (l as LinkFinding).reasons.every((r) => LINK_REASONS.includes(r)))
    .slice(0, 10)
    .map((l) => ({ host: l.host.slice(0, 253), reasons: [...l.reasons] }));
}

export async function scanScreenshotFile(file: File, language: string, signal?: AbortSignal): Promise<ScanResponse> {
  const pre = precheckFile(file);
  if (pre) return { ok: false, error: pre };
  const body = await shrink(file);
  if (body.size > CLIENT_MAX_BYTES) return { ok: false, error: "too_large" };
  const form = new FormData();
  form.append("image", body, "screenshot");
  form.append("language", language);
  try {
    const res = await fetch("/api/scan", { method: "POST", body: form, signal });
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok) {
      const e = data?.error;
      const known: ScanError[] = ["unsupported_type", "too_large", "too_small", "missing", "rate_limited", "budget_exhausted"];
      return { ok: false, error: known.includes(e as ScanError) ? (e as ScanError) : "failed" };
    }
    if (!data?.enabled) return { ok: false, error: "ai_off" };
    const extraction = validateScanExtraction(data.extraction);
    if (!extraction) return { ok: false, error: data.extraction === null ? "unreadable" : "failed" };
    if (!extraction.readable || extraction.extractedText.trim().length < 4) return { ok: false, error: "unreadable" };
    return { ok: true, extraction, links: validLinks(data.links) };
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    return { ok: false, error: "failed" };
  }
}
