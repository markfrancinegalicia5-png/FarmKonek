import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { loadEnv } from '../config/env.js'
import User from '../models/User.js'

try {
  const env = loadEnv()
  if (!env.ADMIN_NAME || !env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
    throw new Error('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD in backend/.env before creating the first admin.')
  }
  if (!/[a-z]/i.test(env.ADMIN_PASSWORD) || !/[0-9]/.test(env.ADMIN_PASSWORD)) {
    throw new Error('ADMIN_PASSWORD must contain at least one letter and one number.')
  }

  await mongoose.connect(env.MONGO_URI)
  const existing = await User.exists({ email: env.ADMIN_EMAIL.toLowerCase() })
  if (existing) throw new Error('That email already belongs to an account; no role was changed.')

  const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12)
  await User.create({
    name: env.ADMIN_NAME,
    email: env.ADMIN_EMAIL,
    passwordHash,
    role: 'admin',
  })
  console.log(`Administrator account created for ${env.ADMIN_EMAIL}.`)
} catch (error) {
  console.error('Could not create administrator:', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
