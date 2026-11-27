import { getHealthStatus } from "@backend/services/health.service";
import { ok } from "@backend/utils/response";

export function handleGetHealth() {
  const health = getHealthStatus();
  return ok(health);
}
