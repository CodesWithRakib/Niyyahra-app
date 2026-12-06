import { Controller, Get, Header, Param, ParseIntPipe, Query } from "@nestjs/common";
import { createZodDto } from "nestjs-zod";
import { ContentQuerySchema } from "@niyyahra/validation";
import { ContentService } from "./content.service.js";

class ContentQueryBodyDto extends createZodDto(ContentQuerySchema) {}

@Controller("content")
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get("manifest")
  async getManifest() {
    return this.contentService.getPublicManifest();
  }

  @Get("bundles/:slug/:version")
  @Header("Cache-Control", "public, max-age=31536000, immutable")
  async getBundle(
    @Param("slug") slug: string,
    @Param("version") version: string
  ) {
    return this.contentService.getPublishedBundle(slug, version);
  }

  @Get("items")
  async getItems(@Query() query: ContentQueryBodyDto) {
    return this.contentService.getPublishedItems(query);
  }

  @Get("tafsir/:surahId/:ayahNumber")
  async getTafsir(
    @Param("surahId", ParseIntPipe) surahId: number,
    @Param("ayahNumber", ParseIntPipe) ayahNumber: number,
    @Query("edition") edition?: string
  ) {
    return this.contentService.getTafsirForAyah(surahId, ayahNumber, edition);
  }
}
