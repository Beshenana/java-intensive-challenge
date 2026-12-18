CREATE TABLE "tasks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"challenge_day_id" uuid NOT NULL,
	"task_number" integer NOT NULL,
	"title" varchar(250) NOT NULL,
	"description" text,
	"is_required" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tasks_day_task_number_unique" UNIQUE("challenge_day_id","task_number"),
	CONSTRAINT "tasks_task_number_check" CHECK ("tasks"."task_number" > 0)
);
--> statement-breakpoint
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_challenge_day_id_challenge_days_id_fk" FOREIGN KEY ("challenge_day_id") REFERENCES "public"."challenge_days"("id") ON DELETE cascade ON UPDATE no action;