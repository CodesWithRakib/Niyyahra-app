import { z } from "zod";
import {
  AccountDeleteConfirmSchema,
  type AccountDeleteConfirmDto,
  ContentManifestSchema,
  type ContentManifest,
  ContentQuerySchema,
  type ContentQueryDto,
  EmailOtpRequestSchema,
  type EmailOtpRequestDto,
  EmailOtpVerifySchema,
  type EmailOtpVerifyDto,
  GoogleOAuthPkceStartSchema,
  type GoogleOAuthPkceStartDto,
  GoogleOAuthSchema,
  type GoogleOAuthDto,
  LocalBackupExportSchema,
  type LocalBackupExport,
  SyncPullQuerySchema,
  type SyncPullQuery,
  SyncPushRequestSchema,
  type SyncPushRequest,
} from "@niyyahra/validation";
import { type AuthAdapter, type AuthTokenResult, GuestAuthAdapter } from "./auth-adapters.js";
import { ApiClientError, ApiErrorEnvelopeSchema } from "./errors.js";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface ApiClientConfig {
  readonly baseUrl: string;
  readonly authAdapter?: AuthAdapter;
  readonly timeoutMs?: number;
  readonly fetchImpl?: FetchLike;
}

export interface RequestOptions {
  readonly signal?: AbortSignal;
  readonly timeoutMs?: number;
  readonly requestId?: string;
}

const AuthSessionUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  displayName: z.string().nullable(),
});

const AuthTokenResultSchema = z.object({
  accessToken: z.string().min(1),
  expiresInSeconds: z.number().int().positive(),
  refreshToken: z.string().min(1).optional(),
  user: AuthSessionUserSchema,
});

const SyncAppliedResultSchema = z.object({
  mutationId: z.string(),
  entityType: z.string(),
  entityId: z.string(),
  serverSeq: z.number().int().nonnegative(),
  status: z.enum(["APPLIED", "ALREADY_APPLIED", "CONFLICT_MERGED", "IGNORED_STALE"]),
});

const SyncPushResponseSchema = z.object({
  applied: z.array(SyncAppliedResultSchema),
  latestServerSeq: z.number().int().nonnegative(),
});

const SyncPullResponseSchema = z.object({
  deltas: z.array(
    z.object({
      entityType: z.string(),
      entityId: z.string(),
      serverSeq: z.number().int().nonnegative(),
      payload: z.record(z.string(), z.unknown()),
    })
  ),
  nextCursor: z.number().int().nonnegative(),
  hasMore: z.boolean(),
});

const TafsirResponseSchema = z.object({
  surahId: z.number().int(),
  ayahNumber: z.number().int(),
  edition: z.string(),
  version: z.string(),
  sourceName: z.string(),
  scholarOrAuthor: z.string(),
  licenseType: z.string(),
  text: z.string(),
});

