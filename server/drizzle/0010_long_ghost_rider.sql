CREATE TYPE "public"."intensive_day_status" AS ENUM('locked', 'unlocked', 'in_progress', 'completed');--> statement-breakpoint
CREATE TABLE "intensive_day_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"intensive_day_id" uuid NOT NULL,
	"status" "intensive_day_status" DEFAULT 'locked' NOT NULL,
	"unlocked_at" timestamp with time zone,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "intensive_day_progress_user_day_unique" UNIQUE("user_id","intensive_day_id")
);
--> statement-breakpoint
ALTER TABLE "intensive_day_progress" ADD CONSTRAINT "intensive_day_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "intensive_day_progress" ADD CONSTRAINT "intensive_day_progress_intensive_day_id_intensive_days_id_fk" FOREIGN KEY ("intensive_day_id") REFERENCES "public"."intensive_days"("id") ON DELETE cascade ON UPDATE no action;