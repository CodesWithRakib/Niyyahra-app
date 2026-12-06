import {
  createHash,
  randomBytes,
  randomInt,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { jwtVerify, SignJWT } from "jose";
import type { GoogleOAuthDto, GoogleOAuthPkceStartDto } from "@niyyahra/validation";
import { EnvService } from "../../config/env.js";
import { DbService } from "../../db/db.service.js";
import {
  emailOtpChallenges,
  oauthPkceStates,
  refreshTokens,
  users,
} from "../../db/schema.js";
import { GoogleOAuthVerifier } from "./google-oauth.verifier.js";
import { MailerService } from "./mailer.service.js";

export interface AuthenticatedUser {
  readonly userId: string;
  readonly email: string;
  readonly role: "USER";
}

export interface AuthTokenResponse {
  readonly accessToken: string;
  readonly expiresInSeconds: number;
  readonly refreshToken?: string;
  readonly user: {
    readonly id: string;
    readonly email: string;
    readonly displayName: string | null;
  };
}

export const REFRESH_COOKIE_NAME = "niyyahra_refresh_token";
const USER_JWT_AUDIENCE = "niyyahra-user";
const USER_JWT_ISSUER = "niyyahra-api";
const OTP_TTL_MS = 10 * 60 * 1000;
const PKCE_TTL_MS = 10 * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly accessSecretBytes: Uint8Array;

  constructor(
    private readonly dbService: DbService,
    private readonly envService: EnvService,
    private readonly mailerService: MailerService,
    private readonly googleVerifier: GoogleOAuthVerifier
  ) {
    this.accessSecretBytes = new TextEncoder().encode(
      envService.get("JWT_ACCESS_SECRET")
    );
  }

  private hashOpaqueToken(rawToken: string): string {
    return createHash("sha256").update(rawToken).digest("hex");
  }

  private hashOtp(otp: string, saltHex?: string): string {
    const salt = saltHex ?? randomBytes(16).toString("hex");
    const derived = scryptSync(otp, salt, 32).toString("hex");
    return `${salt}:${derived}`;
  }

  private verifyOtpHash(otp: string, storedHash: string): boolean {
    const [salt, expectedHex] = storedHash.split(":");
    if (!salt || !expectedHex) {
      return false;
    }
    const actualBuf = scryptSync(otp, salt, 32);
    const expectedBuf = Buffer.from(expectedHex, "hex");
    if (actualBuf.length !== expectedBuf.length) {
      return false;
    }
    return timingSafeEqual(actualBuf, expectedBuf);
  }

  async requestEmailOtp(emailInput: string): Promise<{ readonly sent: true }> {
    const email = emailInput.trim().toLowerCase();
    const oneMinuteAgo = new Date(Date.now() - 60_000);

    const recent = await this.dbService.db
      .select({ id: emailOtpChallenges.id })
      .from(emailOtpChallenges)
      .where(
        and(
          eq(emailOtpChallenges.email, email),
          gt(emailOtpChallenges.createdAt, oneMinuteAgo)
        )
      );

    if (recent.length >= 3) {
      throw new HttpException(
        {
          code: "OTP_RATE_LIMITED",
          message: "Too many OTP requests. Please wait a minute before retrying.",
        },
        HttpStatus.TOO_MANY_REQUESTS
      );
    }

    const otp = String(randomInt(100_000, 1_000_000));
    const otpHash = this.hashOtp(otp);
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.dbService.db.insert(emailOtpChallenges).values({
      email,
      otpHash,
      expiresAt,
      attempts: 0,
      maxAttempts: 5,
    });

    await this.mailerService.sendOtpEmail(email, otp);
    return { sent: true };
  }

  async verifyEmailOtp(
    emailInput: string,
    otp: string,
    deviceName: string
  ): Promise<{ readonly tokens: AuthTokenResponse; readonly rawRefreshToken: string }> {
    const email = emailInput.trim().toLowerCase();
    const now = new Date();

    const txResult = await this.dbService.db.transaction(async (tx) => {
      const [challenge] = await tx
        .select()
        .from(emailOtpChallenges)
        .where(
          and(
            eq(emailOtpChallenges.email, email),
            isNull(emailOtpChallenges.consumedAt),
            gt(emailOtpChallenges.expiresAt, now)
          )
        )
        .orderBy(desc(emailOtpChallenges.createdAt))
        .limit(1);

      if (!challenge) {
        return { outcome: "INVALID" as const };
      }

      if (challenge.attempts >= challenge.maxAttempts) {
        return { outcome: "LOCKED" as const };
      }

      const isMatch = this.verifyOtpHash(otp, challenge.otpHash);
      if (!isMatch) {
        await tx
          .update(emailOtpChallenges)
          .set({ attempts: challenge.attempts + 1 })
          .where(eq(emailOtpChallenges.id, challenge.id));

        return { outcome: "INVALID" as const };
      }

      await tx
        .update(emailOtpChallenges)
        .set({ consumedAt: now })
        .where(eq(emailOtpChallenges.id, challenge.id));

      const userRow = await this.upsertUserByEmailTx(tx, email, null, null);
      return { outcome: "VERIFIED" as const, userRow };
    });

    if (txResult.outcome === "LOCKED") {
      throw new UnauthorizedException({
        code: "OTP_LOCKED",
        message: "Maximum verification attempts exceeded. Request a new code.",
      });
    }

    if (txResult.outcome !== "VERIFIED") {
      throw new UnauthorizedException({
        code: "OTP_INVALID_OR_EXPIRED",
        message: "Verification code is invalid or expired.",
      });
    }

    return this.issueSessionTokens(txResult.userRow, deviceName);
  }

  async startGooglePkce(
    dto: GoogleOAuthPkceStartDto
  ): Promise<{ readonly state: string; readonly authorizationUrl: string }> {
    const clientId = this.envService.get("GOOGLE_CLIENT_ID");
    if (!clientId) {
      throw new HttpException(
        {
          code: "GOOGLE_OAUTH_NOT_CONFIGURED",
          message: "Google OAuth is not configured on this server.",
        },
        HttpStatus.SERVICE_UNAVAILABLE
      );
    }

    if (!this.googleVerifier.isAllowedRedirectUri(dto.redirectUri)) {
      throw new BadRequestException({
        code: "INVALID_REDIRECT_URI",
        message: "Redirect URI is not in the configured allowlist.",
      });
    }

    const rawState = randomBytes(24).toString("base64url");
    const stateHash = this.hashOtpSimple(rawState);

    await this.dbService.db.insert(oauthPkceStates).values({
      stateHash,
      codeChallenge: dto.codeChallenge,
      redirectUri: dto.redirectUri,
      expiresAt: new Date(Date.now() + PKCE_TTL_MS),
    });

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: dto.redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state: rawState,
      code_challenge: dto.codeChallenge,
      code_challenge_method: "S256",
    });

    return {
      state: rawState,
      authorizationUrl: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    };
  }

  private hashOtpSimple(raw: string): string {
    return this.hashOpaqueToken(raw);
  }

  async authenticateWithGoogle(
    dto: GoogleOAuthDto
  ): Promise<{ readonly tokens: AuthTokenResponse; readonly rawRefreshToken: string }> {
    let rawIdToken: string;

    if (dto.idToken) {
      rawIdToken = dto.idToken;
    } else if (dto.code && dto.state && dto.codeVerifier && dto.redirectUri) {
      if (!this.googleVerifier.isAllowedRedirectUri(dto.redirectUri)) {
        throw new BadRequestException({
          code: "INVALID_REDIRECT_URI",
          message: "Redirect URI is not in the configured allowlist.",
        });
      }

      const now = new Date();
      const stateHash = this.hashOpaqueToken(dto.state);
      const challengeExpected = this.googleVerifier.computeS256Challenge(dto.codeVerifier);

      await this.dbService.db.transaction(async (tx) => {
        const [pkceRow] = await tx
          .select()
          .from(oauthPkceStates)
          .where(
            and(
              eq(oauthPkceStates.stateHash, stateHash),
              isNull(oauthPkceStates.consumedAt),
              gt(oauthPkceStates.expiresAt, now)
            )
          )
          .limit(1);

        if (
          !pkceRow ||
          pkceRow.redirectUri !== dto.redirectUri ||
          pkceRow.codeChallenge !== challengeExpected
        ) {
          throw new UnauthorizedException({
            code: "OAUTH_PKCE_INVALID",
            message: "OAuth state or PKCE verifier validation failed.",
          });
        }

        await tx
          .update(oauthPkceStates)
          .set({ consumedAt: now })
          .where(eq(oauthPkceStates.id, pkceRow.id));
      });

      rawIdToken = await this.googleVerifier.exchangeCodeForIdToken(
        dto.code,
        dto.codeVerifier,
        dto.redirectUri
      );
    } else {
      throw new BadRequestException({
        code: "INVALID_GOOGLE_PAYLOAD",
        message: "Missing Google token or PKCE parameters.",
      });
    }

    const identity = await this.googleVerifier.verifyIdToken(rawIdToken);

    const userRow = await this.dbService.db.transaction(async (tx) =>
      this.upsertUserByEmailTx(tx, identity.email, identity.sub, identity.name)
    );

    return this.issueSessionTokens(userRow, dto.deviceName);
  }

  private async upsertUserByEmailTx(
    tx: Parameters<Parameters<DbService["db"]["transaction"]>[0]>[0],
    email: string,
    googleSub: string | null,
    displayName: string | null
  ): Promise<typeof users.$inferSelect> {
    const [existingByEmail] = await tx
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existingByEmail) {
      if (existingByEmail.deletedAt) {
        throw new UnauthorizedException({
          code: "ACCOUNT_DELETED",
          message: "This account has been deleted.",
        });
      }

      if (googleSub && existingByEmail.googleSub && existingByEmail.googleSub !== googleSub) {
        throw new ConflictException({
          code: "ACCOUNT_LINK_CONFLICT",
          message: "Email is linked to a different Google subject.",
        });
      }

      if (googleSub && !existingByEmail.googleSub) {
        const [updated] = await tx
          .update(users)
          .set({
            googleSub,
            displayName: existingByEmail.displayName ?? displayName,
            updatedAt: new Date(),
          })
          .where(eq(users.id, existingByEmail.id))
          .returning();
        if (updated) return updated;
      }

      return existingByEmail;
    }

    if (googleSub) {
      const [existingBySub] = await tx
        .select()
        .from(users)
        .where(eq(users.googleSub, googleSub))
        .limit(1);
      if (existingBySub) {
        if (existingBySub.deletedAt) {
          throw new UnauthorizedException({
            code: "ACCOUNT_DELETED",
            message: "This account has been deleted.",
          });
        }
        return existingBySub;
      }
    }

    const [created] = await tx
      .insert(users)
      .values({
        email,
        googleSub,
        displayName,
        role: "USER",
      })
      .returning();

    if (!created) {
      throw new Error("Failed to insert user record");
    }
    return created;
  }

  private async issueSessionTokens(
    userRow: typeof users.$inferSelect,
    deviceName: string,
    existingFamilyId?: string
  ): Promise<{ readonly tokens: AuthTokenResponse; readonly rawRefreshToken: string }> {
    const rawRefreshToken = randomBytes(32).toString("base64url");
    const tokenHash = this.hashOpaqueToken(rawRefreshToken);
    const familyId = existingFamilyId ?? crypto.randomUUID();
    const ttlDays = this.envService.get("REFRESH_TOKEN_TTL_DAYS");
    const expiresAt = new Date(Date.now() + ttlDays * 24 * 60 * 60 * 1000);

    await this.dbService.db.insert(refreshTokens).values({
      userId: userRow.id,
      familyId,
      tokenHash,
      deviceName,
      expiresAt,
    });

    const accessToken = await this.signAccessJwt({
      userId: userRow.id,
      email: userRow.email,
      role: "USER",
    });

    return {
      rawRefreshToken,
      tokens: {
        accessToken,
        expiresInSeconds: 900,
        user: {
          id: userRow.id,
          email: userRow.email,
          displayName: userRow.displayName,
        },
      },
    };
  }

  async rotateRefreshToken(
    rawRefreshToken: string
  ): Promise<{ readonly tokens: AuthTokenResponse; readonly rawRefreshToken: string }> {
    const tokenHash = this.hashOpaqueToken(rawRefreshToken);
    const now = new Date();

    const result = await this.dbService.db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(refreshTokens)
        .where(eq(refreshTokens.tokenHash, tokenHash))
        .limit(1);

      if (!existing) {
        return { outcome: "INVALID" as const };
      }

      // Reuse detection: commit family revocation before throwing outside transaction
      if (existing.usedAt !== null || existing.revokedAt !== null) {
        await tx
          .update(refreshTokens)
          .set({ revokedAt: now })
          .where(
            and(
              eq(refreshTokens.userId, existing.userId),
              eq(refreshTokens.familyId, existing.familyId),
              isNull(refreshTokens.revokedAt)
            )
          );

        return { outcome: "REUSE_DETECTED" as const };
      }

      if (existing.expiresAt <= now) {
        return { outcome: "EXPIRED" as const };
      }

      const [userRow] = await tx
        .select()
        .from(users)
        .where(eq(users.id, existing.userId))
        .limit(1);

      if (!userRow || userRow.deletedAt !== null) {
        return { outcome: "ACCOUNT_DELETED" as const };
      }

      await tx
        .update(refreshTokens)
        .set({ usedAt: now })
        .where(eq(refreshTokens.id, existing.id));

      return {
        outcome: "OK" as const,
        userRow,
        familyId: existing.familyId,
        deviceName: existing.deviceName,
      };
    });

    if (result.outcome === "REUSE_DETECTED") {
      throw new UnauthorizedException({
        code: "SESSION_REVOKED",
        message: "Session token reuse detected. Please sign in again.",
      });
    }
    if (result.outcome === "EXPIRED") {
      throw new UnauthorizedException({
        code: "REFRESH_TOKEN_EXPIRED",
        message: "Session expired. Please sign in again.",
      });
    }
    if (result.outcome === "ACCOUNT_DELETED") {
      throw new UnauthorizedException({
        code: "ACCOUNT_DELETED",
        message: "Account is no longer active.",
      });
    }
    if (result.outcome !== "OK") {
      throw new UnauthorizedException({
        code: "REFRESH_TOKEN_INVALID",
        message: "Session token is invalid.",
      });
    }

    return this.issueSessionTokens(result.userRow, result.deviceName, result.familyId);
  }

  async logoutByRefreshToken(userId: string, rawRefreshToken?: string): Promise<void> {
    const now = new Date();
    if (!rawRefreshToken) {
      await this.dbService.db
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)));
      return;
    }

    const tokenHash = this.hashOpaqueToken(rawRefreshToken);
    const [existing] = await this.dbService.db
      .select()
      .from(refreshTokens)
      .where(and(eq(refreshTokens.tokenHash, tokenHash), eq(refreshTokens.userId, userId)))
      .limit(1);

    if (existing) {
      await this.dbService.db
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(
          and(
            eq(refreshTokens.userId, userId),
            eq(refreshTokens.familyId, existing.familyId),
            isNull(refreshTokens.revokedAt)
          )
        );
    }
  }

  async listActiveSessions(userId: string): Promise<
    Array<{
      readonly id: string;
      readonly deviceName: string;
      readonly createdAt: string;
      readonly expiresAt: string;
    }>
  > {
    const now = new Date();
    const rows = await this.dbService.db
      .select({
        id: refreshTokens.id,
        deviceName: refreshTokens.deviceName,
        createdAt: refreshTokens.createdAt,
        expiresAt: refreshTokens.expiresAt,
      })
      .from(refreshTokens)
      .where(
        and(
          eq(refreshTokens.userId, userId),
          isNull(refreshTokens.usedAt),
          isNull(refreshTokens.revokedAt),
          gt(refreshTokens.expiresAt, now)
        )
      )
      .orderBy(desc(refreshTokens.createdAt));

    return rows.map((r) => ({
      id: r.id,
      deviceName: r.deviceName,
      createdAt: r.createdAt.toISOString(),
      expiresAt: r.expiresAt.toISOString(),
    }));
  }

  async deleteAccount(userId: string): Promise<{ readonly deleted: true; readonly hardPurgeAfter: string }> {
    const now = new Date();
    const hardPurgeAfter = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    await this.dbService.db.transaction(async (tx) => {
      await tx
        .update(users)
        .set({
          deletedAt: now,
          hardPurgeAfter,
          updatedAt: now,
        })
        .where(eq(users.id, userId));

      await tx
        .update(refreshTokens)
        .set({ revokedAt: now })
        .where(and(eq(refreshTokens.userId, userId), isNull(refreshTokens.revokedAt)));
    });

    return { deleted: true, hardPurgeAfter: hardPurgeAfter.toISOString() };
  }

  async signAccessJwt(user: AuthenticatedUser): Promise<string> {
    return new SignJWT({
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.userId)
      .setAudience(USER_JWT_AUDIENCE)
      .setIssuer(USER_JWT_ISSUER)
      .setIssuedAt()
      .setExpirationTime(this.envService.get("JWT_ACCESS_TTL"))
      .sign(this.accessSecretBytes);
  }

  async verifyAccessJwt(token: string): Promise<AuthenticatedUser> {
    try {
      const { payload } = await jwtVerify(token, this.accessSecretBytes, {
        audience: USER_JWT_AUDIENCE,
        issuer: USER_JWT_ISSUER,
      });

      const sub = payload.sub;
      const email = payload["email"];
      if (typeof sub !== "string" || typeof email !== "string") {
        throw new UnauthorizedException({
          code: "INVALID_ACCESS_TOKEN",
          message: "Access token claims are invalid.",
        });
      }

      const [userRow] = await this.dbService.db
        .select({ id: users.id, deletedAt: users.deletedAt })
        .from(users)
        .where(eq(users.id, sub))
        .limit(1);

      if (!userRow || userRow.deletedAt !== null) {
        throw new UnauthorizedException({
          code: "ACCOUNT_DELETED",
          message: "Account is deleted or inactive.",
        });
      }

      return { userId: sub, email, role: "USER" };
    } catch (err) {
      if (err instanceof UnauthorizedException) {
        throw err;
      }
      throw new UnauthorizedException({
        code: "INVALID_ACCESS_TOKEN",
        message: "Access token is invalid or expired.",
      });
    }
  }
}
