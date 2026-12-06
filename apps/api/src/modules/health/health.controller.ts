import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import { DbService } from "../../db/db.service.js";

@SkipThrottle()
@Controller("health")
export class HealthController {
  constructor(private readonly dbService: DbService) {}

  @Get("live")
  live(): { readonly status: "ok"; readonly service: "niyyahra-api" } {
    return { status: "ok", service: "niyyahra-api" };
  }

  @Get("ready")
  async ready(): Promise<{
    readonly status: "ready";
    readonly database: "connected";
    readonly timestamp: string;
  }> {
    try {
      await this.dbService.ping();
      return {
        status: "ready",
        database: "connected",
        timestamp: new Date().toISOString(),
      };
    } catch {
      throw new ServiceUnavailableException({
        code: "DATABASE_UNAVAILABLE",
        message: "Database readiness probe failed.",
      });
    }
  }
}
