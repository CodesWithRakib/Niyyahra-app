import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { eq } from "drizzle-orm";
import type { Request } from "express";
import { jwtVerify, SignJWT } from "jose";
import type { CmsRole } from "@niyyahra/validation";
import { EnvService } from "../../config/env.js";
import { DbService } from "../../db/db.service.js";
import { cmsUsers } from "../../db/schema.js";

export interface AuthenticatedCmsUser {
  readonly cmsUserId: string;
  readonly email: string;
  readonly role: CmsRole;
}

export interface CmsAuthenticatedRequest extends Request {
  cmsUser?: AuthenticatedCmsUser;
}

const ADMIN_JWT_AUDIENCE = "niyyahra-admin";
const ADMIN_JWT_ISSUER = "niyyahra-api";
export const CMS_ROLES_METADATA_KEY = "cms_roles";

export const CmsRoles = (...roles: CmsRole[]): MethodDecorator & ClassDecorator =>
  SetMetadata(CMS_ROLES_METADATA_KEY, roles);

@Injectable()
export class CmsAuthService {
  private readonly adminSecretBytes: Uint8Array;

  constructor(
    private readonly dbService: DbService,
    envService: EnvService
  ) {
    this.adminSecretBytes = new TextEncoder().encode(envService.adminJwtSecret);
  }

  hashPassword(password: string): string {
    const salt = randomBytes(16).toString("hex");
    const derived = scryptSync(password, salt, 32).toString("hex");
    return `${salt}:${derived}`;
  }

  private verifyPassword(password: string, stored: string): boolean {
    const [salt, expectedHex] = stored.split(":");
    if (!salt || !expectedHex) return false;
    const actual = scryptSync(password, salt, 32);
    const expected = Buffer.from(expectedHex, "hex");
    if (actual.length !== expected.length) return false;
    return timingSafeEqual(actual, expected);
  }

  async login(emailInput: string, password: string): Promise<{
    readonly accessToken: string;
    readonly user: AuthenticatedCmsUser;
  }> {
    const email = emailInput.trim().toLowerCase();
    const [staff] = await this.dbService.db
      .select()
      .from(cmsUsers)
      .where(eq(cmsUsers.email, email))
      .limit(1);

    if (!staff || !staff.isActive || !this.verifyPassword(password, staff.passwordHash)) {
      throw new UnauthorizedException({
        code: "CMS_INVALID_CREDENTIALS",
        message: "Invalid CMS credentials.",
      });
    }

    const user: AuthenticatedCmsUser = {
      cmsUserId: staff.id,
      email: staff.email,
      role: staff.role as CmsRole,
    };

    const accessToken = await new SignJWT({
      email: user.email,
      role: user.role,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(user.cmsUserId)
      .setAudience(ADMIN_JWT_AUDIENCE)
      .setIssuer(ADMIN_JWT_ISSUER)
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(this.adminSecretBytes);

    return { accessToken, user };
  }

  async verifyAdminJwt(token: string): Promise<AuthenticatedCmsUser> {
    try {
      const { payload } = await jwtVerify(token, this.adminSecretBytes, {
        audience: ADMIN_JWT_AUDIENCE,
        issuer: ADMIN_JWT_ISSUER,
      });

      const sub = payload.sub;
      const email = payload["email"];
      const role = payload["role"];
      if (
        typeof sub !== "string" ||
        typeof email !== "string" ||
        (role !== "ADMIN" && role !== "SCHOLAR_REVIEWER" && role !== "CONTENT_EDITOR")
      ) {
        throw new UnauthorizedException({
          code: "CMS_UNAUTHORIZED",
          message: "Invalid CMS token claims.",
        });
      }

      const [staff] = await this.dbService.db
        .select({ id: cmsUsers.id, isActive: cmsUsers.isActive, role: cmsUsers.role })
        .from(cmsUsers)
        .where(eq(cmsUsers.id, sub))
        .limit(1);

      if (!staff || !staff.isActive) {
        throw new UnauthorizedException({
          code: "CMS_ACCOUNT_DISABLED",
          message: "CMS account is inactive.",
        });
      }

      return { cmsUserId: sub, email, role: staff.role as CmsRole };
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
      throw new UnauthorizedException({
        code: "CMS_UNAUTHORIZED",
        message: "Admin token is invalid or expired.",
      });
    }
  }
}

@Injectable()
export class CmsJwtGuard implements CanActivate {
  constructor(private readonly cmsAuthService: CmsAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<CmsAuthenticatedRequest>();
    const authHeader = req.header("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedException({
        code: "CMS_UNAUTHORIZED",
        message: "Missing CMS bearer token.",
      });
    }
    const token = authHeader.slice("Bearer ".length).trim();
    req.cmsUser = await this.cmsAuthService.verifyAdminJwt(token);
    return true;
  }
}

@Injectable()
export class CmsRolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<CmsRole[] | undefined>(
      CMS_ROLES_METADATA_KEY,
      [context.getHandler(), context.getClass()]
    );
    if (!required || required.length === 0) {
      return true;
    }
    const req = context.switchToHttp().getRequest<CmsAuthenticatedRequest>();
    if (!req.cmsUser || !required.includes(req.cmsUser.role)) {
      throw new ForbiddenException({
        code: "CMS_FORBIDDEN",
        message: "Insufficient CMS role permissions for this operation.",
      });
    }
    return true;
  }
}
