import {
  GuestAuthAdapter,
  MobileTokenAuthAdapter,
  NiyyahraApiClient,
  type SecureTokenStore,
} from "@niyyahra/api-client";
import Constants from "expo-constants";
import { ExpoSecureTokenStore } from "./secure-token-store";

export type MobileAuthMode = "guest" | "authenticated";

export function resolveMobileApiBaseUrl(): string {
  const fromEnv: unknown = process.env["EXPO_PUBLIC_API_BASE_URL"];
  if (typeof fromEnv === "string" && fromEnv.trim().length > 0) {
    return fromEnv.trim();
  }
  const extra: unknown = Constants.expoConfig?.extra;
  if (
    typeof extra === "object" &&
    extra !== null &&
    "apiBaseUrl" in extra &&
    typeof extra.apiBaseUrl === "string" &&
    extra.apiBaseUrl.trim().length > 0
  ) {
    return extra.apiBaseUrl.trim();
  }
  return "http://10.0.2.2:4000";
}

export function createMobileApiClient(options?: {
  readonly mode?: MobileAuthMode;
  readonly baseUrl?: string;
  readonly secureStore?: SecureTokenStore;
}): NiyyahraApiClient {
  const mode = options?.mode ?? "guest";
  const baseUrl = options?.baseUrl ?? resolveMobileApiBaseUrl();
  const authAdapter =
    mode === "authenticated"
      ? new MobileTokenAuthAdapter(options?.secureStore ?? new ExpoSecureTokenStore())
      : new GuestAuthAdapter();

  return new NiyyahraApiClient({
    baseUrl,
    authAdapter,
  });
}
