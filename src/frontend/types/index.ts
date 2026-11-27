export interface ApiItem {
  id: string;
  title: string;
  createdAt: string;
}

export interface ApiHealth {
  status: string;
  timestamp: string;
  uptimeSeconds: number;
}
