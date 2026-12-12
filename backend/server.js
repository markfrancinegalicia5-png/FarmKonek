import mongoose from 'mongoose'
import { createApp } from './app.js'
import { loadEnv } from './config/env.js'

let server

try {
  const env = loadEnv()
  await mongoose.connect(env.MONGO_URI)
  console.log('Connected to MongoDB.')

  const app = createApp(env)
  server = app.listen(env.PORT, () => {
    console.log(`FarmKonek API listening on http://127.0.0.1:${env.PORT}`)
  })

  async function shutdown(signal) {
    console.log(`${signal} received; closing FarmKonek API.`)
    if (server) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
    await mongoose.disconnect()
    process.exit(0)
  }

  process.once('SIGINT', () => shutdown('SIGINT').catch((error) => {
    console.error('API shutdown failed:', error)
    process.exitCode = 1
  }))
  process.once('SIGTERM', () => shutdown('SIGTERM').catch((error) => {
    console.error('API shutdown failed:', error)
    process.exitCode = 1
  }))
} catch (error) {
  console.error('FarmKonek API failed to start:', error.message)
  process.exitCode = 1
}
