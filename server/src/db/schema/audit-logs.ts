import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  timestamp,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),

  actorId: uuid('actor_id')
    .references(() => users.id, { onDelete: 'set null' }),

  action: varchar('action', { length: 150 }).notNull(),

  entityType: varchar('entity_type', { length: 100 }).notNull(),

  entityId: uuid('entity_id'),

  details: jsonb('details'),

  ipAddress: varchar('ip_address', { length: 45 }),

  userAgent: text('user_agent'),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
})
