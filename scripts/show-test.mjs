import assert from 'node:assert/strict'
import { walk, shotAt, shots, cuts, offering } from '../src/show.ts'
const counts = Object.fromEntries(shots.map((name) => [name, 0]))
let prev = walk(0)
for (let i = 0; i < 23700; i++) {
  const t = i / 60,
    p = walk(t)
  if (t < 278) counts[shotAt(t)]++
  assert(Math.abs(p.x) <= 6 && Math.abs(p.x - prev.x) < 0.017)
  for (const [j, f] of p.feet.entries()) {
    assert(Math.abs(f.x + p.x - prev.feet[j].x - prev.x) < 0.071)
    assert(f.lift >= 0 && f.lift < 0.09)
  }
  prev = p
}
for (const [i, [at, shot]] of cuts.entries()) {
  const length = (cuts[i + 1]?.[0] ?? 278) - at
  assert(length >= 4 && length <= 10)
  assert.equal(shotAt(at), shot)
}
assert(Object.values(counts).every(Boolean))
assert(offering(130) > 0.5)
assert.equal(walk(263).x, 0)
assert.equal(walk(10).x, 6)
assert.equal(walk(26).x, -6)
console.log(counts)
// Planted feet must retain the same world coordinate throughout a stride.
for (let i = 1; i < 23700; i++) {
  const a = walk((i - 1) / 60),
    b = walk(i / 60)
  if (a.x === b.x) continue
  for (let j = 0; j < 2; j++) {
    const from = a.feet[j],
      to = b.feet[j]
    if (from.lift < 1e-7 && to.lift < 1e-7) {
      assert(Math.abs(a.x + from.x - b.x - to.x) < 1e-6)
      assert(Math.abs(from.z - to.z) < 1e-6)
    }
  }
}
import { band, singer } from '../src/ensemble.ts'
import { Box3, Vector3 } from 'three'
const lead = singer(),
  players = band()
function bounds(model, time) {
  model.update(time)
  for (const mesh of model.surface.children) {
    assert(mesh.count <= mesh.instanceMatrix.count)
    mesh.computeBoundingBox()
  }
  return new Box3().setFromObject(model.surface)
}
const height = bounds(lead, 0).getSize(new Vector3()).y
console.log('height', height)
assert(Math.abs(height - 1.75) < 0.025)
const scope = bounds(players, 0)
assert(
  scope.max.z < -1.2 &&
    scope.min.z > -6.21 &&
    scope.max.x < 14.5 &&
    scope.min.x > -14.5,
)
const start = players.surface.children.map((m) =>
  m.instanceMatrix.array.slice(),
)
players.update(0.32)
assert(
  players.surface.children.some((m, i) =>
    m.instanceMatrix.array.some((v, j) => v !== start[i][j]),
  ),
)
for (const t of [0, 2, 4, 8, 10, 12, 14, 19, 24, 26, 30, 34, 36]) {
  const b = bounds(lead, t)
  assert(b.min.y >= 1.999 && b.max.z < 5 && b.min.z > 3)
}
