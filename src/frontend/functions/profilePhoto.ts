/**
 * Returns the deterministic placeholder photo URL for a user id so Discover
 * cards and Matches avatars share the same image and browser cache entry.
 */
export function getProfilePhotoUrl(userId: number): string {
  return `https://picsum.photos/seed/coy-${userId}/400/530`;
}
