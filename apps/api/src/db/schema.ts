import {
  bigint,
  boolean,
  index,
  integer,
  jsonb,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// Global monotonic cursor sequence shared across all synced user tables
export const syncServerSeq = pgSequence("sync_server_seq", {
  startWith: 1,
  increment: 1,
});

// ============================================================================
// 1. END-USER IDENTITY & AUTHENTICATION
// ============================================================================

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    googleSub: text("google_sub"),
    displayName: text("display_name"),
    role: text("role").notNull().default("USER"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    hardPurgeAfter: timestamp("hard_purge_after", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("users_email_unique_idx").on(t.email),
    uniqueIndex("users_google_sub_unique_idx").on(t.googleSub),
  ]
);

export const emailOtpChallenges = pgTable(
  "email_otp_challenges",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    otpHash: text("otp_hash").notNull(),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(5),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("email_otp_email_created_idx").on(t.email, t.createdAt)]
);

export const oauthPkceStates = pgTable(
  "oauth_pkce_states",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    stateHash: text("state_hash").notNull(),
    codeChallenge: text("code_challenge").notNull(),
    redirectUri: text("redirect_uri").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    consumedAt: timestamp("consumed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("oauth_pkce_state_hash_idx").on(t.stateHash)]
);

export const refreshTokens = pgTable(
  "refresh_tokens",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    familyId: uuid("family_id").notNull(),
    tokenHash: text("token_hash").notNull(),
    deviceName: text("device_name").notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("refresh_tokens_hash_idx").on(t.tokenHash),
    index("refresh_tokens_user_family_idx").on(t.userId, t.familyId),
  ]
);

// ============================================================================
// 2. SYNCED USER WORSHIP & PERSONAL DATA
// ============================================================================

