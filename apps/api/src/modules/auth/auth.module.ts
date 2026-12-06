import { Module } from "@nestjs/common";
import { AccountController } from "./account.controller.js";
import { AuthController } from "./auth.controller.js";
import { AuthService } from "./auth.service.js";
import { GoogleOAuthVerifier } from "./google-oauth.verifier.js";
import { MailerService } from "./mailer.service.js";
import { UserJwtGuard } from "./user-jwt.guard.js";

@Module({
  controllers: [AuthController, AccountController],
  providers: [AuthService, MailerService, GoogleOAuthVerifier, UserJwtGuard],
  exports: [AuthService, UserJwtGuard],
})
export class AuthModule {}
