import { Module } from "@nestjs/common";
import { CmsAuthService, CmsJwtGuard, CmsRolesGuard } from "./cms-auth.service.js";
import { CmsController } from "./cms.controller.js";
import { CmsService } from "./cms.service.js";

@Module({
  controllers: [CmsController],
  providers: [CmsAuthService, CmsJwtGuard, CmsRolesGuard, CmsService],
  exports: [CmsAuthService],
})
export class CmsModule {}
