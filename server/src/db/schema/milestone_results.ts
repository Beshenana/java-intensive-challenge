
import {
  pgTable,
  uuid,
  numeric,
  timestamp,
  unique,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'

import { users } from './users.js'
import { milestones } from './milestones.js'
import { submissions } from './submissions.js'

export const milestoneResults = pgTable(
  'milestone_results',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    milestoneId: uuid('milestone_id')
      .notNull()
      .references(() => milestones.id),

    submissionId: uuid('submission_id')
      .notNull()
      .unique()
      .references(() => submissions.id),

    reviewerId: uuid('reviewer_id')
      .notNull()
      .references(() => users.id),

    score: numeric('score', {
      precision: 7,
      scale: 2,
    }).notNull(),

    verifiedAt: timestamp('verified_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('milestone_results_user_milestone_unique').on(
      table.userId,
      table.milestoneId,
    ),
    check(
      'milestone_results_score_check',
      sql`${table.score} >= 0`,
    ),
  ],
)
