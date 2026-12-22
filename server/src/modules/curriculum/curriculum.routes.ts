import { Router } from 'express'
import { asc, eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import {
  intensiveDays,
  challengeDays,
  curriculumPhases,
  tasks,
  milestones,
} from '../../db/schema/index.js'
import { requireAuth } from '../auth/require-auth.js'

const router = Router()

// Every curriculum endpoint requires an authenticated account.
router.use(requireAuth)

// GET /api/curriculum/intensive-days
router.get('/intensive-days', async (_req, res) => {
  try {
    const days = await db
      .select({
        id: intensiveDays.id,
        dayNumber: intensiveDays.dayNumber,
        title: intensiveDays.title,
        description: intensiveDays.description,
        startOriginalDay: intensiveDays.startOriginalDay,
        endOriginalDay: intensiveDays.endOriginalDay,
      })
      .from(intensiveDays)
      .orderBy(asc(intensiveDays.dayNumber))

    return res.json({
      success: true,
      data: { intensiveDays: days },
    })
  } catch (error) {
    console.error('Intensive days error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve intensive days.',
    })
  }
})

// GET /api/curriculum/intensive-days/:dayNumber
router.get('/intensive-days/:dayNumber', async (req, res) => {
  try {
    const dayNumber = Number(req.params.dayNumber)

    if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 9) {
      return res.status(400).json({
        success: false,
        message: 'Invalid intensive day number.',
      })
    }

    const [intensiveDay] = await db
      .select()
      .from(intensiveDays)
      .where(eq(intensiveDays.dayNumber, dayNumber))
      .limit(1)

    if (!intensiveDay) {
      return res.status(404).json({
        success: false,
        message: 'Intensive day not found.',
      })
    }

    const originalDays = await db
      .select({
        id: challengeDays.id,
        originalDayNumber: challengeDays.originalDayNumber,
        title: challengeDays.title,
        phaseId: challengeDays.phaseId,
        phaseNumber: curriculumPhases.phaseNumber,
        phaseTitle: curriculumPhases.title,
      })
      .from(challengeDays)
      .innerJoin(
        curriculumPhases,
        eq(challengeDays.phaseId, curriculumPhases.id),
      )
      .where(eq(challengeDays.intensiveDayId, intensiveDay.id))
      .orderBy(asc(challengeDays.originalDayNumber))

    return res.json({
      success: true,
      data: {
        intensiveDay,
        challengeDays: originalDays,
      },
    })
  } catch (error) {
    console.error('Intensive day detail error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve intensive day.',
    })
  }
})

// GET /api/curriculum/challenge-days/:dayNumber
router.get('/challenge-days/:dayNumber', async (req, res) => {
  try {
    const dayNumber = Number(req.params.dayNumber)

    if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 90) {
      return res.status(400).json({
        success: false,
        message: 'Invalid challenge day number.',
      })
    }

    const [challengeDay] = await db
      .select({
        id: challengeDays.id,
        originalDayNumber: challengeDays.originalDayNumber,
        title: challengeDays.title,
        rawMarkdown: challengeDays.rawMarkdown,
        intensiveDayId: challengeDays.intensiveDayId,
        intensiveDayNumber: intensiveDays.dayNumber,
        phaseId: curriculumPhases.id,
        phaseNumber: curriculumPhases.phaseNumber,
        phaseTitle: curriculumPhases.title,
        phaseDescription: curriculumPhases.description,
      })
      .from(challengeDays)
      .innerJoin(
        intensiveDays,
        eq(challengeDays.intensiveDayId, intensiveDays.id),
      )
      .innerJoin(
        curriculumPhases,
        eq(challengeDays.phaseId, curriculumPhases.id),
      )
      .where(eq(challengeDays.originalDayNumber, dayNumber))
      .limit(1)

    if (!challengeDay) {
      return res.status(404).json({
        success: false,
        message: 'Challenge day not found.',
      })
    }

    const dayTasks = await db
      .select({
        id: tasks.id,
        taskNumber: tasks.taskNumber,
        title: tasks.title,
        description: tasks.description,
        isRequired: tasks.isRequired,
      })
      .from(tasks)
      .where(eq(tasks.challengeDayId, challengeDay.id))
      .orderBy(asc(tasks.taskNumber))

    const [milestone] = await db
      .select({
        id: milestones.id,
        milestoneNumber: milestones.milestoneNumber,
        title: milestones.title,
        description: milestones.description,
      })
      .from(milestones)
      .where(eq(milestones.challengeDayId, challengeDay.id))
      .limit(1)

    return res.json({
      success: true,
      data: {
        challengeDay,
        tasks: dayTasks,
        milestone: milestone ?? null,
      },
    })
  } catch (error) {
    console.error('Challenge day detail error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve challenge day.',
    })
  }
})

// GET /api/curriculum/milestones
router.get('/milestones', async (_req, res) => {
  try {
    const records = await db
      .select({
        id: milestones.id,
        milestoneNumber: milestones.milestoneNumber,
        title: milestones.title,
        description: milestones.description,
        originalDayNumber: challengeDays.originalDayNumber,
      })
      .from(milestones)
      .innerJoin(
        challengeDays,
        eq(milestones.challengeDayId, challengeDays.id),
      )
      .orderBy(asc(milestones.milestoneNumber))

    return res.json({
      success: true,
      data: { milestones: records },
    })
  } catch (error) {
    console.error('Milestones error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve milestones.',
    })
  }
})

export default router
