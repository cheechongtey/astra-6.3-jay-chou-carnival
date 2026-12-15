import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
const dir = 'output/phase-7/'
const rows = []
for (const mode of ['video', 'live', 'audio', 'visual']) {
  for (const window of ['peak', 'live']) {
    for (const view of ['1×', '3×', 'Orbit']) {
      const file = [mode, 'High', view, window].join('-') + '.json'
      const run = JSON.parse(readFileSync(dir + file, 'utf8'))
      assert.match(run.gpu, /M4 Pro/)
      assert.deepEqual(run.size, [1920, 1080])
      assert.equal(run.dpr, 1)
      assert.equal(run.quality, 'High')
      assert.equal(run.view, view)
      assert(run.elapsed >= 60000 && run.warmup >= 10000)
      assert(Math.abs(run.showStart - (window === 'peak' ? 250 : 105)) < 1)
      assert.equal(run.shots.includes('video'), mode === 'video')
      assert.equal(run.shots.includes('nebula'), window === 'peak')
      const fps = (a) => (a.length * 1000) / a.reduce((x, y) => x + y)
      const avg = fps(run.intervals)
      const low = fps(
        run.intervals
          .sort((a, b) => b - a)
          .slice(0, Math.ceil(run.intervals.length / 100)),
      )
      const feed = run.updates / (Math.min(278, run.showEnd) - run.showStart)
      assert(
        Math.abs(avg - run.average) < 0.001 && Math.abs(low - run.low) < 0.001,
      )
      assert(Math.abs(feed - run.feedFPS) < 0.001)
      if (mode === 'live' || mode === 'video') assert(run.decoded > 0)
      rows.push({
        file,
        avg,
        low,
        feed,
        frames: run.decoded,
        dropped: run.dropped,
        maxDriftMs: run.maxDrift * 1000,
        pass: avg >= 58 && low >= 50 && Math.abs(feed - 30) < 1,
      })
    }
  }
}
console.table(rows)
writeFileSync(dir + 'budget.json', JSON.stringify(rows, null, 2))
assert(rows.every((r) => r.pass))
