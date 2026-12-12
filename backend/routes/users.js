import { Router } from 'express'
import mongoose from 'mongoose'
import Notification from '../models/Notification.js'
import Post from '../models/Post.js'
import User from '../models/User.js'
import AppError from '../utils/AppError.js'
import { serializeCurrentUser, serializePublicUser } from '../utils/serialize.js'
import { requireAuth } from '../middleware/auth.js'
import validate from '../middleware/validate.js'
import { profileSchema } from '../validation/schemas.js'

const router = Router()

router.get('/suggestions', requireAuth, async (req, res) => {
  const excludedIds = [req.user._id, ...req.user.following.map((person) => person._id)]
  const people = await User.find({
    _id: { $nin: excludedIds },
    role: { $in: ['buyer', 'farmer'] },
  })
    .sort({ createdAt: -1 })
    .limit(10)
    .select('name role location farmName')
    .lean()
  res.json({ people: people.map(serializePublicUser) })
})

router.patch('/me', requireAuth, validate(profileSchema), async (req, res) => {
  Object.assign(req.user, req.validatedBody)
  await req.user.save()
  await req.user.populate('following', 'name role location farmName')
  res.json({ user: serializeCurrentUser(req.user) })
})

router.get('/:id', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(404, 'NOT_FOUND', 'The requested profile was not found.')
  const user = await User.findById(req.params.id).select('name role location farmName bio createdAt')
  if (!user) throw new AppError(404, 'NOT_FOUND', 'The requested profile was not found.')
  const [current, followersCount, storyCount] = await Promise.all([
    User.findById(user._id).select('following').lean(),
    User.countDocuments({ following: user._id }),
    Post.countDocuments({ author: user._id, type: 'community' }),
  ])
  res.json({
    user: {
      ...serializePublicUser(user),
      followingCount: current?.following.length || 0,
      followersCount,
      storyCount,
      joinedAt: user.createdAt,
    },
  })
})

router.post('/:id/follow', requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new AppError(404, 'NOT_FOUND', 'The requested member was not found.')
  const target = await User.findById(req.params.id).select('name role location farmName')
  if (!target || target.role === 'admin') throw new AppError(404, 'NOT_FOUND', 'The requested member was not found.')
  if (String(target._id) === String(req.user._id)) throw new AppError(400, 'CANNOT_FOLLOW_SELF', 'You cannot follow your own profile.')

  const isFollowing = req.user.following.some((person) => String(person._id) === String(target._id))
  if (isFollowing) {
    await User.updateOne({ _id: req.user._id }, { $pull: { following: target._id } })
    await Notification.deleteOne({ recipient: target._id, actor: req.user._id, type: 'follow' })
  } else {
    await User.updateOne({ _id: req.user._id }, { $addToSet: { following: target._id } })
    await Notification.create({
      recipient: target._id,
      actor: req.user._id,
      type: 'follow',
      message: 'started following you',
    })
  }
  res.json({ following: !isFollowing, person: serializePublicUser(target) })
})

export default router
