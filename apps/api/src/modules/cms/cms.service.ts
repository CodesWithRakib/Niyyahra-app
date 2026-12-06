import { createHash } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { and, desc, eq } from "drizzle-orm";
import {
  type ContentPackDomain,
  type CreateCmsPackDto,
  DhikrItemSchema,
  DuaItemSchema,
  HadithItemSchema,
  type PublishCmsPackDto,
  QuranPackValidationSchema,
  type ReviewCmsPackDto,
  type UpdateCmsPackDto,
} from "@niyyahra/validation";
import { z } from "zod";
import { DbService } from "../../db/db.service.js";
import { cmsAuditLogs, contentPacks } from "../../db/schema.js";
import type { AuthenticatedCmsUser } from "./cms-auth.service.js";

const TafsirEntrySchema = z.object({
  surahId: z.number().int().min(1).max(114),
  ayahNumber: z.number().int().min(1).max(286),
  text: z.string().trim().min(1),
});

const ReflectionEntrySchema = z.object({
  id: z.string().min(1),
  dateIso: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  arabicText: z.string().trim().min(1),
  translation: z.string().trim().min(1),
  referenceText: z.string().trim().min(2),
});

@Injectable()
export class CmsService {
  constructor(private readonly dbService: DbService) {}

  private validatePackPayload(pack: typeof contentPacks.$inferSelect): void {
    if (!pack.licenseCleared) {
      throw new BadRequestException({
        code: "LICENSE_NOT_CLEARED",
        message: "Religious content pack cannot be submitted until licenseCleared is true.",
      });
    }

    const domain = pack.domain as ContentPackDomain;
    const payload = pack.payloadJson;

    if (domain === "quran") {
      const result = QuranPackValidationSchema.safeParse({
        version: pack.version,
        locale: pack.locale,
        sourceName: pack.sourceName,
        licenseType: pack.licenseType,
        translatorOrAuthor: pack.translatorOrAuthor,
        ...payload,
      });
      if (!result.success) {
        throw new BadRequestException({
          code: "CONTENT_INTEGRITY_FAILED",
          message: "Quran pack failed integrity validation (114 Surahs / 6,236 Ayahs required).",
          details: result.error.issues.map((i) => ({
            path: i.path.join("."),
            message: i.message,
          })),
        });
      }
      return;
    }

    const itemsRaw = payload["items"];
    if (!Array.isArray(itemsRaw) || itemsRaw.length === 0) {
      throw new BadRequestException({
        code: "CONTENT_INTEGRITY_FAILED",
        message: "Content pack payloadJson.items must be a non-empty array.",
      });
    }

    const itemSchema =
      domain === "dua"
        ? DuaItemSchema
        : domain === "hadith"
          ? HadithItemSchema
          : domain === "dhikr"
            ? DhikrItemSchema
            : domain === "tafsir"
              ? TafsirEntrySchema
              : ReflectionEntrySchema;

    const listResult = z.array(itemSchema).min(1).safeParse(itemsRaw);
    if (!listResult.success) {
      throw new BadRequestException({
        code: "CONTENT_INTEGRITY_FAILED",
        message: `Content pack items failed ${domain} schema/citation validation.`,
        details: listResult.error.issues.map((i) => ({
          path: `items.${i.path.join(".")}`,
          message: i.message,
        })),
      });
    }
  }

  async createPack(
    dto: CreateCmsPackDto,
    actor: AuthenticatedCmsUser
  ): Promise<typeof contentPacks.$inferSelect> {
    const existing = await this.dbService.db
      .select({ id: contentPacks.id })
      .from(contentPacks)
      .where(and(eq(contentPacks.slug, dto.slug), eq(contentPacks.version, dto.version)))
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictException({
        code: "PACK_VERSION_EXISTS",
        message: "A content pack with this slug and version already exists.",
      });
    }

