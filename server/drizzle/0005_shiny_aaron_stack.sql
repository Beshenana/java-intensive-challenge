CREATE TABLE "intensive_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"day_number" integer NOT NULL,
	"title" varchar(200) NOT NULL,
	"description" text,
	"start_original_day" integer NOT NULL,
	"end_original_day" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "intensive_days_day_number_unique" UNIQUE("day_number"),
	CONSTRAINT "intensive_days_day_number_check" CHECK ("intensive_days"."day_number" BETWEEN 1 AND 9),
	CONSTRAINT "intensive_days_original_range_check" CHECK ("intensive_days"."start_original_day" BETWEEN 1 AND 90 AND "intensive_days"."end_original_day" BETWEEN 1 AND 90 AND "intensive_days"."start_original_day" <= "intensive_days"."end_original_day"),
	CONSTRAINT "intensive_days_ten_day_range_check" CHECK ("intensive_days"."end_original_day" - "intensive_days"."start_original_day" = 9)
);
