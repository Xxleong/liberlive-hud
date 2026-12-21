import test from 'node:test'
import assert from 'node:assert/strict'
import worker from './worker.js'

const origin = 'https://example.test'
const env = { ALLOWED_ORIGINS: origin, APP_ACCESS_TOKEN: 'test-secret' }

test('OPTIONS preflight returns 204 for an allowed origin', async () => {
  const response = await worker.fetch(new Request('https://worker.test/api/search', {
    method: 'OPTIONS',
    headers: { Origin: origin, Authorization: 'Bearer test-secret' },
  }), env)
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), origin)
})

test('requests from an unlisted origin are rejected', async () => {
  const originalFetch = globalThis.fetch
  let called = false
  globalThis.fetch = async () => { called = true; return new Response('{}') }
  try {
    const response = await worker.fetch(new Request('https://worker.test/api/search?title=test', {
      headers: { Origin: 'https://unlisted.test' },
    }), env)
    assert.equal(response.status, 403)
    assert.equal(called, false)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('recording search requires a title', async () => {
  const response = await worker.fetch(new Request('https://worker.test/api/search', {
    headers: { Origin: origin, Authorization: 'Bearer test-secret' },
  }), env)
  assert.equal(response.status, 400)
  assert.match((await response.json()).error, /song title/i)
})

test('recording search returns metadata and makes no audio claim', async () => {
  const originalFetch = globalThis.fetch
  let requested
  globalThis.fetch = async (url, options) => {
    requested = { url: String(url), options }
    return new Response(JSON.stringify({
      recordings: [{
        id: 'recording-123',
        title: 'Example Song',
        'artist-credit': [{ name: 'Example Artist' }],
        length: 180000,
        score: 100,
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } })
  }
  try {
    const response = await worker.fetch(new Request('https://worker.test/api/search?title=Example%20Song&artist=Example%20Artist', {
      headers: { Origin: origin, Authorization: 'Bearer test-secret' },
    }), env)
    assert.equal(response.status, 200)
    const payload = await response.json()
    assert.equal(payload.results[0].id, 'recording-123')
    assert.match(payload.notice, /metadata matches only/i)
    assert.match(requested.url, /recording/)
    assert.match(requested.options.headers['User-Agent'], /LiberLiveHUD/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test('unknown API paths return 404', async () => {
  const response = await worker.fetch(new Request('https://worker.test/not-a-route', {
    headers: { Origin: origin, Authorization: 'Bearer test-secret' },
  }), env)
  assert.equal(response.status, 404)
})
