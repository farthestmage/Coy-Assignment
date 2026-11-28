"use client";

import { InterestPill } from "./InterestPill";
import type { PersonCardProps } from "../types/discover.types";

// Header = min-h-[64px], TabBar padding = 72px → card fills remaining viewport
const CARD_HEIGHT = "calc(100dvh - 136px)";

export function PersonCard({ person }: PersonCardProps) {
  return (
    <article className="flex flex-col gap-5">
      {/* ── Full-bleed photo card ──────────────────────────── */}
      <div
        className="relative w-full overflow-hidden rounded-[var(--radius-app)] border-edge shadow-pop"
        style={{ height: CARD_HEIGHT }}
      >
        {/* Photo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={person.photo}
          alt={person.name}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Top overlay — name + age */}
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-4">
          <h2 className="text-step-2 font-extrabold leading-tight text-white">
            {person.name}
          </h2>
          <p className="text-step--1 text-white/70">{person.age} years old</p>
        </div>

        {/* Bottom overlay — bio + city */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 pb-5 pt-16">
          <p className="text-step-0 leading-snug text-white">{person.bio}</p>
          <p className="mt-1 flex items-center gap-1 text-step--1 text-white/80">
            <LocationIcon />
            {person.city}
          </p>
        </div>
      </div>

      {/* ── Below the card — scroll the page to reveal ────── */}
      <div className="flex flex-col gap-4 px-1 pb-1">
        {/* College */}
        <div>
          <p className="text-step--1 font-semibold uppercase tracking-wide text-muted">
            College
          </p>
          <p className="text-step-0 font-medium">{person.college}</p>
        </div>

        {/* Interests */}
        <div>
          <p className="mb-2 text-step--1 font-semibold uppercase tracking-wide text-muted">
            Interests
          </p>
          <div className="flex flex-wrap gap-2">
            {person.interests.map((interest) => (
              <InterestPill key={interest} label={interest} />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

function LocationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      className="inline-block h-3.5 w-3.5 shrink-0"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.145c.186-.1.429-.24.713-.427.573-.376 1.33-.944 2.09-1.69C14.838 15.27 16.5 13.03 16.5 10a6.5 6.5 0 10-13 0c0 3.03 1.662 5.27 3.082 6.661a14.776 14.776 0 002.09 1.69c.284.187.527.327.713.427a7.07 7.07 0 00.3.153l.005.002zM10 13a3 3 0 100-6 3 3 0 000 6z"
        clipRule="evenodd"
      />
    </svg>
  );
}