    return this.dbService.db.transaction(async (tx) => {
      const [created] = await tx
        .insert(contentPacks)
        .values({
          slug: dto.slug,
          domain: dto.domain,
          locale: dto.locale,
          version: dto.version,
          sourceName: dto.sourceName,
          licenseType: dto.licenseType,
          licenseCleared: dto.licenseCleared,
          translatorOrAuthor: dto.translatorOrAuthor,
          status: "DRAFT",
          payloadJson: dto.payloadJson,
          scheduledPublishAt: dto.scheduledPublishAt
            ? new Date(dto.scheduledPublishAt)
            : null,
          createdByCmsUserId: actor.cmsUserId,
        })
        .returning();

      if (!created) throw new Error("Failed to insert content pack");

      await tx.insert(cmsAuditLogs).values({
        packId: created.id,
        actorCmsUserId: actor.cmsUserId,
        action: "CREATE_DRAFT",
        fromStatus: null,
        toStatus: "DRAFT",
        note: `Created draft ${dto.slug}@${dto.version}`,
      });

      return created;
    });
  }

  async updateDraftPack(
    packId: string,
    dto: UpdateCmsPackDto,
    actor: AuthenticatedCmsUser
  ): Promise<typeof contentPacks.$inferSelect> {
    const [pack] = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(eq(contentPacks.id, packId))
      .limit(1);

    if (!pack) {
      throw new NotFoundException({ code: "PACK_NOT_FOUND", message: "Content pack not found." });
    }
    if (pack.status !== "DRAFT") {
      throw new ConflictException({
        code: "PACK_IMMUTABLE",
        message: `Only DRAFT packs can be edited (current status: ${pack.status}).`,
      });
    }

    return this.dbService.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(contentPacks)
        .set({
          ...(dto.locale !== undefined ? { locale: dto.locale } : {}),
          ...(dto.sourceName !== undefined ? { sourceName: dto.sourceName } : {}),
          ...(dto.licenseType !== undefined ? { licenseType: dto.licenseType } : {}),
          ...(dto.licenseCleared !== undefined ? { licenseCleared: dto.licenseCleared } : {}),
          ...(dto.translatorOrAuthor !== undefined
            ? { translatorOrAuthor: dto.translatorOrAuthor }
            : {}),
          ...(dto.payloadJson !== undefined ? { payloadJson: dto.payloadJson } : {}),
          ...(dto.scheduledPublishAt !== undefined
            ? {
                scheduledPublishAt: dto.scheduledPublishAt
                  ? new Date(dto.scheduledPublishAt)
                  : null,
              }
            : {}),
          updatedAt: new Date(),
        })
        .where(eq(contentPacks.id, packId))
        .returning();

      if (!updated) throw new Error("Failed to update pack");

      await tx.insert(cmsAuditLogs).values({
        packId,
        actorCmsUserId: actor.cmsUserId,
        action: "UPDATE_DRAFT",
        fromStatus: pack.status,
        toStatus: pack.status,
      });

      return updated;
    });
  }

  async submitForReview(
    packId: string,
    actor: AuthenticatedCmsUser
  ): Promise<typeof contentPacks.$inferSelect> {
    const [pack] = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(eq(contentPacks.id, packId))
      .limit(1);

    if (!pack) {
      throw new NotFoundException({ code: "PACK_NOT_FOUND", message: "Content pack not found." });
    }
    if (pack.status !== "DRAFT") {
      throw new ConflictException({
        code: "INVALID_WORKFLOW_TRANSITION",
        message: `Only DRAFT packs can be submitted for review (current: ${pack.status}).`,
      });
    }

    this.validatePackPayload(pack);

    return this.dbService.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(contentPacks)
        .set({ status: "SCHOLAR_REVIEW", updatedAt: new Date() })
        .where(eq(contentPacks.id, packId))
        .returning();

      if (!updated) throw new Error("Failed to transition pack");

      await tx.insert(cmsAuditLogs).values({
        packId,
        actorCmsUserId: actor.cmsUserId,
        action: "SUBMIT_FOR_SCHOLAR_REVIEW",
        fromStatus: "DRAFT",
        toStatus: "SCHOLAR_REVIEW",
        note: "Passed automated Zod/citation/license technical validation.",
      });

      return updated;
    });
  }

  async reviewPack(
    packId: string,
    dto: ReviewCmsPackDto,
    reviewer: AuthenticatedCmsUser
  ): Promise<typeof contentPacks.$inferSelect> {
    const [pack] = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(eq(contentPacks.id, packId))
      .limit(1);

    if (!pack) {
      throw new NotFoundException({ code: "PACK_NOT_FOUND", message: "Content pack not found." });
    }
    if (pack.status !== "SCHOLAR_REVIEW") {
      throw new ConflictException({
        code: "INVALID_WORKFLOW_TRANSITION",
        message: `Pack must be in SCHOLAR_REVIEW to be reviewed (current: ${pack.status}).`,
      });
    }

    // Strict separation of duties: author cannot self-approve their own submission
    if (pack.createdByCmsUserId === reviewer.cmsUserId && dto.decision === "APPROVE") {
      throw new ForbiddenException({
        code: "SELF_APPROVAL_FORBIDDEN",
        message: "Submitter cannot self-approve their own religious content pack.",
      });
    }

    const nextStatus = dto.decision === "APPROVE" ? "APPROVED" : "DRAFT";

    return this.dbService.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(contentPacks)
        .set({
          status: nextStatus,
          reviewedByCmsUserId: dto.decision === "APPROVE" ? reviewer.cmsUserId : null,
          reviewNotes: dto.reviewNotes,
          updatedAt: new Date(),
        })
        .where(eq(contentPacks.id, packId))
        .returning();

      if (!updated) throw new Error("Failed to review pack");

      await tx.insert(cmsAuditLogs).values({
        packId,
        actorCmsUserId: reviewer.cmsUserId,
        action: dto.decision === "APPROVE" ? "SCHOLAR_APPROVE" : "SCHOLAR_REQUEST_CHANGES",
        fromStatus: "SCHOLAR_REVIEW",
        toStatus: nextStatus,
        note: dto.reviewNotes,
      });

      return updated;
    });
  }

  async publishPack(
    packId: string,
    dto: PublishCmsPackDto,
    publisher: AuthenticatedCmsUser
  ): Promise<typeof contentPacks.$inferSelect> {
    const [pack] = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(eq(contentPacks.id, packId))
      .limit(1);

    if (!pack) {
      throw new NotFoundException({ code: "PACK_NOT_FOUND", message: "Content pack not found." });
    }

    if (
      pack.status !== "APPROVED" ||
      !pack.reviewedByCmsUserId ||
      !pack.licenseCleared
    ) {
      throw new ConflictException({
        code: "PUBLISH_PREREQUISITES_UNMET",
        message:
          "Only scholar-APPROVED and license-cleared content packs can be published.",
      });
    }

    const serializedBundle = JSON.stringify({
      slug: pack.slug,
      domain: pack.domain,
      locale: pack.locale,
      version: pack.version,
      sourceName: pack.sourceName,
      licenseType: pack.licenseType,
      translatorOrAuthor: pack.translatorOrAuthor,
      payload: pack.payloadJson,
    });
    const bundleSha256 = createHash("sha256").update(serializedBundle).digest("hex");
    const bundleSizeBytes = Buffer.byteLength(serializedBundle, "utf8");

    const scheduledAt = dto.scheduledPublishAt
      ? new Date(dto.scheduledPublishAt)
      : pack.scheduledPublishAt;
    const effectivePublishedAt = scheduledAt ?? new Date();

    return this.dbService.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(contentPacks)
        .set({
          status: "PUBLISHED",
          bundleSha256,
          bundleSizeBytes,
          publishedByCmsUserId: publisher.cmsUserId,
          scheduledPublishAt: scheduledAt,
          publishedAt: effectivePublishedAt,
          updatedAt: new Date(),
        })
        .where(eq(contentPacks.id, packId))
        .returning();

      if (!updated) throw new Error("Failed to publish pack");

      await tx.insert(cmsAuditLogs).values({
        packId,
        actorCmsUserId: publisher.cmsUserId,
        action: "PUBLISH_BUNDLE",
        fromStatus: "APPROVED",
        toStatus: "PUBLISHED",
        note: `sha256=${bundleSha256}, size=${String(bundleSizeBytes)}`,
      });

      return updated;
    });
  }

  async listPacks(filters: {
    readonly status?: string | undefined;
    readonly domain?: string | undefined;
    readonly locale?: string | undefined;
  }): Promise<Array<typeof contentPacks.$inferSelect>> {
    const conditions = [
      ...(filters.status ? [eq(contentPacks.status, filters.status)] : []),
      ...(filters.domain ? [eq(contentPacks.domain, filters.domain)] : []),
      ...(filters.locale ? [eq(contentPacks.locale, filters.locale)] : []),
    ];

    return this.dbService.db
      .select()
      .from(contentPacks)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(contentPacks.updatedAt));
  }

  async getPackAudit(packId: string): Promise<Array<typeof cmsAuditLogs.$inferSelect>> {
    return this.dbService.db
      .select()
      .from(cmsAuditLogs)
      .where(eq(cmsAuditLogs.packId, packId))
      .orderBy(desc(cmsAuditLogs.createdAt));
  }
}
