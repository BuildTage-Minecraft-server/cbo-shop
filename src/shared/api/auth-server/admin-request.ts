import "server-only";
import { serverEnv } from "@/shared/config/env";

export type AdminApiErrorKind = "disabled" | "not-found" | "rejected" | "rate-limited" | "unavailable";

export class AdminApiError extends Error {
  readonly kind: AdminApiErrorKind;

  constructor(kind: AdminApiErrorKind, message: string) {
    super(message);
    this.name = "AdminApiError";
    this.kind = kind;
  }
}

type RequestInput = {
  method?: "GET" | "PATCH";
  body?: unknown;
};

const REJECTED_STATUSES = [400, 413, 415, 422];

async function readMessage(response: Response): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (data && typeof data === "object" && "message" in data) {
      const { message } = data as { message: unknown };
      return typeof message === "string" ? message : "";
    }
  } catch {
    return "";
  }
  return "";
}

export async function adminRequest(path: string, { method = "GET", body }: RequestInput = {}): Promise<Response> {
  const env = serverEnv();
  const token = env.DRASL_ADMIN_TOKEN;
  if (!token) {
    throw new AdminApiError("disabled", "The auth server admin API is not configured");
  }

  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(`${env.DRASL_URL.replace(/\/+$/, "")}/drasl/api/v3${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new AdminApiError("unavailable", "Auth server is unreachable");
  }

  if (response.ok) return response;

  const details = `Auth server responded with ${response.status}: ${await readMessage(response)}`;
  if (response.status === 404) throw new AdminApiError("not-found", details);
  if (response.status === 429) throw new AdminApiError("rate-limited", details);
  if (REJECTED_STATUSES.includes(response.status)) throw new AdminApiError("rejected", details);
  throw new AdminApiError("unavailable", details);
}
