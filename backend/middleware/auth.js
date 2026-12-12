import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'

export async function requireAuth(req, _res, next) {
  const token = req.cookies?.farmkonek_session
  if (!token) return next(new AppError(401, 'AUTH_REQUIRED', 'Please sign in to continue.'))

  try {
    const payload = jwt.verify(token, req.app.locals.env.JWT_SECRET)
    const user = await User.findById(payload.sub).populate('following', 'name role location farmName')
    if (!user) return next(new AppError(401, 'AUTH_REQUIRED', 'Your session is no longer valid. Please sign in again.'))
    req.user = user
    return next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return next(new AppError(401, 'AUTH_REQUIRED', 'Your session has expired. Please sign in again.'))
    }
    return next(error)
  }
}

export function requireAdmin(req, _res, next) {
  if (req.user?.role !== 'admin') return next(new AppError(403, 'ADMIN_REQUIRED', 'Administrator access is required.'))
  return next()
}
