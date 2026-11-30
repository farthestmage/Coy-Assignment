/**
 * Returns the caller's user id from the validated request input.
 *
 * AUTH SEAM: When auth is added, replace this with a session lookup
 * (e.g. read from a JWT cookie or server session) instead of trusting
 * the client-supplied userId field.
 */
export function getCurrentUserId(input: { userId: number }): number {
  return input.userId;
}
