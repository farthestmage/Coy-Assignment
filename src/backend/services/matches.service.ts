import { prisma } from "@backend/db/client";

type UserCard = { id: number; name: string; college: string; dateOfBirth: Date };

type MatchRow = {
  id: number;
  createdAt: Date;
  userAId: number;
  userBId: number;
  userA: UserCard;
  userB: UserCard;
};

/**
 * Returns all active matches for a user, ordered newest first.
 * "Active" means the match has not been unmatched (unmatchedAt is null).
 */
export async function listMatches({ userId }: { userId: number }): Promise<
  Array<{
    matchId: number;
    matchedAt: Date;
    otherUser: UserCard;
  }>
> {
  const matches = (await prisma.match.findMany({
    where: {
      unmatchedAt: null,
      OR: [{ userAId: userId }, { userBId: userId }],
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      createdAt: true,
      userAId: true,
      userBId: true,
      userA: { select: { id: true, name: true, college: true, dateOfBirth: true } },
      userB: { select: { id: true, name: true, college: true, dateOfBirth: true } },
    },
  })) as MatchRow[];

  // Return the other user (not the caller) for each match.
  return matches.map((m) => ({
    matchId: m.id,
    matchedAt: m.createdAt,
    otherUser: m.userAId === userId ? m.userB : m.userA,
  }));
}
