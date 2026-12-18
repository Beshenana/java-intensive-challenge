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
import { submissions } from './submissions.js'

export const capstoneResults = pgTable(
  'capstone_results',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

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
    unique('capstone_results_user_unique').on(table.userId),
    check(
      'capstone_results_score_check',
      sql`${table.score} >= 0`,
    ),
  ],
)