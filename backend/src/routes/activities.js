import express from 'express'
import { authMiddleware } from '../middleware/auth.js'
import { getProjectActivity } from '../controllers/activityController.js'

const router = express.Router({ mergeParams: true })

router.get('/', authMiddleware, getProjectActivity)

export default router
