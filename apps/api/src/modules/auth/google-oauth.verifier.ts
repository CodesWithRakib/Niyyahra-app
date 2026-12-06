import { createHash } from "node:crypto";
import { Injectable, ServiceUnavailableException, UnauthorizedException } from "@nestjs/common";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { EnvService } from "../../config/env.js";

export interface VerifiedGoogleIdentity {
  readonly sub: string;
  readonly email: string;
  readonly emailVerified: boolean;
  readonly name: string | null;
}

const GOOGLE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs")
);

@Injectable()
export class GoogleOAuthVerifier {
  constructor(private readonly envService: EnvService) {}

  /**
   * Computes PKCE S256 challenge (`BASE64URL(SHA256(codeVerifier))`).
   */
  computeS256Challenge(codeVerifier: string): string {
    return createHash("sha256").update(codeVerifier).digest("base64url");
  }

  isAllowedRedirectUri(redirectUri: string): boolean {
    const allowedWebOrigins = this.envService
      .get("WEB_APP_URL")
      .split(",")
      .map((o) => o.trim().replace(/\/+$/, ""))
      .filter(Boolean);

    if (redirectUri.startsWith("niyyahra://auth/callback")) {
      return true;
    }

    return allowedWebOrigins.some(
      (origin) =>
        redirectUri === `${origin}/auth/google/callback` ||
        redirectUri.startsWith(`${origin}/auth/google/callback?`)
    );
  }

  async exchangeCodeForIdToken(
    code: string,
    codeVerifier: string,
    redirectUri: string
  ): Promise<string> {
    const clientId = this.envService.get("GOOGLE_CLIENT_ID");
    const clientSecret = this.envService.get("GOOGLE_CLIENT_SECRET");
    if (!clientId || !clientSecret) {
      throw new ServiceUnavailableException({
        code: "GOOGLE_OAUTH_NOT_CONFIGURED",
        message: "Google OAuth credentials are not configured on this server.",
      });
    }

    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      code_verifier: codeVerifier,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
    });

    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
    });

    if (!response.ok) {
      throw new UnauthorizedException({
        code: "GOOGLE_CODE_EXCHANGE_FAILED",
        message: "Unable to exchange Google authorization code.",
      });
    }

    const json = (await response.json()) as { id_token?: unknown };
    if (typeof json.id_token !== "string") {
      throw new UnauthorizedException({
        code: "GOOGLE_ID_TOKEN_MISSING",
        message: "Google response did not contain an ID token.",
      });
    }

    return json.id_token;
  }

  async verifyIdToken(idToken: string): Promise<VerifiedGoogleIdentity> {
    const clientId = this.envService.get("GOOGLE_CLIENT_ID");
    if (!clientId) {
      throw new ServiceUnavailableException({
        code: "GOOGLE_OAUTH_NOT_CONFIGURED",
        message: "Google OAuth client ID is not configured on this server.",
      });
    }

    try {
      const { payload } = await jwtVerify(idToken, GOOGLE_JWKS, {
        audience: clientId,
        issuer: ["https://accounts.google.com", "accounts.google.com"],
      });

      const sub = payload.sub;
      const email = payload["email"];
      const emailVerified = payload["email_verified"];
      const name = payload["name"];

      if (
        typeof sub !== "string" ||
        typeof email !== "string" ||
        emailVerified !== true
      ) {
        throw new UnauthorizedException({
          code: "GOOGLE_CLAIMS_INVALID",
          message: "Google ID token lacks a verified email claim.",
        });
      }

      return {
        sub,
        email: email.trim().toLowerCase(),
        emailVerified: true,
        name: typeof name === "string" ? name : null,
      };
    } catch (err) {
      if (err instanceof UnauthorizedException || err instanceof ServiceUnavailableException) {
        throw err;
      }
      throw new UnauthorizedException({
        code: "GOOGLE_TOKEN_INVALID",
        message: "Invalid or expired Google ID token.",
      });
    }
  }
}
