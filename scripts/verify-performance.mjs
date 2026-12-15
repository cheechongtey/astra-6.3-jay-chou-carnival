// Verify saved production runs without opening a second GPU workload.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shots, feeds } from '../src/show.ts'
const read = (name) =>
  JSON.parse(readFileSync('output/phase-5/' + name + '.json', 'utf8'))
const diagnostics = read('diagnostics')
assert.deepEqual(diagnostics.errors, [])
assert.equal(diagnostics.matchedToggle, true)
const presets = read('presets')
assert.deepEqual(
  presets.map((p) => p.quality),
  ['High', 'Low', 'Medium', 'High'],
)
for (const p of presets) {
  const [width, height, fps] = feeds[p.quality]
  assert.equal(p.res, width + 'x' + height)
  assert(Math.abs(p.rate - fps) < 1)
  assert.equal(p.textures, presets[0].textures)
}
for (const view of ['1×', '3×', 'Orbit']) {
  const run = read('High-' + view)
  assert.equal(run.view, view)
  assert.equal(run.quality, 'High')
  assert.match(run.gpu, /M4 Pro/)
  assert.deepEqual(run.size, [1920, 1080])
  assert.equal(run.dpr, 1)
  assert(run.warmup >= 10000 && run.elapsed >= 60000)
  assert.deepEqual(new Set(run.shots), new Set(shots))
  const intervals = run.intervals
  const average = (values) =>
    (1000 * values.length) / values.reduce((a, b) => a + b, 0)
  const fps = average(intervals)
  const low = average(
    intervals.sort((a, b) => b - a).slice(0, Math.ceil(intervals.length / 100)),
  )
  const rate = (run.updates * 1000) / run.elapsed
  console.log(
    view,
    fps.toFixed(2),
    low.toFixed(2),
    run.updates,
    rate.toFixed(2),
  )
  assert(fps >= 58 && low >= 50)
  // One feed frame of tolerance at the measurement boundary.
  assert(Math.abs(run.updates - (run.elapsed * feeds.High[2]) / 1000) <= 1)
}
