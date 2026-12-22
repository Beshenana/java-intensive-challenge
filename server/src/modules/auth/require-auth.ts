import type { Request, Response, NextFunction } from 'express'
import { getSessionUser } from './session.service.js'

const SESSION_COOKIE = 'jic_session'

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies?.[SESSION_COOKIE] as string | undefined

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    const user = await getSessionUser(token)

    if (!user) {
      res.clearCookie(SESSION_COOKIE, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      })

      return res.status(401).json({
        success: false,
        message: 'Session expired or invalid. Please sign in again.',
      })
    }

    res.locals.currentUser = user

    next()
  } catch (error) {
    console.error('Authentication middleware error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify authentication.',
    })
  }
}
