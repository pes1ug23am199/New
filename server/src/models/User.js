import mongoose from 'mongoose'

const LinkedAccountSchema = new mongoose.Schema({
  provider: String,
  username: String,
  accessTokenEnc: String,
  refreshTokenEnc: String,
  connected: { type: Boolean, default: false },
  lastSync: Date
}, { _id: false })

const UserSchema = new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  passwordHash: String,
  role: { type: String, enum: ['admin', 'editor', 'viewer'], default: 'editor' },
  otpCode: String,
  otpExpires: Date,
  failedLoginCount: { type: Number, default: 0 },
  lockedUntil: Date,
  linkedAccounts: [LinkedAccountSchema]
}, { timestamps: true })

export default mongoose.model('User', UserSchema)
