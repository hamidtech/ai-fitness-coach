import { healthExport, parseHealth } from '../health.js'
import assert from 'node:assert/strict'
const samples = [
  {
    kind: 'activity',
    minutes: 82.5,
    km: 2.5,
    name: 'Test',
    kcal: 125,
    avgHR: 119,
    maxHR: 130,
    steps: 3100,
  },
  { kind: 'meal', name: 'عدسی', kcal: 187, protein: 21 },
  { kind: 'water', ml: 450 },
  { kind: 'body', kg: 75.2, bmi: 23.2 },
].map((x) => ({ ...x, date: '2026-12-01', time: '14:00' }))
for (const provider of ['Google Health', 'Samsung Health']) {
  const f = new File([healthExport(samples, provider)], 'records.zip')
  const { items } = await parseHealth([f, f], provider)
  assert.equal(items.length, 4)
  for (const p of samples) {
    const x = items.find((x) => x.payload.kind === p.kind).payload
    for (const [k, v] of Object.entries(p))
      assert.equal(x[k], v, provider + ' ' + p.kind + ' ' + k)
  }
}
const point = {
  exercise: {
    interval: {
      startTime: '2026-10-10T12:00:00Z',
      endTime: '2026-10-10T12:45:00Z',
    },
    activeDuration: '2400s',
    exerciseType: 'RUNNING',
    metricsSummary: {
      caloriesKcal: 350,
      distanceMillimeters: 8000000,
      averageHeartRateBeatsPerMinute: '131',
    },
  },
}
const res = await parseHealth(
  [new File([JSON.stringify({ dataPoints: [point] })], 'exercise.json')],
  'Google Health',
)
assert.equal(res.items[0].payload.time, '15:30')
assert.equal(res.items[0].payload.minutes, 40)
assert.equal(res.items[0].payload.km, 8)
const ex = await parseHealth(
  [
    new File(
      [
        'com.samsung.health.exercise,6\nstart_time,exercise_type,duration,distance,calorie,mean_heart_rate\n2026-12-01 15:45:12.000,1001,1800000,1550,235,108',
      ],
      'exercise.csv',
    ),
  ],
  'Samsung Health',
)
assert.equal(ex.items[0].payload.minutes, 30)
assert.equal(ex.items[0].payload.km, 1.55)
console.log(
  'PASS: file conversions, dedup, Tehran time, Google and Samsung activity summaries',
)
const { exercisePoints } = await import('../health.js')
const v4 = exercisePoints([
  {
    kind: 'workout',
    date: '2026-12-01',
    time: '18:33',
    minutes: 85.45,
    avgHR: 131,
  },
])
assert.equal(
  v4.dataPoints[0].exercise.interval.startTime,
  '2026-12-01T15:03:00.000Z',
)
assert.equal(v4.dataPoints[0].exercise.activeDuration, '5127s')
