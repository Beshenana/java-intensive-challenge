CREATE TYPE "public"."curriculum_import_status" AS ENUM('running', 'completed', 'failed');--> statement-breakpoint
CREATE TABLE "curriculum_imports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"source" varchar(500) NOT NULL,
	"source_version" varchar(150),
	"status" "curriculum_import_status" DEFAULT 'running' NOT NULL,
	"imported_by" uuid,
	"summary" jsonb,
	"error_message" text,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "curriculum_imports" ADD CONSTRAINT "curriculum_imports_imported_by_users_id_fk" FOREIGN KEY ("imported_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;