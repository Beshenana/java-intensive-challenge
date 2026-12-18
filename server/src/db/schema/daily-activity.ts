
import {
  pgTable,
  uuid,
  date,
  integer,
  timestamp,
  unique,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'
import { users } from './users.js'

export const dailyActivity = pgTable(
  'daily_activity',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    activityDate: date('activity_date').notNull(),

    completedTasks: integer('completed_tasks')
      .default(0)
      .notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('daily_activity_user_date_unique').on(
      table.userId,
      table.activityDate,
    ),
    check(
      'daily_activity_completed_tasks_check',
      sql`${table.completedTasks} >= 0`,
    ),
  ],
)
