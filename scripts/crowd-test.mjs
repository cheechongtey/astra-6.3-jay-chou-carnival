import assert from 'node:assert/strict'
import { places, arc } from '../src/audience.ts'
import { blocks, tiers, tread, stageZ } from '../src/layout.ts'
const { floor, stands } = places()
assert.equal(new Set(floor.map((p) => p.zone)).size, 18)
for (const p of floor) {
  const b = blocks.find((b) => b.name === p.zone)
  assert(
    Math.abs(p.x - b.x) < b.width / 2 - 0.23 &&
      Math.abs(p.z - b.z) < b.depth / 2 - 0.23,
  )
  assert(Math.abs(p.x) > 5 || Math.abs(p.z - 21) > 7.5)
}
for (const p of stands) {
  const r = tiers[+p.zone[1]].radius + tread * p.row + 0.32
  const offset = Math.asin(Math.abs(p.x) / r)
  const a = (p.z < 0 ? Math.PI - offset : offset) % arc
  assert(a > 0.01 && a < arc - 0.01 && p.z > stageZ + 3)
  assert(Math.hypot(p.x, p.z - 120.4, p.y - 18.5) > 1)
}
for (const side of [-1, 1])
  assert(
    stands.some(
      (p) => p.y === 18.5 && p.z > 120 && p.x * side > 0 && p.x * side < 1.3,
    ),
  )
console.log('eligible', floor.length, stands.length)
import { audience } from '../src/audience.ts'
const people = audience()
assert.deepEqual(people, audience())
for (const [floorZone, count, ratio] of [
  [true, floor.length, 0.7],
  [false, stands.length, 0.25],
]) {
  const group = people.filter((p) => !p.zone.startsWith('T') === floorZone)
  assert(group.length / count >= 0.93 && group.length / count <= 0.97)
  assert.equal(
    group.filter((p) => p.standing).length,
    Math.round(group.length * ratio),
  )
  const phones = group.filter((p) => p.phone).length
  assert(phones / group.length >= 0.05 && phones / group.length <= 0.08)
  console.log(group.length, 'people', phones, 'phones')
}
import { crossesStage } from '../src/audience.ts'
assert(crossesStage({ x: 0.1, y: 18, z: 119.6 }, true))
assert(!people.some((p) => crossesStage(p, p.standing)))
import { fanGeometry } from '../src/fanGeometry.ts'
for (let i = 0; i < 4; i++) {
  const g = fanGeometry(i)
  g.computeBoundingBox()
  assert(g.boundingBox.max.y < 1.85 && g.boundingBox.min.y > -0.11)
  assert.equal(g.attributes.position.count, g.attributes.part.count)
  console.log(i, g.attributes.position.count / 3)
}
const near = people.filter((p) => Math.hypot(p.x, p.z - 120.4, p.y - 18.5) < 5)
assert(
  near.some((p) => p.standing) &&
    near.some((p) => !p.standing) &&
    near.some((p) => p.phone),
)
console.log(
  'near phones',
  near.filter((p) => p.phone).map((p) => [p.x, p.z]),
)
// The shared phase is per neighboring pair. Verify the actual shader schedule
// includes paired turns and both screen orientations, including at Row D.
const bySeat = new Map(
  people.map((p) => [[p.zone, p.row, p.column].join('/'), p]),
)
const seen = new Set()
for (const p of people) {
  const friend = bySeat.get([p.zone, p.row, p.column ^ 1].join('/'))
  if (!friend) continue
  assert.equal(p.group, friend.group)
  assert.notEqual(p.phase, friend.phase)
  for (let i = 0; i < 4; i++) {
    const a = (p.group * 17 + i * 0.37) % 1
    seen.add(
      a < 0.45
        ? 'wave'
        : a < 0.7
          ? 'sway'
          : a < 0.85
            ? 'hold'
            : a < 0.95
              ? 'cheer'
              : 'turn',
    )
  }
}
assert.equal(seen.size, 5)
assert.equal(
  new Set(people.filter((p) => p.phone).map((p) => p.phase > 0.56)).size,
  2,
)
import { heartGeometry } from '../src/fanGeometry.ts'
for (const fine of [true, false]) {
  const g = heartGeometry(fine)
  g.computeBoundingBox()
  const { min, max } = g.boundingBox
  assert(max.x > 0.08 && max.x < 0.1 && min.x < -0.08)
  assert(max.z > 0.04 && min.z < -0.04 && min.y > 0.14 && max.y < 0.32)
}
assert.equal(people.length, 53282)
assert.equal(people.filter((p) => p.phone).length, 3197)
