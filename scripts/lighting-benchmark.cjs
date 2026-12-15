// Run with Playwright available on NODE_PATH and a production preview running.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
function stats(intervals) {
  const worst = intervals
    .slice()
    .sort((a, b) => b - a)
    .slice(0, Math.ceil(intervals.length / 100))
  return { average: 1000 / mean(intervals), low: 1000 / mean(worst) }
}
function measure(orbit) {
  return new Promise((resolve, reject) => {
    const canvas = document.querySelector('canvas')
    const intervals = []
    let start, previous, first, initial, showStart
    const shots = new Set()
    let startQuality,
      maxDrift = 0
    const media = globalThis.reviewMedia
    const quality = () => media?.getVideoPlaybackQuality()
    function frame(t) {
      if (document.hidden) return reject(Error('Interrupted run'))
      start ??= t
      const elapsed = t - start
      if (orbit) {
        // Keep the mouse held down, move horizontally ±400px every 12 seconds.
        canvas.dispatchEvent(
          new PointerEvent('pointermove', {
            pointerId: 1,
            pointerType: 'mouse',
            buttons: 1,
            clientX: 960 + 400 * Math.sin((elapsed * Math.PI) / 6000),
            clientY: 540,
          }),
        )
      }
      if (elapsed >= 10000) {
        if (first === undefined) startQuality = quality()
        if (media)
          maxDrift = Math.max(
            maxDrift,
            Math.abs(media.currentTime - Number(canvas.dataset.time)),
          )
        first ??= t
        initial ??= Number(canvas.dataset?.feed)
        showStart ??= Number(canvas.dataset?.time)
        shots.add(canvas.dataset?.shot)
        if (previous !== undefined) intervals.push(t - previous)
        previous = t
        if (t - first >= 60000) {
          const showEnd = Number(canvas.dataset?.time),
            active = 1000 * (Math.min(278, showEnd) - showStart)
          return resolve({
            maxDrift,
            decoded: media
              ? quality().totalVideoFrames - startQuality.totalVideoFrames
              : undefined,
            dropped: media
              ? quality().droppedVideoFrames - startQuality.droppedVideoFrames
              : undefined,
            warmup: first - start,
            showStart,
            showEnd,
            active,
            updates: Number(canvas.dataset?.feed) - initial,
            shots: Array.from(shots),
            feedFPS: ((Number(canvas.dataset?.feed) - initial) * 1000) / active,
            elapsed: t - first,
            intervals,
          })
        }
      }
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
}
async function run() {
  const { chromium } = require('playwright')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    })
    page.on('pageerror', console.error)
    const mode = process.argv[4]
    const output = mode ? 'output/phase-7/' : 'output/phase-6/'
    if (mode)
      await page.addInitScript(() => {
        const create = document.createElement.bind(document)
        document.createElement = (name, ...args) => {
          const item = create(name, ...args)
          if (name === 'video') window.reviewMedia = item
          return item
        }
      })
    fs.mkdirSync(output, { recursive: true })
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).click()
    await page.goto(process.argv[2] || 'http://127.0.0.1:5243/')
    await page.waitForFunction(
      () => Number(document.querySelector('aside span')?.textContent) > 0,
    )
    const info = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      return {
        gpu: gl.getParameter(
          gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL,
        ),
        size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
        dpr: devicePixelRatio,
      }
    })
    console.log(browser.version(), info)
    assert.deepEqual(info.size, [1920, 1080])
    assert.equal(info.dpr, 1)
    assert.match(info.gpu, /M4 Pro/)
    if (mode && mode !== 'visual') {
      await page
        .locator('input[type=file]')
        .setInputFiles(
          process.env.MEDIA_DIR +
            '/' +
            (mode === 'audio' ? 'cue.m4a' : 'show.mp4'),
        )
      await page.getByLabel('Remove media').waitFor()
      if (mode === 'live') await click('Live')
      await page.waitForFunction(() => !window.reviewMedia.paused)
    }
    for (const quality of mode ? ['High'] : ['High', 'Medium', 'Low']) {
      await click('Graphics')
      await click(quality)
      assert.equal(
        await page.locator('[role=switch][aria-checked=true]').count(),
        7,
      )
      assert.equal(
        await page
          .getByRole('button', { name: 'Lightsticks' })
          .getAttribute('aria-pressed'),
        'true',
      )
      await click('Graphics')
      for (const window of ['peak', 'live'])
        for (const view of ['1×', '3×', 'Orbit']) {
          const id =
            (mode ? mode + '-' : '') + quality + '-' + view + '-' + window
          if (process.argv[3] && !id.match(process.argv[3])) continue
          await click('Seat')
          await click(view)
          await page.getByLabel('Seek').fill(window === 'peak' ? '240' : '95')
          await page.waitForFunction(
            (t) =>
              Math.abs(+document.querySelector('canvas').dataset.time - t) < 1,
            window === 'peak' ? 240 : 95,
          )
          if (view === 'Orbit') {
            await page.mouse.move(960, 540)
            await page.mouse.down()
          }
          const data = await page.evaluate(measure, view === 'Orbit')
          if (view === 'Orbit') await page.mouse.up()
          if (mode) {
            assert(Math.abs(data.showEnd - data.showStart - 60) < 0.5)
            assert.equal(data.shots.includes('video'), mode === 'video')
            assert.equal(data.shots.includes('nebula'), window === 'peak')
          }
          const metrics = stats(data.intervals)
          console.log(id, metrics, data.feedFPS, data.shots)
          fs.writeFileSync(
            output + id + '.json',
            JSON.stringify({
              chrome: browser.version(),
              ...info,
              quality,
              view,
              ...metrics,
              ...data,
            }),
          )
        }
    }
  } finally {
    await browser.close()
  }
}
if (process.argv[2] === '--check') {
  const frames = Array(99).fill(10).concat(30)
  assert.deepEqual(stats(frames), { average: 1000 / 10.2, low: 1000 / 30 })
  global.document = { querySelector: () => ({}) }
  const times = [0, 9990, 10000, 10016, 10036, 70000]
  global.requestAnimationFrame = (f) => f(times.shift())
  measure(false).then(({ intervals }) =>
    assert.deepEqual(intervals, [16, 20, 59964]),
  )
} else
  run().catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
