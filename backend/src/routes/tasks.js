import express from 'express'
import { authMiddleware } from '../middleware/auth.js'
import {
  createTask,
  getProjectTasks,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js'

const router = express.Router({ mergeParams: true })

router.post('/', authMiddleware, createTask)
router.get('/', authMiddleware, getProjectTasks)
router.patch('/:taskId', authMiddleware, updateTask)
router.delete('/:taskId', authMiddleware, deleteTask)

export default router
