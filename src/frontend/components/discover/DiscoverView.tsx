"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FEED_PREFETCH_THRESHOLD } from "@shared/constants/discover";
import { useDiscover } from "@frontend/hooks/useDiscover";
import type { SwipeDirection } from "@frontend/hooks/types/useSwipe.types";
import { SwipeableCard } from "./components/SwipeableCard";
import { PersonCardSkeleton } from "./components/PersonCardSkeleton";
import { SwipeFeedbackOverlay } from "./components/SwipeFeedbackOverlay";
import type {
  DiscoverViewProps,
  SwipeableCardHandle,
  SwipeFeedback,
} from "./types/discover.types";

export default function DiscoverView({ userId }: DiscoverViewProps) {
  const {
    persons,
    loading,
    loadingMore,
    hasMore,
    error,
    swipeError,
    currentMatch,
    loadMore,
    recordSwipe,
    dismissMatch,
    dismissSwipeError,
    retry,
  } = useDiscover({ userId });

  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<SwipeFeedback | null>(null);
  const feedbackIdRef = useRef(0);
  const nextRevealRef = useRef<SwipeableCardHandle>(null);
  const swipedRef = useRef<Set<string>>(new Set());

  const currentPerson = persons[index];
  const nextPerson = persons[index + 1];
  const currentPersonId = currentPerson?.id;
  const preloadPhoto = persons[index + 2]?.photo;

  // Warm the browser cache two cards ahead so transitions stay instant
  useEffect(() => {
    if (!preloadPhoto) return;
    const img = new Image();
    img.src = preloadPhoto;
  }, [preloadPhoto]);

  // Prefetch next cursor page when remaining stack drops to threshold
  useEffect(() => {
    if (
      persons.length - index <= FEED_PREFETCH_THRESHOLD &&
      hasMore &&
      !loadingMore
    ) {
      void loadMore();
    }
  }, [persons.length, index, hasMore, loadingMore, loadMore]);

  const handleProgress = useCallback((progress: number) => {
    nextRevealRef.current?.setProgress(progress);
  }, []);

  const handleDismiss = useCallback(
    (direction: SwipeDirection) => {
      if (!currentPersonId || swipedRef.current.has(currentPersonId)) return;
      swipedRef.current.add(currentPersonId);

      feedbackIdRef.current += 1;
      setFeedback({ id: feedbackIdRef.current, direction });
      setIndex((i) => i + 1);

      void recordSwipe(currentPersonId, direction);
    },
    [currentPersonId, recordSwipe]
  );

  const handleFeedbackComplete = useCallback((id: number) => {
    setFeedback((current) => (current?.id === id ? null : current));
  }, []);

  if (loading) return <PersonCardSkeleton />;

  if (error) {
    return (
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
    );
  }

  return (
    <>
      {currentMatch && (
        <div
          role="status"
          className="mb-3 flex items-center justify-between gap-3 rounded-[var(--radius-pill)] border-edge bg-pink-soft px-4 py-2.5 shadow-pop"
        >
          <p className="text-step--1 font-semibold text-pink-strong">
            It&apos;s a match with {currentMatch.user.name}!
          </p>
          <button
            type="button"
            onClick={dismissMatch}
            aria-label="Dismiss match notification"
            className="text-step--1 font-bold text-pink-strong hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {swipeError && (
        <div
          role="alert"
          className="mb-3 flex items-center justify-between gap-3 rounded-[var(--radius-pill)] border-edge bg-soft px-4 py-2.5"
        >
          <p className="text-step--1 font-medium text-danger">{swipeError}</p>
          <button
            type="button"
            onClick={dismissSwipeError}
            aria-label="Dismiss swipe error"
            className="text-step--1 font-semibold text-muted hover:text-text"
          >
            Dismiss
          </button>
        </div>
      )}

      {!currentPerson ? (
        loadingMore || hasMore ? (
          <PersonCardSkeleton />
        ) : (
          <p className="text-muted">No more profiles to discover.</p>
        )
      ) : (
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
      )}

      <SwipeFeedbackOverlay
        feedback={feedback}
        onComplete={handleFeedbackComplete}
      />
    </>
  );
}
