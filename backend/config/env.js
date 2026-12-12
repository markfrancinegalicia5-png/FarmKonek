import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'
import { z } from 'zod'

const envPath = fileURLToPath(new URL('../.env', import.meta.url))
const optionalValue = (schema) => z.preprocess((value) => value === '' ? undefined : value, schema.optional())
const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(5001),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  MONGO_URI: z.string().min(1, 'MONGO_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  ADMIN_NAME: optionalValue(z.string().trim().min(2).max(80)),
  ADMIN_EMAIL: optionalValue(z.string().email()),
  ADMIN_PASSWORD: optionalValue(z.string().min(10).max(128)),
}).superRefine((env, context) => {
  if (env.JWT_SECRET.startsWith('replace-this-')) {
    context.addIssue({ code: 'custom', path: ['JWT_SECRET'], message: 'Replace the example value with a unique random secret' })
  }
})

export function loadEnv() {
  dotenv.config({ path: envPath })
  const parsed = envSchema.safeParse(process.env)
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`).join('; ')
    throw new Error(`Invalid backend configuration: ${details}. Copy backend/.env.example to backend/.env and configure it.`)
  }
  return parsed.data
}