function generateRequestId(): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return `req_${globalThis.crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `req_${String(Date.now())}_${Math.random().toString(16).slice(2, 10)}`;
}

/**
 * Platform-independent typed REST client for NIYYAHRA API (`/api/v1` + `/health`).
 * Supports single-flight refresh coordination, request cancellation, timeouts,
 * request ID propagation, and strict Zod contract validation.
 */
export class NiyyahraApiClient {
  private readonly baseUrl: string;
  private readonly authAdapter: AuthAdapter;
  private readonly defaultTimeoutMs: number;
  private readonly fetchImpl: FetchLike;
  private inFlightRefresh: Promise<boolean> | null = null;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, "");
    this.authAdapter = config.authAdapter ?? new GuestAuthAdapter();
    this.defaultTimeoutMs = config.timeoutMs ?? 15_000;
    this.fetchImpl = config.fetchImpl ?? ((input, init) => globalThis.fetch(input, init));
  }

  private buildUrl(path: string, isApiV1 = true): string {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return isApiV1 ? `${this.baseUrl}/api/v1${cleanPath}` : `${this.baseUrl}${cleanPath}`;
  }

  private async requestJson<TResponse>(
    method: "GET" | "POST" | "PATCH" | "DELETE",
    path: string,
    options: {
      readonly body?: unknown;
      readonly responseSchema: z.ZodType<TResponse>;
      readonly requiresAuth?: boolean;
      readonly allowRefreshRetry?: boolean;
      readonly isApiV1?: boolean;
      readonly requestOptions?: RequestOptions | undefined;
    }
  ): Promise<TResponse> {
    const requiresAuth = options.requiresAuth ?? false;
    const allowRefreshRetry = options.allowRefreshRetry ?? true;
    const reqId = options.requestOptions?.requestId ?? generateRequestId();
    const timeoutMs = options.requestOptions?.timeoutMs ?? this.defaultTimeoutMs;

    const controller = new AbortController();
    const callerSignal = options.requestOptions?.signal;
    const timeoutState = { triggered: false };

    if (callerSignal?.aborted) {
      throw new ApiClientError({
        code: "ABORTED_ERROR",
        status: 0,
        message: "Request was cancelled.",
        requestId: reqId,
      });
    }

    const onCallerAbort = () => {
      controller.abort();
    };
    callerSignal?.addEventListener("abort", onCallerAbort, { once: true });

    const timer = setTimeout(() => {
      timeoutState.triggered = true;
      controller.abort();
    }, timeoutMs);

    try {
      const headers: Record<string, string> = {
        Accept: "application/json",
        "X-Request-Id": reqId,
      };
      if (this.authAdapter.platformHeader !== "guest") {
        headers["x-client-platform"] = this.authAdapter.platformHeader;
      }
      if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
      }
      if (requiresAuth) {
        const token = this.authAdapter.getAccessToken();
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }
      }

      let response: Response;
      try {
        response = await this.fetchImpl(this.buildUrl(path, options.isApiV1 ?? true), {
          method,
          headers,
          credentials: this.authAdapter.credentialsMode,
          ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
          signal: controller.signal,
        });
      } catch (err) {
        if (timeoutState.triggered) {
          throw new ApiClientError({
            code: "TIMEOUT_ERROR",
            status: 0,
            message: `Request timed out after ${String(timeoutMs)}ms.`,
            requestId: reqId,
            cause: err,
          });
        }
        if (callerSignal?.aborted) {
          throw new ApiClientError({
            code: "ABORTED_ERROR",
            status: 0,
            message: "Request was cancelled.",
            requestId: reqId,
            cause: err,
          });
        }
        throw new ApiClientError({
          code: "NETWORK_ERROR",
          status: 0,
          message: "Network request failed.",
          requestId: reqId,
          cause: err,
        });
      }

      if (response.status === 401 && requiresAuth && allowRefreshRetry) {
        const refreshed = await this.coordinateRefresh(reqId);
        if (refreshed) {
          return await this.requestJson(method, path, {
            ...options,
            allowRefreshRetry: false,
          });
        }
      }

      const rawText = await response.text();
      let parsedJson: unknown;
      try {
        parsedJson = rawText.length > 0 ? (JSON.parse(rawText) as unknown) : {};
      } catch (err) {
        throw new ApiClientError({
          code: "MALFORMED_RESPONSE_ERROR",
          status: response.status,
          message: "Server returned malformed non-JSON response.",
          requestId: response.headers.get("x-request-id") ?? reqId,
          cause: err,
        });
      }

      if (!response.ok) {
        const errParsed = ApiErrorEnvelopeSchema.safeParse(parsedJson);
        if (errParsed.success) {
          throw new ApiClientError({
            code: errParsed.data.error.code,
            status: response.status,
            message: errParsed.data.error.message,
            details: errParsed.data.error.details,
            requestId: errParsed.data.error.requestId,
          });
        }
        throw new ApiClientError({
          code: response.status === 401 ? "UNAUTHORIZED" : `HTTP_${String(response.status)}`,
          status: response.status,
          message: `Request failed with HTTP ${String(response.status)}.`,
          requestId: response.headers.get("x-request-id") ?? reqId,
        });
      }

      const validated = options.responseSchema.safeParse(parsedJson);
      if (!validated.success) {
        throw new ApiClientError({
          code: "MALFORMED_RESPONSE_ERROR",
          status: response.status,
          message: "Response body did not match expected schema contract.",
          requestId: response.headers.get("x-request-id") ?? reqId,
          details: validated.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        });
      }

      return validated.data;
    } finally {
      clearTimeout(timer);
      callerSignal?.removeEventListener("abort", onCallerAbort);
    }
  }

  /**
   * Single-flight refresh mutex: ensures concurrent 401 responses share one refresh call,
   * preventing refresh-token rotation reuse revocation races.
   */
  private async coordinateRefresh(requestId: string): Promise<boolean> {
    if (this.inFlightRefresh) {
      return this.inFlightRefresh;
    }

    this.inFlightRefresh = (async () => {
      const refreshBody = await this.authAdapter.buildRefreshBody();
      if (refreshBody === null) {
        return false;
      }
      try {
        const session = await this.requestJson("POST", "/auth/refresh", {
          body: refreshBody,
          responseSchema: AuthTokenResultSchema,
          requiresAuth: false,
          allowRefreshRetry: false,
          requestOptions: { requestId },
        });
        await this.authAdapter.onSessionEstablished(session as AuthTokenResult);
        return true;
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          await this.authAdapter.onSessionCleared();
        }
        return false;
      }
    })();

    try {
      return await this.inFlightRefresh;
    } finally {
      this.inFlightRefresh = null;
    }
  }

  readonly health = {
    live: (opts?: RequestOptions) =>
      this.requestJson("GET", "/health/live", {
        isApiV1: false,
        responseSchema: z.object({ status: z.literal("ok"), service: z.string() }),
        requestOptions: opts,
      }),
    ready: (opts?: RequestOptions) =>
      this.requestJson("GET", "/health/ready", {
        isApiV1: false,
        responseSchema: z.object({
          status: z.literal("ready"),
          database: z.literal("connected"),
          timestamp: z.string(),
        }),
        requestOptions: opts,
      }),
  };

  readonly auth = {
    requestOtp: (dto: EmailOtpRequestDto, opts?: RequestOptions) => {
      const valid = EmailOtpRequestSchema.parse(dto);
      return this.requestJson("POST", "/auth/email/request-otp", {
        body: valid,
        responseSchema: z.object({ sent: z.literal(true) }),
        requestOptions: opts,
      });
    },
    verifyOtp: async (dto: EmailOtpVerifyDto, opts?: RequestOptions) => {
      const valid = EmailOtpVerifySchema.parse(dto);
      const session = await this.requestJson("POST", "/auth/email/verify", {
        body: valid,
        responseSchema: AuthTokenResultSchema,
        requestOptions: opts,
      });
      await this.authAdapter.onSessionEstablished(session as AuthTokenResult);
      return session as AuthTokenResult;
    },
    startGooglePkce: (dto: GoogleOAuthPkceStartDto, opts?: RequestOptions) => {
      const valid = GoogleOAuthPkceStartSchema.parse(dto);
      return this.requestJson("POST", "/auth/google/start", {
        body: valid,
        responseSchema: z.object({ state: z.string(), authorizationUrl: z.url() }),
        requestOptions: opts,
      });
    },
    googleLogin: async (dto: GoogleOAuthDto, opts?: RequestOptions) => {
      const valid = GoogleOAuthSchema.parse(dto);
      const session = await this.requestJson("POST", "/auth/google", {
        body: valid,
        responseSchema: AuthTokenResultSchema,
        requestOptions: opts,
      });
      await this.authAdapter.onSessionEstablished(session as AuthTokenResult);
      return session as AuthTokenResult;
    },
    refresh: async (opts?: RequestOptions) => {
      const refreshBody = await this.authAdapter.buildRefreshBody();
      if (refreshBody === null) {
        throw new ApiClientError({
          code: "REFRESH_TOKEN_MISSING",
          status: 401,
          message: "No refresh token available.",
          requestId: opts?.requestId,
        });
      }
      const session = await this.requestJson("POST", "/auth/refresh", {
        body: refreshBody,
        responseSchema: AuthTokenResultSchema,
        allowRefreshRetry: false,
        requestOptions: opts,
      });
      await this.authAdapter.onSessionEstablished(session as AuthTokenResult);
      return session as AuthTokenResult;
    },
    logout: async (opts?: RequestOptions) => {
      const refreshBody = await this.authAdapter.buildRefreshBody();
      const res = await this.requestJson("POST", "/auth/logout", {
        body: refreshBody ?? {},
        responseSchema: z.object({ loggedOut: z.literal(true) }),
        requiresAuth: true,
        requestOptions: opts,
      });
      await this.authAdapter.onSessionCleared();
      return res;
    },
    me: (opts?: RequestOptions) =>
      this.requestJson("GET", "/auth/me", {
        responseSchema: z.object({
          user: z.object({
            userId: z.string(),
            email: z.string(),
            role: z.literal("USER"),
          }),
          sessions: z.array(
            z.object({
              id: z.string(),
              deviceName: z.string(),
              createdAt: z.string(),
              expiresAt: z.string(),
            })
          ),
        }),
        requiresAuth: true,
        requestOptions: opts,
      }),
  };

  readonly account = {
    exportData: (opts?: RequestOptions): Promise<LocalBackupExport> =>
      this.requestJson("GET", "/account/export", {
        responseSchema: LocalBackupExportSchema,
        requiresAuth: true,
        requestOptions: opts,
      }),
    deleteAccount: async (dto: AccountDeleteConfirmDto, opts?: RequestOptions) => {
      const valid = AccountDeleteConfirmSchema.parse(dto);
      const res = await this.requestJson("DELETE", "/account", {
        body: valid,
        responseSchema: z.object({
          deleted: z.literal(true),
          hardPurgeAfter: z.string(),
        }),
        requiresAuth: true,
        requestOptions: opts,
      });
      await this.authAdapter.onSessionCleared();
      return res;
    },
  };

  readonly content = {
    getManifest: (opts?: RequestOptions): Promise<ContentManifest> =>
      this.requestJson("GET", "/content/manifest", {
        responseSchema: ContentManifestSchema,
        requestOptions: opts,
      }),
    getItems: (query: Partial<ContentQueryDto> = {}, opts?: RequestOptions) => {
      const valid = ContentQuerySchema.parse(query);
      const params = new URLSearchParams({
        page: String(valid.page),
        limit: String(valid.limit),
        ...(valid.domain ? { domain: valid.domain } : {}),
        ...(valid.locale ? { locale: valid.locale } : {}),
      });
      return this.requestJson("GET", `/content/items?${params.toString()}`, {
        responseSchema: z.object({
          page: z.number().int(),
          limit: z.number().int(),
          total: z.number().int(),
          items: z.array(z.record(z.string(), z.unknown())),
        }),
        requestOptions: opts,
      });
    },
    getTafsir: (
      surahId: number,
      ayahNumber: number,
      edition?: string,
      opts?: RequestOptions
    ) => {
      const query = edition ? `?edition=${encodeURIComponent(edition)}` : "";
      return this.requestJson(
        "GET",
        `/content/tafsir/${String(surahId)}/${String(ayahNumber)}${query}`,
        {
          responseSchema: TafsirResponseSchema,
          requestOptions: opts,
        }
      );
    },
  };

  readonly sync = {
    push: (dto: SyncPushRequest, opts?: RequestOptions) => {
      const valid = SyncPushRequestSchema.parse(dto);
      return this.requestJson("POST", "/sync/push", {
        body: valid,
        responseSchema: SyncPushResponseSchema,
        requiresAuth: true,
        requestOptions: opts,
      });
    },
    pull: (query: Partial<SyncPullQuery> = {}, opts?: RequestOptions) => {
      const valid = SyncPullQuerySchema.parse(query);
      const params = new URLSearchParams({
        cursor: String(valid.cursor),
        limit: String(valid.limit),
      });
      return this.requestJson("GET", `/sync/pull?${params.toString()}`, {
        responseSchema: SyncPullResponseSchema,
        requiresAuth: true,
        requestOptions: opts,
      });
    },
  };
}
