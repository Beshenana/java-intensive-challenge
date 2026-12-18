
import { Router } from 'express'

import {
  registerSchema,
  verifyEmailSchema,
} from './auth.validation.js'

import { registerUser } from './auth.service.js'
import { verifyEmail } from './email-verification-confirmation.service.js'

const router = Router()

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

export default router
