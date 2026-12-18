
import {
  pgTable,
  uuid,
  timestamp,
  pgEnum,
  unique,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'
import { tasks } from './tasks.js'

// Individual task progress status
export const taskProgressStatusEnum = pgEnum('task_progress_status', [
  'not_started',
  'in_progress',
  'completed',
])

export const taskProgress = pgTable(
  'task_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    taskId: uuid('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),

    status: taskProgressStatusEnum('status')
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
    unique('task_progress_user_task_unique').on(
      table.userId,
      table.taskId,
    ),
  ],
)
