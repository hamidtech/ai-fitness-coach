import { SignJWT, importPKCS8 } from 'jose'
const dayMs = 86400000
export const dayAt = (t) => new Date(t + 12600000).toISOString().slice(0, 10)
const names = {
  '/': 'Home',
  '/login': 'Login',
  '/guest': 'Guest',
  '/guest/': 'Guest',
  '/app': 'App',
  '/app/': 'App',
}
function classify(ua, patterns) {
  return patterns.find(([re]) => re.test(ua))?.[1] || 'Other'
}
export function dimensions(req) {
  const page = names[new URL(req.url).pathname],
    ua = req.headers.get('user-agent') || ''
  if (
    typeof page !== 'string' ||
    req.method !== 'GET' ||
    !req.headers.get('accept')?.includes('text/html') ||
    !ua ||
    /bot\b|spider|crawler|headless|lighthouse|slurp|preview|facebookexternalhit/i.test(
      ua,
    ) ||
    req.headers.get('sec-gpc') === '1' ||
    req.headers.get('dnt') === '1' ||
    /prefetch/i.test(req.headers.get('sec-purpose') || '')
  )
    return null
  const code = req.cf?.country
  const country = /^[A-Z]{2}$/.test(code || '') ? code : 'Unknown'
  const device = classify(ua, [
    [/iPad|Tablet|Android(?!.*Mobile)/i, 'Tablet'],
    [/mobile|android|iphone/i, 'Phone'],
    [/Macintosh|Windows|X11|Linux/i, 'Desktop'],
  ])
  const os = classify(ua, [
    [/Android/i, 'Android'],
    [/iPhone|iPad/i, 'iOS'],
    [/Windows/i, 'Windows'],
    [/Macintosh/i, 'macOS'],
    [/CrOS/, 'ChromeOS'],
    [/Linux/i, 'Linux'],
  ])
  const browser = classify(ua, [
    [/SamsungBrowser/i, 'Samsung Internet'],
    [/Edg/i, 'Edge'],
    [/Firefox|FxiOS/i, 'Firefox'],
    [/OPR\//, 'Opera'],
    [/Chrome|CriOS/i, 'Chrome'],
    [/Safari/i, 'Safari'],
  ])
  let source = 'Direct / unknown'
  try {
    const host = new URL(req.headers.get('referer')).hostname
    source = classify(host, [
      [
        /^(fitatlas.hamidshelf.com|hamidshelf.cloudflareaccess.com)$/,
        'Internal',
      ],
      [/(^|\.)google\.[a-z.]+$/, 'Google'],
      [/(^|\.)(bing.com|duckduckgo.com|yahoo.com)$/, 'Other search'],
      [/(^|\.)(chatgpt.com|perplexity.ai)$/, 'AI referral'],
      [/(^|\.)(instagram.com|linkedin.com|t.me|x.com|facebook.com)$/, 'Social'],
    ])
  } catch {}
  const from = req.headers.get('sec-fetch-site')
  const entry =
    !['same-origin', 'same-site'].includes(from) && source !== 'Internal'
      ? 'External or direct'
      : 'Internal'
  return { page, device, country, os, browser, source, entry }
}
export async function countView(q, req, now) {
  const data = dimensions(req)
  if (!data) return
  await q(
    `INSERT INTO fa_traffic SELECT ?,key,value,1 FROM json_each(?) WHERE true
 ON CONFLICT(day,dimension,label) DO UPDATE SET hits=hits+1`,
    dayAt(now),
    JSON.stringify(data),
  ).run()
}
export async function traffic(q, n, now) {
  const start = dayAt(now - (n - 1) * dayMs),
    cut = Date.parse(start + 'T00:00:00+03:30')
  const { results } = await q(
    'SELECT dimension,label,sum(hits) hits FROM fa_traffic WHERE day>=? GROUP BY dimension,label ORDER BY hits DESC',
    start,
  ).all()
  const daily = (
    await q(
      "SELECT day,sum(hits) hits FROM fa_traffic WHERE day>=? AND dimension='page' GROUP BY day ORDER BY day",
      start,
    ).all()
  ).results
  const stats = await q(
    `SELECT (SELECT count(*) FROM fa_identity WHERE created>=?) joined,
 (SELECT count(distinct owner) FROM fa_log WHERE updated>=? AND state='approved') logging,
 (SELECT count(distinct who) FROM fa_events WHERE at>=? AND event='Sign in') signedIn,
 (SELECT count(*) FROM fa_events WHERE at>=? AND event='Sign in') sessions`,
    cut,
    cut,
    cut,
    cut,
  ).first()
  const search = (
    await q(
      'SELECT day,clicks,impressions,position,source,updated FROM fa_search WHERE day>=? ORDER BY day',
      start,
    ).all()
  ).results
  return { daily, stats, results, search, start, end: dayAt(now) }
}
export async function permissions(q, owner) {
  const { results } = await q(
    'SELECT purpose,enabled FROM fa_research WHERE owner=?',
    owner,
  ).all()
  return Object.fromEntries(results.map((r) => [r.purpose, !!r.enabled]))
}
// Fixed groups only. No user strings, identifiers, exact measurements or dates in results.
export async function research(q, purpose) {
  const sql = `WITH eligible AS (
 SELECT a.owner, a.payload p,json_extract(a.payload,'$.kind') k FROM fa_log a
 JOIN fa_research c ON c.owner=a.owner AND c.purpose=? AND c.enabled=1
 WHERE a.state='approved' AND a.updated>c.changed AND a.source<>'Restore'
 AND a.rev=(SELECT max(b.rev) FROM fa_log b WHERE b.owner=a.owner AND b.id=a.id AND b.state<>'draft')
 AND NOT EXISTS (SELECT 1 FROM fa_log d WHERE d.owner=a.owner AND d.id=a.id AND d.updated<=c.changed)
 ), features AS (
 SELECT owner,'Meal' category,
 CASE lower(trim(json_extract(p,'$.name'))) WHEN 'عدسی' THEN 'Lentils' WHEN 'قورمه سبزی' THEN 'Ghormeh sabzi' WHEN 'قرمه سبزی' THEN 'Ghormeh sabzi' WHEN 'rice' THEN 'Rice' WHEN 'برنج' THEN 'Rice' WHEN 'oats' THEN 'Oats' WHEN 'chicken' THEN 'Chicken' WHEN 'egg' THEN 'Egg' ELSE 'Other food' END feature,
 CASE WHEN json_extract(p,'$.kcal') IS NULL THEN 'Missing kcal' WHEN json_extract(p,'$.kcal')<200 THEN 'Under 200 kcal' WHEN json_extract(p,'$.kcal')<500 THEN '200–499 kcal' ELSE '500+ kcal' END bucket FROM eligible WHERE k='meal'
 UNION ALL SELECT owner,'Workout','Session duration',CASE WHEN json_extract(p,'$.minutes') IS NULL THEN 'Missing duration' WHEN json_extract(p,'$.minutes')<30 THEN 'Under 30 min' WHEN json_extract(p,'$.minutes')<60 THEN '30–59 min' ELSE '60+ min' END FROM eligible WHERE k='workout'
 UNION ALL SELECT owner,'Exercise',CASE lower(trim(json_extract(m.value,'$.name'))) WHEN 'squat' THEN 'Squat' WHEN 'bench press' THEN 'Bench press' WHEN 'chest press' THEN 'Chest press' WHEN 'seated row' THEN 'Seated row' WHEN 'lat pulldown' THEN 'Lat pulldown' WHEN 'leg extension' THEN 'Leg extension' ELSE 'Other exercise' END, CASE WHEN json_extract(m.value,'$.sets') IS NULL THEN 'Missing sets' WHEN json_extract(m.value,'$.sets')<3 THEN '0–2 sets' WHEN json_extract(m.value,'$.sets')<5 THEN '3–4 sets' ELSE '5+ sets' END FROM eligible,json_each(p,'$.exercises') m WHERE k='workout'
 UNION ALL SELECT owner,'Activity','Steps',CASE WHEN json_extract(p,'$.steps') IS NULL THEN 'Missing steps' WHEN json_extract(p,'$.steps')<3000 THEN 'Under 3000' WHEN json_extract(p,'$.steps')<8000 THEN '3000–7999' ELSE '8000+' END FROM eligible WHERE k='activity'
 UNION ALL SELECT owner,'Water','Volume',CASE WHEN json_extract(p,'$.ml')<250 THEN 'Under 250 ml' WHEN json_extract(p,'$.ml')<500 THEN '250–499 ml' ELSE '500+ ml' END FROM eligible WHERE k='water'
 ), per_person AS (SELECT owner,category,feature,bucket,min(count(*),10) contributions FROM features GROUP BY owner,category,feature,bucket)
 SELECT category,feature,bucket,CAST(count(*)/5 AS INTEGER)*5 contributorsFloor,CAST(sum(contributions)/5 AS INTEGER)*5 samplesFloor
 FROM per_person GROUP BY category,feature,bucket HAVING count(*)>=10 ORDER BY category,feature,bucket`
  return (await q(sql, purpose).all()).results
}
export async function storeSearch(q, points, source, now) {
  if (
    !Array.isArray(points) ||
    !points.length ||
    points.length > 500 ||
    !points.every(
      (p) =>
        p &&
        /^\d{4}-\d\d-\d\d$/.test(p.day) &&
        Number.isFinite(Date.parse(p.day)) &&
        new Date(p.day).toISOString().startsWith(p.day) &&
        p.day <= dayAt(now) &&
        [p.clicks, p.impressions].every(
          (x) => Number.isSafeInteger(x) && x >= 0,
        ) &&
        p.clicks <= p.impressions &&
        (p.position === null ||
          (Number.isFinite(p.position) && p.position >= 0)),
    )
  )
    return false
  await q(
    `INSERT INTO fa_search SELECT json_extract(value,'$.day'),json_extract(value,'$.clicks'),json_extract(value,'$.impressions'),json_extract(value,'$.position'),?,? FROM json_each(?) WHERE true ON CONFLICT(day) DO UPDATE SET clicks=excluded.clicks,impressions=excluded.impressions,position=excluded.position,source=excluded.source,updated=excluded.updated`,
    source,
    now,
    JSON.stringify(
      points.map(({ day, clicks, impressions, position }) => ({
        day,
        clicks,
        impressions,
        position,
      })),
    ),
  ).run()
  return true
}
export async function syncSearch(env, q, now) {
  const { client_email, private_key } = JSON.parse(env.GSC_SERVICE_ACCOUNT)
  const tokenUrl = 'https://oauth2.googleapis.com/token'
  const assertion = await new SignJWT({
    scope: 'https://www.googleapis.com/auth/webmasters.readonly',
  })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(client_email)
    .setAudience(tokenUrl)
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(await importPKCS8(private_key, 'RS256'))
  const auth = await fetch(tokenUrl, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })
  if (!auth.ok) throw Error()
  const { access_token } = await auth.json()
  const prop = encodeURIComponent('https://fitatlas.hamidshelf.com/')
  const res = await fetch(
    'https://www.googleapis.com/webmasters/v3/sites/' +
      prop +
      '/searchAnalytics/query',
    {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + access_token,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        startDate: dayAt(now - 92 * dayMs),
        endDate: dayAt(now),
        dimensions: ['date'],
        type: 'web',
        dataState: 'final',
      }),
    },
  )
  if (!res.ok) throw Error()
  const points = ((await res.json()).rows || []).map((x) => ({
    day: x.keys[0],
    clicks: x.clicks,
    impressions: x.impressions,
    position: x.position,
  }))
  if (points.length && !(await storeSearch(q, points, 'API', now)))
    throw Error()
  return points.length
}
