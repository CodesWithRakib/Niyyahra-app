import { GuestAuthAdapter, NiyyahraApiClient, WebCookieAuthAdapter } from "@niyyahra/api-client";

export type WebAuthMode = "guest" | "cookie";

export function resolveWebApiBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv.trim();
  }
  return "http://localhost:4000";
}

/**
 * Creates a Web API client backed either by `GuestAuthAdapter` or `WebCookieAuthAdapter`.
 * Refresh tokens remain exclusively inside backend `HttpOnly` cookies (`credentials: "include"`).
 */
export function createWebApiClient(options?: {
  readonly mode?: WebAuthMode;
  readonly baseUrl?: string;
}): NiyyahraApiClient {
  const mode = options?.mode ?? "cookie";
  const baseUrl = options?.baseUrl ?? resolveWebApiBaseUrl();
  const authAdapter = mode === "cookie" ? new WebCookieAuthAdapter() : new GuestAuthAdapter();

  return new NiyyahraApiClient({
    baseUrl,
    authAdapter,
  });
}
