import { Prisma } from "@prisma/client";
import { prisma } from "@/backend/db/client";
import type { FeedCursor, FeedRow } from "@/backend/types/db";

/**
 * Ranking explanation:
 * Shared interests rank first, then age gap, then distance, and people with
 * 0 shared interests sort last so everyone is eventually shown. All sort
 * columns are ascending so one row comparison works as the keyset cursor.
 * The cursor is all integers because comparing floats for equality is unreliable.
 */
export async function queryFeed({
  userId,
  take,
  cursor,
}: {
  userId: number;
  take: number;
  cursor: FeedCursor | null;
}): Promise<FeedRow[]> {
  // Null on the first page; keyset values on subsequent pages.
  const negShared = cursor?.negShared ?? null;
  const ageGap = cursor?.ageGap ?? null;
  const distDeciKm = cursor?.distDeciKm ?? null;
  const cursorId = cursor?.id ?? null;

  const rows = await prisma.$queryRaw<FeedRow[]>(Prisma.sql`
    WITH me AS (
      SELECT latitude AS lat, longitude AS lng, date_of_birth AS dob
      FROM users WHERE id = ${userId}::int
    ),
    shared AS (
      SELECT ui.user_id, COUNT(*)::int AS n
      FROM user_interests ui
      JOIN user_interests mine
        ON mine.interest_id = ui.interest_id AND mine.user_id = ${userId}::int
      GROUP BY ui.user_id
    ),
    ranked AS (
      SELECT
        u.id, u.name, u.college, u.city, u.date_of_birth,
        COALESCE(s.n, 0) AS shared_interests,
        (abs(u.date_of_birth - me.dob) / 365) AS age_gap,
        round(6371 * 2 * asin(sqrt(
          power(sin(radians(u.latitude - me.lat) / 2), 2) +
          cos(radians(me.lat)) * cos(radians(u.latitude)) *
          power(sin(radians(u.longitude - me.lng) / 2), 2)
        )) * 10)::int AS dist_deci_km
      FROM users u
      CROSS JOIN me
      LEFT JOIN shared s ON s.user_id = u.id
      WHERE u.is_active
        AND u.id <> ${userId}::int
        AND NOT EXISTS (SELECT 1 FROM profile_impressions pi
                        WHERE pi.viewer_id = ${userId}::int AND pi.profile_id = u.id)
        AND NOT EXISTS (SELECT 1 FROM swipes sw
                        WHERE sw.swiper_id = ${userId}::int AND sw.target_id = u.id)
    )
    SELECT id, name, college, city,
           date_of_birth AS "dateOfBirth",
           shared_interests AS "sharedInterests",
           age_gap AS "ageGap",
           dist_deci_km AS "distDeciKm",
           COALESCE(
             (
               SELECT ARRAY_AGG(i.name ORDER BY i.name)
               FROM user_interests ui
               JOIN interests i ON i.id = ui.interest_id
               WHERE ui.user_id = ranked.id
             ),
             ARRAY[]::text[]
           ) AS interests
    FROM ranked
    WHERE ${negShared}::int IS NULL
       OR (-shared_interests, age_gap, dist_deci_km, id)
            > (${negShared}::int, ${ageGap}::int, ${distDeciKm}::int, ${cursorId}::int)
    ORDER BY -shared_interests, age_gap, dist_deci_km, id
    LIMIT ${take}::int;
  `);

  // Coerce SQL numeric/bigint fields to plain JS numbers.
  return rows.map((r) => ({
    id: Number(r.id),
    name: r.name,
    college: r.college,
    city: r.city ?? null,
    dateOfBirth: r.dateOfBirth,
    sharedInterests: Number(r.sharedInterests),
    ageGap: Number(r.ageGap),
    distDeciKm: Number(r.distDeciKm),
    interests: Array.isArray(r.interests) ? r.interests : [],
  }));
}
