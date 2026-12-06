import { Body, Controller, Get, HttpCode, HttpStatus, Post, Query, UseGuards } from "@nestjs/common";
import { createZodDto } from "nestjs-zod";
import { SyncPullQuerySchema, SyncPushRequestSchema } from "@niyyahra/validation";
import type { AuthenticatedUser } from "../auth/auth.service.js";
import { CurrentUser } from "../auth/current-user.decorator.js";
import { UserJwtGuard } from "../auth/user-jwt.guard.js";
import { SyncService } from "./sync.service.js";

class SyncPushBodyDto extends createZodDto(SyncPushRequestSchema) {}
class SyncPullQueryDto extends createZodDto(SyncPullQuerySchema) {}

@Controller()
@UseGuards(UserJwtGuard)
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post("sync/push")
  @HttpCode(HttpStatus.OK)
  async push(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: SyncPushBodyDto
  ) {
    return this.syncService.pushMutations(user.userId, body);
  }

  @Get("sync/pull")
  async pull(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: SyncPullQueryDto
  ) {
    return this.syncService.pullDeltas(user.userId, query);
  }

  @Get("account/export")
  async exportAccount(@CurrentUser() user: AuthenticatedUser) {
    return this.syncService.exportAccountData(user.userId);
  }
}
