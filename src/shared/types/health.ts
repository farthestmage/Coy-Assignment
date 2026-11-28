export interface HealthStatus {
  status: "ok" | "fail";
  timestamp: string;
  uptimeSeconds: number;
}
