import type { FeedProfile } from "@shared/api";
import type { Person } from "@shared/types";
import { getProfilePhotoUrl } from "@frontend/functions/profilePhoto";

function formatDistanceLabel(distanceKm: number): string {
  if (distanceKm < 1) return "Less than 1 km away";
  return `${distanceKm.toFixed(1)} km away`;
}

/** Converts a backend FeedProfile DTO into the UI Person model. */
export function mapFeedProfileToPerson(profile: FeedProfile): Person {
  return {
    id: String(profile.id),
    name: profile.name,
    age: profile.age,
    college: profile.college,
    photo: getProfilePhotoUrl(profile.id),
    city: profile.city?.trim() || formatDistanceLabel(profile.distanceKm),
    bio: "",
    interests: profile.interests,
    sharedInterests: profile.sharedInterests,
    distanceKm: profile.distanceKm,
  };
}
