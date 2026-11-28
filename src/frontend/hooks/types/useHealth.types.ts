import type { HealthStatus } from "@shared/types";

export interface UseHealthResult {
  health: HealthStatus | null;
  error: string | null;
  loading: boolean;
}
