import type { ApiErrorBody } from "@shared/api";

/** Typed HTTP / network error surfaced by frontend API services. */
export class ApiClientError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== "object" || value === null) return false;
  const errObj = (value as { error?: unknown }).error;
  if (typeof errObj !== "object" || errObj === null) return false;
  const { code, message } = errObj as { code?: unknown; message?: unknown };
  return typeof code === "string" && typeof message === "string";
}

async function parseErrorResponse(res: Response): Promise<ApiClientError> {
  const fallbackMessage = res.statusText || `Request failed (${res.status})`;
  try {
    const json: unknown = await res.json();
    if (isApiErrorBody(json)) {
      return new ApiClientError(res.status, json.error.code, json.error.message);
    }
  } catch {
    // Non-JSON error body — fall back to HTTP status text.
  }
  return new ApiClientError(res.status, `HTTP_${res.status}`, fallbackMessage);
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      cache: "no-store",
      ...init,
    });
  } catch (err) {
    if (isAbortError(err)) throw err;
    throw new ApiClientError(
      0,
      "NETWORK_ERROR",
      err instanceof Error ? err.message : "Network request failed"
    );
  }

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }

  return res.json() as Promise<T>;
}

export function httpGet<T>(url: string, init?: RequestInit): Promise<T> {
  return requestJson<T>(url, init);
}

export function httpPost<TBody, TRes>(
  url: string,
  body: TBody,
  init?: RequestInit
): Promise<TRes> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return requestJson<TRes>(url, {
    ...init,
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}
