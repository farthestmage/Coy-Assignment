export interface Item {
  id: string;
  title: string;
  createdAt: string;
}

export interface CreateItemInput {
  title: string;
}

export interface HealthStatus {
  status: "ok";
  timestamp: string;
  uptimeSeconds: number;
}
