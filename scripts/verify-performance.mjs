// Verify saved production runs without opening a second GPU workload.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { feeds } from '../src/show.ts'
const read = (name) =>
  JSON.parse(readFileSync('output/phase-6/' + name + '.json', 'utf8'))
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
for (const window of ['live', 'peak'])
  for (const view of ['1×', '3×', 'Orbit']) {
    const run = read('High-' + view + '-' + window)
    assert.equal(run.view, view)
    assert.equal(run.quality, 'High')
    assert.match(run.gpu, /M4 Pro/)
    assert.deepEqual(run.size, [1920, 1080])
    assert.equal(run.dpr, 1)
    assert(run.warmup >= 10000 && run.elapsed >= 60000)
    const expected =
      window === 'live'
        ? ['audience', 'front', 'wide', 'profile']
        : ['close', 'wide', 'nebula']
    assert(expected.every((s) => run.shots.includes(s)))
    assert(Math.abs(run.showStart - (window === 'live' ? 105 : 250)) < 1)
    assert.equal(
      run.active,
      1000 * (Math.min(run.showEnd, 278) - run.showStart),
    )
    const intervals = run.intervals
    const average = (values) =>
      (1000 * values.length) / values.reduce((a, b) => a + b, 0)
    const fps = average(intervals)
    const low = average(
      intervals
        .sort((a, b) => b - a)
        .slice(0, Math.ceil(intervals.length / 100)),
    )
    const rate = (run.updates * 1000) / run.active
    console.log(
      window,
      view,
      fps.toFixed(2),
      low.toFixed(2),
      run.updates,
      rate.toFixed(2),
    )
    assert(fps >= 58 && low >= 50)
    // One feed frame of tolerance at the measurement boundary.
    assert(Math.abs(run.updates - (run.active * feeds.High[2]) / 1000) <= 1)
  }
