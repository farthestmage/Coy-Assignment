"use client";

import { useDiscover } from "@frontend/hooks/useDiscover";
import { PersonCard } from "./components/PersonCard";
import { PersonCardSkeleton } from "./components/PersonCardSkeleton";

export default function DiscoverView() {
  const { persons, loading, error } = useDiscover();

  if (loading) return <PersonCardSkeleton />;
  if (error) return <p className="text-danger text-step-0">{error}</p>;
  if (persons.length === 0)
    return <p className="text-muted">No one to discover yet.</p>;

  // Show the first person; swiping logic will update this index later
  return <PersonCard person={persons[0]} />;
}
