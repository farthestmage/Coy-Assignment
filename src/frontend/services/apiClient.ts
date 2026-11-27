import { ApiHealth, ApiItem } from "@frontend/types";

export async function fetchHealth(): Promise<ApiHealth> {
  const res = await fetch("/api/health", { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return res.json();
}

export async function fetchItems(): Promise<ApiItem[]> {
  const res = await fetch("/api/items", { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch items (${res.status})`);
  }
  const data = (await res.json()) as { items: ApiItem[] };
  return data.items;
}

export async function postItem(title: string): Promise<ApiItem> {
  const res = await fetch("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  const data = (await res.json()) as { item?: ApiItem; error?: string };
  if (!res.ok || !data.item) {
    throw new Error(data.error ?? `Failed to create item (${res.status})`);
  }
  return data.item;
}
