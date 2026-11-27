export async function httpGet<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    cache: "no-store",
    ...init,
  });

  if (!res.ok) {
    throw new Error(`Request to ${url} failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}
