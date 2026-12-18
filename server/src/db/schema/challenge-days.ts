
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

import { curriculumPhases } from './curriculum-phases.js'
import { intensiveDays } from './intensive-days.js'

export const challengeDays = pgTable(
  'challenge_days',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    originalDayNumber: integer('original_day_number')
      .notNull()
      .unique(),

    phaseId: uuid('phase_id')
      .notNull()
      .references(() => curriculumPhases.id),

    intensiveDayId: uuid('intensive_day_id')
      .notNull()
      .references(() => intensiveDays.id),

    title: varchar('title', { length: 250 }).notNull(),

    rawMarkdown: text('raw_markdown').notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),

    updatedAt: timestamp('updated_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    check(
      'challenge_days_original_day_check',
      sql`${table.originalDayNumber} BETWEEN 1 AND 90`,
    ),
  ],
)
