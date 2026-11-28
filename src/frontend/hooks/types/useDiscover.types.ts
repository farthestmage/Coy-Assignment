import type { Person } from "@shared/types";

export interface UseDiscoverResult {
  persons: Person[];
  loading: boolean;
  error: string | null;
}
