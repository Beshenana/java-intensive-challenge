CREATE TABLE "challenge_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"original_day_number" integer NOT NULL,
	"phase_id" uuid NOT NULL,
	"intensive_day_id" uuid NOT NULL,
	"title" varchar(250) NOT NULL,
	"raw_markdown" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "challenge_days_original_day_number_unique" UNIQUE("original_day_number"),
	CONSTRAINT "challenge_days_original_day_check" CHECK ("challenge_days"."original_day_number" BETWEEN 1 AND 90)
);
--> statement-breakpoint
ALTER TABLE "challenge_days" ADD CONSTRAINT "challenge_days_phase_id_curriculum_phases_id_fk" FOREIGN KEY ("phase_id") REFERENCES "public"."curriculum_phases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "challenge_days" ADD CONSTRAINT "challenge_days_intensive_day_id_intensive_days_id_fk" FOREIGN KEY ("intensive_day_id") REFERENCES "public"."intensive_days"("id") ON DELETE no action ON UPDATE no action;