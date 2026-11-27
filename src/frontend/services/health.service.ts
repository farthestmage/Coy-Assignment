import { API_ROUTES } from "@shared/constants/api";
import { HealthStatus } from "@shared/types";
import { httpGet } from "@frontend/services/httpClient";

export function fetchHealth(): Promise<HealthStatus> {
  return httpGet<HealthStatus>(API_ROUTES.HEALTH);
}
