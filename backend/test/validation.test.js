import assert from 'node:assert/strict'
import test from 'node:test'
import {
  articleSchema,
  articleUpdateSchema,
  commentSchema,
  communityPostSchema,
  profileSchema,
  registerSchema,
} from '../validation/schemas.js'

test('registration normalizes email and only allows member roles', () => {
  const valid = registerSchema.parse({
    name: '  Lina Reyes ',
    email: 'LINA@example.com',
    password: 'Harvest2026',
    role: 'farmer',
  })
  assert.equal(valid.name, 'Lina Reyes')
  assert.equal(valid.email, 'lina@example.com')
  assert.equal(registerSchema.safeParse({ ...valid, role: 'admin' }).success, false)
})

test('post and comment input enforce the UI content limits', () => {
  assert.equal(communityPostSchema.safeParse({ text: 'A new harvest', topic: 'Farm life' }).success, true)
  assert.equal(communityPostSchema.safeParse({ text: 'x'.repeat(701) }).success, false)
  assert.equal(commentSchema.safeParse({ text: 'Helpful advice' }).success, true)
  assert.equal(commentSchema.safeParse({ text: 'x'.repeat(501) }).success, false)
})

test('admin article validation requires a title and profile changes cannot set roles', () => {
  assert.equal(articleSchema.safeParse({ title: 'Seasonal growing notes', text: 'A useful article', topic: 'Growing tips' }).success, true)
  assert.equal(articleSchema.safeParse({ text: 'An article without a title' }).success, false)
  assert.equal(articleUpdateSchema.safeParse({ title: 'Updated title' }).success, true)
  assert.equal(profileSchema.safeParse({ role: 'admin' }).success, false)
})
