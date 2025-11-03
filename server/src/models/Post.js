import mongoose from 'mongoose'

const PostSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  content: String,
  mediaUrl: String,
  scheduledFor: Date,
  status: { type: String, enum: ['scheduled', 'published', 'failed'], default: 'scheduled' },
  retries: { type: Number, default: 0 },
  publishedAt: Date,
  targetAccounts: [String]
}, { timestamps: true })

export default mongoose.model('Post', PostSchema)
