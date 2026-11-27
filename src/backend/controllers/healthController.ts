import { NextResponse } from "next/server";
import { HealthStatus } from "@backend/types";

export function getHealth(): NextResponse<HealthStatus> {
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
  });
}
