"use client";

import {
  HeartIcon,
  LocationIcon,
  XIcon,
} from "@frontend/components/ui/icons/CardIcons";
import { InterestPill } from "./InterestPill";
import type { PersonCardProps } from "../types/discover.types";

// Header = min-h-[64px], TabBar padding = 72px → card fills remaining viewport
const CARD_HEIGHT = "calc(100dvh - 136px)";


export function PersonCard({
  person,
  onReject,
  onLike,
  glassVeil,
  photoRef,
  photoMediaRef,
  photoPointerHandlers,
  photoClassName = "",
  detailsRef,
  detailsHidden = false,
}: PersonCardProps) {
  return (
    <article className="flex flex-col gap-5">
      {/* ── Full-bleed photo card ──────────────────────────── */}
      <div
        ref={photoRef}
        {...photoPointerHandlers}
        className={`relative w-full overflow-hidden rounded-[var(--radius-app)] border-edge shadow-pop ${photoClassName}`}
        style={{ height: CARD_HEIGHT, userSelect: "none", WebkitUserSelect: "none" }}
      >
        <div ref={photoMediaRef} className="relative h-full w-full">
          {/* Photo */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={person.photo}
            alt={person.name}
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />

          {/* ── Floating action buttons ──────────────────────── */}
          {(onReject || onLike) && (
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between px-4 pt-4">
              {/* X — reject (top-left) */}
              {onReject ? (
                <button
                  type="button"
                  onClick={onReject}
                  aria-label="Pass"
                  className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
                >
                  <XIcon />
                </button>
              ) : (
                <span />
              )}

              {/* ♥ — like (top-right) */}
              {onLike ? (
                <button
                  type="button"
                  onClick={onLike}
                  aria-label="Like"
                  className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full border border-pink/40 bg-pink/70 text-white backdrop-blur-sm transition-transform hover:scale-110 active:scale-95"
                >
                  <HeartIcon />
                </button>
              ) : (
                <span />
              )}
            </div>
          )}

          {/* Top overlay — name + age */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-4 pb-10 pt-4">
            <h2 className="text-step-2 font-extrabold leading-tight text-white">
              {person.name}
            </h2>
            <p className="text-step--1 text-white/70">{person.age} years old</p>
          </div>

          {/* Bottom overlay — bio + city */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-4 pb-5 pt-16">
            {person.bio && (
              <p className="text-step-0 leading-snug text-white">{person.bio}</p>
            )}
            <p className="mt-1 flex items-center gap-1 text-step--1 text-white/80">
              <LocationIcon />
              {person.city}
            </p>
          </div>
        </div>

        {glassVeil}
      </div>

      {/* ── Below the card — hidden while swiping ───────────── */}
      <div
        ref={detailsRef}
        className="flex flex-col gap-4 px-1 pb-1"
        style={{
          opacity: detailsHidden ? 0 : 1,
          pointerEvents: detailsHidden ? "none" : undefined,
          transition: "opacity 150ms ease",
        }}
      >
        {/* College */}
        <div>
          <p className="text-step--1 font-semibold uppercase tracking-wide text-muted">
            College
          </p>
          <p className="text-step-0 font-medium">{person.college}</p>
        </div>

        {/* Interests */}
        {person.interests.length > 0 && (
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
        )}
      </div>
    </article>
  );
}
