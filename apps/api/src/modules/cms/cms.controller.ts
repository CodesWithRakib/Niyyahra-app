import {
  Body,
  Controller,
  createParamDecorator,
  type ExecutionContext,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { createZodDto } from "nestjs-zod";
import {
  CmsLoginSchema,
  CreateCmsPackSchema,
  PublishCmsPackSchema,
  ReviewCmsPackSchema,
  UpdateCmsPackSchema,
} from "@niyyahra/validation";
import {
  type AuthenticatedCmsUser,
  type CmsAuthenticatedRequest,
  CmsAuthService,
  CmsJwtGuard,
  CmsRoles,
  CmsRolesGuard,
} from "./cms-auth.service.js";
import { CmsService } from "./cms.service.js";

const CurrentCmsUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedCmsUser => {
    const req = ctx.switchToHttp().getRequest<CmsAuthenticatedRequest>();
    if (!req.cmsUser) {
      throw new Error("CurrentCmsUser used without CmsJwtGuard");
    }
    return req.cmsUser;
  }
);

class CmsLoginBodyDto extends createZodDto(CmsLoginSchema) {}
class CreatePackBodyDto extends createZodDto(CreateCmsPackSchema) {}
class UpdatePackBodyDto extends createZodDto(UpdateCmsPackSchema) {}
class ReviewPackBodyDto extends createZodDto(ReviewCmsPackSchema) {}
class PublishPackBodyDto extends createZodDto(PublishCmsPackSchema) {}

@Controller("admin")
export class CmsController {
  constructor(
    private readonly cmsAuthService: CmsAuthService,
    private readonly cmsService: CmsService
  ) {}

  @Post("auth/login")
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: CmsLoginBodyDto): Promise<{
    readonly accessToken: string;
    readonly user: AuthenticatedCmsUser;
  }> {
    return this.cmsAuthService.login(body.email, body.password);
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("CONTENT_EDITOR", "SCHOLAR_REVIEWER", "ADMIN")
  @Get("packs")
  async listPacks(
    @Query("status") status?: string,
    @Query("domain") domain?: string,
    @Query("locale") locale?: string
  ) {
    return this.cmsService.listPacks({ status, domain, locale });
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("CONTENT_EDITOR", "ADMIN")
  @Post("packs")
  async createPack(
    @Body() body: CreatePackBodyDto,
    @CurrentCmsUser() actor: AuthenticatedCmsUser
  ) {
    return this.cmsService.createPack(body, actor);
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("CONTENT_EDITOR", "ADMIN")
  @Patch("packs/:id")
  async updatePack(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: UpdatePackBodyDto,
    @CurrentCmsUser() actor: AuthenticatedCmsUser
  ) {
    return this.cmsService.updateDraftPack(id, body, actor);
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("CONTENT_EDITOR", "ADMIN")
  @Post("packs/:id/submit-review")
  @HttpCode(HttpStatus.OK)
  async submitReview(
    @Param("id", ParseUUIDPipe) id: string,
    @CurrentCmsUser() actor: AuthenticatedCmsUser
  ) {
    return this.cmsService.submitForReview(id, actor);
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("SCHOLAR_REVIEWER")
  @Post("packs/:id/approve")
  @HttpCode(HttpStatus.OK)
  async reviewPack(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: ReviewPackBodyDto,
    @CurrentCmsUser() reviewer: AuthenticatedCmsUser
  ) {
    return this.cmsService.reviewPack(id, body, reviewer);
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("ADMIN")
  @Post("packs/:id/publish")
  @HttpCode(HttpStatus.OK)
  async publishPack(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() body: PublishPackBodyDto,
    @CurrentCmsUser() publisher: AuthenticatedCmsUser
  ) {
    return this.cmsService.publishPack(id, body, publisher);
  }

  @UseGuards(CmsJwtGuard, CmsRolesGuard)
  @CmsRoles("CONTENT_EDITOR", "SCHOLAR_REVIEWER", "ADMIN")
  @Get("packs/:id/audit")
  async getAudit(@Param("id", ParseUUIDPipe) id: string) {
    return this.cmsService.getPackAudit(id);
  }
}
