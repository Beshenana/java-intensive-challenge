import { and, eq, gt } from 'drizzle-orm'
import { createHash, randomBytes } from 'node:crypto'

import { db } from '../../db/index.js'
import { sessions, users } from '../../db/schema/index.js'

const SESSION_DURATION_DAYS = 7

function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString('hex')
  const tokenHash = hashSessionToken(token)

  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS)

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  })

  return { token, expiresAt }
}

export async function getSessionUser(token: string) {
  const tokenHash = hashSessionToken(token)

  const [result] = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      role: users.role,
      status: users.status,
      emailVerifiedAt: users.emailVerifiedAt,
      sessionId: sessions.id,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        gt(sessions.expiresAt, new Date()),
      ),
    )
    .limit(1)

  if (
    !result ||
    result.status !== 'active' ||
    !result.emailVerifiedAt
  ) {
    return null
  }

  return {
    id: result.id,
    fullName: result.fullName,
    email: result.email,
    role: result.role,
    sessionId: result.sessionId,
  }
}

export async function deleteSession(token: string) {
  const tokenHash = hashSessionToken(token)

  await db
    .delete(sessions)
    .where(eq(sessions.tokenHash, tokenHash))
}