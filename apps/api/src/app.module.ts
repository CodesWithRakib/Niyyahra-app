import { type MiddlewareConsumer, Module, type NestModule } from "@nestjs/common";
import { APP_GUARD, APP_PIPE } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { ZodValidationPipe } from "nestjs-zod";
import { LoggerModule } from "./common/logger.module.js";
import { RequestIdMiddleware } from "./common/request-id.middleware.js";
import { ConfigModule } from "./config/config.module.js";
import { DbModule } from "./db/db.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { CmsModule } from "./modules/cms/cms.module.js";
import { ContentModule } from "./modules/content/content.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { SyncModule } from "./modules/sync/sync.module.js";

@Module({
  imports: [
    ConfigModule,
    LoggerModule,
    DbModule,
    ThrottlerModule.forRoot([
      {
        name: "default",
        ttl: 60_000,
        limit: 120,
      },
    ]),
    HealthModule,
    AuthModule,
    CmsModule,
    ContentModule,
    SyncModule,
  ],
  providers: [
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes("*path");
  }
}
