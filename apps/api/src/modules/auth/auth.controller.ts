import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import { createZodDto } from "nestjs-zod";
import {
  EmailOtpRequestSchema,
  EmailOtpVerifySchema,
  GoogleOAuthPkceStartSchema,
  GoogleOAuthSchema,
  RefreshTokenBodySchema,
} from "@niyyahra/validation";
import { EnvService } from "../../config/env.js";
import {
  type AuthenticatedUser,
  AuthService,
  type AuthTokenResponse,
  REFRESH_COOKIE_NAME,
} from "./auth.service.js";
import { CurrentUser } from "./current-user.decorator.js";
import { UserJwtGuard } from "./user-jwt.guard.js";

class RequestOtpDto extends createZodDto(EmailOtpRequestSchema) {}
class VerifyOtpDto extends createZodDto(EmailOtpVerifySchema) {}
class GoogleAuthBodyDto extends createZodDto(GoogleOAuthSchema) {}
class GooglePkceStartBodyDto extends createZodDto(GoogleOAuthPkceStartSchema) {}
class RefreshBodyDto extends createZodDto(RefreshTokenBodySchema) {}

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly envService: EnvService
  ) {}

  private isWebClient(req: Request): boolean {
    const platform = req.header("x-client-platform");
    if (platform === "web") return true;
    if (platform === "mobile") return false;
    const cookies = req.cookies as Record<string, unknown> | undefined;
    return typeof cookies?.[REFRESH_COOKIE_NAME] === "string";
  }

  private setRefreshCookie(res: Response, rawRefreshToken: string): void {
    const maxAgeMs =
      this.envService.get("REFRESH_TOKEN_TTL_DAYS") * 24 * 60 * 60 * 1000;
    res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, {
      httpOnly: true,
      secure: this.envService.get("COOKIE_SECURE"),
      sameSite: "lax",
      path: "/api/v1/auth",
      maxAge: maxAgeMs,
    });
  }

  private clearRefreshCookie(res: Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: this.envService.get("COOKIE_SECURE"),
      sameSite: "lax",
      path: "/api/v1/auth",
    });
  }

  private respondWithSession(
    req: Request,
    res: Response,
    session: { readonly tokens: AuthTokenResponse; readonly rawRefreshToken: string }
  ): AuthTokenResponse {
    if (this.isWebClient(req)) {
      this.setRefreshCookie(res, session.rawRefreshToken);
      return session.tokens;
    }
    return {
      ...session.tokens,
      refreshToken: session.rawRefreshToken,
    };
  }

  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post("email/request-otp")
  @HttpCode(HttpStatus.OK)
  async requestOtp(@Body() body: RequestOtpDto): Promise<{ readonly sent: true }> {
    return this.authService.requestEmailOtp(body.email);
  }

  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @Post("email/verify")
  @HttpCode(HttpStatus.OK)
  async verifyOtp(
    @Body() body: VerifyOtpDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<AuthTokenResponse> {
    const session = await this.authService.verifyEmailOtp(
      body.email,
      body.otp,
      body.deviceName
    );
    return this.respondWithSession(req, res, session);
  }

  @Post("google/start")
  @HttpCode(HttpStatus.OK)
  async startGooglePkce(
    @Body() body: GooglePkceStartBodyDto
  ): Promise<{ readonly state: string; readonly authorizationUrl: string }> {
    return this.authService.startGooglePkce(body);
  }

  @Throttle({ default: { limit: 15, ttl: 60_000 } })
  @Post("google")
  @HttpCode(HttpStatus.OK)
  async googleLogin(
    @Body() body: GoogleAuthBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<AuthTokenResponse> {
    const session = await this.authService.authenticateWithGoogle(body);
    return this.respondWithSession(req, res, session);
  }

  @Post("refresh")
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Body() body: RefreshBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<AuthTokenResponse> {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const cookieToken =
      typeof cookies?.[REFRESH_COOKIE_NAME] === "string"
        ? cookies[REFRESH_COOKIE_NAME]
        : undefined;
    const rawRefreshToken = body.refreshToken ?? cookieToken;

    if (!rawRefreshToken) {
      throw new UnauthorizedException({
        code: "REFRESH_TOKEN_MISSING",
        message: "Refresh token is required.",
      });
    }

    const session = await this.authService.rotateRefreshToken(rawRefreshToken);
    return this.respondWithSession(req, res, session);
  }

  @UseGuards(UserJwtGuard)
  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: RefreshBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response
  ): Promise<{ readonly loggedOut: true }> {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const cookieToken =
      typeof cookies?.[REFRESH_COOKIE_NAME] === "string"
        ? cookies[REFRESH_COOKIE_NAME]
        : undefined;
    await this.authService.logoutByRefreshToken(
      user.userId,
      body.refreshToken ?? cookieToken
    );
    this.clearRefreshCookie(res);
    return { loggedOut: true };
  }

  @UseGuards(UserJwtGuard)
  @Get("me")
  async me(@CurrentUser() user: AuthenticatedUser): Promise<{
    readonly user: AuthenticatedUser;
    readonly sessions: Awaited<ReturnType<AuthService["listActiveSessions"]>>;
  }> {
    const sessions = await this.authService.listActiveSessions(user.userId);
    return { user, sessions };
  }
}
