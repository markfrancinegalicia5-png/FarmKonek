import { z } from 'zod'

const email = z.string().trim().email().max(254).transform((value) => value.toLowerCase())
const password = z.string()
  .min(10, 'Password must be at least 10 characters')
  .max(128)
  .regex(/[a-z]/i, 'Password must include a letter')
  .regex(/[0-9]/, 'Password must include a number')
const topic = z.enum(['Growing tips', 'Farm life', 'Community', 'Market updates'])

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email,
  password,
  role: z.enum(['buyer', 'farmer']),
}).strict()

export const loginSchema = z.object({
  email,
  password: z.string().min(1).max(128),
  remember: z.boolean().optional().default(false),
}).strict()

export const communityPostSchema = z.object({
  text: z.string().trim().min(1).max(700),
  topic: topic.default('Farm life'),
  image: z.string().trim().max(500).optional(),
  cropLabel: z.string().trim().max(100).optional(),
}).strict()

export const articleSchema = communityPostSchema.extend({
  title: z.string().trim().min(3).max(140),
  farm: z.string().trim().max(120).optional(),
  location: z.string().trim().max(120).optional(),
}).strict()

export const communityPostUpdateSchema = communityPostSchema.partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one post field is required')

export const articleUpdateSchema = articleSchema.partial()
  .refine((value) => Object.keys(value).length > 0, 'At least one article field is required')

export const commentSchema = z.object({
  text: z.string().trim().min(1).max(500),
}).strict()

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  location: z.string().trim().max(120).optional(),
  farmName: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(500).optional(),
}).strict().refine((value) => Object.keys(value).length > 0, 'At least one profile field is required')
