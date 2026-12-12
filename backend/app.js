import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import authRoutes from './routes/auth.js'
import adminRoutes from './routes/admin.js'
import notificationRoutes from './routes/notifications.js'
import postRoutes from './routes/posts.js'
import userRoutes from './routes/users.js'
import { errorHandler, notFound } from './middleware/errors.js'

export function createApp(env) {
  const app = express()
  app.disable('x-powered-by')
  app.locals.env = env

  const allowedOrigins = new Set([env.CLIENT_ORIGIN])
  if (env.NODE_ENV !== 'production') allowedOrigins.add('http://127.0.0.1:5173')

  app.use(helmet())
  app.use(cors({
    credentials: true,
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true)
      return callback(new Error('This origin is not allowed to access the FarmKonek API.'))
    },
  }))
  app.use(express.json({ limit: '20kb' }))
  app.use(cookieParser())

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
  app.use('/api/auth', authRoutes)
  app.use('/api/posts', postRoutes)
  app.use('/api/users', userRoutes)
  app.use('/api/notifications', notificationRoutes)
  app.use('/api/admin', adminRoutes)
  app.use(notFound)
  app.use(errorHandler)
  return app
}
