import Task from '../models/Task.js'
import Project from '../models/Project.js'
import Activity from '../models/Activity.js'
import { logger } from '../config/logger.js'

export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority } = req.body
    const { projectId } = req.params

    const project = await Project.findById(projectId)
    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    const task = await Task.create({
      title,
      description,
      priority,
      project: projectId,
      createdBy: req.user.id,
    })

    await Activity.create({
      project: projectId,
      user: req.user.id,
      userEmail: req.user.email,
      action: `Created task: ${title}`,
      entityType: 'task',
      entityId: task._id,
    })

    logger.info(`Task created: ${task._id}`)
    res.status(201).json(task)
  } catch (error) {
    next(error)
  }
}

export const getProjectTasks = async (req, res, next) => {
  try {
    const { projectId } = req.params

    const tasks = await Task.find({ project: projectId })
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')

    res.json(tasks)
  } catch (error) {
    next(error)
  }
}

export const updateTask = async (req, res, next) => {
  try {
    const { taskId } = req.params
    const { status, assignee } = req.body

    const task = await Task.findByIdAndUpdate(
      taskId,
      { status, assignee },
      { new: true }
    )
      .populate('assignee', 'name email')
      .populate('createdBy', 'name email')

    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    await Activity.create({
      project: task.project,
      user: req.user.id,
      userEmail: req.user.email,
      action: `Updated task: ${task.title} to ${status}`,
      entityType: 'task',
      entityId: task._id,
    })

    logger.info(`Task updated: ${taskId}`)
    res.json(task)
  } catch (error) {
    next(error)
  }
}

export const deleteTask = async (req, res, next) => {
  try {
    const { taskId } = req.params

    const task = await Task.findByIdAndDelete(taskId)
    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    await Activity.create({
      project: task.project,
      user: req.user.id,
      userEmail: req.user.email,
      action: `Deleted task: ${task.title}`,
      entityType: 'task',
      entityId: task._id,
    })

    logger.info(`Task deleted: ${taskId}`)
    res.json({ message: 'Task deleted' })
  } catch (error) {
    next(error)
  }
}
