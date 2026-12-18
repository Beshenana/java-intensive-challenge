
import {
  pgTable,
  uuid,
  integer,
  varchar,
  text,
  timestamp,
  unique,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'
import { challengeDays } from './challenge-days.js'

export const milestones = pgTable(
  'milestones',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    challengeDayId: uuid('challenge_day_id')
      .notNull()
      .references(() => challengeDays.id, { onDelete: 'cascade' }),

    title: varchar('title', { length: 250 }).notNull(),

    description: text('description'),

    milestoneNumber: integer('milestone_number').notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('milestones_day_number_unique').on(
      table.challengeDayId,
      table.milestoneNumber,
    ),
    check(
      'milestones_number_check',
      sql`${table.milestoneNumber} > 0`,
    ),
  ],
)
