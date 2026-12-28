import worker from './live.mjs'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const sql = new DatabaseSync(':memory:')
sql.exec(readFileSync(new URL('live.sql', import.meta.url), 'utf8'))
const DB = {
  prepare: (s) => ({
    bind: (...a) => {
      const st = sql.prepare(s)
      return {
        first: () => st.get(...a),
        run: () => ({ meta: st.run(...a) }),
        all: () => ({ results: st.all(...a) }),
      }
    },
  }),
}
const origin = 'https://test.invalid'
async function call(
  path,
  { cookie = '', data, status = 200, headers = {} } = {},
) {
  const res = await worker.fetch(
    new Request(origin + path, {
      method: data ? 'POST' : 'GET',
      headers: { cookie, origin, 'X-FitAtlas': '1', ...headers },
      body: data && JSON.stringify(data),
    }),
    { DB },
  )
  assert.equal(res.status, status, path)
  return res
}
async function account() {
  const key = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
    'base64url',
  )
  const res = await call('/api/login', { data: { key, create: true } })
  return res.headers.get('set-cookie').split(';')[0]
}
const cookie = await account(),
  other = await account()
const data = {
  id: crypto.randomUUID(),
  revision: 0,
  payload: { date: '2026-12-01', kind: 'meal', name: 'عدسی', kcal: 140 },
}
await call('/api/data', { status: 401 })
await call('/api/confirm', { cookie, data })
await call('/api/confirm', { cookie, data })
const get = async (cookie) => (await call('/api/data', { cookie })).json()
assert.equal((await get(other)).records.length, 0)
assert.equal((await get(cookie)).records.length, 1)
data.payload.kcal = 210
await call('/api/confirm', { cookie, data, status: 409 })
const redirect_uri = 'https://chatgpt.com/connector_platform_oauth_redirect'
const { client_id } = await (
  await call('/register', {
    status: 201,
    data: { redirect_uris: [redirect_uri] },
  })
).json()
const resource = origin + '/mcp',
  code_verifier = 'x'.repeat(48)
const code_challenge = Buffer.from(
  await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(code_verifier),
  ),
).toString('base64url')
const { url } = await (
  await call('/api/consent', {
    cookie,
    data: {
      resource,
      redirect_uri,
      client_id,
      code_challenge,
      response_type: 'code',
      code_challenge_method: 'S256',
    },
  })
).json()
const body = new URLSearchParams({
  code: new URL(url).searchParams.get('code'),
  client_id,
  resource,
  redirect_uri,
  code_verifier,
  grant_type: 'authorization_code',
})
const exchange = () =>
  worker.fetch(new Request(origin + '/token', { body, method: 'POST' }), { DB })
const { access_token } = await (await exchange()).json()
assert.ok(access_token)
assert.equal((await exchange()).status, 400)
const headers = { Authorization: 'Bearer ' + access_token }
data.revision = 1
const draft = await call('/mcp', {
  headers,
  data: {
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: { name: 'save_draft', arguments: data },
  },
})
assert.ok(!(await draft.json()).result.isError)
assert.equal((await get(cookie)).records[0].payload.kcal, 140)
assert.equal((await get(cookie)).drafts[0].payload.kcal, 210)
await call('/api/confirm', { cookie, data, status: 409 })
data.revision = 2
await call('/api/confirm', { cookie, data })
assert.equal((await get(cookie)).records[0].payload.kcal, 210)
assert.equal((await get(cookie)).drafts.length, 0)
await call('/api/revoke', { cookie, data: {} })
await call('/mcp', { headers, status: 401 })
console.log(
  'PASS: isolation, replay, OAuth, draft visibility, revision conflict, confirmation, revocation',
)
const send = (endpoint, cookie, data, status = 200) =>
  call('/api/' + endpoint, { cookie, data, status }).then((r) => r.json())
const community = (key) => send('community', key)
const self = await community(cookie),
  recipient = await community(other)
assert.notEqual(self.code, recipient.code)
await send('admin', cookie, undefined, 403)
const setup = crypto.randomUUID() + '1234567'
const digest = Buffer.from(
  await crypto.subtle.digest('SHA-256', new TextEncoder().encode(setup)),
).toString('base64url')
sql
  .prepare('INSERT INTO fa_admin VALUES(1,null,?,?)')
  .run(digest, Date.now() + 60000)
await send('claim', cookie, { code: setup })
await send('claim', other, { code: setup }, 403)
await send('admin', other, undefined, 403)
const adm = await send('admin', cookie)
assert.equal(adm.counts.accounts, 2)
assert.ok(!JSON.stringify(adm).includes('عدسی'))
const invite = await send('invite', cookie, {
  code: recipient.code,
  scope: ['meal'],
})
const view = 'shared?id=' + invite.id
assert.equal(
  (await community(other)).events[0].event,
  'New read-only invitation',
)
await send(view, other, undefined, 403)
await send('grant', cookie, { id: invite.id, action: 'active' }, 403)
await send('grant', other, { id: invite.id, action: 'active' })
await send('confirm', cookie, {
  id: crypto.randomUUID(),
  revision: 0,
  payload: { date: '2026-12-01', kind: 'water', ml: 125 },
})
await send('confirm', cookie, {
  id: crypto.randomUUID(),
  revision: 0,
  payload: {
    date: '2026-12-01',
    kind: 'meal',
    name: 'Test',
    raw: 'private',
    notes: 'private',
  },
})
const shared = await send(view, other)
assert.equal(shared.records.length, 2)
assert.ok(!JSON.stringify(shared).includes('private'))
assert.equal((await get(other)).records.length, 0)
await send('grant', cookie, { id: invite.id, action: 'revoked' })
await send(view, other, undefined, 403)
const batch = {
  provider: 'Samsung Health',
  items: [
    {
      id: 'health-' + 'a'.repeat(48),
      payload: {
        kind: 'activity',
        name: 'Test',
        date: '2026-12-01',
        steps: 455,
      },
    },
  ],
}
assert.equal((await send('import', cookie, batch)).saved, 1)
assert.equal((await send('import', cookie, batch)).saved, 0)
console.log(
  'PASS: admin claim, metadata isolation, share acceptance, filtering, revoke, notifications, import replay',
)
