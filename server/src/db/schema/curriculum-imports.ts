import {
  pgTable,
  uuid,
  varchar,
  text,
  jsonb,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core'

import { users } from './users.js'

export const curriculumImportStatusEnum = pgEnum(
  'curriculum_import_status',
  ['running', 'completed', 'failed'],
)

export const curriculumImports = pgTable('curriculum_imports', {
  id: uuid('id').defaultRandom().primaryKey(),

  source: varchar('source', { length: 500 }).notNull(),

  sourceVersion: varchar('source_version', { length: 150 }),

  status: curriculumImportStatusEnum('status')
    .default('running')
    .notNull(),

  importedBy: uuid('imported_by')
    .references(() => users.id, { onDelete: 'set null' }),

  summary: jsonb('summary'),

  errorMessage: text('error_message'),

  startedAt: timestamp('started_at', {
    withTimezone: true,
  }).defaultNow().notNull(),

  completedAt: timestamp('completed_at', {
    withTimezone: true,
  }),
})