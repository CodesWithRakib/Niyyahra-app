export interface AuthSessionUser {
  readonly id: string;
  readonly email: string;
  readonly displayName: string | null;
}

export interface AuthTokenResult {
  readonly accessToken: string;
  readonly expiresInSeconds: number;
  readonly refreshToken?: string;
  readonly user: AuthSessionUser;
}

/**
 * Mobile platform adapter interface backed by OS-encrypted storage (e.g. `expo-secure-store`).
 * Never store refresh tokens in AsyncStorage or plain SQLite.
 */
export interface SecureTokenStore {
  getRefreshToken(): Promise<string | null>;
  setRefreshToken(token: string): Promise<void>;
  clearRefreshToken(): Promise<void>;
}

export type FetchCredentialsMode = "omit" | "include" | "same-origin";

export interface AuthAdapter {
  readonly platformHeader: "web" | "mobile" | "guest";
  readonly credentialsMode: FetchCredentialsMode;
  getAccessToken(): string | null;
  setAccessToken(token: string | null): void;
  buildRefreshBody(): Promise<Record<string, unknown> | null>;
  onSessionEstablished(session: AuthTokenResult): Promise<void>;
  onSessionCleared(): Promise<void>;
}

/**
 * Guest/local-only adapter: omits credentials and never attempts remote token refresh.
 */
export class GuestAuthAdapter implements AuthAdapter {
  readonly platformHeader = "guest" as const;
  readonly credentialsMode: FetchCredentialsMode = "omit";

  getAccessToken(): null {
    return null;
  }

  setAccessToken(_token: string | null): void {
    // No-op in guest mode
  }

  buildRefreshBody(): Promise<null> {
    return Promise.resolve(null);
  }

  onSessionEstablished(_session: AuthTokenResult): Promise<void> {
    return Promise.resolve();
  }

  onSessionCleared(): Promise<void> {
    return Promise.resolve();
  }
}

/**
 * Web cookie-based auth adapter:
 * - Holds short-lived access token strictly in memory.
 * - Relies exclusively on backend `HttpOnly` refresh cookies (`credentials: "include"`).
 * - Never accesses `document.cookie` or JavaScript-readable token storage.
 */
export class WebCookieAuthAdapter implements AuthAdapter {
  readonly platformHeader = "web" as const;
  readonly credentialsMode: FetchCredentialsMode = "include";
  private accessToken: string | null = null;

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  buildRefreshBody(): Promise<Record<string, unknown>> {
    // Refresh token travels automatically inside HttpOnly cookie scoped to `/api/v1/auth`
    return Promise.resolve({});
  }

  onSessionEstablished(session: AuthTokenResult): Promise<void> {
    this.accessToken = session.accessToken;
    return Promise.resolve();
  }

  onSessionCleared(): Promise<void> {
    this.accessToken = null;
    return Promise.resolve();
  }
}

/**
 * Mobile token-based auth adapter:
 * - Holds short-lived access token in memory.
 * - Delegates rotating refresh token persistence strictly to `SecureTokenStore`.
 */
export class MobileTokenAuthAdapter implements AuthAdapter {
  readonly platformHeader = "mobile" as const;
  readonly credentialsMode: FetchCredentialsMode = "omit";
  private accessToken: string | null = null;

  constructor(private readonly secureStore: SecureTokenStore) {}

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  async buildRefreshBody(): Promise<Record<string, unknown> | null> {
    const refreshToken = await this.secureStore.getRefreshToken();
    if (!refreshToken) {
      return null;
    }
    return { refreshToken };
  }

  async onSessionEstablished(session: AuthTokenResult): Promise<void> {
    this.accessToken = session.accessToken;
    if (session.refreshToken) {
      await this.secureStore.setRefreshToken(session.refreshToken);
    }
  }

  async onSessionCleared(): Promise<void> {
    this.accessToken = null;
    await this.secureStore.clearRefreshToken();
  }
}
