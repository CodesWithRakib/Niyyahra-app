import { Body, Controller, Delete, HttpCode, HttpStatus, Res, UseGuards } from "@nestjs/common";
import type { Response } from "express";
import { createZodDto } from "nestjs-zod";
import { AccountDeleteConfirmSchema } from "@niyyahra/validation";
import { EnvService } from "../../config/env.js";
import {
  type AuthenticatedUser,
  AuthService,
  REFRESH_COOKIE_NAME,
} from "./auth.service.js";
import { CurrentUser } from "./current-user.decorator.js";
import { UserJwtGuard } from "./user-jwt.guard.js";

class DeleteAccountDto extends createZodDto(AccountDeleteConfirmSchema) {}

@Controller("account")
@UseGuards(UserJwtGuard)
export class AccountController {
  constructor(
    private readonly authService: AuthService,
    private readonly envService: EnvService
  ) {}

  @Delete()
  @HttpCode(HttpStatus.OK)
  async deleteAccount(
    @CurrentUser() user: AuthenticatedUser,
    @Body() _body: DeleteAccountDto,
    @Res({ passthrough: true }) res: Response
  ): Promise<{ readonly deleted: true; readonly hardPurgeAfter: string }> {
    const result = await this.authService.deleteAccount(user.userId);
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: this.envService.get("COOKIE_SECURE"),
      sameSite: "lax",
      path: "/api/v1/auth",
    });
    return result;
  }
}
