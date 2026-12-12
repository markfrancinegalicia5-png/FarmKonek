import { Router } from 'express'
import mongoose from 'mongoose'
import { rateLimit } from 'express-rate-limit'
import Comment from '../models/Comment.js'
import Notification from '../models/Notification.js'
import Post from '../models/Post.js'
import AppError from '../utils/AppError.js'
import { relativeTime, serializePublicUser } from '../utils/serialize.js'
import { requireAuth } from '../middleware/auth.js'
import validate from '../middleware/validate.js'
import { commentSchema, communityPostSchema, communityPostUpdateSchema } from '../validation/schemas.js'

const router = Router()
const commentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
})
const topics = new Set(['Growing tips', 'Farm life', 'Community', 'Market updates'])

function assertObjectId(value) {
  if (!mongoose.isValidObjectId(value)) throw new AppError(404, 'NOT_FOUND', 'The requested post was not found.')
}

function serializeComment(comment) {
  return {
    id: String(comment._id),
    author: comment.author.name,
    authorId: String(comment.author._id),
    text: comment.text,
    createdAt: comment.createdAt,
  }
}

export function serializePost(post, comments, currentUserId) {
  const author = serializePublicUser(post.author)
  return {
    id: String(post._id),
    author: author.name,
    authorId: author.id,
    farm: post.farm || author.farmName || `${author.name}'s Farm`,
    location: post.location || author.location || 'Local community',
    initials: author.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join(''),
    color: ['sage', 'coral', 'plum', 'green'][String(post.author._id).charCodeAt(0) % 4],
    time: relativeTime(post.createdAt),
    topic: post.topic,
    title: post.title || '',
    text: post.text,
    image: post.image || '',
    crop: '',
    cropLabel: post.cropLabel || (post.type === 'article' ? 'FarmKonek community article' : 'Shared with the community'),
    type: post.type,
    likes: post.likes.length,
    liked: post.likes.some((id) => String(id) === String(currentUserId)),
    comments: comments.map(serializeComment),
  }
}

router.get('/', requireAuth, async (req, res) => {
  const filter = {}
  if (req.query.topic && req.query.topic !== 'For you' && req.query.topic !== 'Following') {
    if (!topics.has(req.query.topic)) throw new AppError(400, 'INVALID_TOPIC', 'Choose a valid feed topic.')
    filter.topic = req.query.topic
  }
  if (req.query.topic === 'Following') {
    const followingIds = req.user.following.map((user) => user._id)
    filter.author = { $in: followingIds }
  }
  const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : ''
  if (query) {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const match = new RegExp(escaped, 'i')
    filter.$or = [{ text: match }, { farm: match }, { location: match }, { topic: match }]
  }

  const posts = await Post.find(filter)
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

router.post('/', requireAuth, validate(communityPostSchema), async (req, res) => {
  const { text, topic, image, cropLabel } = req.validatedBody
  const post = await Post.create({
    author: req.user._id,
    type: 'community',
    text,
    topic,
    image: image || '',
    cropLabel: cropLabel || 'Shared with the community',
    farm: req.user.farmName || `${req.user.name}'s Farm`,
    location: req.user.location || 'Local community',
  })
  const populated = await post.populate('author', 'name role location farmName')
  return res.status(201).json({ post: serializePost(populated, [], req.user._id) })
})

router.patch('/:id', requireAuth, validate(communityPostUpdateSchema), async (req, res) => {
  assertObjectId(req.params.id)
  const post = await Post.findById(req.params.id)
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested post was not found.')
  if (post.type === 'article' && req.user.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Only an administrator can edit articles.')
  if (String(post.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'You can only edit your own community stories.')
  }
  if (post.type === 'article') throw new AppError(403, 'FORBIDDEN', 'Articles must be edited in the administrator studio.')
  Object.assign(post, req.validatedBody)
  await post.save()
  const populated = await post.populate('author', 'name role location farmName')
  const comments = await Comment.find({ post: post._id }).sort({ createdAt: 1 }).populate('author', 'name').lean()
  return res.json({ post: serializePost(populated, comments, req.user._id) })
})

router.delete('/:id', requireAuth, async (req, res) => {
  assertObjectId(req.params.id)
  const post = await Post.findById(req.params.id)
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested post was not found.')
  if (post.type === 'article' && req.user.role !== 'admin') throw new AppError(403, 'FORBIDDEN', 'Only an administrator can delete articles.')
  if (String(post.author) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError(403, 'FORBIDDEN', 'You can only remove your own community stories.')
  }
  await Promise.all([
    post.deleteOne(),
    Comment.deleteMany({ post: post._id }),
    Notification.deleteMany({ post: post._id }),
  ])
  return res.status(204).end()
})

router.put('/:id/like', requireAuth, async (req, res) => {
  assertObjectId(req.params.id)
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $addToSet: { likes: req.user._id } },
    { new: true },
  )
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested post was not found.')
  if (String(post.author) !== String(req.user._id)) {
    await Notification.updateOne(
      { recipient: post.author, actor: req.user._id, post: post._id, type: 'like' },
      { $setOnInsert: { message: 'liked your post' } },
      { upsert: true },
    )
  }
  return res.json({ liked: true, likes: post.likes.length })
})

router.delete('/:id/like', requireAuth, async (req, res) => {
  assertObjectId(req.params.id)
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $pull: { likes: req.user._id } },
    { new: true },
  )
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested post was not found.')
  await Notification.deleteOne({ recipient: post.author, actor: req.user._id, post: post._id, type: 'like' })
  return res.json({ liked: false, likes: post.likes.length })
})

router.post('/:id/comments', commentLimiter, requireAuth, validate(commentSchema), async (req, res) => {
  assertObjectId(req.params.id)
  const post = await Post.findById(req.params.id)
  if (!post) throw new AppError(404, 'NOT_FOUND', 'The requested post was not found.')
  const comment = await Comment.create({
    post: post._id,
    author: req.user._id,
    text: req.validatedBody.text,
  })
  const populated = await comment.populate('author', 'name')
  if (String(post.author) !== String(req.user._id)) {
    await Notification.create({
      recipient: post.author,
      actor: req.user._id,
      post: post._id,
      type: 'comment',
      message: `commented on your post: ${comment.text.slice(0, 180)}`,
    })
  }
  return res.status(201).json({ comment: serializeComment(populated) })
})

export default router
