import { describe, expect, it, vi } from "vitest";
import {
  ApiClientError,
  type FetchLike,
  GuestAuthAdapter,
  MobileTokenAuthAdapter,
  NiyyahraApiClient,
  type SecureTokenStore,
  WebCookieAuthAdapter,
} from "../src/index.js";

function jsonResponse(status: number, body: unknown, headers?: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

describe("@niyyahra/api-client", () => {
  it("handles successful health & manifest calls and propagates X-Request-Id", async () => {
    let seenRequestId = "";
    const fetchMock: FetchLike = (url, init) => {
      seenRequestId = (init?.headers as Record<string, string>)["X-Request-Id"] ?? "";
      expect(url).toBe("https://api.niyyahra.test/health/live");
      return Promise.resolve(jsonResponse(200, { status: "ok", service: "niyyahra-api" }));
    };

    const client = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test/",
      fetchImpl: fetchMock,
    });
    const res = await client.health.live();
    expect(res.status).toBe("ok");
    expect(seenRequestId).toMatch(/^req_/);
  });

  it("normalizes backend validation errors into ApiClientError", async () => {
    const fetchMock: FetchLike = () =>
      Promise.resolve(
        jsonResponse(400, {
          error: {
            code: "VALIDATION_ERROR",
            message: "Request validation failed.",
            details: [{ path: "otp", message: "Invalid OTP" }],
            requestId: "req_abc123",
          },
        })
      );

    const client = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      fetchImpl: fetchMock,
    });

    await expect(
      client.auth.verifyOtp({
        email: "user@example.com",
        otp: "123456",
        deviceName: "Pixel 8",
      })
    ).rejects.toMatchObject({
      name: "ApiClientError",
      code: "VALIDATION_ERROR",
      status: 400,
      requestId: "req_abc123",
      details: [{ path: "otp", message: "Invalid OTP" }],
    });
  });

  it("handles network failures, timeouts, abort cancellation, and malformed non-JSON responses", async () => {
    // Network failure
    const netClient = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      fetchImpl: () => Promise.reject(new TypeError("Failed to fetch")),
    });
    await expect(netClient.health.live()).rejects.toMatchObject({ code: "NETWORK_ERROR" });

    // Timeout
    const timeoutClient = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      timeoutMs: 25,
      fetchImpl: (_url, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            reject(new DOMException("Aborted", "AbortError"));
          });
        }),
    });
    await expect(timeoutClient.health.live()).rejects.toMatchObject({ code: "TIMEOUT_ERROR" });

    // Explicit caller AbortSignal cancellation
    const controller = new AbortController();
    controller.abort();
    await expect(netClient.health.live({ signal: controller.signal })).rejects.toMatchObject({
      code: "ABORTED_ERROR",
    });

    // Malformed non-JSON body
    const badJsonClient = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      fetchImpl: () =>
        Promise.resolve(
          new Response("<html>502 Bad Gateway</html>", {
            status: 502,
            headers: { "Content-Type": "text/html" },
          })
        ),
    });
    await expect(badJsonClient.health.live()).rejects.toMatchObject({
      code: "MALFORMED_RESPONSE_ERROR",
      status: 502,
    });
  });

  it("coordinates concurrent 401 refresh requests via single-flight mutex without rotation races (Mobile SecureStore)", async () => {
    let storedRefresh: string | null = "refresh_old_1";
    const secureStore: SecureTokenStore = {
      getRefreshToken: () => Promise.resolve(storedRefresh),
      setRefreshToken: (tok) => {
        storedRefresh = tok;
        return Promise.resolve();
      },
      clearRefreshToken: () => {
        storedRefresh = null;
        return Promise.resolve();
      },
    };

    const adapter = new MobileTokenAuthAdapter(secureStore);
    adapter.setAccessToken("expired_jwt");

    let refreshCount = 0;
    const fetchMock = vi.fn<FetchLike>((url, init) => {
      const headers = init?.headers as Record<string, string>;
      expect(init?.credentials).toBe("omit");
      expect(headers["x-client-platform"]).toBe("mobile");

      if (url.endsWith("/auth/refresh")) {
        refreshCount += 1;
        return Promise.resolve(
          jsonResponse(200, {
            accessToken: "fresh_jwt_2",
            expiresInSeconds: 900,
            refreshToken: "refresh_new_2",
            user: { id: "u1", email: "u@example.com", displayName: null },
          })
        );
      }

      if (headers["Authorization"] === "Bearer expired_jwt") {
        return Promise.resolve(
          jsonResponse(401, {
            error: {
              code: "INVALID_ACCESS_TOKEN",
              message: "Expired",
              requestId: "req_exp",
            },
          })
        );
      }

      expect(headers["Authorization"]).toBe("Bearer fresh_jwt_2");
      return Promise.resolve(
        jsonResponse(200, {
          deltas: [],
          nextCursor: 0,
          hasMore: false,
        })
      );
    });

    const client = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      authAdapter: adapter,
      fetchImpl: fetchMock,
    });

    // Fire 4 concurrent protected requests while access token is expired
    const results = await Promise.all([
      client.sync.pull({ cursor: 0 }),
      client.sync.pull({ cursor: 0 }),
      client.sync.pull({ cursor: 0 }),
      client.sync.pull({ cursor: 0 }),
    ]);

    expect(results).toHaveLength(4);
    expect(refreshCount).toBe(1); // Single-flight guarantee!
    expect(storedRefresh).toBe("refresh_new_2");
  });

  it("uses credentials: 'include' and never sends refreshToken in JSON on WebCookieAuthAdapter", async () => {
    const adapter = new WebCookieAuthAdapter();
    adapter.setAccessToken("expired_web_jwt");

    const fetchMock = vi.fn<FetchLike>((url, init) => {
      const headers = init?.headers as Record<string, string>;
      expect(init?.credentials).toBe("include");
      expect(headers["x-client-platform"]).toBe("web");

      if (url.endsWith("/auth/refresh")) {
        expect(init?.body).toBe("{}");
        return Promise.resolve(
          jsonResponse(401, {
            error: {
              code: "SESSION_REVOKED",
              message: "Revoked",
              requestId: "req_rev",
            },
          })
        );
      }

      return Promise.resolve(
        jsonResponse(401, {
          error: {
            code: "INVALID_ACCESS_TOKEN",
            message: "Expired",
            requestId: "req_401",
          },
        })
      );
    });

    const client = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      authAdapter: adapter,
      fetchImpl: fetchMock,
    });

    await expect(client.auth.me()).rejects.toBeInstanceOf(ApiClientError);
    // Access token cleared cleanly after 401 refresh failure
    expect(adapter.getAccessToken()).toBeNull();
  });

  it("supports GuestAuthAdapter without touching auth storage", async () => {
    const guest = new GuestAuthAdapter();
    expect(guest.getAccessToken()).toBeNull();
    expect(await guest.buildRefreshBody()).toBeNull();

    const client = new NiyyahraApiClient({
      baseUrl: "https://api.niyyahra.test",
      authAdapter: guest,
      fetchImpl: (_url, init) => {
        expect(init?.credentials).toBe("omit");
        return Promise.resolve(
          jsonResponse(200, {
            manifestVersion: "empty",
            generatedAt: "2026-12-06T12:00:00Z",
            packs: [],
          })
        );
      },
    });

    const manifest = await client.content.getManifest();
    expect(manifest.packs).toEqual([]);
  });
});
