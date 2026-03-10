import Activity from '../models/Activity.js'

export const getProjectActivity = async (req, res, next) => {
  try {
    const { projectId } = req.params

    const activities = await Activity.find({ project: projectId })
      .populate('user', 'name email')
      .sort({ timestamp: -1 })
      .limit(100)

    res.json(activities)
  } catch (error) {
    next(error)
  }
}
