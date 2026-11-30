import { recordImpressions } from "@/backend/services/impressions.service";
import { impressionsBodySchema } from "@/backend/utils/validation";
import { getCurrentUserId } from "@/backend/utils/current-user";
import type { ImpressionsResponse } from "@/shared/api";

/** POST /api/impressions — records seen profiles so they leave the feed. */
export async function postImpressions(req: Request): Promise<Response> {
  const body = impressionsBodySchema.parse(await req.json());
  const callerId = getCurrentUserId({ userId: body.userId });

  const recorded = await recordImpressions({
    userId: callerId,
    profileIds: body.profileIds,
  });

  const responseBody: ImpressionsResponse = { recorded };
  return Response.json(responseBody, { status: 200 });
}
