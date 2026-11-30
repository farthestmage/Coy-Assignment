import { prisma } from "@backend/db/client";
import { BadRequestError, ConflictError, NotFoundError } from "@backend/utils/errors";
import type { SwipeAction } from "@shared/api";

type UserCard = { id: number; name: string; college: string; dateOfBirth: Date };

/**
 * Records a swipe inside a single Postgres transaction.
 *
 * RACE CONDITION NOTE: When two users like each other at exactly the same
 * moment, the first request may return matched=false and the second returns
 * matched=true. The database trigger guarantees the match row exists either
 * way, so it will appear in GET /matches for both users.
 */
export async function recordSwipe({
  userId,
  targetId,
  action,
}: {
  userId: number;
  targetId: number;
  action: SwipeAction;
}): Promise<{
  swipeId: number;
  action: SwipeAction;
  created: boolean;
  match: { id: number; user: UserCard } | null;
}> {
  return prisma.$transaction(async (tx) => {
    // 1. No self-swipes.
    if (userId === targetId) {
      throw new BadRequestError("Cannot swipe on yourself");
    }

    // 2. Both users must exist; target must be active.
    const [user, target] = await Promise.all([
      tx.user.findUnique({ where: { id: userId } }),
      tx.user.findUnique({ where: { id: targetId } }),
    ]);
    if (!user) throw new NotFoundError("User not found");
    if (!target || !target.isActive) throw new NotFoundError("Target profile not found");

    // 3. Seeing a profile to swipe counts as an impression.
    await tx.impression.createMany({
      data: [{ viewerId: userId, profileId: targetId }],
      skipDuplicates: true,
    });

    // 4. Attempt the swipe insert; use count to detect duplicates safely.
    //    Do NOT rely on a caught unique-violation — that aborts the Postgres tx.
    const { count } = await tx.swipe.createMany({
      data: [{ swiperId: userId, targetId, action }],
      skipDuplicates: true,
    });

    let swipeId: number;
    let created: boolean;

    if (count === 0) {
      // 5. Swipe already exists — load it to compare actions.
      const existing = await tx.swipe.findUniqueOrThrow({
        where: { swiperId_targetId: { swiperId: userId, targetId } },
      });

      if (existing.action !== action) {
        // Different action on the same pair is a conflict (e.g. PASS after LIKE).
        throw new ConflictError("Already swiped on this profile");
      }

      // Same action repeated — harmless idempotent duplicate.
      swipeId = existing.id;
      created = false;
    } else {
      // Swipe was freshly inserted; find its id.
      const inserted = await tx.swipe.findUniqueOrThrow({
        where: { swiperId_targetId: { swiperId: userId, targetId } },
      });
      swipeId = inserted.id;
      created = true;
    }

    // 6. If this is a LIKE, check whether a mutual match now exists.
    //    The DB trigger has already created the match row by this point.
    let match: { id: number; user: UserCard } | null = null;
    if (action === "LIKE") {
      const userAId = Math.min(userId, targetId);
      const userBId = Math.max(userId, targetId);

      const matchRow = await tx.match.findUnique({
        where: { userAId_userBId: { userAId, userBId } },
      });

      // Only count as matched if the match is still active (not unmatched).
      if (matchRow && matchRow.unmatchedAt === null) {
        const otherUserId = matchRow.userAId === userId ? matchRow.userBId : matchRow.userAId;
        const otherUser = await tx.user.findUniqueOrThrow({
          where: { id: otherUserId },
          select: { id: true, name: true, college: true, dateOfBirth: true },
        });
        match = { id: matchRow.id, user: otherUser };
      }
    }

    return { swipeId, action, created, match };
  });
}
