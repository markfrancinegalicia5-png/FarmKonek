import assert from 'node:assert/strict'
import test from 'node:test'
import { createApp } from '../app.js'

const testEnv = {
  CLIENT_ORIGIN: 'http://localhost:5173',
  JWT_SECRET: 'test-secret-with-more-than-thirty-two-characters',
  NODE_ENV: 'test',
}

async function withServer(run) {
  const server = createApp(testEnv).listen(0, '127.0.0.1')
  await new Promise((resolve) => server.once('listening', resolve))
  const address = server.address()
  try {
    await run(`http://127.0.0.1:${address.port}`)
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()))
  }
}

test('health endpoint responds without exposing database configuration', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`)
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { status: 'ok' })
    assert.ok(response.headers.get('x-content-type-options'))
  })
})

test('registration rejects attempts to self-assign administrator role', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Member',
        email: 'member@example.com',
        password: 'Harvest2026',
        role: 'admin',
      }),
    })
    assert.equal(response.status, 400)
    assert.equal((await response.json()).error.code, 'VALIDATION_ERROR')
  })
})
