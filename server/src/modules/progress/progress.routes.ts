
import { Router, type Response } from 'express'
import { and, asc, eq } from 'drizzle-orm'

import { db } from '../../db/index.js'
import {
  intensiveDays,
  challengeDays,
  tasks,
  taskProgress,
  challengeDayProgress,
  milestones,
  milestoneResults,
  capstoneResults,
} from '../../db/schema/index.js'
import { examResults } from '../../db/schema/exam-results.js'
import { requireAuth } from '../auth/require-auth.js'

const router = Router()

router.use(requireAuth)

type CurrentUser = {
  id: string
  role: 'participant' | 'admin'
}

type AuthenticatedResponse = Response & {
  locals: { currentUser: CurrentUser }
}

type DayStatus = 'not_started' | 'in_progress' | 'completed'

function getUser(res: Response): CurrentUser {
  return (res as AuthenticatedResponse).locals.currentUser
}

function getDayNumber(value: string): number | null {
  const number = Number(value)

  return Number.isInteger(number) && number >= 1 && number <= 9
    ? number
    : null
}

async function buildProgress(userId: string) {
  const [
    intensiveDayRecords,
    challengeDayRecords,
    taskRecords,
    taskProgressRecords,
    challengeProgressRecords,
    milestoneRecords,
    milestoneResultRecords,
    examResultRecords,
    capstoneResultRecords,
  ] = await Promise.all([
    db.select().from(intensiveDays).orderBy(asc(intensiveDays.dayNumber)),
    db.select().from(challengeDays).orderBy(asc(challengeDays.originalDayNumber)),
    db.select().from(tasks).orderBy(asc(tasks.taskNumber)),
    db.select().from(taskProgress).where(eq(taskProgress.userId, userId)),
    db.select().from(challengeDayProgress).where(eq(challengeDayProgress.userId, userId)),
    db.select().from(milestones),
    db.select().from(milestoneResults).where(eq(milestoneResults.userId, userId)),
    db.select().from(examResults).where(eq(examResults.userId, userId)),
    db.select().from(capstoneResults).where(eq(capstoneResults.userId, userId)),
  ])

  const taskProgressMap = new Map(
    taskProgressRecords.map((record) => [record.taskId, record]),
  )

  const challengeProgressMap = new Map(
    challengeProgressRecords.map((record) => [record.challengeDayId, record]),
  )

  const milestoneByDay = new Map(
    milestoneRecords.map((record) => [record.challengeDayId, record]),
  )

  const verifiedMilestones = new Set(
    milestoneResultRecords.map((record) => record.milestoneId),
  )

  const verifiedExams = new Set(
    examResultRecords.map((record) => record.intensiveDayId),
  )

  const hasVerifiedCapstone = capstoneResultRecords.length > 0

  const challengeProgress = challengeDayRecords.map((day) => {
    const dayTasks = taskRecords.filter(
      (task) => task.challengeDayId === day.id,
    )

    const requiredTasks = dayTasks.filter((task) => task.isRequired)

    const completedRequiredTasks = requiredTasks.filter(
      (task) => taskProgressMap.get(task.id)?.status === 'completed',
    )

    const milestone = milestoneByDay.get(day.id)

    let completed = false
    let verificationRequired = false

    if (milestone) {
      verificationRequired = true
      completed = verifiedMilestones.has(milestone.id)
    } else if (day.originalDayNumber === 89) {
      verificationRequired = true
      completed = day.intensiveDayId
        ? verifiedExams.has(day.intensiveDayId)
        : false
    } else if (day.originalDayNumber === 90) {
      verificationRequired = true
      completed = hasVerifiedCapstone
    } else if (requiredTasks.length > 0) {
      completed = completedRequiredTasks.length === requiredTasks.length
    } else {
      completed =
        challengeProgressMap.get(day.id)?.status === 'completed'
    }

    const hasActivity =
      dayTasks.some((task) => {
        const status = taskProgressMap.get(task.id)?.status
        return status === 'in_progress' || status === 'completed'
      }) ||
      challengeProgressMap.get(day.id)?.status === 'in_progress'

    const status: DayStatus = completed
      ? 'completed'
      : hasActivity
        ? 'in_progress'
        : 'not_started'

    return {
      id: day.id,
      originalDayNumber: day.originalDayNumber,
      intensiveDayId: day.intensiveDayId,
      title: day.title,
      status,
      verificationRequired,
      totalRequiredTasks: requiredTasks.length,
      completedRequiredTasks: completedRequiredTasks.length,
      progressPercentage: requiredTasks.length > 0
        ? Math.round(
            (completedRequiredTasks.length / requiredTasks.length) * 100,
          )
        : completed
          ? 100
          : 0,
    }
  })

  const intensiveProgress: Array<{
    id: string
    dayNumber: number
    title: string
    startOriginalDay: number
    endOriginalDay: number
    status: 'locked' | 'unlocked' | 'in_progress' | 'completed'
    unlocked: boolean
    totalChallengeDays: number
    completedChallengeDays: number
    progressPercentage: number
  }> = []

  for (const [index, day] of intensiveDayRecords.entries()) {
    const daysInStage = challengeProgress.filter(
      (challengeDay) => challengeDay.intensiveDayId === day.id,
    )

    const completedDays = daysInStage.filter(
      (challengeDay) => challengeDay.status === 'completed',
    ).length

    const completed =
      daysInStage.length > 0 && completedDays === daysInStage.length

    const hasActivity = daysInStage.some(
      (challengeDay) =>
        challengeDay.status === 'in_progress' ||
        challengeDay.status === 'completed',
    )

    const unlocked =
      index === 0 ||
      intensiveProgress[index - 1]?.status === 'completed'

    const status = completed
      ? 'completed'
      : hasActivity
        ? 'in_progress'
        : unlocked
          ? 'unlocked'
          : 'locked'

    intensiveProgress.push({
      id: day.id,
      dayNumber: day.dayNumber,
      title: day.title,
      startOriginalDay: day.startOriginalDay,
      endOriginalDay: day.endOriginalDay,
      status,
      unlocked,
      totalChallengeDays: daysInStage.length,
      completedChallengeDays: completedDays,
      progressPercentage: daysInStage.length > 0
        ? Math.round((completedDays / daysInStage.length) * 100)
        : 0,
    })
  }

  const completedChallengeDays = challengeProgress.filter(
    (day) => day.status === 'completed',
  ).length

  return {
    summary: {
      totalIntensiveDays: intensiveDayRecords.length,
      completedIntensiveDays: intensiveProgress.filter(
        (day) => day.status === 'completed',
      ).length,
      totalChallengeDays: challengeDayRecords.length,
      completedChallengeDays,
      overallPercentage: challengeDayRecords.length > 0
        ? Math.round(
            (completedChallengeDays / challengeDayRecords.length) * 100,
          )
        : 0,
    },
    intensiveDays: intensiveProgress,
    challengeDays: challengeProgress,
  }
}

