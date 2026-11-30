/** Raw row returned by the feed SQL query. */
export type FeedRow = {
  id: number;
  name: string;
  college: string;
  city: string | null;
  dateOfBirth: Date;
  sharedInterests: number;
  ageGap: number;
  distDeciKm: number;
  interests: string[];
};

/**
 * Keyset cursor for the feed. All fields are integers so floating-point
 * equality comparisons are never needed.
 */
export type FeedCursor = {
  negShared: number;
  ageGap: number;
  distDeciKm: number;
  id: number;
};
