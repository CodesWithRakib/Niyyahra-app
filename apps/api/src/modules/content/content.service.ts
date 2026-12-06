import { Injectable, NotFoundException } from "@nestjs/common";
import { and, desc, eq, lte } from "drizzle-orm";
import type { ContentManifest, ContentQueryDto } from "@niyyahra/validation";
import { EnvService } from "../../config/env.js";
import { DbService } from "../../db/db.service.js";
import { contentPacks } from "../../db/schema.js";

@Injectable()
export class ContentService {
  constructor(
    private readonly dbService: DbService,
    private readonly envService: EnvService
  ) {}

  private publishedConditions(extra?: { domain?: string | undefined; locale?: string | undefined }) {
    const now = new Date();
    return and(
      eq(contentPacks.status, "PUBLISHED"),
      eq(contentPacks.licenseCleared, true),
      lte(contentPacks.publishedAt, now),
      ...(extra?.domain ? [eq(contentPacks.domain, extra.domain)] : []),
      ...(extra?.locale ? [eq(contentPacks.locale, extra.locale)] : [])
    );
  }

  async getPublicManifest(): Promise<ContentManifest> {
    const rows = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(this.publishedConditions())
      .orderBy(desc(contentPacks.publishedAt));

    const cdnBase = this.envService.get("PUBLIC_CDN_BASE_URL").replace(/\/+$/, "");

    return {
      manifestVersion: rows[0]?.publishedAt?.toISOString() ?? "empty",
      generatedAt: new Date().toISOString(),
      packs: rows.map((row) => ({
        id: row.slug,
        domain: row.domain as ContentManifest["packs"][number]["domain"],
        locale: row.locale as ContentManifest["packs"][number]["locale"],
        version: row.version,
        url: `${cdnBase}/${row.slug}/${row.version}`,
        sha256: row.bundleSha256 ?? "0".repeat(64),
        sizeBytes: row.bundleSizeBytes ?? 1,
      })),
    };
  }

  async getPublishedBundle(slug: string, version: string) {
    const [pack] = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(
        and(
          this.publishedConditions(),
          eq(contentPacks.slug, slug),
          eq(contentPacks.version, version)
        )
      )
      .limit(1);

    if (!pack) {
      throw new NotFoundException({
        code: "CONTENT_BUNDLE_NOT_FOUND",
        message: "Published content bundle not found.",
      });
    }

    return {
      slug: pack.slug,
      domain: pack.domain,
      locale: pack.locale,
      version: pack.version,
      sourceName: pack.sourceName,
      licenseType: pack.licenseType,
      translatorOrAuthor: pack.translatorOrAuthor,
      sha256: pack.bundleSha256,
      payload: pack.payloadJson,
    };
  }

  async getPublishedItems(query: ContentQueryDto) {
    const packs = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(
        this.publishedConditions({
          domain: query.domain,
          locale: query.locale,
        })
      )
      .orderBy(desc(contentPacks.publishedAt));

    const flattened: Array<Record<string, unknown>> = [];
    for (const pack of packs) {
      const items = pack.payloadJson["items"];
      if (Array.isArray(items)) {
        for (const item of items) {
          if (typeof item === "object" && item !== null) {
            flattened.push({
              packSlug: pack.slug,
              packVersion: pack.version,
              domain: pack.domain,
              locale: pack.locale,
              sourceName: pack.sourceName,
              licenseType: pack.licenseType,
              translatorOrAuthor: pack.translatorOrAuthor,
              ...(item as Record<string, unknown>),
            });
          }
        }
      }
    }

    const total = flattened.length;
    const start = (query.page - 1) * query.limit;
    const paged = flattened.slice(start, start + query.limit);

    return {
      page: query.page,
      limit: query.limit,
      total,
      items: paged,
    };
  }

  async getTafsirForAyah(
    surahId: number,
    ayahNumber: number,
    edition?: string
  ) {
    const packs = await this.dbService.db
      .select()
      .from(contentPacks)
      .where(
        and(
          this.publishedConditions({ domain: "tafsir" }),
          ...(edition ? [eq(contentPacks.slug, edition)] : [])
        )
      )
      .orderBy(desc(contentPacks.publishedAt));

    for (const pack of packs) {
      const items = pack.payloadJson["items"];
      if (!Array.isArray(items)) continue;

      const match = items.find((entry) => {
        if (typeof entry !== "object" || entry === null) return false;
        const rec = entry as Record<string, unknown>;
        return rec["surahId"] === surahId && rec["ayahNumber"] === ayahNumber;
      }) as Record<string, unknown> | undefined;

      if (match) {
        return {
          surahId,
          ayahNumber,
          edition: pack.slug,
          version: pack.version,
          sourceName: pack.sourceName,
          scholarOrAuthor: pack.translatorOrAuthor,
          licenseType: pack.licenseType,
          text: typeof match["text"] === "string" ? match["text"] : "",
        };
      }
    }

    throw new NotFoundException({
      code: "TAFSIR_ENTRY_NOT_FOUND",
      message: "Tafsir commentary for this Ayah is not available in published packs.",
    });
  }
}
