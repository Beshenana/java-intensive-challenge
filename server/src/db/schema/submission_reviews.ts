
import {
  pgTable,
  uuid,
  text,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core'

import { submissions } from './submissions.js'
import { users } from './users.js'

// Admin review decision
export const reviewDecisionEnum = pgEnum('review_decision', [
  'approved',
  'rejected',
  'resubmission_required',
])

export const submissionReviews = pgTable('submission_reviews', {
  id: uuid('id').defaultRandom().primaryKey(),

  submissionId: uuid('submission_id')
    .notNull()
    .references(() => submissions.id, { onDelete: 'cascade' }),

  reviewerId: uuid('reviewer_id')
    .notNull()
    .references(() => users.id),

  decision: reviewDecisionEnum('decision').notNull(),

  feedback: text('feedback').notNull(),

  reviewedAt: timestamp('reviewed_at', {
    withTimezone: true,
  }).defaultNow().notNull(),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  }).defaultNow().notNull(),
})
