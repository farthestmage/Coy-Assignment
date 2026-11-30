import { getFeed as fetchFeed } from "@/backend/services/feed.service";
import { feedQuerySchema } from "@/backend/utils/validation";
import { decodeCursor, encodeCursor } from "@/backend/utils/cursor";
import { calculateAge } from "@/backend/utils/age";
import { getCurrentUserId } from "@/backend/utils/current-user";
import type { FeedProfile, FeedResponse } from "@/shared/api";

/** GET /api/feed — returns a paginated page of candidate profiles. */
export async function getFeed(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const raw = Object.fromEntries(url.searchParams.entries());

  const { userId, limit, cursor: cursorStr } = feedQuerySchema.parse(raw);
  const callerId = getCurrentUserId({ userId });

  // Decode the opaque cursor string from the client, if any.
  const cursor = cursorStr ? decodeCursor(cursorStr) : null;

  const { profiles, nextCursor } = await fetchFeed({
    userId: callerId,
    limit,
    cursor,
  });

  const body: FeedResponse = {
    profiles: profiles.map(
      (p): FeedProfile => ({
        id: p.id,
        name: p.name,
        college: p.college,
        age: calculateAge(p.dateOfBirth),
        city: p.city,
        sharedInterests: p.sharedInterests,
        distanceKm: p.distDeciKm / 10, // convert deci-km back to km for the client
        interests: p.interests,
      })
    ),
    nextCursor: nextCursor ? encodeCursor(nextCursor) : null,
  };

  return Response.json(body, { status: 200 });
}
