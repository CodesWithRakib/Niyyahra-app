CREATE SEQUENCE "public"."sync_server_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "amal_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"date_iso" text NOT NULL,
	"routine_item_id" uuid NOT NULL,
	"completed" boolean NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cms_audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pack_id" uuid,
	"actor_cms_user_id" uuid NOT NULL,
	"action" text NOT NULL,
	"from_status" text,
	"to_status" text,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cms_users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"display_name" text NOT NULL,
	"role" text NOT NULL,
	"password_hash" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "content_packs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"domain" text NOT NULL,
	"locale" text NOT NULL,
	"version" text NOT NULL,
	"source_name" text NOT NULL,
	"license_type" text NOT NULL,
	"license_cleared" boolean DEFAULT false NOT NULL,
	"translator_or_author" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"payload_json" jsonb NOT NULL,
	"bundle_sha256" text,
	"bundle_size_bytes" integer,
	"scheduled_publish_at" timestamp with time zone,
	"created_by_cms_user_id" uuid NOT NULL,
	"reviewed_by_cms_user_id" uuid,
	"published_by_cms_user_id" uuid,
	"review_notes" text,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "email_otp_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"otp_hash" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer DEFAULT 5 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "khatam_plans" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"start_date" text NOT NULL,
	"target_date" text NOT NULL,
	"unit_type" text NOT NULL,
	"start_unit" integer NOT NULL,
	"status" text NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "oauth_pkce_states" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"state_hash" text NOT NULL,
	"code_challenge" text NOT NULL,
	"redirect_uri" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "prayer_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"date_iso" text NOT NULL,
	"prayer" text NOT NULL,
	"status" text NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qaza_events" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"prayer" text NOT NULL,
	"delta" integer NOT NULL,
	"reason" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quran_bookmarks" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"surah_id" integer NOT NULL,
	"ayah_number" integer NOT NULL,
	"tag_color" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quran_notes" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"surah_id" integer NOT NULL,
	"ayah_number" integer NOT NULL,
	"body_text" text NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quran_surah_progress" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"surah_id" integer NOT NULL,
	"read_ranges" jsonb NOT NULL,
	"last_ayah" integer NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ramadan_day_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"hijri_year" integer NOT NULL,
	"day_num" integer NOT NULL,
	"fast_status" text NOT NULL,
	"taraweeh" boolean NOT NULL,
	"charity" boolean NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "refresh_tokens" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"family_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"device_name" text NOT NULL,
	"used_at" timestamp with time zone,
	"revoked_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "routines" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"anchor" text NOT NULL,
	"days_mask" integer NOT NULL,
	"is_active" boolean NOT NULL,
	"sort_order" integer NOT NULL,
	"items_json" jsonb NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sync_applied_mutations" (
	"user_id" uuid NOT NULL,
	"mutation_id" uuid NOT NULL,
	"device_id" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" uuid NOT NULL,
	"server_seq" bigint NOT NULL,
	"applied_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_favorites" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "user_preferences" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"payload" jsonb NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"google_sub" text,
	"display_name" text,
	"role" text DEFAULT 'USER' NOT NULL,
	"deleted_at" timestamp with time zone,
	"hard_purge_after" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "zakat_snapshots" (
	"id" uuid PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"input_json" jsonb NOT NULL,
	"nisab_threshold_minor" bigint NOT NULL,
	"net_wealth_minor" bigint NOT NULL,
	"zakat_due_minor" bigint NOT NULL,
	"hijri_year" integer,
	"created_at" timestamp with time zone NOT NULL,
	"deleted_at" timestamp with time zone,
	"server_seq" bigint NOT NULL
);
--> statement-breakpoint
ALTER TABLE "amal_logs" ADD CONSTRAINT "amal_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms_audit_logs" ADD CONSTRAINT "cms_audit_logs_pack_id_content_packs_id_fk" FOREIGN KEY ("pack_id") REFERENCES "public"."content_packs"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cms_audit_logs" ADD CONSTRAINT "cms_audit_logs_actor_cms_user_id_cms_users_id_fk" FOREIGN KEY ("actor_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_packs" ADD CONSTRAINT "content_packs_created_by_cms_user_id_cms_users_id_fk" FOREIGN KEY ("created_by_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_packs" ADD CONSTRAINT "content_packs_reviewed_by_cms_user_id_cms_users_id_fk" FOREIGN KEY ("reviewed_by_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "content_packs" ADD CONSTRAINT "content_packs_published_by_cms_user_id_cms_users_id_fk" FOREIGN KEY ("published_by_cms_user_id") REFERENCES "public"."cms_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "khatam_plans" ADD CONSTRAINT "khatam_plans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prayer_logs" ADD CONSTRAINT "prayer_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qaza_events" ADD CONSTRAINT "qaza_events_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quran_bookmarks" ADD CONSTRAINT "quran_bookmarks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quran_notes" ADD CONSTRAINT "quran_notes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quran_surah_progress" ADD CONSTRAINT "quran_surah_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ramadan_day_logs" ADD CONSTRAINT "ramadan_day_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "routines" ADD CONSTRAINT "routines_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sync_applied_mutations" ADD CONSTRAINT "sync_applied_mutations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_favorites" ADD CONSTRAINT "user_favorites_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_preferences" ADD CONSTRAINT "user_preferences_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "zakat_snapshots" ADD CONSTRAINT "zakat_snapshots_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "amal_logs_user_date_item_idx" ON "amal_logs" USING btree ("user_id","date_iso","routine_item_id");--> statement-breakpoint
CREATE INDEX "amal_logs_user_seq_idx" ON "amal_logs" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE INDEX "cms_audit_pack_idx" ON "cms_audit_logs" USING btree ("pack_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "cms_users_email_idx" ON "cms_users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "content_packs_slug_version_idx" ON "content_packs" USING btree ("slug","version");--> statement-breakpoint
CREATE INDEX "content_packs_status_domain_idx" ON "content_packs" USING btree ("status","domain","locale");--> statement-breakpoint
CREATE INDEX "email_otp_email_created_idx" ON "email_otp_challenges" USING btree ("email","created_at");--> statement-breakpoint
CREATE INDEX "khatam_plans_user_seq_idx" ON "khatam_plans" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "oauth_pkce_state_hash_idx" ON "oauth_pkce_states" USING btree ("state_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "prayer_logs_user_date_prayer_idx" ON "prayer_logs" USING btree ("user_id","date_iso","prayer");--> statement-breakpoint
CREATE INDEX "prayer_logs_user_seq_idx" ON "prayer_logs" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE INDEX "qaza_events_user_seq_idx" ON "qaza_events" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "quran_bookmarks_user_ayah_idx" ON "quran_bookmarks" USING btree ("user_id","surah_id","ayah_number");--> statement-breakpoint
CREATE INDEX "quran_bookmarks_user_seq_idx" ON "quran_bookmarks" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "quran_notes_user_ayah_idx" ON "quran_notes" USING btree ("user_id","surah_id","ayah_number");--> statement-breakpoint
CREATE INDEX "quran_notes_user_seq_idx" ON "quran_notes" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "quran_progress_user_surah_idx" ON "quran_surah_progress" USING btree ("user_id","surah_id");--> statement-breakpoint
CREATE INDEX "quran_progress_user_seq_idx" ON "quran_surah_progress" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "ramadan_logs_user_year_day_idx" ON "ramadan_day_logs" USING btree ("user_id","hijri_year","day_num");--> statement-breakpoint
CREATE INDEX "ramadan_logs_user_seq_idx" ON "ramadan_day_logs" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "refresh_tokens_hash_idx" ON "refresh_tokens" USING btree ("token_hash");--> statement-breakpoint
CREATE INDEX "refresh_tokens_user_family_idx" ON "refresh_tokens" USING btree ("user_id","family_id");--> statement-breakpoint
CREATE INDEX "routines_user_seq_idx" ON "routines" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "sync_applied_user_mutation_idx" ON "sync_applied_mutations" USING btree ("user_id","mutation_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_favorites_user_target_idx" ON "user_favorites" USING btree ("user_id","target_type","target_id");--> statement-breakpoint
CREATE INDEX "user_favorites_user_seq_idx" ON "user_favorites" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE INDEX "user_prefs_seq_idx" ON "user_preferences" USING btree ("user_id","server_seq");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique_idx" ON "users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "users_google_sub_unique_idx" ON "users" USING btree ("google_sub");--> statement-breakpoint
CREATE INDEX "zakat_snapshots_user_seq_idx" ON "zakat_snapshots" USING btree ("user_id","server_seq");