
import { eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import { users } from '../../db/schema/index.js'
import { hashPassword } from '../../utils/password.js'
import { createEmailVerification } from './email-verification.service.js'
import type { RegisterInput } from './auth.validation.js'

export async function registerUser(input: RegisterInput) {
  // 1. Check whether the email already exists.
  const [existingUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, input.email))
    .limit(1)

  if (existingUser) {
    throw new Error('An account with this email already exists.')
  }

  // 2. Hash the password.
  const passwordHash = await hashPassword(input.password)

  // 3. Create the participant account.
  const [newUser] = await db
    .insert(users)
    .values({
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      role: 'participant',
      status: 'pending',
    })
    .returning({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      status: users.status,
      createdAt: users.createdAt,
    })

  if (!newUser) {
    throw new Error('Unable to create account.')
  }

  const verificationToken = await createEmailVerification(newUser.id)

if (process.env.NODE_ENV === 'development') {
  const { sendDevelopmentVerificationEmail } = await import('./dev-mailer.js')

  sendDevelopmentVerificationEmail(
    newUser.email,
    verificationToken,
  )
}

return { user: newUser }
}
