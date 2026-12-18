import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'

export const platformSettings = pgTable('platform_settings', {
  id: uuid('id').defaultRandom().primaryKey(),

  key: varchar('key', { length: 150 })
    .notNull()
    .unique(),

  value: jsonb('value').notNull(),

  description: text('description'),

  updatedBy: uuid('updated_by')
    .references(() => users.id, { onDelete: 'set null' }),

  updatedAt: timestamp('updated_at', {
    withTimezone: true,
  }).defaultNow().notNull(),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
})