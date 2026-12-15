import assert from 'node:assert/strict'
import { transport, sections, sectionAt } from '../src/timeline.ts'
const clock = transport()
clock.play(10)
for (const t of [11, 31, 99, 565, 980, 1400])
  assert.equal(clock.sample(t), (t - 10) / 1000)
clock.visibility(true, 2010)
clock.visibility(false, 8010)
assert.equal(clock.sample(9010), 3)
clock.pause(9010)
clock.seek(130, 10000)
clock.seek(NaN, 10000)
assert.equal(clock.sample(20000), 130)
clock.play(20000)
clock.seek(263, 22000)
assert.equal(clock.sample(37000), 278)
assert.equal(clock.sample(200000), 395)
assert.equal(clock.playing, false)
clock.seek(-1, 201000)
assert.equal(clock.sample(202000), 0)
clock.seek(400, 203000)
assert.equal(clock.sample(204000), 395)
clock.replay(205000)
assert.equal(clock.sample(206000), 1)
sections.forEach((s, i) => {
  assert.equal(sectionAt(s), s)
  if (i) assert.equal(sectionAt(s - 0.001), sections[i - 1])
})
console.log('Transport and boundaries passed')
import { lighting } from '../src/timeline.ts'
assert.equal(lighting(124).purple, 0.5)
assert.equal(lighting(263).gold, 1)
assert(lighting(262.999).gold < 0.6)
assert(lighting(280).gold < lighting(278).gold)
import { readHue, wandCue, colors } from '../src/wands.ts'
assert.equal(readHue(), 'Auto')
for (const hue of Object.keys(colors)) {
  global.localStorage = { getItem: () => hue }
  assert.equal(readHue(), hue)
  for (const t of [0, 129, 263, 315, 0]) {
    const cue = wandCue(t, hue)
    assert.equal(cue.base, colors[hue])
    assert.equal(cue.lavender, 0)
  }
}
for (const value of [null, 'Auto', 'unknown']) {
  global.localStorage = { getItem: () => value }
  assert.equal(readHue(), 'Auto')
}
assert.deepEqual(
  [0, 129, 148, 263, 315].map((t) => wandCue(t, 'Auto').lavender),
  [0, 1, 0, 0, 1],
)
import { ageAt, density, seeds } from '../src/flakes.ts'
assert.equal(seeds().length, 4 * density.High)
assert.deepEqual(seeds(), seeds())
assert(ageAt(262.999) < 0)
assert.deepEqual(
  [263, 278, 262, 263, 355, 278].map(ageAt),
  [0, 15, -1, 0, 92, 15],
)
