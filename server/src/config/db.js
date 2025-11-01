import mongoose from 'mongoose'

export async function connectDB (uri) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smm'
  mongoose.set('strictQuery', true)
  await mongoose.connect(mongoUri)
  return mongoose.connection
}
