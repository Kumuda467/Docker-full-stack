import express from 'express'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'
import dotenv from 'dotenv'
import { connectDB } from './config/database.js'
import { logger } from './config/logger.js'
import { errorHandler, requestLogger } from './middleware/errorHandler.js'
import { apiLimiter, authLimiter } from './middleware/rateLimiter.js'
import authRoutes from './routes/auth.js'
import projectRoutes from './routes/projects.js'
import taskRoutes from './routes/tasks.js'
import activityRoutes from './routes/activities.js'
import Activity from './models/Activity.js'

dotenv.config()

const app = express()
const server = createServer(app)
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
})

// Database connection
await connectDB()

// Middleware
app.use(express.json())
app.use(cors())
app.use(requestLogger)
app.use('/api/', apiLimiter)
app.use('/api/auth/', authLimiter)

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/projects/:projectId/tasks', taskRoutes)
app.use('/api/projects/:projectId/activities', activityRoutes)

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

// Error handling
app.use(errorHandler)

// WebSocket configuration
const projectRooms = new Map()

io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`)

  socket.on('join-project', (projectId) => {
    socket.join(`project-${projectId}`)
    if (!projectRooms.has(projectId)) {
      projectRooms.set(projectId, new Set())
    }
    projectRooms.get(projectId).add(socket.id)
    logger.info(`User ${socket.id} joined project ${projectId}`)
  })

  socket.on('leave-project', (projectId) => {
    socket.leave(`project-${projectId}`)
    projectRooms.get(projectId)?.delete(socket.id)
    logger.info(`User ${socket.id} left project ${projectId}`)
  })

  socket.on('send-activity', async (data) => {
    try {
      const activity = await Activity.create(data)
      io.to(`project-${data.projectId}`).emit('activity-update', activity)
    } catch (error) {
      logger.error('Error creating activity:', error)
    }
  })

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`)
    projectRooms.forEach((users) => users.delete(socket.id))
  })
})

// Start server
const PORT = process.env.PORT || 3001
server.listen(PORT, '0.0.0.0', () => {
  logger.info(`Server running on port ${PORT}`)
})

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    logger.info('HTTP server closed')
    process.exit(0)
  })
})
