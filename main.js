import { convert } from './files.js'
const $ = (s) => document.querySelector(s),
  app = $('#app'),
  modal = $('#modal'),
  tz = 'Asia/Tehran',
  today = new Date().toLocaleDateString('sv-SE', { timeZone: tz })
let date = today,
  live = false,
  records = [],
  drafts = [],
  demo = true,
  cleanup,
  sex = 'male',
  loaded = false,
  noticeTimer
const esc = (v) =>
  String(v ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const btn = (t, a, c = '') =>
    '<button type=button class="' +
    c +
    '" data-act="' +
    esc(a) +
    '">' +
    t +
    '</button>',
  row = (a, b) =>
    '<div class="row entry"><bdi dir=auto>' +
    a +
    '</bdi><span>' +
    b +
    '</span></div>',
  panel = (s) => '<section class=panel>' + s + '</section>',
  stack = (...s) => '<div class=stack>' + s.join('') + '</div>',
  cols = (a, b) => '<div class=cols>' + a + b + '</div>',
  head = (a, b = '') => '<div class=row><h3>' + a + '</h3>' + b + '</div>',
  metric = (a, b) =>
    '<div><small>' + a + '</small><div class=metric>' + b + '</div></div>'
function notify(s) {
  clearTimeout(noticeTimer)
  $('#notice').textContent = s
  noticeTimer = setTimeout(() => ($('#notice').textContent = ''), 4000)
}
function fail(e) {
  if (modal.open && $('#err')) $('#err').textContent = e.message
  else notify(e.message)
}
async function api(path, body) {
  const r = await fetch(
    '/app/api/' + path,
    body === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'X-FitAtlas': '1' },
          body: body instanceof Blob ? body : JSON.stringify(body),
        },
  )
  if (
    path === 'data' &&
    (r.status === 401 ||
      (import.meta.env.DEV &&
        r.headers.get('content-type')?.includes('text/html')))
  )
    return null
  if (r.redirected || !r.headers.get('content-type')?.includes('json'))
    throw Error('Sign-in expired. Reload to continue.')
  const x = await r.json()
  if (!r.ok) throw Error(x.error)
  return x
}
const shift = (day, n) =>
  new Date(Date.parse(day) + 86400000 * n).toISOString().slice(0, 10)
const fmt = (day, opts = { weekday: 'short' }) =>
  new Date(day + 'T12:00Z').toLocaleDateString('en-GB', {
    timeZone: tz,
    ...opts,
  })
const dateList = () => Array.from({ length: 7 }, (_, i) => shift(date, i - 6))
const sample = () =>
  Array.from({ length: 7 }, (_, i) => {
    const date = shift(today, i - 6),
      sets = [12, 0, 18, 14, 0, 20, 16][i]
    return [
      { kind: 'body', kg: [82, 81.7, 81.9, 81.2, 81.5, 81.1, 81.3][i] },
      {
        kind: 'meal',
        name: 'Oats & berries',
        kcal: 410,
        protein: 19,
        time: '08:15',
      },
      {
        kind: 'meal',
        name: 'قورمه سبزی',
        kcal: 640,
        protein: 34,
        time: '13:00',
      },
      {
        kind: 'meal',
        name: 'Rice bowl',
        kcal: [680, 815, 720, 905, 650, 790, 760][i],
        protein: 42,
        time: '19:20',
      },
      { kind: 'water', ml: [1800, 1500, 2250, 2100, 1750, 2300, 1850][i] },
      { kind: 'goals', sets: 20, kcal: 2300, ml: 2500 },
      ...(sets
        ? [
            {
              kind: 'workout',
              time: '17:00',
              name: 'Upper body',
              minutes: 54,
              kcal: 405,
              exercises: [
                'Chest press',
                'Seated row',
                'Shoulder press',
                'Cable curl',
              ].map((name, j) => ({
                name,
                sets: Math.floor(sets / 4) + (j < sets % 4 ? 1 : 0),
                reps: 10,
                load: [25, 30, 12, 10][j],
                primary: ['Chest', 'Back', 'Shoulders', 'Arms'][j],
                support: ['Arms, Shoulders', 'Arms', 'Arms', 'Forearms'][j],
              })),
            },
          ]
        : []),
    ].map((payload) => ({ payload: { ...payload, date } }))
  }).flat()
