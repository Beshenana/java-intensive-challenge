
import {
  pgTable,
  uuid,
  timestamp,
  pgEnum,
  unique,
  index,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'
import { challengeDays } from './challenge-days.js'

export const challengeDayProgressStatusEnum = pgEnum(
  'challenge_day_progress_status',
  [
    'not_started',
    'in_progress',
    'completed',
  ],
)

export const challengeDayProgress = pgTable(
  'challenge_day_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    challengeDayId: uuid('challenge_day_id')
      .notNull()
      .references(() => challengeDays.id, { onDelete: 'cascade' }),

    status: challengeDayProgressStatusEnum('status')
      .default('not_started')
      .notNull(),

    startedAt: timestamp('started_at', {
      withTimezone: true,
    }),

    completedAt: timestamp('completed_at', {
      withTimezone: true,
    }),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('challenge_day_progress_user_day_unique').on(
      table.userId,
      table.challengeDayId,
    ),

    index('challenge_day_progress_user_idx').on(table.userId),
  ],
)
