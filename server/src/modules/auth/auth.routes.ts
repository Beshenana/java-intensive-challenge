import { Router } from 'express'
import { getDevelopmentEmails } from './dev-mailer.js'
import { eq } from 'drizzle-orm'
import { db } from '../../db/index.js'
import { users } from '../../db/schema/users.js'
import {
  registerSchema,
  verifyEmailSchema,
  loginSchema,
} from './auth.validation.js'

import { registerUser } from './auth.service.js'
import { loginUser } from './login.service.js'
import { verifyEmail } from './email-verification-confirmation.service.js'

import {
  createSession,
  getSessionUser,
  deleteSession,
} from './session.service.js'

const router = Router()

const SESSION_COOKIE = 'jic_session'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000,
}

// DEVELOPMENT EMAIL OUTBOX
router.get('/dev/emails', (_req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(404).json({
      success: false,
      message: 'Not found.',
    })
  }

  return res.json({
    success: true,
    data: getDevelopmentEmails(),
  })
})

// REGISTER
router.post('/register', async (req, res) => {
  const validation = registerSchema.safeParse(req.body)

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid registration data.',
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
  }

  try {
    const { user } = await registerUser(validation.data)

    return res.status(201).json({
      success: true,
      message: 'Account created. Check your email to verify your account.',
      data: { user },
    })
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === 'An account with this email already exists.'
    ) {
      return res.status(409).json({
        success: false,
        message: error.message,
      })
    }

    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === '23505'
    ) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    console.error('Registration error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to create account.',
    })
  }
})

// VERIFY EMAIL
router.post('/verify-email', async (req, res) => {
  const validation = verifyEmailSchema.safeParse(req.body)

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid verification token format.',
    })
  }

  try {
    const user = await verifyEmail(validation.data.token)

    return res.status(200).json({
      success: true,
      message: 'Email verified successfully. Your account is now active.',
      data: { user },
    })
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      })
    }

    console.error('Email verification error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify email.',
    })
  }
})

// LOGIN
router.post('/login', async (req, res) => {
  const validation = loginSchema.safeParse(req.body)

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid login data.',
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
  }

  try {
    const user = await loginUser(validation.data)
    const session = await createSession(user.id)

    res.cookie(SESSION_COOKIE, session.token, cookieOptions)

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: { user },
    })
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, number> = {
        'Invalid email or password.': 401,
        'Please verify your email before logging in.': 403,
        'Your account has been suspended.': 403,
      }

      const status = messages[error.message]

      if (status) {
        return res.status(status).json({
          success: false,
          message: error.message,
        })
      }
    }

    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to log in.',
    })
  }
})

// CURRENT USER
router.get('/me', async (req, res) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      })
    }

    const user = await getSessionUser(token)

    if (!user) {
      res.clearCookie(SESSION_COOKIE, cookieOptions)

      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid.',
      })
    }

    return res.status(200).json({
      success: true,
      data: { user },
    })
  } catch (error) {
    console.error('Current user error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve current user.',
    })
  }
})

// UPDATE CURRENT USER PROFILE
router.patch('/profile', async (req, res) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authenticated.',
      })
    }

    const currentUser = await getSessionUser(token)

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid.',
      })
    }

    const fullName =
      typeof req.body?.fullName === 'string'
        ? req.body.fullName.trim()
        : ''

    if (fullName.length < 2 || fullName.length > 150) {
      return res.status(400).json({
        success: false,
        message: 'Full name must contain between 2 and 150 characters.',
      })
    }

    const [updatedUser] = await db
      .update(users)
      .set({
        fullName,
        updatedAt: new Date(),
      })
      .where(eq(users.id, currentUser.id))
      .returning({
        id: users.id,
        fullName: users.fullName,
        email: users.email,
        role: users.role,
        status: users.status,
        emailVerifiedAt: users.emailVerifiedAt,
      })

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: { user: updatedUser },
    })
  } catch (error) {
    console.error('Profile update error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update profile.',
    })
  }
})

// LOGOUT
router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined

    if (token) {
      await deleteSession(token)
    }

    res.clearCookie(SESSION_COOKIE, cookieOptions)

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    })
  } catch (error) {
    console.error('Logout error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to log out.',
    })
  }
})

export default router
