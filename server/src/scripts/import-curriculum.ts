import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { eq } from 'drizzle-orm'

import { db, pool } from '../db/index.js'
import {
  curriculumPhases,
  intensiveDays,
  challengeDays,
  tasks,
  milestones,
  curriculumImports,
} from '../db/schema/index.js'

const SOURCE_DIRECTORY = resolve(
  process.cwd(),
  '../../CoSc3053-Java-Mastery',
)

const PHASES = [
  {
    number: 1,
    title: 'Foundations',
    start: 1,
    end: 18,
    description:
      'Java Execution Model, Primitives, Arrays, Strings, OOP, Collections, Streams, Modern Java',
  },
  {
    number: 2,
    title: 'I/O Streams',
    start: 19,
    end: 24,
    description:
      'File System, NIO.2, Byte Streams, Character Streams, Object Serialization, CSV Engine',
  },
  {
    number: 3,
    title: 'JavaFX GUI',
    start: 25,
    end: 38,
    description:
      'Stage/Scene Graph, Layout Panes, Event Model, TableView, Properties, FXML, CSS, Tasks',
  },
  {
    number: 4,
    title: 'JDBC & Persistence',
    start: 39,
    end: 48,
    description:
      'RDBMS, SQL, JDBC Architecture, PreparedStatement, DAO Pattern, Transactions, Batching',
  },
  {
    number: 5,
    title: 'Networking (TCP/UDP)',
    start: 49,
    end: 58,
    description:
      'Sockets, TCP Echo & Multithreaded Servers, UDP Discovery, Application Protocols',
  },
  {
    number: 6,
    title: 'Multithreading',
    start: 59,
    end: 68,
    description:
      'Thread Life Cycle, Synchronization, Locking, Executors, Virtual Threads (Loom), Deadlocks',
  },
  {
    number: 7,
    title: 'RMI & Distributed Systems',
    start: 69,
    end: 73,
    description:
      'RMI Architecture, Remote Interfaces, RMI Callbacks, Distributed Data Services',
  },
  {
    number: 8,
    title: 'Servlets, Web & Spring Boot',
    start: 74,
    end: 81,
    description:
      'HTTP Protocol, Servlets, Spring Web, Sessions, MVC, Spring Data JPA, REST APIs',
  },
  {
    number: 9,
    title: 'Integrated Capstone',
    start: 82,
    end: 90,
    description:
      'End-to-End Microservice / Desktop System, Security Audit, Testing, JAR Packaging, Demo',
  },
] as const

const MILESTONES = [
  { day: 18, number: 1 },
  { day: 33, number: 2 },
  { day: 48, number: 3 },
  { day: 58, number: 4 },
  { day: 68, number: 5 },
  { day: 81, number: 6 },
] as const

const GENERIC_TODO_TEXT = new Set([
  'Execute task logic and validate invariants',
  'Output confirmation results',
])

interface CurriculumFile {
  dayNumber: number
  filename: string
  markdown: string
  title: string
  goal: string | null
  todos: Array<{
    identifier: string
    description: string
  }>
}

function extractCurriculumFile(
  filename: string,
  markdown: string,
): CurriculumFile {
  const filenameMatch = filename.match(/^Day_(\d{2})_.*\.md$/)

  if (!filenameMatch) {
    throw new Error(`Invalid curriculum filename: ${filename}`)
  }

  const dayNumber = Number(filenameMatch[1])

  const titleMatch = markdown.match(
    /^#\s+Day\s+\d+\s*:\s*(.+)$/m,
  )

  if (!titleMatch?.[1]) {
    throw new Error(`Missing day title in ${filename}`)
  }

  const goalMatch = markdown.match(
    /^##\s+.*Goal of the Day\s*\r?\n([\s\S]*?)(?=\r?\n##\s|$)/m,
  )

  const todos = Array.from(
    markdown.matchAll(
      /^[ \t]*\/\/\s*TODO\s+(\d+(?:\.\d+)?):\s*(.+?)\s*$/gm,
    ),
  )
    .map((match) => ({
      identifier: match[1]!,
      description: match[2]!.trim(),
    }))
    .filter(({ description }) => {
      if (GENERIC_TODO_TEXT.has(description)) return false

      // These are repeated structural placeholders, not actionable tasks.
      if (description.startsWith('Initialize core components for ')) {
        return false
      }

      return true
    })

  return {
    dayNumber,
    filename,
    markdown,
    title: titleMatch[1].trim(),
    goal: goalMatch?.[1]?.trim() || null,
    todos,
  }
}

