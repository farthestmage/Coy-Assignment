import { prisma } from "@/backend/db/client";
import { NotFoundError } from "@/backend/utils/errors";

/**
 * Records profile impressions (profile views) for a user.
 * Returns the number of NEW rows inserted (duplicates are silently skipped).
 */
export async function recordImpressions({
  userId,
  profileIds,
}: {
  userId: number;
  profileIds: number[];
}): Promise<number> {
  // Verify viewer exists so an unknown userId returns 404 rather than a FK error.
  const viewer = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });
  if (!viewer) throw new NotFoundError("User not found");

  // Keep only ids that actually exist in the DB and are not the caller.
  const existing = await prisma.user.findMany({
    where: { id: { in: profileIds, not: userId } },
    select: { id: true },
  });
  const validIds = existing.map((u) => u.id);

  if (validIds.length === 0) return 0;

  const result = await prisma.impression.createMany({
    data: validIds.map((profileId) => ({ viewerId: userId, profileId })),
    skipDuplicates: true,
  });

  return result.count;
}
