import mongoose from 'mongoose'
import { loadEnv } from '../config/env.js'
import Post from '../models/Post.js'
import User from '../models/User.js'

const demoPosts = [
  {
    topic: 'Growing tips',
    text: 'Our tomatoes are finally blushing. Giving each plant more breathing room and checking the soil before watering made a big difference this season.',
    image: '/tomato.jpg',
    cropLabel: 'Tomato harvest',
    farm: 'Reyes Family Farm',
    location: 'Benguet',
  },
  {
    topic: 'Farm life',
    text: 'Morning harvest is done and the lettuce is headed to the community market. There is nothing like a cool mountain morning and a full basket.',
    image: '/lettuce.jpg',
    cropLabel: 'Fresh lettuce',
    farm: 'Green Valley Farm',
    location: 'La Trinidad',
  },
  {
    topic: 'Community',
    text: 'We are swapping seeds at the barangay hall this Saturday. Bring what you can, take what you need, and let us keep good varieties growing in our community.',
    image: '',
    cropLabel: 'Community seed swap',
    farm: 'Hilltop Organics',
    location: 'Atok',
  },
]

try {
  const env = loadEnv()
  await mongoose.connect(env.MONGO_URI)
  const admin = await User.findOne({ role: 'admin' }).select('_id')
  if (!admin) throw new Error('Create an administrator account first with npm run seed:admin.')
  const existingCount = await Post.countDocuments()
  if (existingCount > 0) throw new Error('The database already contains posts; demo content was not added.')
  await Post.insertMany(demoPosts.map((post) => ({
    ...post,
    author: admin._id,
    type: 'community',
    title: '',
    likes: [],
  })))
  console.log('FarmKonek demo community stories added.')
} catch (error) {
  console.error('Could not seed demo stories:', error.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