function findPhase(dayNumber: number) {
  const phase = PHASES.find(
    (item) =>
      dayNumber >= item.start && dayNumber <= item.end,
  )

  if (!phase) {
    throw new Error(`No phase found for original Day ${dayNumber}`)
  }

  return phase
}

async function loadCurriculum(): Promise<CurriculumFile[]> {
  const filenames = (await readdir(SOURCE_DIRECTORY))
    .filter((filename) => /^Day_\d{2}_.*\.md$/i.test(filename))
    .sort()

  if (filenames.length !== 90) {
    throw new Error(
      `Expected exactly 90 Markdown files, found ${filenames.length}.`,
    )
  }

  const files: CurriculumFile[] = []

  for (const filename of filenames) {
    const markdown = await readFile(
      join(SOURCE_DIRECTORY, filename),
      'utf8',
    )

    files.push(extractCurriculumFile(filename, markdown))
  }

  files.sort((a, b) => a.dayNumber - b.dayNumber)

  for (let index = 0; index < 90; index++) {
    const expectedDay = index + 1

    if (files[index]?.dayNumber !== expectedDay) {
      throw new Error(
        `Missing or duplicated original Day ${expectedDay}.`,
      )
    }
  }

  return files
}

function calculateSourceVersion(files: CurriculumFile[]) {
  const hash = createHash('sha256')

  for (const file of files) {
    hash.update(file.filename)
    hash.update('\0')
    hash.update(file.markdown)
    hash.update('\0')
  }

  return hash.digest('hex')
}

