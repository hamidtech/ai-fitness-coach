import Papa from 'papaparse'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'
const tz = 'Asia/Tehran',
  dec = new TextDecoder()
const google = 'Google Health'
const num = (v, mul = 1) =>
  typeof v === 'number' || (typeof v === 'string' && v.trim())
    ? Number.isFinite(Number(v) * mul) && Number(v) >= 0
      ? +(Number(v) * mul).toFixed(5)
      : undefined
    : undefined
function stamp(v, offset) {
  let t = String(v ?? '').trim()
  const us = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})(?:\s+(.*))?$/)
  if (us)
    t =
      (us[3].length === 2 ? '20' : '') +
      us[3] +
      '-' +
      us[1].padStart(2, '0') +
      '-' +
      us[2].padStart(2, '0') +
      ' ' +
      (us[4] || '')
  if (/^\d{13}$/.test(t)) t = new Date(+t).toISOString()
  if (
    /^\d{4}-\d\d-\d\d[ T]\d\d:\d\d(:\d\d(\.\d+)?)?$/.test(t) &&
    /^(GMT|UTC)?[+-]\d\d:?\d\d$/.test(offset)
  )
    t += offset.replace(/^GMT|^UTC/, '')
  if (/[T ].*(Z|[+-]\d\d:?\d\d)$/.test(t)) {
    const d = new Date(t.replace(' ', 'T'))
    if (isNaN(+d)) throw Error('Bad time')
    return {
      date: d.toLocaleDateString('sv-SE', { timeZone: tz }),
      time: d.toLocaleTimeString('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
  }
  let match = t
    .trim()
    .match(/^(\d{4}-\d\d-\d\d)(?:[ T](\d\d:\d\d)(?::\d\d(?:\.\d+)?)?)?$/)
  if (
    !match ||
    new Date(match[1]).toISOString().slice(0, 10) !== match[1] ||
    (match[2] && !/^([01]\d|2[0-3]):[0-5]\d$/.test(match[2]))
  )
    throw Error('Bad date')
  return { date: match[1], time: match[2] }
}
function convert(raw, provider, filename) {
  const g = provider === google
  const a = raw.exercise || raw,
    summary = a.metricsSummary || {}
  const time =
    a.interval?.startTime ||
    a.startTime ||
    a.start_time ||
    a.dateTime ||
    a.timestamp ||
    a.day_time ||
    [a.date, a.time].filter(Boolean).join(' ')
  const common = { ...stamp(time, a.time_offset), timezone: tz }
  if (a.weight != null || a.kg != null) {
    const kg = num(
      a.weight ?? a.kg,
      /lb|pound/i.test(a.weightUnit || a.unit) ? 0.45359237 : 1,
    )
    if (!kg) throw Error()
    return {
      ...common,
      kind: 'body',
      kg,
      bmi: num(a.bmi),
      fatPercent: num(a.fat ?? a.body_fat),
      muscleKg: num(a.muscle_mass),
      device: provider,
    }
  }
  if (
    a.water != null ||
    a.ml != null ||
    (/water/i.test(filename) && a.amount != null)
  ) {
    const ml = num(
      a.water ?? a.ml ?? a.amount,
      /^(oz|fl oz)$/i.test(a.unit) ? 29.57353 : /^l$/i.test(a.unit) ? 1000 : 1,
    )
    if (!ml) throw Error()
    return { ...common, kind: 'water', ml, notes: provider }
  }
  if (a.loggedFood?.name || a.food_name || a.meal_name) {
    const n = a.nutritionalValues || a
    return {
      ...common,
      kind: 'meal',
      name: String(a.loggedFood?.name || a.food_name || a.meal_name),
      kcal: num(n.calories ?? n.calorie),
      protein: num(n.protein),
      fat: num(n.fat),
      carbs: num(n.carbs ?? n.carbohydrate),
      fiber: num(n.fiber),
      notes: provider,
    }
  }
  let minutes = raw.exercise
    ? num(String(a.activeDuration || '').replace(/s$/, ''), 1 / 60)
    : num(a.duration ?? a.activeDuration, 1 / 60000)
  if (minutes == null && a.interval?.endTime)
    minutes = num(Date.parse(a.interval.endTime) - Date.parse(time), 1 / 60000)
  if (minutes == null && a.end_time)
    minutes = num(Date.parse(a.end_time) - Date.parse(time), 1 / 60000)
  const steps = num(
    summary.steps ??
      a.steps ??
      a.count ??
      a.step_count ??
      (/steps/i.test(filename) ? a.value : undefined),
  )
  if (
    !g &&
    !a.exercise_type &&
    !a.name &&
    !/pedometer|step_count|exercise/i.test(filename)
  )
    throw Error()
  if (!(
    a.activityName ||
    a.exercise_type != null ||
    raw.exercise ||
    (minutes != null && a.name) ||
    steps != null
  ))
    throw Error()
  const unit = String(a.distanceUnit || '').toLowerCase()
  const km = raw.exercise
    ? num(summary.distanceMillimeters, 1e-6)
    : num(
        a.distance,
        g
          ? /^mi/.test(unit)
            ? 1.609344
            : /^(m|meter|meters)$/.test(unit)
              ? 0.001
              : 1
          : 0.001,
      )
  return {
    ...common,
    kind: 'activity',
    name: String(
      a.activityName ||
        a.displayName ||
        a.exerciseType ||
        a.name ||
        (a.exercise_type ? 'Exercise ' + a.exercise_type : 'Steps'),
    ),
    minutes,
    km,
    steps,
    kcal: num(summary.caloriesKcal ?? a.calories ?? a.calorie),
    avgHR: num(
      summary.averageHeartRateBeatsPerMinute ??
        a.averageHeartRate ??
        a.mean_heart_rate,
    ),
    maxHR: num(a.maxHeartRate ?? a.max_heart_rate),
    device: provider,
  }
}
function parseFile(name, text) {
  text = text.replace(/^\uFEFF/, '').trim()
  if (/\.json$/i.test(name)) {
    const a = JSON.parse(text)
    return Array.isArray(a)
      ? a
      : a.dataPoints || a.activities || a.exerciseLogs || a.foods || [a]
  }
  const lines = text.split(/\r?\n/)
  if (/^"?com\.samsung\./i.test(lines[0]) && !lines[0].includes('start_time'))
    lines.shift()
  const r = Papa.parse(lines.join('\n'), {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (k) => k.trim().split('.').pop(),
  })
  if (r.errors.some((e) => e.code === 'MissingQuotes')) throw Error()
  return r.data
}
export async function parseHealth(files, provider) {
  let skipped = 0,
    ignored = 0,
    total = 0
  const candidates = []
  function process(name, text) {
    let rows
    try {
      rows = parseFile(name, text)
      if (!Array.isArray(rows)) throw Error()
    } catch {
      ignored++
      return
    }
    for (const raw of rows) {
      if (candidates.length >= 15000)
        throw Error('Split the export into smaller files.')
      try {
        const payload = JSON.parse(JSON.stringify(convert(raw, provider, name)))
        const uid =
          raw.logId ??
          raw.datauuid ??
          raw.data_uuid ??
          (raw.exercise && raw.name)
        const fingerprint = JSON.stringify([
          provider,
          payload.kind,
          uid || raw.start_time || raw.startTime || raw.dateTime || null,
          uid ? null : payload,
        ])
        candidates.push({ payload, fingerprint })
      } catch {
        skipped++
      }
    }
  }
  for (const f of files) {
    if (f.size > 64 * 1024 * 1024)
      throw Error('Select individual CSV or JSON files under 64 MiB.')
    const raw = new Uint8Array(await f.arrayBuffer())
    if (/\.zip$/i.test(f.name)) {
      const entries = unzipSync(raw, {
        filter: (e) => {
          if (
            !/\.(csv|json)$/i.test(e.name) ||
            !/exercise|weight|water|food|steps|pedometer|nutrition|activit/i.test(
              e.name,
            ) ||
            e.name.includes('__MACOSX')
          ) {
            ignored++
            return false
          }
          total += e.originalSize
          if (total > 64 * 1024 * 1024)
            throw Error('Extract the selected tables first.')
          return true
        },
      })
      for (const [name, data] of Object.entries(entries))
        process(name, strFromU8(data))
    } else process(f.name, dec.decode(raw))
  }
  const unique = new Map()
  for (const { payload, fingerprint } of candidates) {
    const digest = await crypto.subtle.digest('SHA-256', strToU8(fingerprint))
    const id =
      'health-' +
      Array.from(new Uint8Array(digest).slice(0, 24), (v) =>
        v.toString(16).padStart(2, '0'),
      ).join('')
    if (unique.has(id)) skipped++
    else unique.set(id, { id, payload })
  }
  return { items: [...unique.values()], skipped, ignored }
}
function iso(p) {
  return p.date + (p.time ? 'T' + p.time + ':00' : '')
}
function exercise(p) {
  return {
    activityName: p.name,
    startTime: iso(p),
    duration: p.minutes == null ? undefined : Math.round(p.minutes * 60000),
    calories: p.kcal,
    steps: p.steps,
    distance: p.km,
    distanceUnit: 'Kilometer',
    averageHeartRate: p.avgHR,
    maxHeartRate: p.maxHR,
  }
}
export function healthExport(records, provider) {
  const files = {},
    g = provider === google
  const all = (k) => records.filter((p) => p.kind === k)
  const active = [...all('workout'), ...all('activity')]
  const write = (key, data) => {
    if (!data.length) return
    if (g) files[key + '.json'] = strToU8(JSON.stringify(data, null, 2))
    else
      files['com.samsung.health.' + key + '.csv'] = strToU8(
        'com.samsung.health.' +
          key +
          ',1\r\n' +
          Papa.unparse(data, { escapeFormulae: true }),
      )
  }
  if (g) {
    write('exercise-0', active.map(exercise))
    write(
      'weight-0',
      all('body').map((p) => ({
        date: p.date,
        time: p.time,
        weight: p.kg,
        weightUnit: 'kg',
        bmi: p.bmi,
        fat: p.fatPercent,
      })),
    )
    write(
      'water-0',
      all('water').map((p) => ({
        date: p.date,
        time: p.time,
        amount: p.ml,
        unit: 'ml',
      })),
    )
    write(
      'foods-0',
      all('meal').map((p) => ({
        date: p.date,
        time: p.time,
        loggedFood: { name: p.name },
        nutritionalValues: {
          calories: p.kcal,
          protein: p.protein,
          carbs: p.carbs,
          fat: p.fat,
          fiber: p.fiber,
        },
      })),
    )
  } else {
    const start = (p) => iso(p).replace('T', ' ')
    write(
      'exercise',
      active.map((p) => ({
        start_time: start(p),
        name: p.name,
        duration: exercise(p).duration,
        calorie: p.kcal,
        distance: p.km == null ? undefined : p.km * 1000,
        mean_heart_rate: p.avgHR,
        max_heart_rate: p.maxHR,
        count: p.steps,
      })),
    )
    write(
      'weight',
      all('body').map((p) => ({
        start_time: start(p),
        weight: p.kg,
        bmi: p.bmi,
        body_fat: p.fatPercent,
        muscle_mass: p.muscleKg,
      })),
    )
    write(
      'water_intake',
      all('water').map((p) => ({ start_time: start(p), amount: p.ml })),
    )
    write(
      'food_intake',
      all('meal').map((p) => ({
        start_time: start(p),
        food_name: p.name,
        calorie: p.kcal,
        protein: p.protein,
        carbohydrate: p.carbs,
        fat: p.fat,
        fiber: p.fiber,
      })),
    )
  }
  if (!Object.keys(files).length)
    throw Error('No supported approved records to export.')
  return new Blob([zipSync(files)], { type: 'application/zip' })
}
// Use the offset at local civil time, including historical Tehran summer time.
function instant(day, clock) {
  const wall = Date.parse(day + 'T' + clock + ':00Z')
  let t = wall
  for (let i = 0; i < 3; i++) {
    const local = new Date(t)
      .toLocaleString('sv-SE', { timeZone: tz })
      .replace(' ', 'T')
    const diff = wall - Date.parse(local + 'Z')
    if (!diff) return t
    t += diff
  }
  throw Error('Check date at daylight saving transition.')
}
export function exercisePoints(records) {
  const dataPoints = []
  for (const p of records) {
    if (!['workout', 'activity'].includes(p.kind) || !p.time || !p.minutes)
      continue
    const type =
      p.kind === 'workout'
        ? 'STRENGTH_TRAINING'
        : {
            run: 'RUNNING',
            running: 'RUNNING',
            walk: 'WALKING',
            walking: 'WALKING',
            cycling: 'BIKING',
            biking: 'BIKING',
            'strength training': 'STRENGTH_TRAINING',
            strength_training: 'STRENGTH_TRAINING',
          }[p.name.toLowerCase()]
    if (typeof type !== 'string') continue
    const start = instant(p.date, p.time),
      seconds = Math.round(60 * p.minutes),
      end = start + 1000 * seconds
    const offset = (t) =>
      Math.round(
        (Date.parse(
          new Date(t)
            .toLocaleString('sv-SE', { timeZone: tz })
            .replace(' ', 'T') + 'Z',
        ) -
          t) /
          1000,
      ) + 's'
    dataPoints.push({
      exercise: {
        interval: {
          startTime: new Date(start).toISOString(),
          endTime: new Date(end).toISOString(),
          startUtcOffset: offset(start),
          endUtcOffset: offset(end),
        },
        exerciseType: type,
        activeDuration: seconds + 's',
        metricsSummary: {
          caloriesKcal: p.kcal,
          distanceMillimeters: num(p.km, 1e6),
          steps: p.steps == null ? undefined : String(p.steps),
          averageHeartRateBeatsPerMinute:
            p.avgHR == null ? undefined : String(Math.round(p.avgHR)),
        },
      },
    })
  }
  return { dataPoints }
}
