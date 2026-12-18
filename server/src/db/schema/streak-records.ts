
import {
  pgTable,
  uuid,
  integer,
  date,
  timestamp,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'
import { users } from './users.js'

export const streakRecords = pgTable(
  'streak_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),

    currentStreak: integer('current_streak')
      .default(0)
      .notNull(),

    longestStreak: integer('longest_streak')
      .default(0)
      .notNull(),

    lastActivityDate: date('last_activity_date'),

    streakStartedAt: date('streak_started_at'),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    check(
      'streak_records_current_nonnegative_check',
      sql`${table.currentStreak} >= 0`,
    ),
    check(
      'streak_records_longest_nonnegative_check',
      sql`${table.longestStreak} >= 0`,
    ),
    check(
      'streak_records_longest_gte_current_check',
      sql`${table.longestStreak} >= ${table.currentStreak}`,
    ),
  ],
)
