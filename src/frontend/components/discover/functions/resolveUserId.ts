function parsePositiveInt(value: string | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Resolves the active userId from a raw query-param value, falling back to
 * NEXT_PUBLIC_DEFAULT_USER_ID or 1.
 */
export function resolveUserId(raw?: string | string[]): number {
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  const fromQuery = parsePositiveInt(candidate);
  if (fromQuery !== null) return fromQuery;

  const fromEnv = parsePositiveInt(process.env.NEXT_PUBLIC_DEFAULT_USER_ID);
  return fromEnv ?? 2;
}