export const syncAppliedMutations = pgTable(
  "sync_applied_mutations",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mutationId: uuid("mutation_id").notNull(),
    deviceId: text("device_id").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
    appliedAt: timestamp("applied_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("sync_applied_user_mutation_idx").on(t.userId, t.mutationId)]
);

export const userPreferences = pgTable(
  "user_preferences",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [index("user_prefs_seq_idx").on(t.userId, t.serverSeq)]
);

export const prayerLogs = pgTable(
  "prayer_logs",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dateIso: text("date_iso").notNull(),
    prayer: text("prayer").notNull(),
    status: text("status").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("prayer_logs_user_date_prayer_idx").on(t.userId, t.dateIso, t.prayer),
    index("prayer_logs_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

export const qazaEvents = pgTable(
  "qaza_events",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    prayer: text("prayer").notNull(),
    delta: integer("delta").notNull(),
    reason: text("reason").notNull(),
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [index("qaza_events_user_seq_idx").on(t.userId, t.serverSeq)]
);

export const quranBookmarks = pgTable(
  "quran_bookmarks",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    surahId: integer("surah_id").notNull(),
    ayahNumber: integer("ayah_number").notNull(),
    tagColor: text("tag_color").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("quran_bookmarks_user_ayah_idx").on(t.userId, t.surahId, t.ayahNumber),
    index("quran_bookmarks_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

export const quranNotes = pgTable(
  "quran_notes",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    surahId: integer("surah_id").notNull(),
    ayahNumber: integer("ayah_number").notNull(),
    bodyText: text("body_text").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("quran_notes_user_ayah_idx").on(t.userId, t.surahId, t.ayahNumber),
    index("quran_notes_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

export const quranSurahProgress = pgTable(
  "quran_surah_progress",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    surahId: integer("surah_id").notNull(),
    readRanges: jsonb("read_ranges").$type<Array<[number, number]>>().notNull(),
    lastAyah: integer("last_ayah").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("quran_progress_user_surah_idx").on(t.userId, t.surahId),
    index("quran_progress_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

export const routines = pgTable(
  "routines",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    anchor: text("anchor").notNull(),
    daysMask: integer("days_mask").notNull(),
    isActive: boolean("is_active").notNull(),
    sortOrder: integer("sort_order").notNull(),
    itemsJson: jsonb("items_json").$type<Array<Record<string, unknown>>>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [index("routines_user_seq_idx").on(t.userId, t.serverSeq)]
);

export const amalLogs = pgTable(
  "amal_logs",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dateIso: text("date_iso").notNull(),
    routineItemId: uuid("routine_item_id").notNull(),
    completed: boolean("completed").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("amal_logs_user_date_item_idx").on(t.userId, t.dateIso, t.routineItemId),
    index("amal_logs_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

export const khatamPlans = pgTable(
  "khatam_plans",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    startDate: text("start_date").notNull(),
    targetDate: text("target_date").notNull(),
    unitType: text("unit_type").notNull(),
    startUnit: integer("start_unit").notNull(),
    status: text("status").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [index("khatam_plans_user_seq_idx").on(t.userId, t.serverSeq)]
);

export const ramadanDayLogs = pgTable(
  "ramadan_day_logs",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    hijriYear: integer("hijri_year").notNull(),
    dayNum: integer("day_num").notNull(),
    fastStatus: text("fast_status").notNull(),
    taraweeh: boolean("taraweeh").notNull(),
    charity: boolean("charity").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("ramadan_logs_user_year_day_idx").on(t.userId, t.hijriYear, t.dayNum),
    index("ramadan_logs_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

export const zakatSnapshots = pgTable(
  "zakat_snapshots",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    inputJson: jsonb("input_json").$type<Record<string, unknown>>().notNull(),
    nisabThresholdMinor: bigint("nisab_threshold_minor", { mode: "number" }).notNull(),
    netWealthMinor: bigint("net_wealth_minor", { mode: "number" }).notNull(),
    zakatDueMinor: bigint("zakat_due_minor", { mode: "number" }).notNull(),
    hijriYear: integer("hijri_year"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [index("zakat_snapshots_user_seq_idx").on(t.userId, t.serverSeq)]
);

export const userFavorites = pgTable(
  "user_favorites",
  {
    id: uuid("id").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    targetType: text("target_type").notNull(),
    targetId: text("target_id").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    serverSeq: bigint("server_seq", { mode: "number" }).notNull(),
  },
  (t) => [
    uniqueIndex("user_favorites_user_target_idx").on(t.userId, t.targetType, t.targetId),
    index("user_favorites_user_seq_idx").on(t.userId, t.serverSeq),
  ]
);

// ============================================================================
// 3. ISOLATED INTERNAL ADMIN CMS & VERSIONED RELIGIOUS CONTENT
// ============================================================================

export const cmsUsers = pgTable(
  "cms_users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: text("email").notNull(),
    displayName: text("display_name").notNull(),
    role: text("role").notNull(), // ADMIN | SCHOLAR_REVIEWER | CONTENT_EDITOR
    passwordHash: text("password_hash").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("cms_users_email_idx").on(t.email)]
);

export const contentPacks = pgTable(
  "content_packs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    domain: text("domain").notNull(), // quran | tafsir | dua | dhikr | hadith | reflection
    locale: text("locale").notNull(), // en | bn | ar
    version: text("version").notNull(),
    sourceName: text("source_name").notNull(),
    licenseType: text("license_type").notNull(),
    licenseCleared: boolean("license_cleared").notNull().default(false),
    translatorOrAuthor: text("translator_or_author").notNull(),
    status: text("status").notNull().default("DRAFT"), // DRAFT -> TECH_VALIDATED -> SCHOLAR_REVIEW -> APPROVED -> PUBLISHED
    payloadJson: jsonb("payload_json").$type<Record<string, unknown>>().notNull(),
    bundleSha256: text("bundle_sha256"),
    bundleSizeBytes: integer("bundle_size_bytes"),
    scheduledPublishAt: timestamp("scheduled_publish_at", { withTimezone: true }),
    createdByCmsUserId: uuid("created_by_cms_user_id")
      .notNull()
      .references(() => cmsUsers.id),
    reviewedByCmsUserId: uuid("reviewed_by_cms_user_id").references(() => cmsUsers.id),
    publishedByCmsUserId: uuid("published_by_cms_user_id").references(() => cmsUsers.id),
    reviewNotes: text("review_notes"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("content_packs_slug_version_idx").on(t.slug, t.version),
    index("content_packs_status_domain_idx").on(t.status, t.domain, t.locale),
  ]
);

export const cmsAuditLogs = pgTable(
  "cms_audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    packId: uuid("pack_id").references(() => contentPacks.id, { onDelete: "set null" }),
    actorCmsUserId: uuid("actor_cms_user_id")
      .notNull()
      .references(() => cmsUsers.id),
    action: text("action").notNull(),
    fromStatus: text("from_status"),
    toStatus: text("to_status"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("cms_audit_pack_idx").on(t.packId, t.createdAt)]
);
