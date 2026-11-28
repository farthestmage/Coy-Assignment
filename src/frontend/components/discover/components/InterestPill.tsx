import type { InterestPillProps } from "../types/discover.types";

export function InterestPill({ label }: InterestPillProps) {
  return (
    <span className="inline-block rounded-full bg-lilac px-3 py-1 text-step--1 font-medium text-text">
      {label}
    </span>
  );
}