async function main() {
  let importId: string | undefined

  try {
    console.log('Loading official Java curriculum...')

    const files = await loadCurriculum()
    const sourceVersion = calculateSourceVersion(files)

    console.log(`Found ${files.length} original challenge days.`)
    console.log(`Source fingerprint: ${sourceVersion}`)

    const [importRecord] = await db
      .insert(curriculumImports)
      .values({
        source: SOURCE_DIRECTORY,
        sourceVersion,
        status: 'running',
      })
      .returning({ id: curriculumImports.id })

    if (!importRecord) {
      throw new Error('Could not create curriculum import record.')
    }

    importId = importRecord.id

    const summary = await db.transaction(async (tx) => {
      let phaseCount = 0
      let intensiveDayCount = 0
      let challengeDayCount = 0
      let taskCount = 0
      let milestoneCount = 0

      const phaseIds = new Map<number, string>()
      const intensiveDayIds = new Map<number, string>()
      const challengeDayIds = new Map<number, string>()

      // 1. Import the nine curriculum phases.
      for (const phase of PHASES) {
        const [record] = await tx
          .insert(curriculumPhases)
          .values({
            phaseNumber: phase.number,
            title: phase.title,
            description: phase.description,
          })
          .onConflictDoUpdate({
            target: curriculumPhases.phaseNumber,
            set: {
              title: phase.title,
              description: phase.description,
            },
          })
          .returning({ id: curriculumPhases.id })

        if (!record) {
          throw new Error(`Could not import Phase ${phase.number}`)
        }

        phaseIds.set(phase.number, record.id)
        phaseCount++
      }

      // 2. Import the nine intensive days (ten original days each).
      for (let dayNumber = 1; dayNumber <= 9; dayNumber++) {
        const start = (dayNumber - 1) * 10 + 1
        const end = dayNumber * 10

        const [record] = await tx
          .insert(intensiveDays)
          .values({
            dayNumber,
            title: `Intensive Day ${dayNumber}`,
            description: `Original curriculum Days ${start}–${end}`,
            startOriginalDay: start,
            endOriginalDay: end,
          })
          .onConflictDoUpdate({
            target: intensiveDays.dayNumber,
            set: {
              title: `Intensive Day ${dayNumber}`,
              description: `Original curriculum Days ${start}–${end}`,
              startOriginalDay: start,
              endOriginalDay: end,
            },
          })
          .returning({ id: intensiveDays.id })

        if (!record) {
          throw new Error(
            `Could not import Intensive Day ${dayNumber}`,
          )
        }

        intensiveDayIds.set(dayNumber, record.id)
        intensiveDayCount++
      }

      // 3. Import all 90 original challenge days and their tasks.
      for (const file of files) {
        const phase = findPhase(file.dayNumber)
        const intensiveDayNumber = Math.ceil(file.dayNumber / 10)

        const phaseId = phaseIds.get(phase.number)
        const intensiveDayId = intensiveDayIds.get(
          intensiveDayNumber,
        )

        if (!phaseId || !intensiveDayId) {
          throw new Error(
            `Missing phase or intensive-day reference for Day ${file.dayNumber}`,
          )
        }

        const [challengeDay] = await tx
          .insert(challengeDays)
          .values({
            originalDayNumber: file.dayNumber,
            phaseId,
            intensiveDayId,
            title: file.title,
            rawMarkdown: file.markdown,
          })
          .onConflictDoUpdate({
            target: challengeDays.originalDayNumber,
            set: {
              phaseId,
              intensiveDayId,
              title: file.title,
              rawMarkdown: file.markdown,
              updatedAt: new Date(),
            },
          })
          .returning({ id: challengeDays.id })

        if (!challengeDay) {
          throw new Error(
            `Could not import original Day ${file.dayNumber}`,
          )
        }

        challengeDayIds.set(file.dayNumber, challengeDay.id)
        challengeDayCount++

        // Only actionable TODO entries become database tasks.
        for (const [index, todo] of file.todos.entries()) {
          if (todo.description.length > 250) {
            throw new Error(
              `Task title exceeds 250 characters on Day ${file.dayNumber}: ${todo.description}`,
            )
          }

          await tx
            .insert(tasks)
            .values({
              challengeDayId: challengeDay.id,
              taskNumber: index + 1,
              title: todo.description,
              description: `Original TODO identifier: ${todo.identifier}`,
              isRequired: true,
            })
            .onConflictDoUpdate({
              target: [
                tasks.challengeDayId,
                tasks.taskNumber,
              ],
              set: {
                title: todo.description,
                description: `Original TODO identifier: ${todo.identifier}`,
                isRequired: true,
              },
            })

          taskCount++
        }
      }

      // 4. Import the six official milestones.
      for (const milestone of MILESTONES) {
        const challengeDayId = challengeDayIds.get(
          milestone.day,
        )

        const file = files.find(
          (item) => item.dayNumber === milestone.day,
        )

        if (!challengeDayId || !file) {
          throw new Error(
            `Missing challenge day for milestone ${milestone.number}`,
          )
        }

        await tx
          .insert(milestones)
          .values({
            challengeDayId,
            milestoneNumber: milestone.number,
            title: file.title,
            description: file.goal,
          })
          .onConflictDoUpdate({
            target: [
              milestones.challengeDayId,
              milestones.milestoneNumber,
            ],
            set: {
              title: file.title,
              description: file.goal,
            },
          })

        milestoneCount++
      }

      return {
        phases: phaseCount,
        intensiveDays: intensiveDayCount,
        challengeDays: challengeDayCount,
        actionableTasks: taskCount,
        milestones: milestoneCount,
        supervisedExamDay: 89,
        finalCapstoneDay: 90,
      }
    })

    await db
      .update(curriculumImports)
      .set({
        status: 'completed',
        summary,
        completedAt: new Date(),
      })
      .where(eq(curriculumImports.id, importId))

    console.log('\nCurriculum import completed successfully.')
    console.table(summary)
    console.log(`Import record: ${importId}`)
  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error)

    if (importId) {
      await db
        .update(curriculumImports)
        .set({
          status: 'failed',
          errorMessage: message,
          completedAt: new Date(),
        })
        .where(eq(curriculumImports.id, importId))
    }

    console.error('\nCurriculum import failed:')
    console.error(message)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

await main()
