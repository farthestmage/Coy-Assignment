import { handleGetHealth } from "@backend/controllers/health.controller";

export async function GET() {
  return handleGetHealth();
}
