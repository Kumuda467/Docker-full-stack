import Queue from 'bull'
import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import dotenv from 'dotenv'
import winston from 'winston'

dotenv.config()

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: '/logs/worker.log' }),
  ],
})

// Connect to MongoDB
await mongoose.connect(process.env.MONGODB_URI || 'mongodb://mongo:27017/colab-hub')
logger.info('Connected to MongoDB')

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

// Create job queues
const emailQueue = new Queue('email-notifications', {
  redis: {
    host: process.env.REDIS_HOST || 'redis',
    port: process.env.REDIS_PORT || 6379,
  },
})

const notificationQueue = new Queue('notifications', {
  redis: {
    host: process.env.REDIS_HOST || 'redis',
    port: process.env.REDIS_PORT || 6379,
  },
})

// Process email jobs
emailQueue.process(async (job) => {
  try {
    const { to, subject, html } = job.data
    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      html,
    })
    logger.info(`Email sent to ${to}`)
    return { success: true }
  } catch (error) {
    logger.error(`Error sending email: ${error.message}`)
    throw error
  }
})

// Process notification jobs
notificationQueue.process(async (job) => {
  try {
    const { type, data } = job.data
    logger.info(`Processing notification: ${type}`, data)
    // Add your notification logic here
    return { success: true }
  } catch (error) {
    logger.error(`Error processing notification: ${error.message}`)
    throw error
  }
})

// Event listeners
emailQueue.on('completed', (job) => {
  logger.info(`Email job completed: ${job.id}`)
})

emailQueue.on('failed', (job, err) => {
  logger.error(`Email job failed: ${job.id}`, err)
})

notificationQueue.on('completed', (job) => {
  logger.info(`Notification job completed: ${job.id}`)
})

notificationQueue.on('failed', (job, err) => {
  logger.error(`Notification job failed: ${job.id}`, err)
})

logger.info('Worker service started...')

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down...')
  await emailQueue.close()
  await notificationQueue.close()
  await mongoose.connection.close()
  process.exit(0)
})
