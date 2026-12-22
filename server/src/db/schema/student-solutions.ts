
import {
  pgTable,
  uuid,
  text,
  timestamp,
  unique,
  index,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'
import { challengeDays } from './challenge-days.js'

export const studentSolutions = pgTable(
  'student_solutions',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    challengeDayId: uuid('challenge_day_id')
      .notNull()
      .references(() => challengeDays.id, { onDelete: 'cascade' }),

    code: text('code').notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('student_solutions_user_day_unique').on(
      table.userId,
      table.challengeDayId,
    ),
    index('student_solutions_user_idx').on(table.userId),
  ],
)
