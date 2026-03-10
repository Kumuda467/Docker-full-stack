import express from 'express'
import { authMiddleware } from '../middleware/auth.js'
import {
  createProject,
  getProjects,
  getProjectById,
  addMember,
} from '../controllers/projectController.js'

const router = express.Router()

router.post('/', authMiddleware, createProject)
router.get('/', authMiddleware, getProjects)
router.get('/:id', authMiddleware, getProjectById)
router.post('/members', authMiddleware, addMember)

export default router
