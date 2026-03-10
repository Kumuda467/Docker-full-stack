import mongoose from 'mongoose'
import { logger } from './logger.js'

export const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://mongo:27017/colab-hub'
    
    await mongoose.connect(mongoUri, {
      retryWrites: true,
      w: 'majority',
    })
    
    logger.info('MongoDB connected successfully')
  } catch (error) {
    logger.error('MongoDB connection error:', error)
    process.exit(1)
  }
}

export const closeDB = async () => {
  try {
    await mongoose.connection.close()
    logger.info('MongoDB disconnected')
  } catch (error) {
    logger.error('Error closing MongoDB:', error)
  }
}
