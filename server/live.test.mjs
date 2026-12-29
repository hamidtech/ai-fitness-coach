import { route } from './live.mjs'
const users = new Map()
let pending
const worker = {
  async fetch(req, env) {
    try {
      return await route(
        req,
        env,
        users.get(req.headers.get('cookie')) || pending,
      )
    } catch (e) {
      if (e instanceof Response) return e
      throw e
    }
  },
}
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
  const res = await (async () => {
    pending = { sub: crypto.randomUUID(), email: 'fake@example.invalid' }
    return call('/api/login', {
      data: { proof: key, create: true, salt: key, username: pending.sub },
    })
  })()
  users.set(res.headers.get('set-cookie').split(';')[0], pending)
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
const rpc = async (name, args = {}) =>
  (
    await (
      await call('/mcp', {
        headers,
        data: {
          jsonrpc: '2.0',
          id: 3,
          method: 'tools/call',
          params: { name, arguments: args },
        },
      })
    ).json()
  ).result
const staged = await rpc('stage_measurement', {
  id: crypto.randomUUID(),
  revision: 0,
  heightCm: 175,
  date: '2026-12-23',
})
assert.equal(JSON.parse(staged.content[0].text).state, 'draft')
assert.equal(
  JSON.parse(
    (await rpc('search_food_history', { query: 'عدسی' })).content[0].text,
  ).length,
  1,
)
assert.equal(
  JSON.parse(
    (await rpc('read_range', { start: '2026-12-01', end: '2026-12-25' }))
      .content[0].text,
  ).total,
  1,
)
const prof = {
  id: crypto.randomUUID(),
  revision: 0,
  payload: { kind: 'profile', date: '2026-11-25', conditions: 'private' },
}
await call('/api/confirm', { cookie, data: prof })
assert.equal((await rpc('read_profile')).content[0].text, 'null')
await call('/api/settings', {
  cookie,
  data: { theme: 'deep', profileMcp: true },
})
assert.equal(
  JSON.parse((await rpc('read_profile')).content[0].text).payload.conditions,
  'private',
)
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
const hashKey = async (s) =>
  Buffer.from(
    await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)),
  ).toString('base64url')
const legacy = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
const owner = await hashKey('fit:' + legacy)
sql
  .prepare("INSERT INTO fa_sessions VALUES(?,?,'account',?,?)")
  .run(owner, owner, 8640000000000000, '{}')
sql
  .prepare("INSERT INTO fa_log VALUES(?,?,1,'approved',?,'Web',?)")
  .run(
    owner,
    crypto.randomUUID(),
    JSON.stringify({ kind: 'water', ml: 400, date: '2026-12-28' }),
    Date.now(),
  )
pending = { sub: 'old', email: 'old@example.invalid' }
const signup = {
  username: 'legacy_test',
  proof: legacy,
  salt: legacy,
  legacy,
  create: true,
}
const migrated = await call('/app/api/login', { data: signup })
const oldCookie = migrated.headers.get('set-cookie').split(';')[0]
assert.equal((await get(oldCookie)).records[0].payload.ml, 400)
pending = { sub: 'unrelated', email: 'other@example.invalid' }
await call('/app/api/data', { cookie: oldCookie, status: 401 })
await call('/app/api/login', {
  data: { ...signup, username: 'different' },
  status: 409,
})
console.log('PASS: linked legacy history and cross-identity session denial')
import { countView, research, dimensions } from './metrics.mjs'
const q = (s, ...a) => DB.prepare(s).bind(...a)
const h = {
  accept: 'text/html',
  'user-agent': 'Mozilla/5.0 (Linux; Android 12; mobile) Chrome/118.0',
  referer: 'https://google.com/search?q=sensitive',
}
const page = new Request(origin + '/?q=secret', { headers: h })
page.cf = { country: 'IR' }
assert.equal(dimensions(page).device, 'Phone')
assert.equal(
  dimensions(new Request(origin, { headers: { ...h, 'sec-gpc': '1' } })),
  null,
)
await countView(q, page, Date.now())
const info = await send('admin/traffic?days=28', cookie)
assert.equal(info.daily[0].hits, 1)
assert.ok(!JSON.stringify(info).includes('sensitive'))
assert.equal(info.results.find((r) => r.dimension === 'country').label, 'IR')
await send('admin/traffic?days=28', other, undefined, 403)
await send('admin/verification', other, { code: 'n'.repeat(40) }, 403)
await send(
  'admin/verification',
  cookie,
  { code: '<script>alert(1)</script>' },
  400,
)
await send('admin/search', cookie, {
  points: [
    {
      day: new Date().toISOString().slice(0, 10),
      impressions: 50,
      clicks: 7,
      position: 2.1,
    },
  ],
})
assert.equal((await send('admin/traffic?days=7', cookie)).search.length, 1)
await send('admin/research?purpose=ai', other, undefined, 403)
await send('research-consent', cookie, { ai: true, catalog: false })
assert.equal((await community(cookie)).research.ai, true)
for (let i = 0; i < 10; i++) {
  const user = 'sample' + i
  sql.prepare('INSERT INTO fa_research VALUES(?,?,?,?)').run(user, 'ai', 1, 20)
  for (const [j, p] of [
    { kind: 'meal', name: 'private', kcal: 201 },
    { kind: 'workout', minutes: 55, exercises: [{ name: 'squat', sets: 4 }] },
    { kind: 'profile', conditions: 'private' },
    { kind: 'water', ml: 300 },
    { kind: 'activity', steps: 100 },
  ].entries()) {
    sql
      .prepare("INSERT INTO fa_log VALUES(?,?,1,'approved',?,'Web',?)")
      .run(user, 'synthetic' + j, JSON.stringify(p), j === 3 ? 10 : 30)
  }
  if (i === 8) assert.equal((await research(q, 'ai')).length, 0)
}
const released = await send('admin/research?purpose=ai', cookie)
assert.equal(released.groups.length, 4)
assert.ok(!JSON.stringify(released).includes('private'))
assert.equal((await research(q, 'catalog')).length, 0)
sql.exec("UPDATE fa_research SET enabled=0 WHERE owner='sample1'")
assert.equal((await research(q, 'ai')).length, 0)
console.log(
  'PASS: analytics privacy, consent, suppression, purpose separation, withdrawal, GSC report validation',
)
const pageResponse = await route(new Request(origin+'/'), {DB, ASSETS:{fetch:async()=>new Response('<head></head>')}})
assert.equal(pageResponse.headers.get('X-Robots-Tag'),'index, follow')