// GET /api/progress
router.get('/', async (_req, res) => {
  try {
    const user = getUser(res)

    if (user.role !== 'participant') {
      return res.status(403).json({
        success: false,
        message: 'Participant access required.',
      })
    }

    const progress = await buildProgress(user.id)

    return res.json({ success: true, data: progress })
  } catch (error) {
    console.error('Get participant progress error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve your progress.',
    })
  }
})

// PATCH /api/progress/tasks/:taskId
router.patch('/tasks/:taskId', async (req, res) => {
  try {
    const user = getUser(res)

    if (user.role !== 'participant') {
      return res.status(403).json({
        success: false,
        message: 'Participant access required.',
      })
    }

    const taskId = req.params.taskId
    const { status } = req.body ?? {}

    if (
      typeof taskId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(taskId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid task ID.',
      })
    }

    if (status !== 'in_progress' && status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Status must be in_progress or completed.',
      })
    }

    const [taskRecord] = await db
      .select({
        id: tasks.id,
        isRequired: tasks.isRequired,
        challengeDayId: challengeDays.id,
        originalDayNumber: challengeDays.originalDayNumber,
        intensiveDayId: intensiveDays.id,
        intensiveDayNumber: intensiveDays.dayNumber,
      })
      .from(tasks)
      .innerJoin(
        challengeDays,
        eq(tasks.challengeDayId, challengeDays.id),
      )
      .innerJoin(
        intensiveDays,
        eq(challengeDays.intensiveDayId, intensiveDays.id),
      )
      .where(eq(tasks.id, taskId))
      .limit(1)

    if (!taskRecord) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      })
    }

    if (!taskRecord.isRequired) {
      return res.status(400).json({
        success: false,
        message: 'Optional tasks cannot be used to complete a challenge day.',
      })
    }

    if (
      taskRecord.originalDayNumber === 89 ||
      taskRecord.originalDayNumber === 90
    ) {
      return res.status(403).json({
        success: false,
        message: 'This challenge day requires supervised verification.',
      })
    }

    const [milestone] = await db
      .select({ id: milestones.id })
      .from(milestones)
      .where(eq(milestones.challengeDayId, taskRecord.challengeDayId))
      .limit(1)

    if (milestone) {
      return res.status(403).json({
        success: false,
        message: 'Milestone completion requires admin verification.',
      })
    }

    const progress = await buildProgress(user.id)

    const currentStage = progress.intensiveDays.find(
      (day) => day.dayNumber === taskRecord.intensiveDayNumber,
    )

    if (!currentStage?.unlocked) {
      return res.status(403).json({
        success: false,
        message: 'This intensive day is locked.',
      })
    }

    const now = new Date()

    await db
      .insert(taskProgress)
      .values({
        userId: user.id,
        taskId: taskRecord.id,
        status,
        startedAt: now,
        completedAt: status === 'completed' ? now : null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: [taskProgress.userId, taskProgress.taskId],
        set: {
          status,
          startedAt: now,
          completedAt: status === 'completed' ? now : null,
          updatedAt: now,
        },
      })

    const updatedProgress = await buildProgress(user.id)

    return res.json({
      success: true,
      message: status === 'completed'
        ? 'Task marked as completed.'
        : 'Task marked as in progress.',
      data: updatedProgress,
    })
  } catch (error) {
    console.error('Update task progress error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update task progress.',
    })
  }
})

