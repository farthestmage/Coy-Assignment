import { z } from "zod";
import {
  FEED_DEFAULT_LIMIT,
  FEED_MAX_LIMIT,
  IMPRESSIONS_MAX_BATCH,
} from "@/shared/api";
import type {
  ImpressionsRequest,
  SwipeRequest,
} from "@/shared/api";

/** Query-string schema for GET /api/feed. */
export const feedQuerySchema = z.object({
  userId: z.coerce.number().int().positive(),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(FEED_MAX_LIMIT)
    .default(FEED_DEFAULT_LIMIT),
  cursor: z.string().optional(),
}) satisfies z.ZodType<{ userId: number; limit: number; cursor?: string }>;

/** Body schema for POST /api/swipe. */
export const swipeBodySchema = z.object({
  userId: z.number().int().positive(),
  targetId: z.number().int().positive(),
  action: z.enum(["LIKE", "PASS"]),
}) satisfies z.ZodType<SwipeRequest>;

/** Body schema for POST /api/impressions. Deduplicates profileIds. */
export const impressionsBodySchema = z.object({
  userId: z.number().int().positive(),
  profileIds: z
    .array(z.number().int().positive())
    .min(1)
    .max(IMPRESSIONS_MAX_BATCH)
    .transform((arr) => [...new Set(arr)]), // deduplicate
}) satisfies z.ZodType<ImpressionsRequest>;

/** Query-string schema for GET /api/matches. */
export const matchesQuerySchema = z.object({
  userId: z.coerce.number().int().positive(),
}) satisfies z.ZodType<{ userId: number }>;

export type FeedQuery = z.infer<typeof feedQuerySchema>;
export type SwipeBody = z.infer<typeof swipeBodySchema>;
export type ImpressionsBody = z.infer<typeof impressionsBodySchema>;
export type MatchesQuery = z.infer<typeof matchesQuerySchema>;
