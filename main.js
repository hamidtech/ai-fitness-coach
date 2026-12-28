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
    '/api/' + path,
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
    kg: of('body').at(-1)?.kg,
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
  const theme = [
    ['#0A2031', '#E4FBFF', '#113249', '#66E3F2', 28],
    ['#131510', '#F5F7EE', '#22251D', '#C6FA4A', 2],
    ['#10141E', '#F1F0FE', '#1D2433', '#B4ADFF', 0],
    ['#F8FAFB', '#172733', '#FFFFFF', '#006961', 0],
  ][i] || ['#0A2031', '#E4FBFF', '#113249', '#66E3F2', 18]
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
          'View session ↗',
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
            head('Activity', btn('Muscle map ↗', 'atlas')) +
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
    (i === 3 ? 'week' : '') +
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
    (i === 3 ? 'primary' : 'reverse') +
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
      ? 'Sample data · Explore freely'
      : new Date(date + 'T12:00Z').toLocaleDateString('fa-IR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })) +
    '</span><div class=row>' +
    (demo
      ? btn('Sign in / Create account', 'login', 'add')
      : profileButton() +
        btn('Inbox · ' + drafts.length, 'inbox') +
        btn('Account', 'account')) +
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
    btn('Licenses & credits', 'credits') +
    btn('MCP', 'connect') +
    ' Tehran time · ' +
    btn('Today', 'today') +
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
function login() {
  dialog(
    'Your FitAtlas account',
    '<p>Use your private access key on any device. Keep it in a password manager. A lost key cannot be reset by email.</p><form id=login><label>Access key<input id=key type=password autocomplete=current-password required></label><br><div class=row><button class=ok>Sign in</button>' +
      btn('Create account', 'create') +
      '</div></form>',
  )
  $('#login').onsubmit = (e) => {
    e.preventDefault()
    enter($('#key').value.trim(), false).catch(fail)
  }
}
async function enter(key, create) {
  await api('login', { key, create })
  modal.close()
  modal.replaceChildren()
  date = today
  await refresh(true)
  if (location.pathname === '/authorize') consent()
}
function consent() {
  if (!live) return login()
  dialog(
    'Connect ChatGPT?',
    '<p>Allow ChatGPT to read your approved records by day and submit drafts for this account. It cannot approve entries. Only continue if you started this connection. Revoke access in Account.</p>' +
      btn('Allow access', 'allow', 'ok') +
      btn('Cancel', 'cancel'),
  )
}
const kinds = {
  meal: 'Meal item',
  water: 'Water',
  workout: 'Workout',
  activity: 'Activity',
  body: 'Body composition',
  goals: 'Targets',
  day: 'Day status',
}
const keys = {
  workout:
    'name minutes end kcal avgHR maxHR device cardioLoad zoneMinutes light moderate vigorous peak',
  activity: 'name minutes steps km kcal device avgHR maxHR',
  meal: 'name mealType portion grams kcal protein carbs fat fiber sugar sodium brand estimated foodId version',
  body: 'kg bmi fatPercent muscleKg waterPercent visceral bmr boneKg proteinPercent age score device',
  water: 'ml',
  goals: 'sets kcal ml protein fiber kg',
  day: 'status',
}
const captions = {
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
  'name mealType portion brand foodId version device loadType side primary support notes raw status time date end'.split(
    ' ',
  )
const options = {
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
  if (demo) return login()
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
        ? '<a href="/api/file?id=' + esc(p.file) + '">Download attachment</a>'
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
    case 'create': {
      const key = btoa(
        String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))),
      )
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replaceAll('=', '')
      dialog(
        'Save your private key',
        '<p>This is the only way back into your account. Store it securely before continuing. Do not send it in chat.</p><input readonly id=newkey value="' +
          key +
          '"><br><br>' +
          btn('Copy key', 'copy') +
          btn('I saved it · Create account', 'join', 'ok'),
      )
      break
    }
    case 'copy':
      await navigator.clipboard.writeText($('#newkey').value)
      b.textContent = 'Copied'
      break
    case 'join':
      await enter($('#newkey').value, true)
      break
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
    case 'account': {
      const member = await api('community')
      dialog(
        'Account',
        '<p>Private workspace · Asia/Tehran</p>' +
          btn('Sharing', 'community', 'ok') +
          btn('Health files', 'exchange') +
          profileButton() +
          (member.admin
            ? btn('Admin · Activity', 'admin')
            : btn('Activate admin', 'activate')) +
          btn('Set targets', 'new:goals') +
          btn('Export JSON', 'export') +
          btn('Connect ChatGPT', 'connect') +
          btn('Revoke MCP access', 'revoke') +
          btn('Sign out', 'logout'),
      )
      break
    }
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
      location.replace('/')
      break
    case 'credits':
      dialog(
        'Licenses & credits',
        '<p>BodyParts3D © The Database Center for Life Science · CC BY 4.0. Female body by MakeHuman · CC0. Adapted by open-anatomy-3d and FitAtlas. Models simplified, recolored and filtered. Joint centers are approximate.</p><p>Three.js · PDF.js · pdf-lib · Meshoptimizer · glTF Transform. UI Skills and Unslop informed design.</p><a href="/notices.txt" target=_blank>Attribution and full license texts ↗</a>',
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
  render()
  scrollTo(0, 0)
}
modal.onclose = () => {
  shared = null
  staging = null
  if ($('#copy')) URL.revokeObjectURL($('#copy').href)
  modal.replaceChildren()
  current = null
}
refresh(true)
  .then(() => {
    loaded = true
    if (location.pathname === '/authorize') consent()
  })
  .catch(() => {
    app.textContent = 'Cannot load FitAtlas. Check your connection and reload.'
  })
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
