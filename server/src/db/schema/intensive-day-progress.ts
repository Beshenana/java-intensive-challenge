
import {
  pgTable,
  uuid,
  timestamp,
  pgEnum,
  unique,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'
import { intensiveDays } from './intensive-days.js'

// Intensive day progress status
export const intensiveDayStatusEnum = pgEnum(
  'intensive_day_status',
  [
    'locked',
    'unlocked',
    'in_progress',
    'completed',
  ],
)

export const intensiveDayProgress = pgTable(
  'intensive_day_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    intensiveDayId: uuid('intensive_day_id')
      .notNull()
      .references(() => intensiveDays.id, { onDelete: 'cascade' }),

    status: intensiveDayStatusEnum('status')
      .default('locked')
      .notNull(),

    unlockedAt: timestamp('unlocked_at', {
      withTimezone: true,
    }),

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
    unique('intensive_day_progress_user_day_unique').on(
      table.userId,
      table.intensiveDayId,
    ),
  ],
)
