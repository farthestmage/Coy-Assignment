"use client";

import { useEffect, useState } from "react";
import { fetchHealth, fetchItems, postItem } from "@frontend/services/apiClient";
import { ApiHealth, ApiItem } from "@frontend/types";

export default function HomeDashboard() {
  const [health, setHealth] = useState<ApiHealth | null>(null);
  const [items, setItems] = useState<ApiItem[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [healthData, itemsData] = await Promise.all([
          fetchHealth(),
          fetchItems(),
        ]);
        if (!active) return;
        setHealth(healthData);
        setItems(itemsData);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim() || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      const created = await postItem(title);
      setItems((prev) => [created, ...prev]);
      setTitle("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add item");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="space-y-2 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <h1 className="text-3xl font-semibold tracking-tight">
          Coy Assignment
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Next.js App Router starter with separated{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-900">
            src/frontend
          </code>{" "}
          and{" "}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs dark:bg-zinc-900">
            src/backend
          </code>{" "}
          layers.
        </p>
      </header>

      <section className="rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
          Backend Health (/api/health)
        </h2>
        {loading ? (
          <p className="mt-2 text-sm text-zinc-500">Checking API status...</p>
        ) : health ? (
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {health.status.toUpperCase()}
            </span>
            <span className="text-zinc-600 dark:text-zinc-400">
              Uptime: {health.uptimeSeconds}s
            </span>
            <span className="font-mono text-xs text-zinc-500">
              {health.timestamp}
            </span>
          </div>
        ) : (
          <p className="mt-2 text-sm text-red-600">Unavailable</p>
        )}
      </section>

      <section className="space-y-4 rounded-xl border border-zinc-200 p-5 dark:border-zinc-800">
        <h2 className="text-sm font-medium uppercase tracking-wider text-zinc-500">
          Items API (/api/items)
        </h2>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new item..."
            className="flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-900 dark:border-zinc-700 dark:focus:border-zinc-100"
          />
          <button
            type="submit"
            disabled={submitting || !title.trim()}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            {submitting ? "Adding..." : "Add Item"}
          </button>
        </form>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between py-3 text-sm"
            >
              <span>{item.title}</span>
              <span className="font-mono text-xs text-zinc-500">
                {new Date(item.createdAt).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
