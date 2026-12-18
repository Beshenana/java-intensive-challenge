
import {
  and,
  eq,
  gt,
  isNull,
} from 'drizzle-orm'

import { db } from '../../db/index.js'
import {
  emailVerifications,
  users,
} from '../../db/schema/index.js'
import { hashVerificationToken } from '../../utils/token.js'

export async function verifyEmail(token: string) {
  const tokenHash = hashVerificationToken(token)
  const now = new Date()

  return db.transaction(async (tx) => {
    // 1. Find the verification record.
    const [verification] = await tx
      .select()
      .from(emailVerifications)
      .where(eq(emailVerifications.tokenHash, tokenHash))
      .limit(1)

    if (!verification || verification.usedAt || verification.expiresAt <= now) {
      throw new Error('Invalid or expired verification token.')
    }

    // 2. Mark the token as used.
    // The conditions prevent a token from being used twice.
    const [usedVerification] = await tx
      .update(emailVerifications)
      .set({ usedAt: now })
      .where(
        and(
          eq(emailVerifications.id, verification.id),
          isNull(emailVerifications.usedAt),
          gt(emailVerifications.expiresAt, now),
        ),
      )
      .returning({ id: emailVerifications.id })

    if (!usedVerification) {
      throw new Error('Invalid or expired verification token.')
    }

    // 3. Activate the participant account.
    const [activatedUser] = await tx
      .update(users)
      .set({
        status: 'active',
        emailVerifiedAt: now,
        updatedAt: now,
      })
      .where(
        and(
          eq(users.id, verification.userId),
          eq(users.status, 'pending'),
        ),
      )
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        status: users.status,
        emailVerifiedAt: users.emailVerifiedAt,
      })

    if (!activatedUser) {
      throw new Error('Unable to activate this account.')
    }

    return activatedUser
  })
}

