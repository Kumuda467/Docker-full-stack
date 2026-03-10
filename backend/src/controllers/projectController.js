import Project from '../models/Project.js'
import Task from '../models/Task.js'
import Activity from '../models/Activity.js'
import { logger } from '../config/logger.js'
import User from '../models/User.js'

export const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body

    const project = await Project.create({
      name,
      description,
      owner: req.user.id,
      members: [{ user: req.user.id, role: 'owner' }],
    })

    await Activity.create({
      project: project._id,
      user: req.user.id,
      userEmail: req.user.email,
      action: 'Project created',
      entityType: 'project',
      entityId: project._id,
    })

    logger.info(`Project created: ${project._id}`)
    res.status(201).json(project)
  } catch (error) {
    next(error)
  }
}

export const getProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({
      'members.user': req.user.id,
    })
      .populate('owner', 'name email')
      .populate('members.user', 'name email')

    const projectsWithRole = projects.map((project) => {
      const member = project.members.find((m) => m.user._id.toString() === req.user.id)
      return {
        ...project.toObject(),
        role: member?.role,
      }
    })

    res.json(projectsWithRole)
  } catch (error) {
    next(error)
  }
}

export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email')

    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    const isMember = project.members.some((m) => m.user._id.toString() === req.user.id)
    if (!isMember && project.owner._id.toString() !== req.user.id) {
      if (!project.isPublic) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }

    res.json(project)
  } catch (error) {
    next(error)
  }
}

export const addMember = async (req, res, next) => {
  try {
    const { projectId, email, role } = req.body

    const project = await Project.findById(projectId)
    if (!project) {
      return res.status(404).json({ message: 'Project not found' })
    }

    const isOwner = project.owner.toString() === req.user.id
    if (!isOwner) {
      return res.status(403).json({ message: 'Only owner can add members' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    const memberExists = project.members.find((m) => m.user.toString() === user._id.toString())
    if (memberExists) {
      return res.status(400).json({ message: 'User is already a member' })
    }

    project.members.push({ user: user._id, role })
    await project.save()

    await Activity.create({
      project: projectId,
      user: req.user.id,
      userEmail: req.user.email,
      action: `Added ${email} as ${role}`,
      entityType: 'member',
    })

    res.json(project)
  } catch (error) {
    next(error)
  }
}
