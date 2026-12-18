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
import { intensiveDays } from './intensive-days.js'

export const examResults = pgTable(
  'exam_results',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    intensiveDayId: uuid('intensive_day_id')
      .notNull()
      .references(() => intensiveDays.id),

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
    unique('exam_results_user_day_unique').on(
      table.userId,
      table.intensiveDayId,
    ),
    check(
      'exam_results_score_check',
      sql`${table.score} >= 0`,
    ),
  ],
)