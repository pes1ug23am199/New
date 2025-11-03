import mongoose from 'mongoose'

const MessageSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  provider: String,
  threadId: String,
  text: String,
  direction: { type: String, enum: ['in', 'out'] },
  createdAt: { type: Date, default: Date.now }
})

export default mongoose.model('Message', MessageSchema)
