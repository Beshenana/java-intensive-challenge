import {
  pgTable,
  uuid,
  numeric,
  varchar,
  text,
  timestamp,
  pgEnum,
  unique,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'

export const scoreSourceTypeEnum = pgEnum('score_source_type', [
  'milestone',
  'exam',
  'capstone',
  'bonus',
  'penalty',
])

export const scoreRecords = pgTable(
  'score_records',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),

    sourceType: scoreSourceTypeEnum('source_type').notNull(),

    sourceId: uuid('source_id').notNull(),

    points: numeric('points', {
      precision: 10,
      scale: 2,
    }).notNull(),

    reason: varchar('reason', { length: 250 }).notNull(),

    description: text('description'),

    awardedBy: uuid('awarded_by')
      .references(() => users.id),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    unique('score_records_source_unique').on(
      table.sourceType,
      table.sourceId,
    ),
  ],
)