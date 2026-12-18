
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'

import { users } from './users.js'
import { milestones } from './milestones.js'

// Submission category
export const submissionTypeEnum = pgEnum('submission_type', [
  'milestone',
  'capstone',
])

// Submission review status
export const submissionStatusEnum = pgEnum('submission_status', [
  'pending',
  'approved',
  'rejected',
  'resubmission_required',
])

export const submissions = pgTable(
  'submissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    milestoneId: uuid('milestone_id')
      .references(() => milestones.id),

    type: submissionTypeEnum('type').notNull(),

    title: varchar('title', { length: 250 }).notNull(),

    description: text('description'),

    repositoryUrl: varchar('repository_url', { length: 2048 }),

    demoUrl: varchar('demo_url', { length: 2048 }),

    status: submissionStatusEnum('status')
      .default('pending')
      .notNull(),

    submittedAt: timestamp('submitted_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    check(
      'submissions_type_milestone_check',
      sql`(
        (${table.type} = 'milestone' AND ${table.milestoneId} IS NOT NULL)
        OR
        (${table.type} = 'capstone' AND ${table.milestoneId} IS NULL)
      )`,
    ),
  ],
)
