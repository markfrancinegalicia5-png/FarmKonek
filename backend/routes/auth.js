import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { rateLimit } from 'express-rate-limit'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { serializeCurrentUser } from '../utils/serialize.js'
import { requireAuth } from '../middleware/auth.js'
import validate from '../middleware/validate.js'
import { loginSchema, registerSchema } from '../validation/schemas.js'

const router = Router()
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: { code: 'RATE_LIMITED', message: 'Too many sign-in attempts. Please try again later.' } },
})
const sessionCookie = 'farmkonek_session'

function cookieOptions(req, remember) {
  const options = {
    httpOnly: true,
    secure: req.app.locals.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  }
  if (remember) options.maxAge = 7 * 24 * 60 * 60 * 1000
  return options
}

function startSession(req, res, user, remember = false) {
  const token = jwt.sign(
    { sub: String(user._id), role: user.role },
    req.app.locals.env.JWT_SECRET,
    { expiresIn: '7d' },
  )
  res.cookie(sessionCookie, token, cookieOptions(req, remember))
}

router.post('/register', authLimiter, validate(registerSchema), async (req, res) => {
  const { name, email, password, role } = req.validatedBody
  const existing = await User.exists({ email })
  if (existing) throw new AppError(409, 'EMAIL_IN_USE', 'An account with that email already exists.')

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await User.create({ name, email, passwordHash, role })
  startSession(req, res, user)
  return res.status(201).json({ user: serializeCurrentUser(user) })
})

router.post('/login', authLimiter, validate(loginSchema), async (req, res) => {
  const { email, password, remember } = req.validatedBody
  const user = await User.findOne({ email }).select('+passwordHash').populate('following', 'name role location farmName')
  const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false
  if (!passwordMatches) throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.')

  startSession(req, res, user, remember)
  return res.json({ user: serializeCurrentUser(user) })
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: serializeCurrentUser(req.user) })
})

router.post('/logout', (_req, res) => {
  res.clearCookie(sessionCookie, {
    httpOnly: true,
    secure: res.app.locals.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })
  res.status(204).end()
})

export default router
