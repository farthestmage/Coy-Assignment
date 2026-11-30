import { recordSwipe } from "@/backend/services/swipe.service";
import { swipeBodySchema } from "@/backend/utils/validation";
import { calculateAge } from "@/backend/utils/age";
import { getCurrentUserId } from "@/backend/utils/current-user";
import type { ProfileCard, SwipeResponse } from "@/shared/api";

/** POST /api/swipe — records a LIKE or PASS and reports any resulting match. */
export async function postSwipe(req: Request): Promise<Response> {
  const body = swipeBodySchema.parse(await req.json());
  const callerId = getCurrentUserId({ userId: body.userId });

  const { swipeId, action, created, match } = await recordSwipe({
    userId: callerId,
    targetId: body.targetId,
    action: body.action,
  });

  const responseBody: SwipeResponse = {
    swipe: { id: swipeId, action },
    matched: match !== null,
    match: match
      ? {
          id: match.id,
          user: {
            id: match.user.id,
            name: match.user.name,
            college: match.user.college,
            age: calculateAge(match.user.dateOfBirth),
          } satisfies ProfileCard,
        }
      : null,
  };

  // 201 when the swipe was freshly created, 200 for an idempotent replay.
  return Response.json(responseBody, { status: created ? 201 : 200 });
}
