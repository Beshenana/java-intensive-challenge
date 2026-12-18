CREATE TABLE "curriculum_phases" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phase_number" integer NOT NULL,
	"title" varchar(200) NOT NULL,
	"description" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "curriculum_phases_phase_number_unique" UNIQUE("phase_number")
);
