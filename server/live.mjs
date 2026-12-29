import {
  countView,
  permissions,
  research,
  traffic,
  storeSearch,
  syncSearch,
} from './metrics.mjs'
const enc = new TextEncoder()
const base = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
const random = () => base(crypto.getRandomValues(new Uint8Array(32)))
const hash = async (s) =>
  base(
    await crypto.subtle.digest(
      'SHA-256',
      typeof s === 'string' ? enc.encode(s) : s,
    ),
  )
const json = (x, status = 200, h = {}) =>
  Response.json(x, { status, headers: { 'Cache-Control': 'no-store', ...h } })
function check(ok, msg = 'Invalid input', status = 400) {
  if (!ok) throw json({ error: msg }, status)
}
const idOK = (s) => typeof s === 'string' && /^[a-z0-9-]{16,64}$/i.test(s)
const fields = {
  workout:
    'name minutes kcal avgHR maxHR cardioLoad zoneMinutes light moderate vigorous peak exercises device end',
  meal: 'name mealType portion grams kcal protein carbs fat fiber sugar sodium brand estimated foodId version',
  water: 'ml',
  profile:
    'displayName birthYear sex heightCm kg activityLevel sport aim conditions injuries medications allergies diet restrictions',
  body: 'heightCm kg bmi fatPercent muscleKg waterPercent visceral bmr boneKg proteinPercent age score device',
  goals: 'sets kcal ml protein fiber kg',
  day: 'status',
  activity: 'name minutes steps km kcal device avgHR maxHR',
}
const numeric =
  'heightCm birthYear minutes kcal avgHR maxHR cardioLoad zoneMinutes light moderate vigorous peak grams protein carbs fat fiber sugar sodium ml kg bmi fatPercent muscleKg waterPercent visceral bmr boneKg proteinPercent age score sets steps km reps load perSideKg'.split(
    ' ',
  )
const shape = (names) =>
  Object.fromEntries(
    names
      .split(' ')
      .map((k) => [
        k,
        numeric.includes(k)
          ? { type: 'number', minimum: 0 }
          : k === 'estimated'
            ? { type: 'boolean' }
            : { type: 'string' },
      ]),
  )
const move = {
  type: 'object',
  properties: shape(
    'name sets reps load loadType side primary support notes minutes km',
  ),
  required: ['name'],
  additionalProperties: false,
}
const properties = {
  ...shape('date time timezone notes raw file'),
  ...shape(Object.values(fields).join(' ')),
  kind: { enum: Object.keys(fields) },
  exercises: { type: 'array', items: move },
}
const schema = {
  type: 'object',
  properties,
  required: ['date', 'kind'],
  additionalProperties: false,
}
function validate(p) {
  check(
    p &&
      Object.hasOwn(fields, p.kind) &&
      /^\d{4}-\d\d-\d\d$/.test(p.date) &&
      !isNaN(Date.parse(p.date)) &&
      new Date(p.date).toISOString().startsWith(p.date),
    'Check date and type',
  )
  check(!p.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time), 'Use HH:mm')
  function values(x, props) {
    check(x && typeof x === 'object' && !Array.isArray(x))
    for (const [k, v] of Object.entries(x)) {
      check(Object.hasOwn(props, k), 'Unknown field ' + k)
      if (k === 'exercises') {
        check(Array.isArray(v) && v.length <= 150)
        for (const m of v) {
          values(m, move.properties)
          check(m.name?.trim(), 'Exercise name required')
        }
      } else if (numeric.includes(k))
        check(
          Number.isFinite(v) &&
            v >= 0 &&
            v < 1e7 &&
            (!['sets', 'reps'].includes(k) || Number.isInteger(v)),
          'Check ' + k,
        )
      else
        check(
          k === 'estimated'
            ? typeof v === 'boolean'
            : typeof v === 'string' && v.length <= 5000,
          'Check ' + k,
        )
    }
  }
  values(
    p,
    Object.fromEntries(
      ('kind date time timezone notes raw file ' + fields[p.kind])
        .split(' ')
        .map((k) => [k, true]),
    ),
  )
  check(JSON.stringify(p).length < 22000, 'Record too large')
  if (['workout', 'meal', 'activity'].includes(p.kind))
    check(p.name?.trim(), 'Name required')
  if (p.kind === 'workout') check(p.exercises?.length, 'Add exercises first')
  if (p.kind === 'water') check(p.ml > 0, 'Enter ml')
  if (p.kind === 'body')
    check(p.kg > 0 || p.heightCm > 0, 'Enter height or weight')
  if (p.heightCm != null)
    check(p.heightCm > 0 && p.heightCm < 300, 'Check height in cm')
  if (p.kg != null) check(p.kg > 0 && p.kg < 1000, 'Check weight in kg')
  if (p.kind === 'goals')
    check(
      fields.goals.split(' ').some((k) => p[k] > 0),
      'Enter at least one target',
    )
  if (p.kind === 'day')
    check(['Complete', 'Partial', 'No activity'].includes(p.status))
}
const callbacks = (s) =>
  typeof s === 'string' &&
  /^https:\/\/chatgpt\.com\/(connector_platform_oauth_redirect|connector\/oauth\/[a-zA-Z0-9_-]+)$/.test(
    s,
  )
