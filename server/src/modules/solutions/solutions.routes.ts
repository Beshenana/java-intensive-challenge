
import { Router, type Request, type Response } from 'express'
import { eq, and } from 'drizzle-orm'
import { z } from 'zod'

import { db } from '../../db/index.js'
import {
  challengeDays,
  studentSolutions,
} from '../../db/schema/index.js'
import { requireAuth } from '../auth/require-auth.js'

const router = Router()

router.use(requireAuth)

const saveSolutionSchema = z.object({
  code: z.string().max(100_000, 'Code cannot exceed 100 KB.'),
})

type AuthenticatedResponse = Response & {
  locals: {
    currentUser: {
      id: string
      fullName: string
      email: string
      role: 'participant' | 'admin'
      sessionId: string
    }
  }
}

function getDayNumber(req: Request): number | null {
  const dayNumber = Number(req.params.dayNumber)

  if (
    !Number.isInteger(dayNumber) ||
    dayNumber < 1 ||
    dayNumber > 90
  ) {
    return null
  }

  return dayNumber
}

// GET /api/solutions/:dayNumber
// Load the authenticated student's saved solution.
router.get('/:dayNumber', async (req: Request, res: Response) => {
  try {
    const dayNumber = getDayNumber(req)

    if (dayNumber === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid original challenge day.',
      })
    }

    const user = (res as AuthenticatedResponse).locals.currentUser

    const [challengeDay] = await db
      .select({
        id: challengeDays.id,
      })
      .from(challengeDays)
      .where(eq(challengeDays.originalDayNumber, dayNumber))
      .limit(1)

    if (!challengeDay) {
      return res.status(404).json({
        success: false,
        message: 'Challenge day not found.',
      })
    }

    const [solution] = await db
      .select({
        code: studentSolutions.code,
        updatedAt: studentSolutions.updatedAt,
      })
      .from(studentSolutions)
      .where(
        and(
          eq(studentSolutions.userId, user.id),
          eq(studentSolutions.challengeDayId, challengeDay.id),
        ),
      )
      .limit(1)

    return res.json({
      success: true,
      data: {
        originalDayNumber: dayNumber,
        code: solution?.code ?? null,
        updatedAt: solution?.updatedAt ?? null,
        saved: Boolean(solution),
      },
    })
  } catch (error) {
    console.error('Get student solution error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your saved solution.',
    })
  }
})

// PUT /api/solutions/:dayNumber
// Save or update the authenticated student's solution.
router.put('/:dayNumber', async (req: Request, res: Response) => {
  try {
    const dayNumber = getDayNumber(req)

    if (dayNumber === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid original challenge day.',
      })
    }

    const validation = saveSolutionSchema.safeParse(req.body)

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid solution data.',
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      })
    }

    const user = (res as AuthenticatedResponse).locals.currentUser

    const [challengeDay] = await db
      .select({
        id: challengeDays.id,
      })
      .from(challengeDays)
      .where(eq(challengeDays.originalDayNumber, dayNumber))
      .limit(1)

    if (!challengeDay) {
      return res.status(404).json({
        success: false,
        message: 'Challenge day not found.',
      })
    }

    const now = new Date()

    const [savedSolution] = await db
      .insert(studentSolutions)
      .values({
        userId: user.id,
        challengeDayId: challengeDay.id,
        code: validation.data.code,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [
          studentSolutions.userId,
          studentSolutions.challengeDayId,
        ],
        set: {
          code: validation.data.code,
          updatedAt: now,
        },
      })
      .returning({
        id: studentSolutions.id,
        updatedAt: studentSolutions.updatedAt,
      })

    if (!savedSolution) {
      return res.status(500).json({
        success: false,
        message: 'The solution could not be saved.',
      })
    }

    return res.json({
      success: true,
      message: 'Your solution has been saved.',
      data: {
        id: savedSolution.id,
        originalDayNumber: dayNumber,
        updatedAt: savedSolution.updatedAt,
        saved: true,
      },
    })
  } catch (error) {
    console.error('Save student solution error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to save your solution.',
    })
  }
})

export default router
