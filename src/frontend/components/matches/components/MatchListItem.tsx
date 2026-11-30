import { getProfilePhotoUrl } from "@frontend/functions/profilePhoto";
import type { MatchListItemProps } from "../types/matches.types";

export function MatchListItem({ match }: MatchListItemProps) {
  const { user } = match;

  return (
    <li className="flex items-center gap-3.5 rounded-[var(--radius-app)] border-edge bg-bg px-4 py-3 shadow-pop">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getProfilePhotoUrl(user.id)}
        alt={user.name}
        className="h-12 w-12 shrink-0 rounded-full border-edge object-cover"
      />
      <span className="truncate text-step-1 font-bold text-text">
        {user.name}
      </span>
    </li>
  );
}
