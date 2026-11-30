import { listMatches } from "@/backend/services/matches.service";
import { matchesQuerySchema } from "@/backend/utils/validation";
import { calculateAge } from "@/backend/utils/age";
import { getCurrentUserId } from "@/backend/utils/current-user";
import type { MatchesResponse, MatchItem } from "@/shared/api";

/** GET /api/matches — lists all active mutual matches for the caller. */
export async function getMatches(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const raw = Object.fromEntries(url.searchParams.entries());

  const { userId } = matchesQuerySchema.parse(raw);
  const callerId = getCurrentUserId({ userId });

  const rows = await listMatches({ userId: callerId });

  const body: MatchesResponse = {
    matches: rows.map(
      (m): MatchItem => ({
        matchId: m.matchId,
        matchedAt: m.matchedAt.toISOString(),
        user: {
          id: m.otherUser.id,
          name: m.otherUser.name,
          college: m.otherUser.college,
          age: calculateAge(m.otherUser.dateOfBirth),
        },
      })
    ),
  };

  return Response.json(body, { status: 200 });
}
