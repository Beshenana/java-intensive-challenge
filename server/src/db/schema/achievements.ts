import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  unique,
} from 'drizzle-orm/pg-core'

export const achievements = pgTable(
  'achievements',
  {
    id: uuid('id').defaultRandom().primaryKey(),

    code: varchar('code', { length: 100 })
      .notNull()
      .unique(),

    title: varchar('title', { length: 150 }).notNull(),

    description: text('description').notNull(),

    icon: varchar('icon', { length: 100 }),

    points: integer('points').default(0).notNull(),

    createdAt: timestamp('created_at', {
      withTimezone: true,
    }).defaultNow().notNull(),
  },
)