async function refresh(force = false) {
  let x = await api('data')
  if (!x && live) {
    location.reload()
    return
  }
  live = !!x
  demo = !live
  let old = JSON.stringify([records, drafts, unread])
  if (loaded && x?.unread > unread && !force) signalChange()
  unread = x?.unread || 0
  records = x?.records || sample()
  drafts = x?.drafts || []
  if (force || old !== JSON.stringify([records, drafts, unread])) render()
}
const sum = (a, k) => {
  let vals = a.map((x) => x[k]).filter(Number.isFinite)
  return vals.length ? +vals.reduce((a, b) => a + b).toFixed(2) : null
}
const val = (n, u = '') => (n == null ? '—' : n + u)
const avg = (a) => {
  a = a.filter(Number.isFinite)
  return a.length ? +(a.reduce((a, b) => a + b) / a.length).toFixed(1) : null
}
function day(d) {
  const all = records
      .map((r) => r.payload)
      .filter((p) => p.date === d)
      .sort((a, b) => (a.time || '').localeCompare(b.time || '')),
    of = (k) => all.filter((p) => p.kind === k),
    food = of('meal'),
    sessions = of('workout'),
    moves = sessions.flatMap((p) => p.exercises),
    activity = sessions.concat(of('activity'))
  return {
    d,
    all,
    food,
    sessions,
    moves,
    kcal: sum(food, 'kcal'),
    kg:
      of('body')
        .filter((x) => x.kg != null)
        .at(-1)?.kg ?? of('profile').at(-1)?.kg,
    ml: sum(of('water'), 'ml'),
    sets: sum(moves, 'sets'),
    mins: sum(activity, 'minutes'),
    energy: sum(activity, 'kcal'),
    status: of('day').at(-1)?.status,
  }
}
function chart(week, k) {
  const a = week.map((d) => d[k]),
    valid = a.filter(Number.isFinite),
    max = Math.max(1, ...valid),
    min = k === 'kg' ? Math.min(...valid) - 0.4 : 0
  if (!valid.length) return '<p>No measurements in this period.</p>'
  const y = (v) => 130 - ((v - min) / (max - min)) * 104
  return (
    '<svg class=chart role=img aria-label="Seven day trend" viewBox="0 0 420 162">' +
    a
      .map((v, i) => {
        const x = 30 + i * 60
        return (
          '<g fill="currentColor" text-anchor="middle"><text y="156" x="' +
          x +
          '">' +
          fmt(week[i].d) +
          '</text>' +
          (v == null
            ? ''
            : '<text x="' +
              x +
              '" y="' +
              (y(v) - 10) +
              '">' +
              v +
              '</text>' +
              (k === 'kg'
                ? (i && a[i - 1] != null
                    ? '<path d="M' +
                      (x - 60) +
                      ' ' +
                      y(a[i - 1]) +
                      'L' +
                      x +
                      ' ' +
                      y(v) +
                      '" stroke="var(--ac)" stroke-width="3"/>'
                    : '') +
                  '<circle cx="' +
                  x +
                  '" cy="' +
                  y(v) +
                  '" r="4" fill="var(--ac)"/>'
                : '<rect x="' +
                  (x - 16) +
                  '" y="' +
                  y(v) +
                  '" width="32" height="' +
                  (131 - y(v)) +
                  '" fill="var(--ac)"/>')) +
          '</g>'
        )
      })
      .join('') +
    '</svg>'
  )
}
const regions = {
  Chest: 'chest',
  Shoulders: 'deltoid|shoulder_muscles|rotator',
  Back: 'back_muscles|trapezius',
  Arms: 'upper_arm',
  Forearms: 'forearm',
  Core: 'abdominal',
  Quads: 'quadriceps',
  Calves: 'calf',
  Hamstrings: 'hamstrings',
  Glutes: 'gluteal',
  Adductors: 'adductors',
}
const groups = (moves, k) => [
  ...new Set(
    moves.flatMap((m) =>
      (m[k] || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ),
]
function moveLine(m) {
  return row(
    esc(m.name),
    [
      m.sets != null ? m.sets + ' × ' + (m.reps ?? '—') : '',
      m.load != null ? m.load + ' kg' : '',
      esc(m.loadType),
      esc(m.side),
      m.minutes != null ? m.minutes + ' min' : '',
      m.km != null ? m.km + ' km' : '',
    ]
      .filter(Boolean)
      .join(' · '),
  )
}
const routes = ['overview', 'training', 'atlas', 'week', 'inbox']
function render() {
  cleanup?.()
  cleanup = null
  const i = Math.max(0, routes.indexOf(location.hash.slice(1))),
    week = dateList().map(day),
    d = week[6],
    targets =
      records
        .map((r) => r.payload)
        .filter((p) => p.kind === 'goals' && p.date <= date)
        .sort((a, b) => b.date.localeCompare(a.date))[0] || {}
  const light = account.theme === 'light',
    theme = light
      ? [
          '#eef5f8',
          '#102f43',
          '#ffffff',
          ['#006776', '#346336', '#614992', '#065d65'][i] || '#006776',
          28,
        ]
      : [
          ['#0A2031', '#E4FBFF', '#113249', '#66E3F2', 28],
          ['#0B252D', '#EDFDFA', '#13383F', '#94E4AC', 28],
          ['#102038', '#F1F0FE', '#1B3150', '#B8BDFF', 28],
          ['#092430', '#E4FAFA', '#103746', '#63E7D0', 28],
        ][i] || ['#0A2031', '#E4FBFF', '#113249', '#66E3F2', 18]
  if (account.theme === 'deep') {
    theme[0] = '#06111E'
    theme[2] = '#102031'
  }
  document.documentElement.style.colorScheme = light ? 'light' : 'dark'
  const ring = (label, k, u, color, a, sub) =>
    '<button data-act="' +
    a +
    '" style="--ac:' +
    color +
    '"><div class=dial style="background:conic-gradient(var(--ac) ' +
    (targets[k] && d[k] != null
      ? Math.min(100, (100 * d[k]) / targets[k])
      : 0) +
    '%,#8099ac33 0)"><span><small>' +
    label +
    '</small><b>' +
    val(d[k], u) +
    '</b><small>' +
    (targets[k] ? 'of ' + targets[k] + u : 'No target') +
    '</small></span></div><span class=pill>' +
    sub +
    '</span></button>'
  const primary = groups(d.moves, 'primary'),
    support = groups(d.moves, 'support'),
    match = (name, a) =>
      a.some(
        (x) => Object.hasOwn(regions, x) && new RegExp(regions[x]).test(name),
      )
  const sessions =
    d.sessions
      .map((s) =>
        panel(
          head(esc(s.name), esc(s.time)) +
            s.exercises.map(moveLine).join('') +
            '<p>' +
            [
              val(s.minutes, ' min'),
              val(s.kcal, ' kcal'),
              val(s.avgHR, ' bpm avg'),
              val(s.maxHR, ' bpm peak'),
            ].join(' · ') +
            '</p>' +
            [
              'device',
              'cardioLoad',
              'zoneMinutes',
              'light',
              'moderate',
              'vigorous',
              'peak',
            ]
              .map((k) => (s[k] != null ? row(k, esc(s[k])) : ''))
              .join(''),
        ),
      )
      .join('') ||
    panel(
      head('Training', btn('Log session', 'new:workout')) +
        '<p>No session recorded.</p>',
    )
  const stat = (a, b, c, e) =>
    panel(
      '<div class=summary>' +
        metric('Sets', val(a)) +
        metric('Food · kcal', val(b)) +
        metric('Weight · kg', val(c)) +
        metric('Water · ml', val(e)) +
        '</div>',
    )
  const entry = (r, n, draft = false) =>
    row(
      esc(
        [
          r.payload.time,
          r.payload.name || r.payload.kind,
          r.payload.status,
          r.payload.ml ? r.payload.ml + ' ml' : '',
          r.payload.kind === 'body' ? r.payload.kg + ' kg' : '',
          draft ? r.payload.date : '',
        ]
          .filter(Boolean)
          .join(' · '),
      ),
      btn(draft ? 'Review' : 'Details', (draft ? 'draft:' : 'edit:') + n),
    )
  const log = panel(
    head('Daily records', btn('Add entry', 'new:meal')) +
      records
        .map((r, n) => (r.payload.date === date ? entry(r, n) : ''))
        .join('') +
      (d.all.length ? '' : '<p>No approved entries for this date.</p>'),
  )
  let content = ''
  if (!i)
    content = stack(
      '<div class=rings>' +
        ring(
          'Training',
          'sets',
          ' sets',
          '#c6fa4a',
          'training',
          'View session →',
        ) +
        ring(
          'Nutrition',
          'kcal',
          '',
          '#ffb683',
          'new:meal',
          'kcal · Add food +',
        ) +
        ring('Water', 'ml', ' ml', '#66e3f2', 'new:water', 'Log water +') +
        '</div>',
      cols(
        stack(
          panel(
            head('Weight', btn('Log weight', 'new:body')) +
              metric('Selected day', val(d.kg, ' kg')) +
              chart(week, 'kg'),
          ),
          panel(
            head('Activity', btn('Muscle map →', 'atlas')) +
              row('Duration', val(d.mins, ' min')) +
              row('Energy', val(d.energy, ' kcal')),
          ),
        ),
        panel(
          head('Nutrition', btn('Add food', 'new:meal')) +
            d.food.map((p) => row(esc(p.name), val(p.kcal, ' kcal'))).join('') +
            ['protein', 'carbs', 'fat', 'fiber', 'sugar', 'sodium']
              .map((k) =>
                row(k, val(sum(d.food, k), k === 'sodium' ? ' mg' : ' g')),
              )
              .join('') +
            row(
              'Day status',
              esc(d.status || (d.food.length ? 'Partial' : 'Unknown')),
            ),
        ),
      ),
      log,
    )
  if (i === 1)
    content = stack(
      cols(
        stack(
          panel(
            '<div class=hero><strong>' +
              val(d.sets) +
              '</strong><h2>SETS</h2></div>' +
              head('Working sets', btn('Body atlas', 'atlas')) +
              chart(week, 'sets'),
          ),
          panel(
            head('Session time', val(d.mins, ' min')) +
              row('Activity energy', val(d.energy, ' kcal')),
          ),
        ),
        stack(sessions),
      ),
      stat(d.sets, d.kcal, d.kg, d.ml),
      log,
    )
  if (i === 2)
    content = cols(
      panel(
        head(
          'Muscle map',
          '<select id=sex aria-label="Model" style="width:auto"><option value=male>Male</option><option value=female>Female</option></select>',
        ) +
          '<div id=stage><p id=status>Loading interactive anatomy…</p></div><div class=legend>' +
          ['front', 'back', 'layer', 'plus', 'minus']
            .map(
              (k, j) =>
                '<button id=' +
                k +
                '>' +
                ['Front', 'Back', 'Joints', '＋', '−'][j] +
                '</button>',
            )
            .join('') +
          '</div><div class=legend><b>● Primary</b><i>● Supporting</i>● Selected</div><select id=regions aria-label="Region"></select><h3 id=region></h3><p id=detail></p>',
      ),
      stack(
        panel(
          head('Primary sets', btn('Session', 'training')) +
            primary
              .map((k) =>
                row(
                  esc(k),
                  val(
                    sum(
                      d.moves.filter((m) => groups([m], 'primary').includes(k)),
                      'sets',
                    ),
                  ),
                ),
              )
              .join('') +
            '<p>' +
            (primary.length
              ? 'Estimated from exercise tags. Upper arms combine biceps and triceps.'
              : 'Tag regions on your exercises to color the model.') +
            '</p>',
        ),
        panel(
          head('Supporting muscles') +
            support
              .map((k) =>
                row(
                  esc(k),
                  esc(
                    d.moves
                      .filter((m) => groups([m], 'support').includes(k))
                      .map((m) => m.name)
                      .join(', '),
                  ),
                ),
              )
              .join(''),
        ),
        sessions,
      ),
    )
  if (i === 3)
    content = stack(
      panel(
        '<div class=summary>' +
          metric('Total sets', val(sum(week, 'sets'))) +
          metric('Avg kcal · logged', val(avg(week.map((x) => x.kcal)))) +
          metric('Avg kg', val(avg(week.map((x) => x.kg)))) +
          metric('Total ml', val(sum(week, 'ml'))) +
          '</div>',
      ),
      panel(
        '<div class=ledger><b>Date</b><b>Sets</b><b>kcal</b><b>kg</b><b>ml</b></div>' +
          week
            .map(
              (x) =>
                '<button data-act="day:' +
                x.d +
                '" class="ledger ' +
                (x === d ? 'active' : '') +
                '"><strong>' +
                fmt(x.d, { weekday: 'short', day: 'numeric' }) +
                '</strong>' +
                ['sets', 'kcal', 'kg', 'ml']
                  .map((k) => '<span>' + val(x[k]) + '</span>')
                  .join('') +
                '</button>',
            )
            .join(''),
      ),
      cols(
        panel(head('Food · kcal') + chart(week, 'kcal')),
        panel(head('Water · ml') + chart(week, 'ml')),
      ),
      '<small>Seven days ending on the selected date. Missing values are excluded. Partial logs count.</small>',
    )
  if (i === 4)
    content = stack(
      panel(
        head('Review queue', btn('Connect ChatGPT', 'connect')) +
          drafts.map((r, n) => entry(r, n, true)).join('') +
          (drafts.length ? '' : '<p>No drafts waiting for approval.</p>'),
      ),
      log,
    )
  const title = [
    'Daily balance',
    'Training',
    'Body atlas',
    'Week log',
    'Inbox',
  ][i]
  document.title = 'FitAtlas · ' + title
  app.innerHTML =
    '<div class="screen fusion ' +
    (light ? 'daylight' : '') +
    '" style="--bg:' +
    theme[0] +
    ';--fg:' +
    theme[1] +
    ';--card:' +
    theme[2] +
    ';--ac:' +
    theme[3] +
    ';--r:' +
    theme[4] +
    'px"><nav><a href="#overview"><img alt=FitAtlas src="/brand/horizontal-' +
    (light ? 'primary' : 'reverse') +
    '.svg"></a><div class=navset>' +
    routes
      .slice(0, 4)
      .map(
        (r, j) =>
          '<a class="' +
          (i === j ? 'active' : '') +
          '" href="#' +
          r +
          '">' +
          ['Overview', 'Training', 'Body atlas', 'Week log'][j] +
          '</a>',
      )
      .join('') +
    '</div>' +
    btn('+ Log', 'new:' + (i === 1 || i === 2 ? 'workout' : 'meal'), 'add') +
    '</nav><div class=bar><h1>' +
    title +
    '</h1><div class=row>' +
    btn('‹', 'prev') +
    '<input id=date type=date aria-label="Selected date" value="' +
    date +
    '">' +
    btn('›', 'next') +
    '</div></div><div class="row topline"><span>' +
    (demo
      ? 'Guest · Sample data'
      : new Date(date + 'T12:00Z').toLocaleDateString('fa-IR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })) +
    '</span><div class=row>' +
    (demo
      ? '<a href=/ class=small>Home</a>' + btn('Sign in', 'login', 'add')
      : profileButton() +
        btn('Inbox · ' + drafts.length, 'inbox') +
        btn('Settings', 'account')) +
    '</div></div>' +
    (!i
      ? '<div class=days>' +
        week
          .map((x) =>
            btn(
              fmt(x.d) + '<b>' + Number(x.d.slice(-2)) + '</b>',
              'date:' + x.d,
              x === d ? 'active' : '',
            ),
          )
          .join('') +
        '</div>'
      : '<br>') +
    content +
    '<footer>' +
    btn('Data & privacy', 'privacy') +
    btn('Licenses & credits', 'credits') +
    btn('MCP', 'connect') +
    ' Tehran time · ' +
    btn('Today', 'today') +
    signature +
    '</footer></div>'
  $('#date').onchange = (e) => {
    if (e.target.value) {
      date = e.target.value
      render()
    }
  }
  if (i === 2) {
    const stage = $('#stage')
    import('./atlas.js')
      .then((m) => {
        if (stage.isConnected) {
          cleanup = m.mount(
            stage,
            (n) => (match(n, primary) ? 2 : match(n, support) ? 1 : 0),
            sex,
          )
          $('#sex').addEventListener('change', (e) => (sex = e.target.value))
        }
      })
      .catch(() => {
        stage.textContent = 'Model unavailable. Reload to retry.'
      })
  }
}

function dialog(title, html) {
  modal.innerHTML =
    head(title, btn('Close', 'close')) + html + '<p role=alert id=err></p>'
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
const signature = '<span class=signature>Made with ❤️ Hamid</span>'
const brand =
  '<a class=homebrand href="/"><img src="/brand/horizontal-reverse.svg" alt="FitAtlas"></a>'
const authorize = location.pathname === '/app/authorize'
let account = {},
  identity,
  profileDraft = {},
  wizardIndex = 0
const guest = location.pathname.startsWith('/guest')
const isApp = location.pathname.startsWith('/app')
const getProfile = () => records.find((r) => r.payload.kind === 'profile')
const latestValue = (k) =>
  records
    .filter(
      (r) =>
        ['body', 'profile'].includes(r.payload.kind) && r.payload[k] != null,
    )
    .sort((x, y) => y.payload.date.localeCompare(x.payload.date))[0]?.payload[k]
const onboarding = [
  [
    'About you',
    'displayName birthYear sex',
    'Choose a display name and a body model. You can leave fields empty.',
  ],
  [
    'Measurements',
    'heightCm kg',
    'Use centimeters and kilograms. You can update either measurement later.',
  ],
  [
    'Movement & goals',
    'activityLevel sport aim',
    'What activities do you enjoy and what would you like to achieve?',
  ],
  [
    'Health & mobility',
    'conditions injuries medications',
    'Optional. Include relevant conditions, pain, restrictions or medication.',
  ],
  [
    'Food & preferences',
    'diet allergies restrictions',
    'Optional. Include any allergies, dietary requirements or preferences.',
  ],
]
const profileKeys = onboarding.map((s) => s[1]).join(' ')
const landingSections = [
  [
    'Overview',
    'Your day at a glance',
    'See meals, water, working sets and weight on the same timeline.',
  ],
  [
    'Training',
    'Every set in context',
    'Review each lift alongside session time and heart rate.',
  ],
  [
    'Body atlas',
    'Turn the model. Pick a muscle.',
    'See primary and supporting regions from exercise tags. Explore approximate joints and switch body models.',
  ],
  [
    'Week log',
    'Compare seven days',
    'Check your week without counting missing days as zero.',
  ],
]
function landing() {
  document.title = 'FitAtlas · Workout tracker, nutrition log and 3D muscle map'
  app.innerHTML =
    '<div class="home"><nav>' +
    brand +
    '<a class=cta href="/login">Enter app →</a></nav><section class=intro><div><small>TRAINING &nbsp; / &nbsp; NUTRITION &nbsp; / &nbsp; HEALTH</small><h1>One log for your<br><em>whole week.</em></h1><p>Track what you lift, what you eat and how your body changes. Review entries yourself or bring a draft from ChatGPT.</p><div class=links><a class=cta href="/login">Get started →</a><a href="/guest">Explore as guest →</a></div></div><div class=stageShot><img src="/tour/overview.webp" alt="Sample overview with training, food and water rings"></div></section><section class=tour><h2>Inside FitAtlas</h2><div class=shots>' +
    landingSections
      .map(
        ([name, title, text], i) =>
          '<article><small>0' +
          (i + 1) +
          ' / ' +
          name +
          '</small><h3>' +
          title +
          '</h3><p>' +
          text +
          '</p><a href="/guest#' +
          routes[i] +
          '"><img loading=lazy src="/tour/' +
          routes[i] +
          '.webp" alt="' +
          name +
          ' • open guest view"></a></article>',
      )
      .join('') +
    '</div></section><section class=boundary><h2>Your records, your decision.</h2><p>Approve ChatGPT drafts, import supported Google Health and Samsung Health files, or share selected categories with another account. Guest views use sample data.</p><p>FitAtlas is a personal log. It cannot diagnose conditions or measure muscle activation. Health files require manual import. There is no continuous wearable sync.</p><a href="/login" class=cta>Enter FitAtlas →</a></section><footer>' +
    signature +
    btn('Data & privacy', 'privacy') +
    btn('Licenses & credits', 'credits') +
    '</footer></div>'
}
function authPage(title, content) {
  app.innerHTML =
    '<div class="gate">' +
    brand +
    '<section><h1>' +
    title +
    '</h1>' +
    content +
    '<p id=gateError role=alert></p></section>' +
    signature +
    '</div>'
}
function login() {
  if (location.pathname !== '/login') {
    location.assign('/login')
    return
  }
  authPage(
    'Enter FitAtlas',
    '<p>For a private account, verify your email through Cloudflare Access, then sign in or register with your username and password.</p><a class=cta href="/app">Sign in or register →</a><a class=secondary href="/guest">Explore as guest</a><small>Guest mode uses sample records only. No email required.</small>',
  )
}
const base64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '')
const newSalt = () => base64url(crypto.getRandomValues(new Uint8Array(32)))
async function proof(password, salt) {
  const bytes = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    bytes.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  return base64url(
    await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        iterations: 600000,
        salt: bytes.encode('FitAtlas:v2:' + salt),
      },
      key,
      256,
    ),
  )
}
const newPassword =
  '<label>Password<input type=password autocomplete=new-password minlength=12 maxlength=128 required id=pw></label><label>Repeat password<input type=password autocomplete=new-password required id=repeat></label><small>Use at least 12 characters. Save your credentials securely.</small>'
async function credentials() {
  identity = await api('identity')
  const create = !identity.registered
  authPage(
    create ? 'Create your account' : 'Welcome back',
    '<p>Email verified · ' +
      esc(identity.email) +
      '</p><form id=signin><label>Username<input autocomplete=username minlength=3 maxlength=40 required id=username></label>' +
      (create
        ? newPassword +
          '<details open><summary>Already have a FitAtlas key?</summary><p>Paste the previous key now to keep your log, sharing and admin role. Leave blank only for a new account.</p><label>Previous key (optional)<input type=password id=legacy autocomplete=off></label></details>'
        : '<label>Password<input type=password autocomplete=current-password required id=pw></label>') +
      '<button class=cta>' +
      (create ? 'Register' : 'Sign in') +
      '</button></form><a class=secondary href="/cdn-cgi/access/logout">Switch email</a>',
  )
  $('#signin').onsubmit = async (e) => {
    e.preventDefault()
    const submit = e.target.querySelector('button')
    submit.disabled = true
    try {
      const salt = create ? newSalt() : identity.salt
      if (create && $('#repeat').value !== $('#pw').value)
        throw Error('The two passwords differ.')
      await api('login', {
        create,
        salt,
        username: $('#username').value.trim(),
        proof: await proof($('#pw').value, salt),
        legacy: $('#legacy')?.value.trim(),
      })
      await start()
    } catch (e) {
      $('#gateError').textContent = e.message
    } finally {
      submit.disabled = false
    }
  }
}
function wizard(index = 0, reset = false) {
  if (reset) profileDraft = { ...(getProfile()?.payload || {}) }
  wizardIndex = index
  const step = onboarding[index]
  if (!step) {
    dialog(
      'Review private profile',
      '<p>Only you can see this profile by default. It is excluded from read-only shares. ChatGPT profile access is off unless enabled in Settings.</p>' +
        profileKeys
          .split(' ')
          .filter((k) => profileDraft[k] != null)
          .map((k) =>
            row(
              esc(captions[k] || k),
              '<bdi dir=auto>' + esc(profileDraft[k]) + '</bdi>',
            ),
          )
          .join('') +
        '<br>' +
        btn('Back', 'wizardback') +
        btn('Confirm & save', 'saveprofile', 'ok'),
    )
    return
  }
  dialog(
    step[0],
    '<div class=flow><i style="width:' +
      20 * (index + 1) +
      '%"></i></div><small>STEP ' +
      (index + 1) +
      ' OF 5</small><p>' +
      step[2] +
      '</p><form id=wizard><div class="grid healthfields">' +
      fields(step[1], profileDraft) +
      '</div><div class=row>' +
      (index
        ? btn('Back', 'wizardback')
        : '<small>All steps optional</small>') +
      '<button class=ok>' +
      (index === 4 ? 'Review' : 'Continue') +
      ' →</button></div></form>',
  )
  $('#wizard').onsubmit = (e) => {
    e.preventDefault()
    collectStep()
    wizard(index + 1)
  }
}
function collectStep() {
  if (!$('#wizard')) return
  for (const k of onboarding[wizardIndex][1].split(' ')) delete profileDraft[k]
  Object.assign(profileDraft, values($('#wizard')))
}
async function start() {
  const x = await api('data')
  if (!x) return credentials()
  account = x.account
  live = true
  demo = false
  loaded = true
  records = x.records
  drafts = x.drafts
  unread = x.unread
  sex =
    getProfile()?.payload.sex?.toLowerCase() === 'female' ? 'female' : 'male'
  render()
  if (authorize) consent()
  else if (!getProfile()) wizard(0, true)
}
function settings(member) {
  const block = (name, s) =>
    '<section class=setting><h3>' + name + '</h3>' + s + '</section>'
  dialog(
    'Settings',
    block(
      'Account',
      '<p>' +
        esc(account.username) +
        ' · ' +
        esc(account.email) +
        '</p>' +
        btn('Change password', 'password') +
        btn('Sign out', 'logout'),
    ) +
      block(
        'Health & goals',
        '<p>' +
          val(latestValue('heightCm'), ' cm') +
          ' · ' +
          val(latestValue('kg'), ' kg') +
          '</p>' +
          btn('Health profile', 'profile') +
          btn('Height & weight', 'new:body') +
          btn('Targets', 'new:goals'),
      ) +
      block(
        'Appearance',
        '<select id=theme aria-label="Theme">' +
          ['ocean', 'deep', 'light']
            .map(
              (n, i) =>
                '<option value=' +
                n +
                (account.theme === n ? ' selected' : '') +
                '>' +
                ['Ocean', 'Midnight', 'Daylight'][i] +
                '</option>',
            )
            .join('') +
          '</select>',
      ) +
      block(
        'Privacy & connections',
        btn('Sharing', 'community') +
          profileButton() +
          btn('ChatGPT · MCP', 'connect') +
          btn('Revoke MCP', 'revoke') +
          '<label class=pick><input type=checkbox id=profileMcp ' +
          (account.profileMcp ? 'checked' : '') +
          '>Allow connected MCP clients to read and draft changes to my private health profile</label>' +
          btn('Save theme & privacy', 'prefs', 'ok'),
      ) +
      block(
        'Data & backup',
        btn('Health files', 'exchange') +
          btn('Download JSON', 'export') +
          btn('Restore JSON', 'restore') +
          '<small>Includes private profile and drafts. Store securely. File contents excluded.</small>',
      ) +
      block(
        'Optional research',
        '<p>Allow grouped statistics from future approved workouts, food, activity and water records. No free text, files or medical profiles. Only groups of 10+ accounts qualify. Opt out anytime to stop inclusion in future exports. Earlier downloads cannot be recalled.</p>' +
          '<label class=pick><input type=checkbox id=aiUse ' +
          (member.research?.ai ? 'checked' : '') +
          '>Internal AI research and model training</label>' +
          '<label class=pick><input type=checkbox id=catalogUse ' +
          (member.research?.catalog ? 'checked' : '') +
          '>Improve food and exercise catalogs</label>' +
          btn('Save research choices', 'consentdata', 'ok') +
          btn('Data & privacy', 'privacy'),
      ) +
      block(
        'Source',
        '<a class=out href="https://github.com/hamidtech/ai-fitness-coach" target=_blank rel="noopener noreferrer">GitHub · hamidtech/ai-fitness-coach →</a>',
      ) +
      block(
        'System',
        member.admin
          ? btn('Admin · Activity', 'admin')
          : btn('Activate admin', 'activate'),
      ) +
      signature,
  )
}
function changePassword() {
  dialog(
    'Change password',
    '<form id=change class=gateform><label>Current password<input type=password id=old required autocomplete=current-password></label>' +
      newPassword +
      '<p>This signs out all devices and revokes MCP access.</p><button class=ok>Save and sign out</button></form>',
  )
  $('#change').onsubmit = async (e) => {
    e.preventDefault()
    try {
      if ($('#pw').value !== $('#repeat').value)
        throw Error('Passwords do not match.')
      const salt = newSalt(),
        x = await api('identity')
      await api('password', {
        current: await proof($('#old').value, x.salt),
        salt,
        proof: await proof($('#pw').value, salt),
      })
      location.replace('/cdn-cgi/access/logout')
    } catch (e) {
      fail(e)
    }
  }
}
function restore() {
  dialog(
    'Restore FitAtlas JSON',
    '<p>Restore missing approved records only. Existing IDs, pending drafts, access settings and attachments are excluded. Review the file before continuing.</p><input type=file id=backup accept=".json"><div id=restoreInfo></div>',
  )
  $('#backup').onchange = async (e) => {
    const container = $('#restoreInfo')
    container.replaceChildren()
    try {
      const file = e.target.files[0]
      if (!file || file.size > 16000000)
        throw Error('Choose a JSON backup under 16 MB.')
      const x = JSON.parse(await file.text()),
        existing = new Set([...records, ...drafts].map((r) => r.id))
      const items = x.records
        .filter((r) => !existing.has(r.id) && r.state === 'approved')
        .map((r) => {
          const { file, ...payload } = r.payload
          return { id: r.id, payload }
        })
      container.innerHTML =
        '<p>' +
        items.length +
        ' missing records</p>' +
        items
          .slice(0, 10)
          .map((r) => row(esc(r.payload.date), esc(r.payload.kind)))
          .join('') +
        (items.length
          ? '<button id=doRestore class=ok>Confirm restore</button>'
          : '')
      if (items.length)
        container.querySelector('button').onclick = async (e) => {
          e.target.disabled = true
          let n = 0
          try {
            for (let i = 0; i < items.length; i += 3)
              n += (await api('restore', { items: items.slice(i, i + 3) }))
                .saved
            modal.close()
            notify(n + ' records restored')
          } catch (e) {
            fail(e)
          } finally {
            await refresh(true)
          }
        }
    } catch (e) {
      fail(e)
    }
  }
}
function consent() {
  if (!live) return login()
  dialog(
    'Connect ChatGPT?',
    '<p>Allow ChatGPT to read approved records, measurements, goals and drafts, search food history and stage changes. Private profile access follows Settings. It cannot approve entries. Only continue if you started this connection. Revoke access in Account.</p>' +
      btn('Allow access', 'allow', 'ok') +
      btn('Cancel', 'cancel'),
  )
}
const kinds = {
  meal: 'Meal item',
  water: 'Water',
  workout: 'Workout',
  activity: 'Activity',
  profile: 'Private profile',
  body: 'Body composition',
  goals: 'Targets',
  day: 'Day status',
}
const keys = {
  workout:
    'name minutes end kcal avgHR maxHR device cardioLoad zoneMinutes light moderate vigorous peak',
  activity: 'name minutes steps km kcal device avgHR maxHR',
  meal: 'name mealType portion grams kcal protein carbs fat fiber sugar sodium brand estimated foodId version',
  profile: profileKeys,
  body: 'heightCm kg bmi fatPercent muscleKg waterPercent visceral bmr boneKg proteinPercent age score device',
  water: 'ml',
  goals: 'sets kcal ml protein fiber kg',
  day: 'status',
}
const captions = {
  heightCm: 'Height (cm)',
  birthYear: 'Year of birth',
  displayName: 'Display name',
  sex: 'Body model',
  activityLevel: 'Activity level',
  aim: 'Personal goals',
  conditions: 'Health conditions',
  sport: 'Preferred activities',
  diet: 'Dietary pattern',
  mealType: 'Meal',
  ml: 'Water (ml)',
  kg: 'Weight (kg)',
  grams: 'Portion (g)',
  end: 'End time',
  kcal: 'Energy (kcal)',
  avgHR: 'Average bpm',
  maxHR: 'Max bpm',
  fatPercent: 'Body fat %',
  proteinPercent: 'Protein %',
  boneKg: 'Bone (kg)',
  waterPercent: 'Water %',
  muscleKg: 'Muscle (kg)',
  device: 'Device',
  zoneMinutes: 'Zone minutes',
  load: 'Load (kg)',
  side: 'Counting / side',
  loadType: 'Load type',
  primary: 'Primary muscles',
  support: 'Supporting muscles',
  sodium: 'Sodium (mg)',
  raw: 'Original input',
  cardioLoad: 'Cardio load',
}
const strings =
  'displayName sex activityLevel sport aim conditions injuries medications allergies diet restrictions name mealType portion brand foodId version device loadType side primary support notes raw status time date end'.split(
    ' ',
  )
const options = {
  sex: ['Male', 'Female'],
  activityLevel: ['Sedentary', 'Light', 'Moderate', 'Active', 'Very active'],
  status: ['Complete', 'Partial', 'No activity'],
  mealType: [
    'Breakfast',
    'Morning snack',
    'Lunch',
    'Afternoon snack',
    'Dinner',
    'Late night',
  ],
  loadType: [
    'Total',
    'Per hand',
    'Per side',
    'Added',
    'Assistance',
    'Machine',
    'Bodyweight',
  ],
  side: ['Total', 'Each side', 'Alternating per side'],
}
const norm = (s) =>
  s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\s‌\p{M}]/gu, '')
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
function fields(list, p) {
  return list
    .split(' ')
    .map((k) => {
      const label =
        captions[k] ||
        k[0].toUpperCase() +
          k.slice(1) +
          (['protein', 'carbs', 'fat', 'fiber', 'sugar'].includes(k)
            ? ' (g)'
            : '')
      const type =
        k === 'date'
          ? 'date'
          : k === 'time' || k === 'end'
            ? 'time'
            : k === 'estimated'
              ? 'checkbox'
              : strings.includes(k)
                ? 'text'
                : 'number'
      const x = esc(p[k])
      const content =
        k === 'notes' || k === 'raw'
          ? '<textarea dir=auto name=' + k + '>' + x + '</textarea>'
          : k === 'status'
            ? '<select name=status>' +
              options.status
                .map(
                  (v) =>
                    '<option ' +
                    (v === p.status ? 'selected' : '') +
                    '>' +
                    v +
                    '</option>',
                )
                .join('') +
              '</select>'
            : '<input name="' +
              k +
              '" dir=auto type=' +
              type +
              ' ' +
              (type === 'number'
                ? 'min=0 step=any '
                : type === 'checkbox' && p[k]
                  ? 'checked '
                  : '') +
              (['name', 'date'].includes(k) ? 'required ' : '') +
              'value="' +
              x +
              '" list="list-' +
              k +
              '">'
      return (
        '<label class="' +
        (['notes', 'raw', 'name'].includes(k) ? 'wide' : '') +
        '">' +
        label +
        content +
        '</label>'
      )
    })
    .join('')
}
let current
const movement = (m) =>
  '<fieldset><legend>Exercise</legend><div class=grid>' +
  fields(
    'name sets reps load loadType side minutes km primary support notes',
    m,
  ) +
  '</div>' +
  btn('Duplicate set group', 'duplicate') +
  btn('Remove', 'remove') +
  '</fieldset>'
