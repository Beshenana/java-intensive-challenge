
import {
  pgTable,
  uuid,
  integer,
  varchar,
  text,
  timestamp,
} from 'drizzle-orm/pg-core'

export const curriculumPhases = pgTable('curriculum_phases', {
  id: uuid('id').defaultRandom().primaryKey(),

  phaseNumber: integer('phase_number').notNull().unique(),

  title: varchar('title', { length: 200 }).notNull(),

  description: text('description'),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
})
