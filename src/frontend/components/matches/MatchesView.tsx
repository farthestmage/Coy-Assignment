"use client";

import { useMatches } from "@frontend/hooks/useMatches";
import { MatchListItem } from "./components/MatchListItem";
import { MatchesListSkeleton } from "./components/MatchesListSkeleton";
import type { MatchesViewProps } from "./types/matches.types";

export default function MatchesView({ userId }: MatchesViewProps) {
  const { matches, loading, error, retry } = useMatches({ userId });

  if (loading) return <MatchesListSkeleton />;

  if (error) {
    return (
      <section>
        <h1 className="mb-4 text-step-3 font-extrabold tracking-tight">
          Matches
        </h1>
        <div className="flex flex-col items-start gap-3 rounded-[var(--radius-app)] border-edge bg-soft p-4 shadow-pop">
          <p className="text-step-0 font-medium text-danger">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="rounded-[var(--radius-pill)] border-edge bg-bg px-4 py-2 text-step--1 font-semibold text-text shadow-pop transition-transform active:translate-y-0.5"
          >
            Retry
          </button>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1 className="mb-4 text-step-3 font-extrabold tracking-tight">
        Matches
      </h1>
      {matches.length === 0 ? (
        <p className="text-muted">No matches yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {matches.map((match) => (
            <MatchListItem key={match.matchId} match={match} />
          ))}
        </ul>
      )}
    </section>
  );
}
