
import {
  pgTable,
  uuid,
  integer,
  varchar,
  text,
  timestamp,
  check,
} from 'drizzle-orm/pg-core'

import { sql } from 'drizzle-orm'

export const intensiveDays = pgTable(
  'intensive_days',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    dayNumber: integer('day_number').notNull().unique(),

    title: varchar('title', { length: 200 }).notNull(),

    description: text('description'),

    startOriginalDay: integer('start_original_day').notNull(),

    endOriginalDay: integer('end_original_day').notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
  (table) => [
    check(
      'intensive_days_day_number_check',
      sql`${table.dayNumber} BETWEEN 1 AND 9`,
    ),
    check(
      'intensive_days_original_range_check',
      sql`${table.startOriginalDay} BETWEEN 1 AND 90 AND ${table.endOriginalDay} BETWEEN 1 AND 90 AND ${table.startOriginalDay} <= ${table.endOriginalDay}`,
    ),
    check(
      'intensive_days_ten_day_range_check',
      sql`${table.endOriginalDay} - ${table.startOriginalDay} = 9`,
    ),
  ],
)
