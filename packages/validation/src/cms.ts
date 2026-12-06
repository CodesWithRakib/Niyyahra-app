import { z } from "zod";
import { AyahNumberSchema, LocaleSchema, SurahIdSchema } from "./common.js";

export const ContentPackDomainSchema = z.enum([
  "quran",
  "tafsir",
  "dua",
  "dhikr",
  "hadith",
  "reflection",
]);
export type ContentPackDomain = z.infer<typeof ContentPackDomainSchema>;

export const ContentPackStatusSchema = z.enum([
  "DRAFT",
  "TECH_VALIDATED",
  "SCHOLAR_REVIEW",
  "APPROVED",
  "PUBLISHED",
]);
export type ContentPackStatus = z.infer<typeof ContentPackStatusSchema>;

export const QuranPackEntrySchema = z.object({
  surahId: SurahIdSchema,
  ayahNumber: AyahNumberSchema,
  text: z.string().trim().min(1),
});

export const QuranPackValidationSchema = z.object({
  version: z.string().trim().min(1),
  locale: LocaleSchema,
  sourceName: z.string().trim().min(2),
  licenseType: z.string().trim().min(2),
  translatorOrAuthor: z.string().trim().min(2),
  surahCount: z.literal(114),
  ayahs: z.array(QuranPackEntrySchema).length(6236, "Quran pack must contain exactly 6,236 Ayahs"),
});
export type QuranPackValidation = z.infer<typeof QuranPackValidationSchema>;

export const DuaItemSchema = z.object({
  id: z.string().min(1).max(120),
  categoryId: z.string().min(1).max(80),
  titleEn: z.string().trim().min(1),
  titleBn: z.string().trim().min(1),
  arabicText: z.string().trim().min(1),
  transliteration: z.string().trim().min(1).nullable().default(null),
  translationEn: z.string().trim().min(1),
  translationBn: z.string().trim().min(1),
  referenceText: z.string().trim().min(2, "Dua citation reference is mandatory"),
  repeatCount: z.number().int().min(1).max(1000).default(1),
});
export type DuaItem = z.infer<typeof DuaItemSchema>;

export const HadithItemSchema = z.object({
  id: z.string().min(1).max(120),
  collectionId: z.string().min(1).max(80),
  collectionName: z.string().trim().min(2),
  referenceCode: z.string().trim().min(2, "Hadith book/number reference is mandatory"),
  narrator: z.string().trim().min(2),
  arabicText: z.string().trim().min(1).nullable().default(null),
  translationEn: z.string().trim().min(1),
  translationBn: z.string().trim().min(1),
  grading: z.string().trim().min(1).nullable().default(null),
  gradingSource: z.string().trim().min(1).nullable().default(null),
});
export type HadithItem = z.infer<typeof HadithItemSchema>;

export const DhikrItemSchema = z.object({
  id: z.string().min(1).max(120),
  category: z.string().trim().min(1),
  arabicText: z.string().trim().min(1),
  transliteration: z.string().trim().min(1).nullable().default(null),
  translationEn: z.string().trim().min(1),
  translationBn: z.string().trim().min(1),
  recommendedCount: z.number().int().min(1).max(9999),
  referenceText: z.string().trim().min(2, "Dhikr citation reference is mandatory"),
});
export type DhikrItem = z.infer<typeof DhikrItemSchema>;

export const ContentManifestPackSchema = z.object({
  id: z.string().min(1),
  domain: ContentPackDomainSchema,
  locale: LocaleSchema,
  version: z.string().min(1),
  url: z.url(),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  sizeBytes: z.number().int().positive(),
});

export const ContentManifestSchema = z.object({
  manifestVersion: z.string().min(1),
  generatedAt: z.iso.datetime({ offset: true }),
  packs: z.array(ContentManifestPackSchema),
});
export type ContentManifest = z.infer<typeof ContentManifestSchema>;

export const CmsRoleSchema = z.enum([
  "CONTENT_EDITOR",
  "SCHOLAR_REVIEWER",
  "ADMIN",
]);
export type CmsRole = z.infer<typeof CmsRoleSchema>;

export const CmsLoginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(10).max(128),
});
export type CmsLoginDto = z.infer<typeof CmsLoginSchema>;

export const CreateCmsPackSchema = z.object({
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens")
    .min(2)
    .max(80),
  domain: ContentPackDomainSchema,
  locale: LocaleSchema,
  version: z.string().trim().min(1).max(32),
  sourceName: z.string().trim().min(2).max(200),
  licenseType: z.string().trim().min(2).max(120),
  licenseCleared: z.boolean().default(false),
  translatorOrAuthor: z.string().trim().min(2).max(200),
  scheduledPublishAt: z.iso.datetime({ offset: true }).nullable().optional(),
  payloadJson: z.record(z.string(), z.unknown()),
});
export type CreateCmsPackDto = z.infer<typeof CreateCmsPackSchema>;

export const UpdateCmsPackSchema = CreateCmsPackSchema.partial().omit({
  slug: true,
  version: true,
  domain: true,
});
export type UpdateCmsPackDto = z.infer<typeof UpdateCmsPackSchema>;

export const ReviewCmsPackSchema = z.object({
  decision: z.enum(["APPROVE", "REQUEST_CHANGES"]),
  reviewNotes: z.string().trim().min(2).max(2000),
});
export type ReviewCmsPackDto = z.infer<typeof ReviewCmsPackSchema>;

export const PublishCmsPackSchema = z.object({
  scheduledPublishAt: z.iso.datetime({ offset: true }).nullable().optional(),
});
export type PublishCmsPackDto = z.infer<typeof PublishCmsPackSchema>;

export const ContentQuerySchema = z.object({
  domain: ContentPackDomainSchema.optional(),
  locale: LocaleSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type ContentQueryDto = z.infer<typeof ContentQuerySchema>;
