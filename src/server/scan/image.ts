import "server-only";

// Checks an uploaded screenshot before anything else touches it.
//  - The type is decided from the file's first bytes, not from its name or the
//    browser's claim (a renamed .exe or an SVG with script is refused).
//  - Size limits: at most 5 MB, at least 1 KB.
//  - The image is kept in memory only: never written to disk, never logged,
//    and the buffer is zero-filled after the request (wipeImage).

import type { ImageMediaType } from "@/server/understanding/llm";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MIN_IMAGE_BYTES = 1024;
/** Multipart overhead allowance when checking Content-Length before reading the body. */
export const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024;

export type ImageCheck =
  | { ok: true; mediaType: ImageMediaType; bytes: Uint8Array }
  | { ok: false; error: "missing" | "too_large" | "too_small" | "unsupported_type" };

export function sniffImageType(b: Uint8Array): ImageMediaType | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return "image/png";
  if (
    b.length >= 12 &&
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && // RIFF
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 // WEBP
  )
    return "image/webp";
  return null;
}

export function checkImage(bytes: Uint8Array | null | undefined): ImageCheck {
  if (!bytes || bytes.length === 0) return { ok: false, error: "missing" };
  if (bytes.length > MAX_IMAGE_BYTES) return { ok: false, error: "too_large" };
  if (bytes.length < MIN_IMAGE_BYTES) return { ok: false, error: "too_small" };
  const mediaType = sniffImageType(bytes);
  if (!mediaType) return { ok: false, error: "unsupported_type" };
  return { ok: true, mediaType, bytes };
}

/** Overwrites the image bytes in memory once the request is done. */
export function wipeImage(bytes: Uint8Array | null | undefined): void {
  bytes?.fill(0);
}
