import { eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import { users } from '../../db/schema/index.js'
import { verifyPassword } from '../../utils/password.js'
import type { LoginInput } from './auth.validation.js'

export async function loginUser(input: LoginInput) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1)

  // Use a generic error to avoid revealing whether an email exists.
  if (!user) {
    throw new Error('Invalid email or password.')
  }

  const passwordMatches = await verifyPassword(
    user.passwordHash,
    input.password,
  )

  if (!passwordMatches) {
    throw new Error('Invalid email or password.')
  }

  if (user.status === 'pending') {
    throw new Error('Please verify your email before logging in.')
  }

  if (user.status === 'suspended') {
    throw new Error('Your account has been suspended.')
  }

  if (!user.emailVerifiedAt) {
    throw new Error('Please verify your email before logging in.')
  }

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    status: user.status,
  }
}
