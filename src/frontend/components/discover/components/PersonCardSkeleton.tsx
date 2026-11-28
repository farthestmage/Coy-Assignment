const CARD_HEIGHT = "calc(100dvh - 176px)";

export function PersonCardSkeleton() {
  return (
    <article className="flex flex-col gap-5">
      {/* Card placeholder */}
      <div
        className="w-full animate-pulse rounded-[var(--radius-app)] border-edge bg-line"
        style={{ height: CARD_HEIGHT }}
      />

      {/* Below-card placeholder */}
      <div className="flex flex-col gap-4 px-1">
        <div className="flex flex-col gap-1">
          <div className="h-3 w-16 animate-pulse rounded bg-line" />
          <div className="h-5 w-36 animate-pulse rounded bg-line" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="h-3 w-20 animate-pulse rounded bg-line" />
          <div className="flex gap-2">
            {[60, 80, 70].map((w) => (
              <div
                key={w}
                className="h-7 animate-pulse rounded-full bg-line"
                style={{ width: w }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