function values(node) {
  return Object.fromEntries(
    [...node.querySelectorAll('[name]')]
      .filter((e) => (e.type === 'checkbox' ? e.checked : e.value.trim()))
      .map((e) => [
        e.name,
        e.type === 'number'
          ? Number(e.value)
          : e.type === 'checkbox'
            ? true
            : e.value.trim(),
      ]),
  )
}
function editor(r) {
  if (demo)
    return dialog(
      'Guest mode',
      '<p>Sample data is read-only. Sign in to save your own entries.</p><a class=cta href="/login">Sign in</a>',
    )
  current = r
  const p = r.payload,
    k = p.kind,
    w = k === 'workout',
    names = records
      .map((x) => x.payload)
      .filter((a) => a.kind === k)
      .flatMap((a) => (w ? a.exercises : [a]))
  const lists = {
    ...options,
    name: [...new Set(names.map((a) => a.name).filter(Boolean))],
    primary: Object.keys(regions),
    support: Object.keys(regions),
  }
  dialog(
    r.rev ? 'Review record' : 'Log an entry',
    '<form id=editor>' +
      Object.entries(lists).map(
        ([key, arr]) =>
          '<datalist id=list-' +
          key +
          '>' +
          arr.map((a) => '<option value="' + esc(a) + '">').join('') +
          '</datalist>',
      ) +
      '<select aria-label=Type id=type ' +
      (r.rev ? 'disabled' : '') +
      '>' +
      Object.keys(kinds)
        .map(
          (a) =>
            '<option value=' +
            a +
            ' ' +
            (a === k ? 'selected' : '') +
            '>' +
            kinds[a] +
            '</option>',
        )
        .join('') +
      '</select><div class=grid id=base>' +
      fields('date time ' + keys[k] + ' notes raw', p) +
      '</div>' +
      (k === 'meal'
        ? '<p>Enter nutrients for the portion eaten. Leave unknowns blank. Search previously logged names in any language.</p>' +
          btn('Reuse last matching portion', 'reuse')
        : '') +
      (w
        ? '<p>Use one row per exercise and load. Separate muscle groups with commas. Zone durations are in minutes.</p><div id=moves>' +
          (p.exercises || [{}]).map(movement).join('') +
          '</div>' +
          btn('+ Exercise', 'move')
        : '') +
      '<p>Optional photo or PDF · WebP or flattened PDF up to 8 MiB</p><input id=file type=file accept="image/*,application/pdf"><p id=result></p>' +
      (p.file
        ? '<a href="/app/api/file?id=' +
          esc(p.file) +
          '">Download attachment</a>'
        : '') +
      '<br><br><button class=ok>Review before saving</button> ' +
      (r.state === 'draft' ? btn('Discard draft', 'discard') : '') +
      '</form>',
  )
  $('#type').onchange = (e) =>
    editor({
      ...r,
      payload: {
        date: $('#base [name=date]').value,
        kind: e.target.value,
        time: $('#base [name=time]').value,
      },
    })
  $('#editor').onsubmit = async (e) => {
    e.preventDefault()
    const f = e.target,
      submit = f.querySelector('.ok')
    submit.disabled = true
    try {
      const payload = {
        kind: k,
        timezone: p.timezone || tz,
        ...values($('#base')),
      }
      if (w) {
        payload.exercises = [...f.querySelectorAll('fieldset')].map(values)
        if (!payload.exercises.length) throw Error('Add at least one exercise')
      }
      if (p.file) payload.file = p.file
      let file = r.file,
        src = $('#file').files[0]
      if (src) {
        if (src.size > 33554432) throw Error('Maximum source size is 32 MiB')
        const out = await convert(src, $('#result'))
        file = out.size > src.size && src.type === 'application/pdf' ? src : out
        if (file.size > 8388608) throw Error('File exceeds 8 MiB')
      }
      if (f.isConnected && modal.open)
        preview({ ...r, payload, file, upload: src ? undefined : r.upload })
    } catch (e) {
      fail(e)
    } finally {
      submit.disabled = false
    }
  }
}
function preview(r) {
  current = r
  const p = r.payload
  dialog(
    'Confirm ' + kinds[p.kind],
    '<p>' +
      esc(p.date) +
      ' · ' +
      esc(p.time || 'Time unknown') +
      ' · ' +
      esc(p.timezone) +
      '</p>' +
      Object.entries(p)
        .filter(
          ([k]) =>
            !['date', 'time', 'timezone', 'kind', 'file', 'exercises'].includes(
              k,
            ),
        )
        .map(([k, v]) =>
          row(esc(captions[k] || k), '<bdi dir=auto>' + esc(v) + '</bdi>'),
        )
        .join('') +
      (p.exercises || [])
        .map(
          (m) =>
            moveLine(m) +
            '<p dir=auto>' +
            esc([m.primary, m.support, m.notes].filter(Boolean).join(' · ')) +
            '</p>',
        )
        .join('') +
      (r.file
        ? '<a id=copy download="FitAtlas.' +
          (r.file.type === 'image/webp' ? 'webp' : 'pdf') +
          '">Preview prepared file · ' +
          Math.ceil(r.file.size / 1024) +
          ' KiB</a>'
        : '') +
      '<p>' +
      (r.rev ? 'Updates revision ' + r.rev + '. ' : '') +
      'Only confirm after checking the details.</p>' +
      btn('Edit', 'back') +
      ' ' +
      btn('Confirm & save', 'confirm', 'ok'),
  )
  if (r.file) $('#copy').href = URL.createObjectURL(r.file)
}
function fresh(kind) {
  editor({
    id: crypto.randomUUID(),
    rev: 0,
    payload: {
      kind,
      date,
      time: new Date().toLocaleTimeString('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  })
}
function signalChange() {
  notify('New FitAtlas notification')
  if (
    'Notification' in window &&
    Notification.permission === 'granted' &&
    localStorage.getItem('fitAlerts') === 'yes' &&
    navigator.serviceWorker?.controller
  )
    navigator.serviceWorker.ready
      .then((reg) =>
        reg.showNotification('FitAtlas', {
          body: 'New activity. Open FitAtlas to review.',
          tag: 'fitatlas',
          icon: '/icons/icon-192.png',
        }),
      )
      .catch(() => {})
}
let unread = 0,
  shared = null,
  staging = null
const when = (t) =>
  new Date(t).toLocaleString('en-GB', {
    timeZone: tz,
    dateStyle: 'medium',
    timeStyle: 'short',
  })
const groupLabel = (g) =>
  JSON.parse(g.scope)
    .map((k) => kinds[k])
    .join(' · ')
const profileButton = () =>
  btn(
    'Notifications' + (unread ? ' · ' + unread : ''),
    'alerts',
    unread ? 'add' : '',
  )
async function community() {
  const x = await api('community')
  const line = (g) =>
    '<article class=sharebox><small>' +
    (g.outgoing ? 'You share with' : 'From') +
    ' · ' +
    g.state +
    '</small><br><code>' +
    esc(g.code) +
    '</code><p>' +
    esc(groupLabel(g)) +
    '</p>' +
    (g.outgoing
      ? btn('Revoke', 'revoked:' + g.id)
      : g.state === 'pending'
        ? btn('Accept', 'active:' + g.id, 'ok') +
          btn('Decline', 'declined:' + g.id)
        : btn('Open read-only', 'shared:' + g.id, 'ok') +
          btn('Leave', 'left:' + g.id)) +
    '</article>'
  dialog(
    'Sharing',
    '<p>Give your sharing code to someone who wants to share with you. Keep your login key private.</p><div class="row sharebox"><code id=sharecode>' +
      esc(x.code) +
      '</code>' +
      btn('Copy', 'copycode') +
      '</div><h2>Share my records</h2><label>Recipient’s sharing code<input id=recipient maxlength=20 autocomplete=off></label><div class="grid scopes">' +
      Object.entries(kinds)
        .filter(([k]) => k !== 'profile')
        .map(
          ([k, v]) =>
            '<label><input type=checkbox value="' + k + '">' + v + '</label>',
        )
        .join('') +
      '</div><p>Includes past and future approved entries for selected categories. Private notes, original input, drafts and files stay hidden. The recipient must accept first.</p>' +
      btn('Send read-only invitation', 'invite', 'ok') +
      '<h2>Access & invitations</h2>' +
      (x.grants.map(line).join('') ||
        '<p>No active or pending invitations.</p>'),
  )
}
async function alerts() {
  const x = await api('community')
  dialog(
    'Notifications',
    '<div class=row>' +
      btn('Sharing', 'community') +
      btn('Mark all read', 'seen:' + (x.events[0]?.id || 0)) +
      '</div><p>Updates while FitAtlas is open. Times shown in Tehran.</p>' +
      ('Notification' in window
        ? btn(
            localStorage.getItem('fitAlerts') === 'yes'
              ? 'Disable browser alerts'
              : 'Enable browser alerts',
            'browseralerts',
          )
        : '') +
      (x.events
        .map((e) => row((e.id > x.seen ? '● ' : '') + esc(e.event), when(e.at)))
        .join('') || '<p>No notifications yet.</p>'),
  )
}
let span = 28
function launchDownload(name, value) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' }),
  )
  link.download = name + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
function tabs(active) {
  return (
    '<div class=statsnav>' +
    [
      ['admin', 'Activity'],
      ['traffic', 'Traffic'],
      ['searchstats', 'Google Search'],
      ['groups', 'Research'],
    ]
      .map(([k, name]) => btn(name, k, k === active ? 'ok' : ''))
      .join('') +
    '</div>'
  )
}
function ranges(target) {
  return (
    '<div class="row period"><small>Reporting period</small><div>' +
    [7, 28, 90]
      .map((n) => btn(n + 'd', target + ':' + n, n === span ? 'ok' : ''))
      .join('') +
    '</div></div>'
  )
}
function bars(title, pairs) {
  const total = pairs.reduce((n, x) => n + x[1], 0)
  return (
    '<section class=breakdown><h3>' +
    title +
    '</h3>' +
    (pairs.length
      ? pairs
          .map(
            ([label, n]) =>
              '<div class=row><span>' +
              esc(label) +
              '</span><b>' +
              n.toLocaleString() +
              ' · ' +
              Math.round((n / total) * 100) +
              '%</b></div><div class=flow><i style="width:' +
              (100 * n) / total +
              '%"></i></div>',
          )
          .join('')
      : '<small>No observations yet</small>') +
    '</section>'
  )
}
function trendChart(points, k, label) {
  if (!points.length) return '<p>No observations yet.</p>'
  const high = Math.max(1, ...points.map((x) => x[k]))
  return (
    '<div class=breakdown><div class=row><h3>' +
    label +
    '</h3><small>Peak ' +
    high.toLocaleString() +
    '</small></div><div class=hist>' +
    points
      .map(
        (x) =>
          '<i style="height:' +
          Math.max(1, (100 * x[k]) / high) +
          '%" title="' +
          esc(x.day) +
          ' · ' +
          x[k] +
          '"></i>',
      )
      .join('') +
    '</div><div class=row><small>' +
    points[0].day +
    '</small><small>' +
    points.at(-1).day +
    '</small></div><details><summary>Daily values</summary>' +
    points
      .slice()
      .reverse()
      .map((x) => row(x.day, x[k].toLocaleString()))
      .join('') +
    '</details></div>'
  )
}
async function trafficPanel(n, search = false) {
  if (n) span = Number(n)
  const x = await api('admin/traffic?days=' + span)
  if (search) return searchReport(x)
  const list = (k) =>
    x.results.filter((t) => t.dimension === k).map((t) => [t.label, t.hits])
  const all = x.daily.reduce((n, x) => n + x.hits, 0),
    { joined, sessions, signedIn, logging } = x.stats
  const region = new Intl.DisplayNames(['en'], { type: 'region' })
  const countries = list('country').map(([code, count]) => [
    /^[A-Z]{2}$/.test(code) ? region.of(code) : 'Unknown',
    count,
  ])
  const days = Array.from({ length: span }, (_, i) => {
    const day = shift(x.start, i)
    return { day, hits: x.daily.find((v) => v.day === day)?.hits || 0 }
  }).filter((t) => x.daily.length && t.day >= x.daily[0].day)
  dialog(
    'Admin · Traffic',
    tabs('traffic') +
      ranges('traffic') +
      '<div class="grid admin">' +
      metric('Page views', all) +
      metric(
        'Direct / external entries',
        list('entry').find((r) => r[0] === 'External or direct')?.[1] || 0,
      ) +
      metric('Sign-ins', sessions) +
      metric('Distinct accounts signed in', signedIn) +
      metric('New registrations', joined) +
      metric('Accounts saving records', logging) +
      '</div>' +
      trendChart(days, 'hits', 'Page views') +
      '<p>Tehran days. Reloads count. Public visitors are not tracked across requests. Device, country and source are estimates. Known crawlers are filtered.</p><div class=segments>' +
      bars('Devices', list('device')) +
      bars('Countries', countries) +
      bars('Pages', list('page')) +
      bars('Sources', list('source')) +
      bars('Browsers', list('browser')) +
      bars('Operating systems', list('os')) +
      '</div>' +
      btn('Download summary', 'savestats'),
  )
  modal.querySelector('[data-act=savestats]').onclick = () =>
    launchDownload('FitAtlas-traffic-' + x.end, {
      start: x.start,
      end: x.end,
      daily: x.daily,
      stats: x.stats,
      breakdowns: x.results,
    })
}
function searchReport(x) {
  const total = (k) => x.search.reduce((n, r) => n + r[k], 0)
  const clicks = total('clicks'),
    imps = total('impressions')
  const known = x.search.filter((r) => r.position != null)
  const w = known.reduce((n, r) => n + r.impressions, 0)
  const pos = w
    ? (known.reduce((n, r) => n + r.impressions * r.position, 0) / w).toFixed(1)
    : '—'
  const last = x.search.at(-1)
  dialog(
    'Admin · Google Search',
    tabs('searchstats') +
      ranges('searchstats') +
      '<div class="grid admin">' +
      metric('Clicks', last ? clicks : '—') +
      metric('Impressions', last ? imps : '—') +
      metric('CTR', imps ? ((100 * clicks) / imps).toFixed(2) + '%' : '—') +
      metric('Avg position', pos) +
      '</div>' +
      (last
        ? '<p>' +
          x.search.length +
          ' reported days · through ' +
          last.day +
          ' · ' +
          esc(last.source) +
          '</p>' +
          trendChart(x.search, 'clicks', 'Organic clicks') +
          trendChart(x.search, 'impressions', 'Search impressions')
        : '<p>No Search Console report in this period. Unreported days are not zero.</p>') +
      '<section class=setting><h3>Property setup</h3><p>Use the URL prefix <code>https://fitatlas.hamidshelf.com/</code> in Search Console. Choose HTML tag verification and copy the content value here.</p><a class=out href="https://search.google.com/search-console?resource_id=https%3A%2F%2Ffitatlas.hamidshelf.com%2F" target=_blank rel=noopener>Open Search Console →</a><p>' +
      (x.tag
        ? 'Verification tag installed. Confirm ownership at Google.'
        : 'Verification tag not installed.') +
      '</p><input id=googlecode placeholder="google-site-verification content" autocomplete=off>' +
      btn('Install verification tag', 'googletag') +
      '<p>Submit <a class=out href="/sitemap.xml" target=_blank>sitemap.xml</a> after verification. Only the public homepage is listed.</p></section>' +
      '<section class=setting><h3>Performance data</h3><p>' +
      (x.configured
        ? 'Service credentials configured. Refresh final daily web results.'
        : 'API not connected. Use the English Performance → Search results → Export → Chart.csv report for this site.') +
      '</p>' +
      (x.configured ? btn('Sync Google', 'syncgoogle') : '') +
      '<input type=file id=gscfile accept=".csv">' +
      btn('Import daily totals', 'importgoogle', 'ok') +
      '<p>Imports replace overlapping dates. Use unfiltered web results. Dates use Google’s reporting calendar.</p></section>',
  )
}
async function googleImport() {
  const file = $('#gscfile').files[0]
  if (!file || file.size > 1500000)
    throw Error('Choose Chart.csv under 1.5 MB.')
  const { default: csv } = await import('papaparse')
  const data = csv.parse(await file.text(), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim().toLowerCase(),
  })
  const number = (v) => (v && v.trim() ? Number(v.replaceAll(',', '')) : NaN)
  const points = data.data.map((r) => ({
    day: r.date,
    clicks: number(r.clicks),
    impressions: number(r.impressions),
    position: r.position && r.position !== '-' ? number(r.position) : null,
  }))
  if (
    new Set(points.map((p) => p.day)).size !== points.length ||
    !points.length ||
    points.length > 500 ||
    points.some(
      (p) =>
        !/^\d{4}-\d\d-\d\d$/.test(p.day) ||
        ![p.clicks, p.impressions, p.position ?? 0].every(Number.isFinite),
    )
  )
    throw Error(
      'Expected English Chart.csv with Date, Clicks, Impressions and optional Position.',
    )
  if (
    !confirm(
      'Replace matching dates in Search Console reports with ' +
        points.length +
        ' daily totals?',
    )
  )
    return
  await api('admin/search', { points })
  return trafficPanel(null, true)
}
async function groupsPanel(purpose = 'ai') {
  const data = await api('admin/research?purpose=' + purpose)
  dialog(
    'Admin · Research',
    tabs('groups') +
      btn('Internal AI', 'groups:ai', purpose === 'ai' ? 'ok' : '') +
      btn(
        'Catalog quality',
        'groups:catalog',
        purpose === 'catalog' ? 'ok' : '',
      ) +
      '<p>Approved entries added after consent for this purpose. Minimum 10 contributing accounts per group. Counts are rounded down to multiples of five. Each account contributes at most 10 samples per group.</p>' +
      (data.groups.length
        ? data.groups
            .map((g) =>
              row(
                esc(g.category) +
                  ' · ' +
                  esc(g.feature) +
                  '<br><small>' +
                  esc(g.bucket) +
                  '</small>',
                g.contributorsFloor +
                  '+ accounts · ' +
                  g.samplesFloor +
                  '+ samples',
              ),
            )
            .join('') + btn('Download grouped JSON', 'downloadgroups', 'ok')
        : '<div class=breakdown>No groups meet the release threshold.</div>') +
      '<p>Use only for the selected internal purpose. Aggregate counts are not individual training examples. No profile, free text, exact dates or location fields are included.</p>',
  )
  const b = modal.querySelector('[data-act=downloadgroups]')
  if (b)
    b.onclick = () => launchDownload('FitAtlas-' + purpose + '-groups', data)
}
function dataPolicy() {
  dialog(
    'Data & privacy',
    '<p>FitAtlas counts page requests by day. We store separate totals for page, country, browser, operating system, device category and referral type. These analytics tables contain no IP addresses, full user agents, cookies or user IDs. Send Do Not Track or Global Privacy Control to skip page counting.</p><p>Account activity totals come from the private operational log. The admin can see event types and times. Browsing statistics are separate from health data.</p><p>Research participation is optional in Settings. Only approved meals, exercises, activities and water logs added after opting in are eligible. Fixed categories and ranges are used to compute rounded group counts across at least ten accounts. Raw text, exact timestamps, attachments, measurements and medical profiles are excluded. Opt out to stop future use, including in new exports. Prior downloads and any models already trained cannot be recalled automatically.</p>',
  )
}

async function adminPanel() {
  const { events, counts } = await api('admin')
  const labels = {
    accounts: 'Accounts',
    active: 'Active accounts · 24h',
    shares: 'Read-only shares',
    pending: 'Invitations',
    confirmations: 'Approval events',
    drafts: 'Draft revisions',
    files: 'Uploads',
    bytes: 'Storage · MiB',
  }
  dialog(
    'Admin · Activity',
    tabs('admin') +
      '<p>System activity only. No health records, account keys or file contents.</p><div class="grid admin">' +
      Object.entries(counts)
        .map(([k, v]) =>
          metric(labels[k], k === 'bytes' ? (v / 1048576).toFixed(2) : v),
        )
        .join('') +
      '</div>' +
      head('Recent events', btn('Refresh', 'admin')) +
      events.map((e) => row(esc(e.event), when(e.at))).join(''),
  )
}
function summary(p) {
  return [
    p.date,
    p.time,
    p.name || kinds[p.kind],
    p.minutes != null ? p.minutes + ' min' : '',
    p.kcal != null ? p.kcal + ' kcal' : '',
    p.kg != null ? p.kg + ' kg' : '',
    p.ml != null ? p.ml + ' ml' : '',
    p.steps != null ? p.steps + ' steps' : '',
  ]
    .filter(Boolean)
    .join(' · ')
}
const displayData = (p) =>
  Object.entries(p)
    .filter(([k]) => !['exercises', 'date', 'time', 'name'].includes(k))
    .map(([k, v]) =>
      row(esc(captions[k] || k), '<bdi dir=auto>' + esc(v) + '</bdi>'),
    )
    .join('') +
  (p.exercises || [])
    .map(
      (m) =>
        moveLine(m) +
        '<small>' +
        esc([m.primary, m.support].filter(Boolean).join(' · ')) +
        '</small>',
    )
    .join('')
async function viewShare(id, update = false) {
  try {
    const data = await api('shared?id=' + encodeURIComponent(id))
    if (update && (!$('#reader') || shared !== id)) return
    const day = $('#readDay')?.value || data.records[0]?.date
    const days = [...new Set(data.records.map((p) => p.date))]
    if (!update) {
      dialog(
        'Shared · Read only',
        btn('Back to sharing', 'community') + '<div id=reader></div>',
      )
      shared = id
    }
    const container = $('#reader')
    const renderShared = (d) => {
      container.innerHTML = days.length
        ? '<p>Approved entries · ' +
          days.length +
          ' days</p><select aria-label="Available dates" id=readDay>' +
          days
            .map(
              (k) =>
                '<option ' +
                (k === d ? 'selected' : '') +
                '>' +
                esc(k) +
                '</option>',
            )
            .join('') +
          '</select>' +
          data.records
            .filter((p) => p.date === d)
            .map(
              (p) =>
                '<article class=sharebox><bdi dir=auto>' +
                esc(summary(p)) +
                '</bdi>' +
                displayData(p) +
                '</article>',
            )
            .join('')
        : '<p>No shared records.</p>'
      if ($('#readDay'))
        $('#readDay').onchange = (e) => renderShared(e.target.value)
    }
    renderShared(days.includes(day) ? day : days[0])
  } catch (e) {
    if ($('#reader')) {
      shared = null
      modal.close()
      notify('Shared view closed · access unavailable')
    } else throw e
  }
}
function exchange() {
  staging = null
  dialog(
    'Health files',
    '<p>Choose a source. Files are read on this device. Only rows you confirm are sent to your private log.</p><select id=provider><option>Google Health</option><option>Samsung Health</option></select><h2>Import</h2><p>Google Health exercise JSON, Fitbit exercise, weight, water and food JSON, or Samsung Health exercise, weight, food and water CSV. Select files or a small ZIP (64 MiB). Dates without offsets use Tehran time.</p><input id=healthfile type=file multiple accept=".csv,.json,.zip"><br><br>' +
      btn('Review files', 'parsehealth', 'ok') +
      '<h2>Export</h2><p>Download approved workouts and activity summaries, weight, food and water in a Fitbit-style JSON or Samsung-style CSV archive. Set details and attachments are excluded. This is an exchange file, not a device backup.</p>' +
      btn('Download ZIP', 'exporthealth') +
      '<h2>Google Health · Exercise JSON</h2><p>v4 data points for timed strength workouts, walking, running and cycling. Interprets workouts as strength training and duration as active time. Review before use.</p>' +
      btn('Export exercise JSON', 'points'),
  )
}
async function prepareImport() {
  const files = [...$('#healthfile').files],
    provider = $('#provider').value
  if (!files.length) throw Error('Select a file first')
  const { parseHealth } = await import('./health.js')
  const report = await parseHealth(files, provider)
  if (!$('#healthfile')) return
  const saved = new Set(records.map((r) => r.id))
  const items = report.items.filter((x) => !saved.has(x.id))
  const stamps = new Set(
    records.map(({ payload: p }) =>
      [p.date, p.time, p.kind === 'workout' ? 'activity' : p.kind].join('|'),
    ),
  )
  const conflicts = items.map(({ payload: p }) =>
    stamps.has([p.date, p.time, p.kind].join('|')),
  )
  staging = {
    provider,
    items,
    conflicts,
    skipped: report.skipped,
    ignored: report.ignored,
    duplicates: report.items.length - items.length,
    selected: new Set(items.map((x, i) => i).filter((i) => !conflicts[i])),
  }
  showBatch(0)
}
function showBatch(page) {
  const { provider, items, conflicts, skipped, ignored, duplicates, selected } =
    staging
  const start = page * 30
  dialog(
    'Review · ' + provider,
    '<p>' +
      items.length +
      ' candidate rows · ' +
      duplicates +
      ' already imported · ' +
      skipped +
      ' skipped rows · ' +
      ignored +
      ' unmatched files. Check dates, units and overlaps. Entries matching an existing time and category start unchecked.</p><div class=row>' +
      btn('Change files', 'exchange') +
      btn('Clear selection', 'clearbatch:' + page) +
      '</div>' +
      items
        .slice(start, start + 30)
        .map(
          ({ payload: p }, j) =>
            '<section class=sharebox><label class=pick><input type=checkbox class=choose value="' +
            (start + j) +
            '" ' +
            (selected.has(start + j) ? 'checked' : '') +
            '><bdi dir=auto>' +
            esc(summary(p)) +
            '</bdi></label>' +
            (conflicts[start + j] ? '<small>Possible overlap</small>' : '') +
            '<details><summary>Details</summary>' +
            displayData(p) +
            '</details></section>',
        )
        .join('') +
      '<div class=row>' +
      (page ? btn('Previous', 'page:' + (page - 1)) : '') +
      (start + 30 < items.length ? btn('Next', 'page:' + (page + 1)) : '') +
      (items.length
        ? btn('Confirm import · ' + selected.size, 'importhealth', 'ok')
        : '') +
      '</div>',
  )
  modal.querySelectorAll('.choose').forEach(
    (c) =>
      (c.onchange = () => {
        if (c.checked) selected.add(+c.value)
        else selected.delete(+c.value)
        modal.querySelector('[data-act=importhealth]').textContent =
          'Confirm import · ' + selected.size
      }),
  )
}
async function importRows() {
  const { items, provider, selected } = staging
  const rows = [...selected].map((i) => items[i])
  if (!rows.length) throw Error('Select records first')
  if (!confirm('Save ' + rows.length + ' reviewed records to your account?'))
    return
  let saved = 0
  try {
    for (let i = 0; i < rows.length; i += 40) {
      const response = await api('import', {
        provider,
        items: rows.slice(i, i + 40),
      })
      saved += response.saved
    }
    date = rows
      .map((r) => r.payload.date)
      .sort()
      .at(-1)
    modal.close()
    notify(
      'Imported ' + saved + ' · ' + (rows.length - saved) + ' already saved',
    )
  } catch (e) {
    throw Error(saved + ' saved. Review remaining rows and retry. ' + e.message)
  } finally {
    await refresh(true)
  }
}
async function downloadHealth() {
  const provider = $('#provider').value
  const { healthExport } = await import('./health.js')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(
    healthExport(
      records.map((r) => r.payload),
      provider,
    ),
  )
  link.download =
    'FitAtlas-' + provider.replace(' ', '-') + '-' + today + '.zip'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}

async function action(b) {
  const [a, n] = b.dataset.act.split(':')
  if (routes.includes(a)) {
    if (location.hash === '#' + a) render()
    else location.hash = a
    return
  }
  switch (a) {
    case 'close':
      modal.close()
      break
    case 'today':
      date = today
      render()
      break
    case 'prev':
    case 'next':
      date = shift(date, a === 'prev' ? -1 : 1)
      render()
      break
    case 'date':
    case 'day':
      date = n
      if (a === 'day') location.hash = 'overview'
      render()
      break
    case 'login':
      login()
      break
    case 'profile':
      return wizard(0, true)
    case 'wizardback':
      collectStep()
      return wizard(wizardIndex - 1)
    case 'saveprofile': {
      const existing = getProfile()
      const payload = {
        ...profileDraft,
        kind: 'profile',
        timezone: tz,
        date: today,
      }
      await api('confirm', {
        id: existing?.id || crypto.randomUUID(),
        revision: existing?.rev || 0,
        payload,
      })
      sex = payload.sex?.toLowerCase() === 'female' ? 'female' : 'male'
      modal.close()
      await refresh(true)
      notify('Profile saved')
      return
    }
    case 'restore':
      return restore()
    case 'password':
      return changePassword()
    case 'prefs': {
      const prefs = {
        theme: $('#theme').value,
        profileMcp: $('#profileMcp').checked,
      }
      if (
        !account.profileMcp &&
        prefs.profileMcp &&
        !confirm('Share your medical profile with connected MCP clients?')
      )
        return
      await api('settings', prefs)
      Object.assign(account, prefs)
      modal.close()
      render()
      notify('Settings saved')
      return
    }
    case 'allow':
      location.href = (
        await api(
          'consent',
          Object.fromEntries(new URLSearchParams(location.search)),
        )
      ).url
      break
    case 'cancel':
      location.href = '/'
      break
    case 'browseralerts': {
      if (localStorage.getItem('fitAlerts') === 'yes')
        localStorage.removeItem('fitAlerts')
      else if (
        (await Notification.requestPermission()) === 'granted' &&
        navigator.serviceWorker?.controller
      )
        localStorage.setItem('fitAlerts', 'yes')
      else
        throw Error(
          'Install or reload the app and allow browser notifications.',
        )
      return alerts()
    }
    case 'community':
      return community()
    case 'alerts':
      return alerts()
    case 'seen':
      if (+n) await api('seen', { id: +n })
      await refresh(true)
      return alerts()
    case 'traffic':
      return trafficPanel(n)
    case 'searchstats':
      return trafficPanel(n, true)
    case 'groups':
      return groupsPanel(n || 'ai')
    case 'privacy':
      return dataPolicy()
    case 'googletag': {
      const code = $('#googlecode').value.trim()
      if (
        !confirm(
          'Install this ownership verification token on the public homepage? Only use a token issued to your own Google account.',
        )
      )
        return
      await api('admin/verification', { code })
      return trafficPanel(null, true)
    }
    case 'importgoogle':
      return googleImport()
    case 'syncgoogle': {
      const r = await api('admin/sync', {})
      notify('Google returned ' + r.days + ' days')
      return trafficPanel(null, true)
    }
    case 'consentdata': {
      const ai = $('#aiUse').checked,
        catalog = $('#catalogUse').checked
      await api('research-consent', { ai, catalog })
      notify('Data preferences saved')
      return settings(await api('community'))
    }
    case 'admin':
      return adminPanel()
    case 'activate':
      return dialog(
        'Activate administrator',
        '<p>Enter your one-time setup code. This grants system monitoring to the current account.</p><input id=activation type=password autocomplete=off><br><br>' +
          btn('Activate', 'claim', 'ok'),
      )
    case 'claim':
      await api('claim', { code: $('#activation').value.trim() })
      return adminPanel()
    case 'copycode':
      await navigator.clipboard.writeText($('#sharecode').textContent)
      b.textContent = 'Copied'
      break
    case 'invite': {
      const code = $('#recipient').value.trim(),
        scope = [...modal.querySelectorAll('.scopes input:checked')].map(
          (x) => x.value,
        )
      if (!scope.length || code.length !== 20)
        throw Error('Select categories and enter a 20-character sharing code.')
      if (
        !confirm(
          'Share ' +
            scope.map((k) => kinds[k]).join(', ') +
            ' with ' +
            code +
            ' after acceptance?',
        )
      )
        break
      await api('invite', { code, scope })
      await refresh(true)
      return community()
    }
    case 'active':
    case 'declined':
    case 'revoked':
    case 'left':
      await api('grant', { action: a, id: n })
      await refresh(true)
      return community()
    case 'shared':
      return viewShare(n)
    case 'points': {
      const { exercisePoints } = await import('./health.js')
      const result = exercisePoints(records.map((r) => r.payload))
      const n = result.dataPoints.length
      if (!n) throw Error('No eligible timed exercise records')
      if (
        !confirm('Export ' + n + ' exercise points? Other entries are omitted.')
      )
        return
      const link = document.createElement('a')
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify(result, null, 2)], {
          type: 'application/json',
        }),
      )
      link.download = 'Google-Health-exercise.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 60000)
      return
    }
    case 'exchange':
      return exchange()
    case 'exporthealth':
      return downloadHealth()
    case 'parsehealth':
      return prepareImport()
    case 'page':
      return showBatch(+n)
    case 'clearbatch':
      staging.selected.clear()
      return showBatch(+n)
    case 'importhealth':
      return importRows()
    case 'account':
      return settings(await api('community'))
    case 'revoke':
      await api('revoke', {})
      b.textContent = 'Access revoked'
      break
    case 'export': {
      const link = document.createElement('a')
      link.href = URL.createObjectURL(
        new Blob([JSON.stringify({ records, drafts }, null, 2)], {
          type: 'application/json',
        }),
      )
      link.download = 'FitAtlas-' + today + '.json'
      link.click()
      break
    }
    case 'logout':
      await api('logout', {})
      localStorage.removeItem('fitAlerts')
      location.replace('/cdn-cgi/access/logout')
      break
    case 'credits':
      dialog(
        'Licenses & credits',
        '<p>BodyParts3D © The Database Center for Life Science · CC BY 4.0. Female body by MakeHuman · CC0. Adapted by open-anatomy-3d and FitAtlas. Models simplified, recolored and filtered. Joint centers are approximate.</p><p>Three.js · PDF.js · pdf-lib · Meshoptimizer · glTF Transform. UI Skills and Unslop informed design.</p><a href="/notices.txt" target=_blank>Attribution and full license texts →</a>',
      )
      break
    case 'connect':
      dialog(
        'ChatGPT · MCP',
        '<p>Use this server URL in a custom ChatGPT connector with OAuth and dynamic client registration.</p><code>' +
          esc(location.origin) +
          '/mcp</code><p>Sign in here with your private key and authorize ChatGPT. Drafts appear in Inbox. Review and approve each revision here. You can revoke access in Account.</p>' +
          btn('Copy URL', 'url'),
      )
      break
    case 'url':
      await navigator.clipboard.writeText(location.origin + '/mcp')
      b.textContent = 'Copied'
      break
    case 'new':
      fresh(n)
      break
    case 'edit':
      editor(records[n])
      break
    case 'draft':
      editor(drafts[n])
      break
    case 'move':
      $('#moves').insertAdjacentHTML('beforeend', movement({}))
      break
    case 'duplicate':
      b.closest('fieldset').insertAdjacentHTML(
        'afterend',
        movement(values(b.closest('fieldset'))),
      )
      break
    case 'remove':
      b.closest('fieldset').remove()
      break
    case 'reuse': {
      const m = records
        .map((r) => r.payload)
        .find(
          (p) =>
            p.kind === 'meal' &&
            norm(p.name) === norm($('#base [name=name]').value),
        )
      if (!m) throw Error('No matching food in your history')
      const { file, raw, notes, date: ignore, time, ...portion } = m
      editor({ ...current, payload: { ...values($('#base')), ...portion } })
      break
    }
    case 'back':
      editor(current)
      break
    case 'discard':
      if (confirm('Discard this pending revision?')) {
        await api('discard', { id: current.id, revision: current.rev })
        modal.close()
        await refresh(true)
      }
      break
    case 'confirm': {
      const { id, rev, payload, file } = current
      if (file && !current.upload)
        current.upload = (await api('upload', file)).id
      if (current.upload) payload.file = current.upload
      await api('confirm', { id, revision: rev, payload })
      date = payload.date
      modal.close()
      location.hash = 'overview'
      await refresh(true)
      notify('Saved · ' + date)
      break
    }
  }
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-act]')
  if (!b) return
  b.disabled = true
  try {
    await action(b)
  } catch (e) {
    fail(e)
  } finally {
    b.disabled = false
  }
})
window.onhashchange = () => {
  if (guest || live) render()
  scrollTo(0, 0)
}
modal.onclose = () => {
  shared = null
  staging = null
  if ($('#copy')) URL.revokeObjectURL($('#copy').href)
  modal.replaceChildren()
  current = null
}
if (isApp)
  start().catch((e) => {
    authPage(
      'Sign in again',
      '<p>' + esc(e.message) + '</p><a class=cta href="/app">Retry</a>',
    )
  })
else if (guest) {
  records = sample()
  render()
} else if (location.pathname === '/login') login()
else landing()
setInterval(() => {
  if (shared && $('#reader')) viewShare(shared, true).catch(fail)
  if (loaded && live && !document.hidden && !modal.open) refresh().catch(fail)
}, 30000)
window.onfocus = () => {
  if (shared && $('#reader')) viewShare(shared, true).catch(fail)
  if (loaded && live && !modal.open) refresh().catch(fail)
}
if ('serviceWorker' in navigator && import.meta.env.PROD)
  navigator.serviceWorker
    .register('/sw.js')
    .catch(() => console.warn('Installation unavailable in this browser.'))
