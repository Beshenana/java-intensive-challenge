import { db } from '../../db/index.js'
import { emailVerifications } from '../../db/schema/index.js'
import {
  generateVerificationToken,
  hashVerificationToken,
} from '../../utils/token.js'

export async function createEmailVerification(userId: string) {
  // 1. Generate a secure random token.
  const token = generateVerificationToken()

  // 2. Hash the token before storing it.
  const tokenHash = hashVerificationToken(token)

  // 3. Set expiration to 24 hours.
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

  // 4. Store the verification record.
  await db.insert(emailVerifications).values({
    userId,
    tokenHash,
    expiresAt,
  })

  // Return the original token for the email-sending step.
  return token
}