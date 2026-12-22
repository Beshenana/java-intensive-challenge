import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'

import { pool } from './db/index.js'
import { authRoutes } from './modules/auth/index.js'
import { curriculumRoutes } from './modules/curriculum/index.js'
import { solutionsRoutes } from './modules/solutions/index.js'
import { progressRoutes } from './modules/progress/index.js'

const app = express()
const PORT = process.env.PORT || 5000

// Security middleware
app.use(helmet())

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

// Request parsing middleware
app.use(express.json())
app.use(cookieParser())

// API routes
app.use('/api/auth', authRoutes)
app.use('/api/curriculum', curriculumRoutes)
app.use('/api/solutions', solutionsRoutes)
app.use('/api/progress', progressRoutes)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Java Intensive Challenge API is running!',
  })
})

// Database connection test
app.get('/api/db-test', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW()')

    res.json({
      success: true,
      message: 'PostgreSQL connected successfully!',
      time: result.rows[0].now,
    })
  } catch (error) {
    console.error('Database connection failed:', error)

    res.status(500).json({
      success: false,
      message: 'Database connection failed',
    })
  }
})

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})