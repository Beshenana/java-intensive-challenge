import { pool } from '../db/index.js'

async function main() {
  const counts = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM curriculum_phases) AS phases,
      (SELECT COUNT(*)::int FROM intensive_days) AS intensive_days,
      (SELECT COUNT(*)::int FROM challenge_days) AS challenge_days,
      (SELECT COUNT(*)::int FROM tasks) AS tasks,
      (SELECT COUNT(*)::int FROM milestones) AS milestones
  `)

  const intensiveDays = await pool.query(`
    SELECT day_number, title, start_original_day, end_original_day
    FROM intensive_days
    ORDER BY day_number
  `)

  const taskDistribution = await pool.query(`
    SELECT
      cd.original_day_number,
      cd.title,
      COUNT(t.id)::int AS task_count
    FROM challenge_days cd
    LEFT JOIN tasks t ON t.challenge_day_id = cd.id
    GROUP BY cd.id, cd.original_day_number, cd.title
    HAVING COUNT(t.id) > 0
    ORDER BY cd.original_day_number
  `)

  const milestoneRecords = await pool.query(`
    SELECT
      m.milestone_number,
      cd.original_day_number,
      m.title
    FROM milestones m
    JOIN challenge_days cd ON cd.id = m.challenge_day_id
    ORDER BY m.milestone_number
  `)

  console.log('\n===== DATABASE COUNTS =====')
  console.table(counts.rows)

  console.log('\n===== INTENSIVE DAY RANGES =====')
  console.table(intensiveDays.rows)

  console.log('\n===== DAYS WITH ACTIONABLE TASKS =====')
  console.table(taskDistribution.rows)

  console.log('\n===== MILESTONE ASSOCIATIONS =====')
  console.table(milestoneRecords.rows)

  const row = counts.rows[0]

  if (
    row?.phases !== 9 ||
    row?.intensive_days !== 9 ||
    row?.challenge_days !== 90 ||
    row?.milestones !== 6
  ) {
    throw new Error('Curriculum database counts do not match expectations.')
  }

  console.log('\nVerification passed.')
}

main()
  .catch((error) => {
    console.error('Verification failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await pool.end()
  })
