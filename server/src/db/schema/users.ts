
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core'

// Define account roles
export const userRoleEnum = pgEnum('user_role', [
  'participant',
  'admin',
])

// Define account status
export const userStatusEnum = pgEnum('user_status', [
  'pending',
  'active',
  'suspended',
])

// Users table
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),

  fullName: varchar('full_name', { length: 150 }).notNull(),

  email: varchar('email', { length: 255 }).notNull().unique(),

  passwordHash: varchar('password_hash', { length: 255 }).notNull(),

  role: userRoleEnum('role').default('participant').notNull(),

  status: userStatusEnum('status').default('pending').notNull(),

  emailVerifiedAt: timestamp('email_verified_at', {
    withTimezone: true,
  }),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),

  updatedAt: timestamp('updated_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
})
