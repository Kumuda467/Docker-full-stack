import mongoose from 'mongoose'

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['owner', 'admin', 'contributor'], default: 'contributor' },
      },
    ],
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('Project', projectSchema)
