CREATE TYPE "public"."score_source_type" AS ENUM('milestone', 'exam', 'capstone', 'bonus', 'penalty');--> statement-breakpoint
CREATE TABLE "score_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"source_type" "score_source_type" NOT NULL,
	"source_id" uuid NOT NULL,
	"points" numeric(10, 2) NOT NULL,
	"reason" varchar(250) NOT NULL,
	"description" text,
	"awarded_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "score_records_source_unique" UNIQUE("source_type","source_id")
);
--> statement-breakpoint
ALTER TABLE "score_records" ADD CONSTRAINT "score_records_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "score_records" ADD CONSTRAINT "score_records_awarded_by_users_id_fk" FOREIGN KEY ("awarded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;