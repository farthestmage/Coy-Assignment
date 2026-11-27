import { getHealth } from "@backend/controllers/healthController";

export async function GET() {
  return getHealth();
}
