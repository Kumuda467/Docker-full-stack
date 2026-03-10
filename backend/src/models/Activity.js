import mongoose from 'mongoose'

const activitySchema = new mongoose.Schema(
  {
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userEmail: String,
    action: { type: String, required: true },
    entityType: String,
    entityId: mongoose.Schema.Types.ObjectId,
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
)

// TTL index to auto-delete activities after 30 days
activitySchema.index({ timestamp: 1 }, { expireAfterSeconds: 2592000 })

export default mongoose.model('Activity', activitySchema)
