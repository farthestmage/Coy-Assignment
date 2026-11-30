import { z } from "zod";
import { BadRequestError } from "@backend/utils/errors";
import type { FeedCursor } from "@backend/types/db";

/** Zod schema for validating a decoded cursor object. */
const cursorSchema = z.object({
  negShared: z.number().int(),
  ageGap: z.number().int(),
  distDeciKm: z.number().int(),
  id: z.number().int(),
});

/** Encodes a FeedCursor to a base64url string for safe URL transport. */
export function encodeCursor(c: FeedCursor): string {
  const json = JSON.stringify(c);
  // btoa encodes to base64; replace + / = to make it URL-safe.
  return Buffer.from(json).toString("base64url");
}

/** Decodes a base64url cursor string back to a FeedCursor, or throws BadRequestError. */
export function decodeCursor(s: string): FeedCursor {
  try {
    const json = Buffer.from(s, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as unknown;
    return cursorSchema.parse(parsed);
  } catch {
    // Any parse or base64 failure is a bad client input.
    throw new BadRequestError("Invalid cursor");
  }
}
