import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { ApiError } from "@/backend/utils/errors";
import type { ApiErrorBody } from "@/shared/api";

/**
 * Wraps a route handler function and catches ApiError, ZodError, and
 * unknown errors, returning structured JSON responses in all cases.
 */
export function handle(
  fn: (req: Request) => Promise<Response>
): (req: Request) => Promise<Response> {
  return async (req: Request): Promise<Response> => {
    try {
      return await fn(req);
    } catch (err) {
      // Let Next.js internal control-flow signals (e.g. prerender bailout) propagate.
      unstable_rethrow(err);

      if (err instanceof ApiError) {
        const body: ApiErrorBody = {
          error: { code: err.code, message: err.message },
        };
        return Response.json(body, { status: err.status });
      }

      if (err instanceof z.ZodError) {
        // Produce a human-readable validation message from all issues.
        const message = z.prettifyError(err);
        const body: ApiErrorBody = {
          error: { code: "VALIDATION_ERROR", message },
        };
        return Response.json(body, { status: 400 });
      }

      // Log unexpected errors server-side but never leak internals to the client.
      console.error("[API Error]", err);
      const body: ApiErrorBody = {
        error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." },
      };
      return Response.json(body, { status: 500 });
    }
  };
}
