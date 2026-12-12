import mongoose from 'mongoose'

const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['community', 'article'], required: true, default: 'community', index: true },
  title: { type: String, trim: true, maxlength: 140, default: '' },
  topic: { type: String, enum: ['Growing tips', 'Farm life', 'Community', 'Market updates'], required: true },
  text: { type: String, required: true, trim: true, maxlength: 700 },
  farm: { type: String, trim: true, maxlength: 120, default: '' },
  location: { type: String, trim: true, maxlength: 120, default: '' },
  image: { type: String, trim: true, maxlength: 500, default: '' },
  cropLabel: { type: String, trim: true, maxlength: 100, default: 'Shared with the community' },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true })

postSchema.index({ createdAt: -1 })

export default mongoose.models.Post || mongoose.model('Post', postSchema)
