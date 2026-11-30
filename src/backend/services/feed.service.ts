import { prisma } from "@backend/db/client";
import { queryFeed } from "@backend/db/queries/feed.query";
import { NotFoundError } from "@backend/utils/errors";
import type { FeedCursor, FeedRow } from "@backend/types/db";

/**
 * Returns a paginated batch of feed profiles plus the next cursor.
 * nextCursor === null means there are no more profiles.
 */
export async function getFeed({
  userId,
  limit,
  cursor,
}: {
  userId: number;
  limit: number;
  cursor: FeedCursor | null;
}): Promise<{ profiles: FeedRow[]; nextCursor: FeedCursor | null }> {
  // Verify the caller exists before hitting the heavy feed query.
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("User not found");

  // Fetch one extra row to detect whether a next page exists.
  const rows = await queryFeed({ userId, take: limit + 1, cursor });

  const hasMore = rows.length > limit;
  const profiles = hasMore ? rows.slice(0, limit) : rows;

  // Build the cursor from the last kept row.
  const last = profiles.at(-1);
  const nextCursor: FeedCursor | null =
    hasMore && last
      ? {
          negShared: -last.sharedInterests,
          ageGap: last.ageGap,
          distDeciKm: last.distDeciKm,
          id: last.id,
        }
      : null;

  return { profiles, nextCursor };
}
