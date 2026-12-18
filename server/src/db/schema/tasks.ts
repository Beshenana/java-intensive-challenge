
import {
  pgTable,
  uuid,
  integer,
  varchar,
  text,
  boolean,
  timestamp,
  unique,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'
import { challengeDays } from './challenge-days.js'

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    challengeDayId: uuid('challenge_day_id')
      .notNull()
      .references(() => challengeDays.id, { onDelete: 'cascade' }),

    taskNumber: integer('task_number').notNull(),

    title: varchar('title', { length: 250 }).notNull(),

    description: text('description'),

    isRequired: boolean('is_required').default(true).notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('tasks_day_task_number_unique').on(
      table.challengeDayId,
      table.taskNumber,
    ),
    check(
      'tasks_task_number_check',
      sql`${table.taskNumber} > 0`,
    ),
  ],
)
