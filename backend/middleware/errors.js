import mongoose from 'mongoose'
import AppError from '../utils/AppError.js'

export function notFound(_req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', 'The requested API resource was not found.'))
}

export function errorHandler(error, _req, res, _next) {
  if (error instanceof mongoose.Error.ValidationError || error?.name === 'ZodError') {
    const details = error.issues
      ? error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
      : Object.entries(error.errors || {}).map(([field, issue]) => ({ field, message: issue.message }))
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: details.map((issue) => issue.message).join(' ') || 'Please check the submitted information.',
        details,
      },
    })
  }
  if (error?.code === 11000) {
    return res.status(409).json({ error: { code: 'ALREADY_EXISTS', message: 'An account with that email already exists.' } })
  }
  if (error instanceof AppError) {
    return res.status(error.status).json({ error: { code: error.code, message: error.message } })
  }

  const status = Number.isInteger(error?.status) ? error.status : 500
  if (status < 500) {
    return res.status(status).json({ error: { code: 'REQUEST_ERROR', message: error.message || 'The request could not be completed.' } })
  }
  console.error(error)
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected server error occurred.' } })
}
