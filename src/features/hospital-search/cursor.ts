import { z } from "zod";

import { HOSPITAL_SEARCH_CURSOR_MAX_LENGTH } from "@/features/hospital-search/contract";
import { HospitalSearchError } from "@/features/hospital-search/errors";
import type { HospitalSearchCursorPayload } from "@/features/hospital-search/types";

const cursorAlphabet = /^[A-Za-z0-9_-]+$/;
const cursorSchema = z
  .object({
    v: z.literal(1),
    distanceMeters: z.number().finite().min(0),
    hospitalId: z.uuid(),
  })
  .strict();

export function encodeHospitalSearchCursor(
  payload: HospitalSearchCursorPayload,
): string {
  const parsed = cursorSchema.parse(payload);
  const bytes = new TextEncoder().encode(JSON.stringify(parsed));
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join(
    "",
  );
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/u, "");
}

export function decodeHospitalSearchCursor(
  encoded: string,
  effectiveRadiusMeters: number,
): HospitalSearchCursorPayload {
  try {
    if (
      encoded.length === 0 ||
      encoded.length > HOSPITAL_SEARCH_CURSOR_MAX_LENGTH ||
      !cursorAlphabet.test(encoded)
    ) {
      throw new Error("invalid encoding");
    }

    const standard = encoded.replaceAll("-", "+").replaceAll("_", "/");
    const padded = standard.padEnd(Math.ceil(standard.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(padded), (character) =>
      character.charCodeAt(0),
    );
    const canonical = btoa(
      Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""),
    )
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/u, "");

    if (canonical !== encoded) {
      throw new Error("non-canonical encoding");
    }

    const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    const payload: unknown = JSON.parse(json);
    const parsed = cursorSchema.parse(payload);

    if (parsed.distanceMeters > effectiveRadiusMeters) {
      throw new Error("cursor exceeds radius");
    }

    return parsed;
  } catch {
    throw new HospitalSearchError("INVALID_CURSOR");
  }
}