const rows =
  'SELECT id,rev,state,payload,source,updated FROM fa_log a WHERE owner=? AND rev=(SELECT MAX(rev) FROM fa_log b WHERE b.owner=a.owner AND b.id=a.id)'
const decode = (r) => ({ ...r, payload: JSON.parse(r.payload) })
const tools = [
  ...[
    [
      'read_profile',
      'Read latest private profile only if enabled in Settings. Never infer diagnoses.',
      {},
      [],
    ],
    ['read_goals', 'Read latest approved goals', {}, []],
    ['list_drafts', 'List up to 50 pending revisions', {}, []],
    [
      'read_range',
      'Read up to 40 approved entries per page for at most 31 days. Use YYYY-MM-DD.',
      {
        start: { type: 'string' },
        end: { type: 'string' },
        kind: { enum: Object.keys(fields) },
        offset: { type: 'integer', minimum: 0 },
      },
      ['start', 'end'],
    ],
    [
      'search_food_history',
      'Search logged food names in their original language',
      { query: { type: 'string' } },
      ['query'],
    ],
    [
      'stage_measurement',
      'Stage a height in cm and/or weight in kg after permission. New UUID and revision 0 or existing ID and current revision. Requires confirmation in FitAtlas.',
      {
        id: { type: 'string' },
        revision: { type: 'integer' },
        ...shape(
          'date time heightCm kg bmi fatPercent muscleKg waterPercent device notes',
        ),
      },
      ['id', 'revision', 'date'],
    ],
  ].map(([name, description, properties, required]) => ({
    name,
    description,
    inputSchema: {
      type: 'object',
      properties,
      required,
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: name !== 'stage_measurement',
      destructiveHint: false,
      openWorldHint: false,
    },
  })),

  {
    name: 'save_draft',
    description:
      'Only after user permission to stage. Saves a private draft, never publishes. Stable UUID, revision 0 for new, current revision for changes. Use local YYYY-MM-DD and HH:mm. Workout name and exercises required. Split different loads into separate rows. Primary and support are comma-separated Chest, Back, Arms, Shoulders, Core, Quads, Glutes, Hamstrings, Calves, Forearms. Load in kg, specify loadType. Meal name and total nutrients for consumed portion. Water in ml, body in kg. Omit unknowns. Show full movement and equipment review before asking user to approve inside FitAtlas.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        revision: { type: 'integer' },
        payload: schema,
      },
      required: ['id', 'revision', 'payload'],
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      openWorldHint: false,
    },
  },
  {
    name: 'review_draft',
    description: 'Read current record and exact approval status by ID.',
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string' } },
      required: ['id'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: 'read_day',
    description: 'Read approved records for one date, YYYY-MM-DD.',
    inputSchema: {
      type: 'object',
      properties: { date: { type: 'string' } },
      required: ['date'],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
]
export async function route(req, env, identity, ctx) {
  const url = new URL(req.url),
    { origin } = url,
    path = url.pathname.startsWith('/app/api/')
      ? url.pathname.slice(4)
      : url.pathname,
    resource = origin + '/mcp',
    post = req.method === 'POST',
    db = env.DB
  const q = (s, ...a) => db.prepare(s).bind(...a),
    now = Date.now(),
    ttl = 86400000
  const read = async () => {
    check(+req.headers.get('Content-Length') <= 90000)
    const t = await req.text()
    check(t.length <= 90000)
    try {
      return JSON.parse(t)
    } catch {
      throw json({ error: 'Invalid JSON' }, 400)
    }
  }
  const save = async (owner, kind, life, data = {}) => {
    const token = random()
    await q(
      'INSERT INTO fa_sessions VALUES(?,?,?,?,?)',
      await hash(token),
      owner,
      kind,
      now + life,
      JSON.stringify(data),
    ).run()
    return token
  }
  const lookup = async (token, kind, consume = false) =>
    token &&
    q(
      (consume ? 'DELETE FROM' : 'SELECT * FROM') +
        ' fa_sessions WHERE token=? AND kind=? AND expires>?' +
        (consume ? ' RETURNING *' : ''),
      await hash(token),
      kind,
      now,
    ).first()
  const scope = 'records:read drafts:write'
  if (path.startsWith('/.well-known/oauth-protected-resource'))
    return json({
      resource,
      authorization_servers: [origin],
      scopes_supported: scope.split(' '),
      bearer_methods_supported: ['header'],
    })
  if (
    [
      '/\.well-known/oauth-authorization-server',
      '/.well-known/openid-configuration',
    ].includes(path)
  )
    return json({
      issuer: origin,
      authorization_endpoint: origin + '/authorize',
      registration_endpoint: origin + '/register',
      token_endpoint: origin + '/token',
      response_types_supported: ['code'],
      grant_types_supported: ['authorization_code', 'refresh_token'],
      code_challenge_methods_supported: ['S256'],
      token_endpoint_auth_methods_supported: ['none'],
      authorization_response_iss_parameter_supported: true,
      scopes_supported: scope.split(' '),
    })
  if (path === '/register' && post) {
    const x = await read()
    check(
      Array.isArray(x.redirect_uris) &&
        x.redirect_uris.length > 0 &&
        x.redirect_uris.length <= 8 &&
        x.redirect_uris.every(callbacks),
      'ChatGPT callback required',
    )
    const client_id = await save('client', 'client', 365 * ttl, {
      uris: x.redirect_uris,
    })
    return json(
      {
        client_id,
        redirect_uris: x.redirect_uris,
        client_name: 'ChatGPT',
        grant_types: ['authorization_code', 'refresh_token'],
        response_types: ['code'],
        token_endpoint_auth_method: 'none',
      },
      201,
    )
  }
  if (path === '/token' && post) {
    const a = Object.fromEntries(new URLSearchParams(await req.text())),
      refresh = a.grant_type === 'refresh_token'
    check(
      refresh || a.grant_type === 'authorization_code',
      'unsupported_grant_type',
    )
    const rec = await lookup(
      refresh ? a.refresh_token : a.code,
      refresh ? 'refresh' : 'code',
      true,
    )
    check(rec, 'invalid_grant')
    const d = JSON.parse(rec.data)
    check(
      a.client_id === d.client_id &&
        (!a.resource || a.resource === resource) &&
        d.resource === resource &&
        (refresh ||
          (a.redirect_uri === d.redirect_uri &&
            a.code_verifier &&
            (await hash(a.code_verifier)) === d.code_challenge)),
      'invalid_grant',
    )
    return json({
      token_type: 'Bearer',
      access_token: await save(rec.owner, 'access', 3600000, d),
      expires_in: 3600,
      refresh_token: await save(rec.owner, 'refresh', 30 * ttl, d),
      scope,
    })
  }
  const mcp = path === '/mcp'
  if (!path.startsWith('/api/') && !mcp) {
    const res = await env.ASSETS.fetch(
      [
        '/app',
        '/app/',
        '/app/authorize',
        '/guest',
        '/guest/',
        '/login',
      ].includes(path)
        ? new Request(origin + '/')
        : req,
    )
    const h = new Headers(res.headers)
    h.set('Cache-Control', 'no-store')
    const home = path === '/' && res.ok
    if (home) h.set('X-Robots-Tag', 'index, follow')
    else if (
      !['/robots.txt', '/sitemap.xml'].includes(path) &&
      !path.startsWith('/assets/') &&
      !path.startsWith('/tour/')
    )
      h.set('X-Robots-Tag', 'noindex')
    if (res.ok) {
      const job = countView(q, req, now).catch(() => {})
      if (ctx) ctx.waitUntil(job)
      else await job
    }
    h.set('Referrer-Policy', 'no-referrer')
    h.set('X-Content-Type-Options', 'nosniff')
    h.set(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
    )
    if (home && req.method === 'GET') {
      let setup
      try { setup = await q("SELECT verification FROM fa_search_setup WHERE id=1").first() } catch { setup = null }
      if (
        setup?.verification &&
        /^[A-Za-z0-9_-]{20,150}$/.test(setup.verification)
      ) {
        for (const key of ['etag', 'content-length', 'content-encoding'])
          h.delete(key)
        return new Response(
          (await res.text()).replace(
            '</head>',
            '<meta name="google-site-verification" content="' +
              setup.verification +
              '"></head>',
          ),
          { headers: h },
        )
      }
    }
    return new Response(res.body, { status: res.status, headers: h })
  }
  if (post && !mcp)
    check(
      req.headers.get('origin') === origin &&
        req.headers.get('x-fitatlas') === '1',
      'Bad origin',
      403,
    )
  if (mcp && req.headers.has('origin'))
    check(
      [origin, 'https://chatgpt.com'].includes(req.headers.get('origin')),
      'Bad origin',
      403,
    )
  const cookie = (v, life) => ({
    'Set-Cookie':
      '__Host-fit=' +
      v +
      '; HttpOnly; Secure; Path=/; SameSite=Lax; Max-Age=' +
      life,
  })
  let member = null
  if (!mcp) {
    check(identity?.sub && identity.email, 'Verified identity required', 401)
    member = await q(
      'SELECT * FROM fa_identity WHERE subject=?',
      identity.sub,
    ).first()
    if (path === '/api/identity')
      return json({
        email: identity.email,
        registered: !!member,
        salt: member?.salt,
      })
    if (path === '/api/login' && post) {
      const { username, proof, salt, legacy, create } = await read()
      check(
        typeof username === 'string' &&
          /^[\p{L}\p{N}_-]{3,40}$/u.test(username),
        'Use 3–40 letters, numbers, underscores or hyphens',
      )
      check(
        typeof proof === 'string' && /^[\w-]{43}$/.test(proof),
        'Password required',
      )
      if (create) {
        check(
          !member && typeof salt === 'string' && /^[\w-]{43}$/.test(salt),
          'Account already registered or invalid salt',
          409,
        )
        let uid = random()
        if (legacy) {
          check(
            typeof legacy === 'string' && /^[\w-]{43}$/.test(legacy),
            'Invalid previous key',
          )
          uid = await hash('fit:' + legacy)
          check(
            await q(
              "SELECT 1 FROM fa_sessions WHERE kind='account' AND token=?",
              uid,
            ).first(),
            'Previous access key not found',
          )
        }
        const r = await q(
          'INSERT OR IGNORE INTO fa_identity(subject,owner,username,salt,verifier,created) VALUES(?,?,?,?,?,?)',
          identity.sub,
          uid,
          username,
          salt,
          await hash(salt + proof),
          now,
        ).run()
        check(
          r.meta.changes,
          'Username or previous account already linked',
          409,
        )
        await q(
          "INSERT OR IGNORE INTO fa_sessions VALUES(?,?,'account',?,?)",
          uid,
          uid,
          8640000000000000,
          '{}',
        ).run()
        member = { owner: uid }
      } else {
        check(member, 'Create your account first', 401)
        check(
          member.next_try <= now,
          'Too many attempts. Try again later.',
          429,
        )
        if (
          username.toLowerCase() !== member.username.toLowerCase() ||
          (await hash(member.salt + proof)) !== member.verifier
        ) {
          await q(
            'UPDATE fa_identity SET failures=failures+1,next_try=? WHERE subject=?',
            now + Math.min(300000, 1000 * 2 ** Math.min(9, member.failures)),
            identity.sub,
          ).run()
          throw json({ error: 'Check your username and password' }, 401)
        }
        await q(
          'UPDATE fa_identity SET failures=0,next_try=0 WHERE subject=?',
          identity.sub,
        ).run()
      }
      return json(
        { ok: true },
        200,
        cookie(
          await save(member.owner, 'access-browser', ttl, {
            sub: identity.sub,
          }),
          86400,
        ),
      )
    }
  }
  const token = mcp
    ? req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1]
    : req.headers.get('cookie')?.match(/(?:^|; )__Host-fit=([^;]+)/)?.[1]
  const auth = await lookup(token, mcp ? 'access' : 'access-browser')
  if (
    !auth ||
    (!mcp &&
      (!member ||
        auth.owner !== member.owner ||
        JSON.parse(auth.data).sub !== identity.sub)) ||
    (mcp && JSON.parse(auth.data).resource !== resource)
  )
    return json(
      { error: 'Sign in required' },
      401,
      mcp
        ? {
            'WWW-Authenticate':
              'Bearer resource_metadata="' +
              origin +
              '/.well-known/oauth-protected-resource/mcp", scope="' +
              scope +
              '"',
          }
        : {},
    )
  const owner = auth.owner
  const privateAllowed =
    !mcp ||
    !!(
      await q(
        'SELECT profile_mcp FROM fa_identity WHERE owner=?',
        owner,
      ).first()
    )?.profile_mcp
  const allowed = (r) => privateAllowed || r.payload.kind !== 'profile'
  const latest = async (id) => {
    check(idOK(id))
    const r = await q(rows + ' AND id=?', owner, id).first()
    check(r, 'Record not found', 404)
    check(allowed(decode(r)), 'Profile access is off', 403)
    return decode(r)
  }
  const list = async (date) => {
    const r = await q(
      rows.replace('WHERE b.owner', "WHERE b.state != 'draft' AND b.owner") +
        " AND state='approved'" +
        (date ? " AND json_extract(payload,'$.date')=?" : '') +
        ' ORDER BY updated DESC',
      owner,
      ...(date ? [date] : []),
    ).all()
    return r.results.map(decode).filter(allowed)
  }
  async function write({ id, revision, payload }, state) {
    check(idOK(id) && Number.isInteger(revision) && revision >= 0)
    validate(payload)
    check(allowed({ payload }), 'Enable profile access in Settings first', 403)
    if (mcp && revision) await latest(id)
    if (payload.file)
      check(
        idOK(payload.file) &&
          (await q(
            'SELECT 1 FROM fa_files WHERE owner=? AND id=?',
            owner,
            payload.file,
          ).first()),
        'Missing attachment',
      )
    const source = mcp ? 'ChatGPT' : 'Web',
      data = JSON.stringify(payload)
    const result = await q(
      'INSERT INTO fa_log SELECT ?,?,?,?,?,?,? WHERE ?=(SELECT coalesce(max(rev),0) FROM fa_log WHERE owner=? AND id=?)',
      owner,
      id,
      revision + 1,
      state,
      data,
      source,
      now,
      revision,
      owner,
      id,
    ).run()
    const current = await latest(id)
    check(
      (result.meta.changes || current.rev === revision + 1) &&
        current.state === state &&
        JSON.stringify(current.payload) === data,
      'Revision changed. Refresh and review.',
      409,
    )
    return current
  }
  if (mcp) {
    if (!post)
      return new Response(null, { status: 405, headers: { Allow: 'POST' } })
    const { id, method, params } = await read(),
      respond = (result) => json({ jsonrpc: '2.0', id, result })
    if (id === undefined) return new Response(null, { status: 202 })
    if (method === 'initialize')
      return respond({
        protocolVersion: ['2025-03-26', '2025-06-18', '2025-11-25'].includes(
          params?.protocolVersion,
        )
          ? params.protocolVersion
          : '2025-11-25',
        capabilities: { tools: {} },
        serverInfo: { name: 'FitAtlas', version: '2.0.0' },
        instructions:
          'Preserve source language, local time, units and uncertainties. Ask before staging. Display a visual for workouts. Only approval in FitAtlas changes metrics. Never report a draft as saved to the dashboard.',
      })
    if (method === 'ping') return respond({})
    if (method === 'tools/list') return respond({ tools })
    if (method === 'tools/call') {
      try {
        const a = params.arguments || {}
        let result
        if (params.name === 'save_draft')
          result = {
            ...(await write(a, 'draft')),
            reviewUrl: origin + '/app#inbox',
          }
        else if (params.name === 'list_drafts')
          result = (
            await q(
              rows + " AND state='draft' ORDER BY updated DESC LIMIT 50",
              owner,
            ).all()
          ).results
            .map(decode)
            .filter(allowed)
        else if (
          params.name === 'read_profile' ||
          params.name === 'read_goals'
        ) {
          const kind = params.name === 'read_profile' ? 'profile' : 'goals'
          result =
            (await list())
              .filter((r) => r.payload.kind === kind)
              .sort((x, y) =>
                y.payload.date.localeCompare(x.payload.date),
              )[0] || null
        } else if (params.name === 'read_range') {
          check(
            /^\d{4}-\d\d-\d\d$/.test(a.start) &&
              /^\d{4}-\d\d-\d\d$/.test(a.end) &&
              a.start <= a.end &&
              Date.parse(a.end) - Date.parse(a.start) <= 30 * 86400000,
            'Use a range of at most 31 days',
          )
          const hits = (await list()).filter(
            (r) =>
              r.payload.date >= a.start &&
              r.payload.date <= a.end &&
              (!a.kind || a.kind === r.payload.kind),
          )
          const offset =
            Number.isSafeInteger(a.offset) && a.offset > 0 ? a.offset : 0
          result = {
            total: hits.length,
            records: hits.slice(offset, offset + 40),
          }
        } else if (params.name === 'search_food_history') {
          check(
            typeof a.query === 'string' && a.query.trim(),
            'Search term required',
          )
          const normalize = (s) =>
            s
              .normalize('NFKD')
              .toLowerCase()
              .replaceAll('ي', 'ی')
              .replaceAll('ك', 'ک')
              .replace(/[\s‌\p{M}]/gu, '')
          result = (await list())
            .filter(
              (r) =>
                r.payload.kind === 'meal' &&
                normalize(r.payload.name).includes(normalize(a.query)),
            )
            .slice(0, 20)
        } else if (params.name === 'stage_measurement') {
          const { id, revision, ...body } = a
          result = {
            ...(await write(
              { id, revision, payload: { ...body, kind: 'body' } },
              'draft',
            )),
            reviewUrl: origin + '/app#inbox',
          }
        } else if (params.name === 'review_draft') result = await latest(a.id)
        else {
          check(params.name === 'read_day' && /^\d{4}-\d\d-\d\d$/.test(a.date))
          result = await list(a.date)
        }
        return respond({
          content: [{ type: 'text', text: JSON.stringify(result) }],
        })
      } catch (e) {
        if (!(e instanceof Response)) throw e
        return respond({
          isError: true,
          content: [{ type: 'text', text: await e.text() }],
        })
      }
    }
    return json({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: 'Method not found' },
    })
  }
  if (path === '/api/settings' && post) {
    const { theme, profileMcp } = await read()
    check(
      ['ocean', 'deep', 'light'].includes(theme) &&
        typeof profileMcp === 'boolean',
    )
    await q(
      'UPDATE fa_identity SET theme=?,profile_mcp=? WHERE owner=?',
      theme,
      Number(profileMcp),
      owner,
    ).run()
    return json({ ok: true })
  }
  if (path === '/api/password' && post) {
    const { current, salt, proof } = await read()
    check(
      typeof current === 'string' &&
        typeof proof === 'string' &&
        typeof salt === 'string' &&
        /^[\w-]{43}$/.test(proof) &&
        /^[\w-]{43}$/.test(salt) &&
        (await hash(member.salt + current)) === member.verifier,
      'Check the current password',
    )
    await q(
      'UPDATE fa_identity SET salt=?,verifier=? WHERE owner=?',
      salt,
      await hash(salt + proof),
      owner,
    ).run()
    await q(
      "DELETE FROM fa_sessions WHERE owner=? AND kind NOT IN ('account')",
      owner,
    ).run()
    return json({ ok: true }, 200, cookie('', 0))
  }
  if (path === '/api/restore' && post) {
    const { items } = await read()
    check(Array.isArray(items) && items.length > 0 && items.length <= 30)
    for (const x of items) {
      check(idOK(x.id) && !x.payload?.file)
      validate(x.payload)
    }
    const r = await q(
      `INSERT OR IGNORE INTO fa_log(owner,id,rev,state,payload,source,updated)
    SELECT ?, json_extract(value,'$.id'),1,'approved',json_extract(value,'$.payload'),'Restore',? FROM json_each(?) RETURNING id`,
      owner,
      now,
      JSON.stringify(items),
    ).all()
    return json({ saved: r.results.length })
  }
  const admin = async () =>
    !!(await q('SELECT 1 FROM fa_admin WHERE owner=?', owner).first())
  const unread = async () =>
    (
      await q(
        'SELECT count(*) n FROM fa_events WHERE who=? AND notify=1 AND id>coalesce((SELECT seen FROM fa_members WHERE owner=?),0)',
        owner,
        owner,
      ).first()
    ).n
  if (path === '/api/research-consent' && post) {
    const { ai, catalog } = await read()
    check(typeof ai === 'boolean' && typeof catalog === 'boolean')
    await q(
      `INSERT INTO fa_research SELECT ?,key,value,? FROM json_each(?) WHERE true
      ON CONFLICT(owner,purpose) DO UPDATE SET enabled=excluded.enabled,changed=excluded.changed
      WHERE fa_research.enabled<>excluded.enabled`,
      owner,
      now,
      JSON.stringify({ ai, catalog }),
    ).run()
    return json({ ok: true })
  }
  if (path.startsWith('/api/admin/')) {
    check(await admin(), 'Administrator access required', 403)
    if (path === '/api/admin/traffic') {
      const n = Number(url.searchParams.get('days') || 28)
      check([7, 28, 90].includes(n))
      const setup = await q(
        'SELECT verification FROM fa_search_setup WHERE id=1',
      ).first()
      return json({
        ...(await traffic(q, n, now)),
        configured: !!env.GSC_SERVICE_ACCOUNT,
        tag: !!setup?.verification,
      })
    }
    if (path === '/api/admin/research') {
      const purpose = url.searchParams.get('purpose')
      check(['ai', 'catalog'].includes(purpose))
      return json({
        version: 1,
        purpose,
        minimumContributors: 10,
        groups: await research(q, purpose),
      })
    }
    check(post, 'POST required', 405)
    if (path === '/api/admin/verification') {
      const { code } = await read()
      check(
        typeof code === 'string' && /^[A-Za-z0-9_-]{20,150}$/.test(code),
        'Paste the verification content value only.',
      )
      await q(
        'INSERT INTO fa_search_setup VALUES(1,?) ON CONFLICT(id) DO UPDATE SET verification=excluded.verification',
        code,
      ).run()
      return json({ ok: true })
    }
    if (path === '/api/admin/search') {
      check(
        await storeSearch(q, (await read()).points, 'CSV', now),
        'Use an English Search Console Chart.csv with dates.',
      )
      return json({ ok: true })
    }
    if (path === '/api/admin/sync') {
      check(
        env.GSC_SERVICE_ACCOUNT,
        'Search Console service account is not configured',
      )
      try {
        return json({ days: await syncSearch(env, q, now) })
      } catch {
        throw json(
          { error: 'Google sync failed. Verify API and site access.' },
          502,
        )
      }
    }
    return json({ error: 'Unknown endpoint' }, 404)
  }
  if (path === '/api/admin') {
    check(await admin(), 'Administrator access required', 403)
    const counts = await q(
      `SELECT
      (SELECT count(*) FROM fa_sessions WHERE kind='account') accounts,
      (SELECT count(DISTINCT who) FROM fa_events WHERE at>?) active,
      (SELECT count(*) FROM fa_grants WHERE state='active') shares,
      (SELECT count(*) FROM fa_grants WHERE state='pending') pending,
      (SELECT count(*) FROM fa_log WHERE state='approved') confirmations,
      (SELECT count(*) FROM fa_log WHERE state='draft') drafts,
      (SELECT count(*) FROM fa_files) files,
      (SELECT coalesce(sum(bytes),0) FROM fa_files) bytes`,
      now - ttl,
    ).first()
    return json({
      counts,
      events: (
        await q(
          'SELECT event,at FROM fa_events ORDER BY id DESC LIMIT 60',
        ).all()
      ).results,
    })
  }
  if (path === '/api/claim' && post) {
    const { code } = await read()
    check(typeof code === 'string' && code.length === 43)
    const result = await q(
      'UPDATE fa_admin SET owner=?,activation=NULL,expires=NULL WHERE slot=1 AND owner IS NULL AND activation=? AND expires>?',
      owner,
      await hash(code),
      now,
    ).run()
    check(result.meta.changes, 'Invalid, expired or used activation code', 403)
    return json({ admin: true })
  }
  if (path === '/api/community') {
    let me = await q(
      'SELECT code,seen FROM fa_members WHERE owner=?',
      owner,
    ).first()
    if (!me) {
      await q(
        'INSERT OR IGNORE INTO fa_members(owner,code,joined) VALUES(?,?,?)',
        owner,
        random().slice(0, 20),
        now,
      ).run()
      me = await q(
        'SELECT code,seen FROM fa_members WHERE owner=?',
        owner,
      ).first()
    }
    const grants = (
      await q(
        "SELECT g.id,g.state,g.scope,g.owner=? AS outgoing,m.code FROM fa_grants g JOIN fa_members m ON m.owner=CASE WHEN g.owner=? THEN g.viewer ELSE g.owner END WHERE (g.owner=? OR g.viewer=?) AND g.state IN ('pending','active') ORDER BY g.updated DESC",
        owner,
        owner,
        owner,
        owner,
      ).all()
    ).results
    const events = (
      await q(
        'SELECT id,at,event FROM fa_events WHERE who=? AND notify=1 ORDER BY id DESC LIMIT 50',
        owner,
      ).all()
    ).results
    return json({
      ...me,
      grants,
      events,
      admin: await admin(),
      research: await permissions(q, owner),
    })
  }
  if (path === '/api/seen' && post) {
    const { id } = await read()
    check(Number.isSafeInteger(id))
    await q(
      'UPDATE fa_members SET seen=max(seen,?) WHERE owner=? AND EXISTS (SELECT 1 FROM fa_events WHERE id=? AND who=?)',
      id,
      owner,
      id,
      owner,
    ).run()
    return json({ ok: true })
  }
  if (path === '/api/invite' && post) {
    const { code, scope } = await read()
    check(
      typeof code === 'string' &&
        code.length === 20 &&
        Array.isArray(scope) &&
        scope.length > 0 &&
        scope.length <= 7 &&
        scope.every(
          (k) =>
            typeof k === 'string' &&
            k !== 'profile' &&
            Object.hasOwn(fields, k),
        ),
      'Check code and categories',
    )
    const id = crypto.randomUUID()
    const result = await q(
      "INSERT OR IGNORE INTO fa_grants SELECT ?,?,owner,?,'pending',? FROM fa_members WHERE code=? AND owner<>?",
      id,
      owner,
      JSON.stringify([...new Set(scope)]),
      now,
      code,
      owner,
    ).run()
    check(
      result.meta.changes,
      'Unknown code, own account or existing invitation',
      409,
    )
    return json({ id })
  }
  if (path === '/api/grant' && post) {
    const { id, action } = await read()
    check(
      idOK(id) && ['active', 'declined', 'revoked', 'left'].includes(action),
    )
    const where =
      action === 'revoked'
        ? "owner=? AND state IN ('pending','active')"
        : action === 'left'
          ? "viewer=? AND state='active'"
          : "viewer=? AND state='pending'"
    const result = await q(
      'UPDATE fa_grants SET state=?,updated=? WHERE id=? AND ' + where,
      action,
      now,
      id,
      owner,
    ).run()
    check(result.meta.changes, 'Invitation unavailable', 403)
    return json({ ok: true })
  }
  if (path === '/api/shared') {
    const id = url.searchParams.get('id')
    check(idOK(id))
    const grant = await q(
      "SELECT 1 FROM fa_grants WHERE id=? AND viewer=? AND state='active'",
      id,
      owner,
    ).first()
    check(grant, 'Access unavailable', 403)
    const result = await q(
      `SELECT a.payload FROM fa_log a JOIN fa_grants g ON a.owner=g.owner WHERE g.id=? AND g.viewer=? AND g.state='active' AND a.state='approved' AND json_extract(a.payload,'$.kind')!='profile'
      AND a.rev=(SELECT max(rev) FROM fa_log b WHERE b.owner=a.owner AND b.id=a.id AND b.state!='draft')
      AND EXISTS (SELECT 1 FROM json_each(g.scope) WHERE value=json_extract(a.payload,'$.kind'))
      ORDER BY json_extract(a.payload,'$.date') DESC,json_extract(a.payload,'$.time') DESC`,
      id,
      owner,
    ).all()
    return json({
      records: result.results.map((r) =>
        JSON.parse(r.payload, (k, v) =>
          ['file', 'notes', 'raw', 'foodId'].includes(k) ? undefined : v,
        ),
      ),
    })
  }
  if (path === '/api/data')
    return json({
      account: {
        email: identity.email,
        username: member.username,
        theme: member.theme,
        profileMcp: !!member.profile_mcp,
      },
      records: await list(),
      unread: await unread(),
      drafts: (
        await q(rows + " AND state='draft' ORDER BY updated DESC", owner).all()
      ).results.map(decode),
    })
  if (path === '/api/file' && !post) {
    const id = url.searchParams.get('id')
    check(idOK(id))
    const f = await env.STORE.get(owner + '/' + id)
    check(f, 'Missing', 404)
    return new Response(f.body, {
      headers: {
        'Content-Disposition':
          'attachment; filename="FitAtlas.' +
          (f.httpMetadata.contentType === 'image/webp' ? 'webp' : 'pdf') +
          '"',
        'Content-Type': f.httpMetadata.contentType,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private,no-store',
      },
    })
  }
  check(post, 'POST required', 405)
  if (path === '/api/import') {
    const { items, provider } = await read()
    check(
      ['Google Health', 'Samsung Health'].includes(provider) &&
        Array.isArray(items) &&
        items.length > 0 &&
        items.length <= 40,
    )
    for (const item of items) {
      check(
        /^health-[a-f0-9]{48}$/.test(item.id) &&
          ['activity', 'body', 'water', 'meal'].includes(item.payload?.kind) &&
          !item.payload.file,
      )
      validate(item.payload)
    }
    const applied = await q(
      `INSERT OR IGNORE INTO fa_log(owner,id,rev,state,payload,source,updated)
     SELECT ?,json_extract(value,'$.id'),1,'approved',json_extract(value,'$.payload'),?,?
     FROM json_each(?) RETURNING id`,
      owner,
      provider,
      now,
      JSON.stringify(items),
    ).all()
    return json({ saved: applied.results.length })
  }
  if (path === '/api/logout') {
    await q('DELETE FROM fa_sessions WHERE token=?', await hash(token)).run()
    return json({}, 200, cookie('', 0))
  }
  if (path === '/api/revoke') {
    await q(
      "DELETE FROM fa_sessions WHERE owner=? AND kind IN ('access','refresh','code')",
      owner,
    ).run()
    return json({})
  }
  if (path === '/api/consent') {
    const a = await read(),
      client = await lookup(a.client_id, 'client')
    check(
      client &&
        JSON.parse(client.data).uris.includes(a.redirect_uri) &&
        callbacks(a.redirect_uri) &&
        a.response_type === 'code' &&
        a.code_challenge_method === 'S256' &&
        /^[\w-]{43}$/.test(a.code_challenge) &&
        (!a.resource || a.resource === resource),
      'Invalid authorization request',
    )
    const dest = new URL(a.redirect_uri)
    dest.searchParams.set(
      'code',
      await save(owner, 'code', 120000, { ...a, resource }),
    )
    dest.searchParams.set('iss', origin)
    if (a.state) dest.searchParams.set('state', a.state)
    return json({ url: dest.href })
  }
  if (path === '/api/upload') {
    const n = Number(req.headers.get('content-length'))
    check(n > 0 && n <= 8 * 1024 * 1024, '8 MiB upload limit')
    const total = await q(
      'SELECT SUM(bytes) n FROM fa_files WHERE owner=?',
      owner,
    ).first()
    check(total.n + n <= 256 * 1024 * 1024, 'Storage limit reached')
    const buf = await req.arrayBuffer(),
      head = new TextDecoder().decode(buf.slice(0, 12)),
      mime = head.startsWith('%PDF-')
        ? 'application/pdf'
        : head.startsWith('RIFF') && head.endsWith('WEBP')
          ? 'image/webp'
          : null
    check(mime && buf.byteLength === n, 'Use PDF or WebP')
    const id = crypto.randomUUID()
    await env.STORE.put(owner + '/' + id, buf, {
      httpMetadata: { contentType: mime },
    })
    await q(
      'INSERT INTO fa_files VALUES(?,?,?,?,?,?)',
      owner,
      id,
      n,
      mime,
      await hash(buf),
      now,
    ).run()
    return json({ id })
  }
  if (path === '/api/confirm')
    return json(await write(await read(), 'approved'))
  if (path === '/api/discard') {
    const a = await read(),
      r = await latest(a.id)
    check(r.state === 'draft' && r.rev === a.revision, 'Reload first', 409)
    const old = await q(
      "SELECT payload FROM fa_log WHERE owner=? AND id=? AND state='approved' ORDER BY rev DESC LIMIT 1",
      owner,
      a.id,
    ).first()
    return json(
      await write(
        { ...a, payload: old ? JSON.parse(old.payload) : r.payload },
        old ? 'approved' : 'discarded',
      ),
    )
  }
  return json({ error: 'Unknown endpoint' }, 404)
}
