import assert from 'node:assert/strict'
import { mediaTransport } from '../src/media.ts'
let now = 0
globalThis.performance = { now: () => now }
const urls = new Set(),
  elements = []
URL.createObjectURL = () => {
  const url = 'blob:' + elements.length
  urls.add(url)
  return url
}
URL.revokeObjectURL = (url) => assert(urls.delete(url))
globalThis.document = {
  createElement: () => {
    const v = {
      duration: 420,
      videoWidth: 1920,
      paused: true,
      pause() {
        this.paused = true
      },
      play() {
        assert(elements.every((x) => x.paused || x === this))
        this.paused = false
        return Promise.resolve()
      },
      removeAttribute() {
        this.src = ''
      },
      load() {
        assert(!this.src && this.paused && !this.onerror)
      },
    }
    elements.push(v)
    return v
  },
}
const c = mediaTransport(() => {})
const select = () => {
  c.select({})
  return elements.at(-1)
}
c.replay(0)
now = 1000
const first = select()
first.oncanplay()
first.onseeked()
assert.equal(first.currentTime, 1)
const stale = select(),
  late = stale.oncanplay,
  bad = select()
late()
bad.onerror()
assert.equal(c.image, first)
assert.equal(first.paused, false)
first.currentTime = 260
assert.equal(c.sample(now), 260)
first.onwaiting()
now += 6000
assert.equal(c.sample(now), 260)
first.onplaying()
first.currentTime = 263
assert.equal(c.sample(now), 263)
c.visibility(true, now)
assert(first.paused)
c.visibility(false, now + 800)
assert(!first.paused)
c.seek(278, now)
const old = first.onseeked
c.seek(263, now)
old()
assert.equal(c.target, 263)
c.pause(now)
first.onseeked()
assert(first.paused)
c.play(now)
const short = select()
short.duration = 180
short.oncanplay()
assert(first.paused)
assert.equal(c.sample(now), 263)
c.seek(179, now)
short.onseeked()
short.ended = true
short.onended()
assert.equal(c.sample(now + 5000), 185)
assert.equal(c.image, null)
short.ended = false
c.replay(now)
short.onseeked()
assert.equal(c.image, short)
for (const length of [395, 420]) {
  const v = select()
  v.duration = length
  v.oncanplay()
  v.onseeked()
  c.play(now)
  v.currentTime = 395
  assert.equal(c.sample(now), 395)
  assert(!c.playing && v.paused)
  c.replay(now)
  v.onseeked()
  assert.equal(c.sample(now), 0)
}
c.remove()
assert.equal(urls.size, 0)
select().oncanplay()
select()
c.dispose()
assert.equal(urls.size, 0)
assert(elements.every((v) => v.paused && !v.onseeked && !v.oncanplay))
console.log('Media clock, handoffs and cleanup passed', elements.length)