// GET /api/progress/tasks/:dayNumber
router.get('/tasks/:dayNumber', async (req, res) => {
  try {
    const user = getUser(res)

    if (user.role !== 'participant') {
      return res.status(403).json({
        success: false,
        message: 'Participant access required.',
      })
    }

    const dayNumber = Number(req.params.dayNumber)

    if (!Number.isInteger(dayNumber) || dayNumber < 1 || dayNumber > 90) {
      return res.status(400).json({
        success: false,
        message: 'Invalid challenge day number.',
      })
    }

    const [challengeDay] = await db
      .select({ id: challengeDays.id })
      .from(challengeDays)
      .where(eq(challengeDays.originalDayNumber, dayNumber))
      .limit(1)

    if (!challengeDay) {
      return res.status(404).json({
        success: false,
        message: 'Challenge day not found.',
      })
    }

    const records = await db
      .select({
        id: tasks.id,
        status: taskProgress.status,
      })
      .from(tasks)
      .leftJoin(
        taskProgress,
        and(
          eq(taskProgress.taskId, tasks.id),
          eq(taskProgress.userId, user.id),
        ),
      )
      .where(eq(tasks.challengeDayId, challengeDay.id))
      .orderBy(asc(tasks.taskNumber))

    return res.json({
      success: true,
      data: {
        tasks: records.map((task) => ({
          id: task.id,
          status: task.status ?? 'not_started',
        })),
      },
    })
  } catch (error) {
    console.error('Get task statuses error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve task statuses.',
    })
  }
})

// GET /api/progress/intensive-days/:dayNumber
router.get('/intensive-days/:dayNumber', async (req, res) => {
  try {
    const user = getUser(res)

    if (user.role !== 'participant') {
      return res.status(403).json({
        success: false,
        message: 'Participant access required.',
      })
    }

    const dayNumber = getDayNumber(req.params.dayNumber)

    if (dayNumber === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid intensive day number.',
      })
    }

    const progress = await buildProgress(user.id)

    const intensiveDay = progress.intensiveDays.find(
      (day) => day.dayNumber === dayNumber,
    )

    if (!intensiveDay) {
      return res.status(404).json({
        success: false,
        message: 'Intensive day not found.',
      })
    }

    const stageDays = progress.challengeDays.filter(
      (day) => day.intensiveDayId === intensiveDay.id,
    )

    return res.json({
      success: true,
      data: {
        intensiveDay,
        challengeDays: stageDays,
      },
    })
  } catch (error) {
    console.error('Get intensive day progress error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve intensive day progress.',
    })
  }
})

export default router
