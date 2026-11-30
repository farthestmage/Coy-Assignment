export function MatchesListSkeleton() {
  return (
    <section aria-busy="true" aria-label="Loading matches">
      <div className="mb-4 h-9 w-32 animate-pulse rounded bg-line" />
      <ul className="flex flex-col gap-3">
        {[1, 2, 3, 4].map((item) => (
          <li
            key={item}
            className="flex items-center gap-3.5 rounded-[var(--radius-app)] border-edge bg-bg px-4 py-3"
          >
            <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-line" />
            <div className="h-5 w-36 animate-pulse rounded bg-line" />
          </li>
        ))}
      </ul>
    </section>
  );
}
