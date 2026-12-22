CREATE TYPE "public"."challenge_day_progress_status" AS ENUM('not_started', 'in_progress', 'completed');--> statement-breakpoint
CREATE TABLE "challenge_day_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"challenge_day_id" uuid NOT NULL,
	"status" "challenge_day_progress_status" DEFAULT 'not_started' NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "challenge_day_progress_user_day_unique" UNIQUE("user_id","challenge_day_id")
);
--> statement-breakpoint
ALTER TABLE "challenge_day_progress" ADD CONSTRAINT "challenge_day_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_day_progress" ADD CONSTRAINT "challenge_day_progress_challenge_day_id_challenge_days_id_fk" FOREIGN KEY ("challenge_day_id") REFERENCES "public"."challenge_days"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "challenge_day_progress_user_idx" ON "challenge_day_progress" USING btree ("user_id");