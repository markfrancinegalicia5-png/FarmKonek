import { Router } from 'express'
import Notification from '../models/Notification.js'
import { requireAuth } from '../middleware/auth.js'
import { relativeTime } from '../utils/serialize.js'

const router = Router()

router.get('/', requireAuth, async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 })
    .limit(100)
    .populate('actor', 'name')
    .lean()
  res.json({
    notifications: notifications.map((item) => ({
      id: String(item._id),
      title: `${item.actor?.name || 'A community member'} ${item.message}`,
      detail: item.type === 'comment' ? item.message.replace(/^commented on your post: /, '') : '',
      time: relativeTime(item.createdAt),
      icon: item.type,
      unread: !item.readAt,
      createdAt: item.createdAt,
    })),
  })
})

router.patch('/read', requireAuth, async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, readAt: null },
    { $set: { readAt: new Date() } },
  )
  res.json({ updated: true })
})

export default router
