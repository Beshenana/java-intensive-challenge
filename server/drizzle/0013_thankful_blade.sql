ALTER TABLE "submissions" ADD CONSTRAINT "submissions_type_milestone_check" CHECK ((
        ("submissions"."type" = 'milestone' AND "submissions"."milestone_id" IS NOT NULL)
        OR
        ("submissions"."type" = 'capstone' AND "submissions"."milestone_id" IS NULL)
      ));