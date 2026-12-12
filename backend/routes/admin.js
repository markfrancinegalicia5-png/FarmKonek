import { Router } from 'express'
import mongoose from 'mongoose'
import Comment from '../models/Comment.js'
import Notification from '../models/Notification.js'
import Post from '../models/Post.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { requireAdmin, requireAuth } from '../middleware/auth.js'
import validate from '../middleware/validate.js'
import { articleSchema, articleUpdateSchema } from '../validation/schemas.js'
import { serializePost } from './posts.js'

const router = Router()
router.use(requireAuth, requireAdmin)

router.get('/overview', async (_req, res) => {
  const [users, farmers, buyers, stories, articles, comments] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'farmer' }),
    User.countDocuments({ role: 'buyer' }),
    Post.countDocuments({ type: 'community' }),
    Post.countDocuments({ type: 'article' }),
    Comment.countDocuments(),
  ])
  res.json({ users, farmers, buyers, stories, articles, comments })
})

router.get('/users', async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1)
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20))
  const [users, total] = await Promise.all([
    User.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('name email role location createdAt').lean(),
    User.countDocuments(),
  ])
  res.json({ users: users.map(({ _id, ...user }) => ({ id: String(_id), ...user })), total, page, limit })
})

router.get('/posts', async (req, res) => {
  const posts = await Post.find({ type: 'article' })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('author', 'name role location farmName')
  const postIds = posts.map((post) => post._id)
  const comments = await Comment.find({ post: { $in: postIds } })
    .sort({ createdAt: 1 })
    .populate('author', 'name')
    .lean()
  const commentsByPost = new Map()
  for (const comment of comments) {
    const key = String(comment.post)
    const group = commentsByPost.get(key) || []
    group.push(comment)
    commentsByPost.set(key, group)
  }
  res.json({
    posts: posts.map((post) => serializePost(post, commentsByPost.get(String(post._id)) || [], req.user._id)),
  })
})

router.post('/posts', validate(articleSchema), async (req, res) => {
  const { title, text, topic, image, cropLabel, farm, location } = req.validatedBody
  const post = await Post.create({
    author: req.user._id,
    type: 'article',
    title,
    text,
    topic,
    image: image || '',
    cropLabel: cropLabel || 'FarmKonek community article',
    farm: farm || req.user.farmName || 'FarmKonek',
    location: location || req.user.location || 'Community',
  })
  const populated = await post.populate('author', 'name role location farmName')
  res.status(201).json({ post: serializePost(populated, [], req.user._id) })
})

router.patch('/posts/:id', validate(articleUpdateSchema), async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(404, 'NOT_FOUND', 'The requested article was not found.')
  const post = await Post.findOne({ _id: req.params.id, type: 'article' })
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested article was not found.')
  Object.assign(post, req.validatedBody)
  await post.save()
  const populated = await post.populate('author', 'name role location farmName')
  const comments = await Comment.find({ post: post._id }).sort({ createdAt: 1 }).populate('author', 'name').lean()
  res.json({ post: serializePost(populated, comments, req.user._id) })
})

router.delete('/posts/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(404, 'NOT_FOUND', 'The requested article was not found.')
  const post = await Post.findOneAndDelete({ _id: req.params.id, type: 'article' })
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested article was not found.')
  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    Notification.deleteMany({ post: post._id }),
  ])
  res.status(204).end()
})

router.delete('/comments/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(404, 'NOT_FOUND', 'The requested comment was not found.')
  const comment = await Comment.findByIdAndDelete(req.params.id)
  if (!comment) throw new AppError(404, 'NOT_FOUND', 'The requested comment was not found.')
  res.status(204).end()
})

export default router
