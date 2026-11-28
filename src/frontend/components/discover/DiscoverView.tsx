"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDiscover } from "@frontend/hooks/useDiscover";
import { SwipeableCard } from "./components/SwipeableCard";
import { PersonCardSkeleton } from "./components/PersonCardSkeleton";
import type { SwipeableCardHandle } from "./types/discover.types";

export default function DiscoverView() {
  const { persons, loading, error } = useDiscover();
  const [index, setIndex] = useState(0);
  const nextRevealRef = useRef<SwipeableCardHandle>(null);

  const preloadPhoto = persons[index + 2]?.photo;

  // Warm the browser cache two cards ahead so transitions stay instant
  useEffect(() => {
    if (!preloadPhoto) return;
    const img = new Image();
    img.src = preloadPhoto;
  }, [preloadPhoto]);

  const handleProgress = useCallback((progress: number) => {
    nextRevealRef.current?.setProgress(progress);
  }, []);

  const handleDismiss = useCallback(() => {
    setIndex((i) => i + 1);
  }, []);

  if (loading) return <PersonCardSkeleton />;
  if (error) return <p className="text-danger text-step-0">{error}</p>;
  if (persons.length === 0 || index >= persons.length)
    return <p className="text-muted">No one to discover yet.</p>;

  const currentPerson = persons[index];
  const nextPerson = persons[index + 1];

  // Key by person.id so the preloaded back card keeps its DOM node & decoded
  // image when promoted to the front card after the swipe animation completes.
  return (
    <div className="relative">
      {nextPerson && (
        <SwipeableCard
          key={nextPerson.id}
          person={nextPerson}
          isFront={false}
          revealRef={nextRevealRef}
          onDismiss={handleDismiss}
        />
      )}

      <SwipeableCard
        key={currentPerson.id}
        person={currentPerson}
        isFront={true}
        onProgress={handleProgress}
        onDismiss={handleDismiss}
      />
    </div>
  );
}
