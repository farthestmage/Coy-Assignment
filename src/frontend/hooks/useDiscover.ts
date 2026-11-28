"use client";

import { useEffect, useState } from "react";
import type { Person } from "@shared/types";
import type { UseDiscoverResult } from "./types/useDiscover.types";

const STATIC_PERSONS: Person[] = [
  {
    id: "1",
    name: "Aanya Sharma",
    age: 21,
    photo: "https://picsum.photos/seed/aanya/400/530",
    bio: "Coffee addict, late-night coder, and amateur stargazer.",
    city: "Bengaluru",
    college: "IIT Bangalore",
    interests: ["Astronomy", "React", "Coffee"],
  },
  {
    id: "2",
    name: "Rayan Mehta",
    age: 23,
    photo: "https://picsum.photos/seed/rayan/400/530",
    bio: "Design nerd who believes good UI is invisible.",
    city: "Mumbai",
    college: "NID Ahmedabad",
    interests: ["Typography", "Figma", "Street Photography"],
  },
  {
    id: "3",
    name: "Priya Nair",
    age: 20,
    photo: "https://picsum.photos/seed/priya/400/530",
    bio: "Bookworm, chai enthusiast, part-time trail runner.",
    city: "Kochi",
    college: "NITC",
    interests: ["Running", "Books", "Chai"],
  },
];

export function useDiscover(): UseDiscoverResult {
  const [persons, setPersons] = useState<Person[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadPersons() {
      try {
        // Simulate network delay — swap for fetchDiscover() later
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (!active) return;
        setPersons(STATIC_PERSONS);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load profiles"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPersons();
    return () => {
      active = false;
    };
  }, []);

  return { persons, loading, error };
}
