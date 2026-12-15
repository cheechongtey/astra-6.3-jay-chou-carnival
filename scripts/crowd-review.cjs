// With Playwright on NODE_PATH, pass the production origin. Run separately from timing.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const output = process.env.REVIEW_OUTPUT || 'output/phase-6/'
const origin = process.argv[2] || 'http://127.0.0.1:5254/'
async function run() {
  fs.mkdirSync(output, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).click()
    const canvas = page.locator('canvas')
    const stats = {}
    async function shot(id, ms = 750) {
      await page.waitForTimeout(ms)
      const counts = JSON.parse(await canvas.getAttribute('data-crowd'))
      assert.equal(counts[0] + counts[1] + counts[2] + counts[3], counts[4])
      const metrics = await page.evaluate(async () => {
        const gl = document.querySelector('canvas').getContext('webgl2')
        const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
        const frame = () => new Promise(requestAnimationFrame)
        const methods = [
          'drawArrays',
          'drawElements',
          'drawArraysInstanced',
          'drawElementsInstanced',
        ]
        let draws = 0
        const original = methods.map((m) => gl[m])
        methods.forEach(
          (m, i) =>
            (gl[m] = function (...args) {
              draws++
              return original[i].apply(this, args)
            }),
        )
        await frame()
        draws = 0
        const query = ext && gl.createQuery()
        if (ext) gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
        await frame()
        if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT)
        methods.forEach((m, i) => (gl[m] = original[i]))
        let gpuMs = null
        if (ext) {
          for (let i = 0; i < 30; i++) {
            await frame()
            if (gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
              if (!gl.getParameter(ext.GPU_DISJOINT_EXT))
                gpuMs = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
              break
            }
          }
          gl.deleteQuery(query)
        }
        return { draws, gpuMs, hasTimer: !!ext }
      })
      console.log(id, counts, metrics)
      stats[id] = { counts, ...metrics }
      return canvas.screenshot({
        path: output + id + '.png',
        style: 'header,aside,footer,section {visibility:hidden!important}',
      })
    }
    async function drag(x, y, dx, dy) {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 12 })
      await page.mouse.up()
    }
    await page.goto(origin + '?crowdStats&lightingTime=2.5')
    await page.waitForSelector('canvas[data-crowd]')
    const seat = await shot('seat', 2500)
    await click('Lightsticks')
    await shot('unlit')
    await click('Orbit')
    await click('Re-center')
    assert.equal(
      await page
        .getByRole('button', { name: 'Lightsticks' })
        .getAttribute('aria-pressed'),
      'false',
    )
    await click('Lightsticks')
    const restored = await shot('restored', 2200)
    console.log('matched toggle', seat.equals(restored))
    await click('Graphics')
    await click('Low')
    const sw = page.getByRole('switch').first()
    await sw.click()
    await click('High')
    assert.equal(await sw.getAttribute('aria-checked'), 'false')
    await click('Reset to defaults')
    await click('Graphics')
    for (const [zoom, id] of [
      ['0.6×', 'wide'],
      ['1×', 'normal'],
      ['2×', 'double'],
      ['3×', 'detail'],
      ['2×', 'back'],
      ['1×', 'return'],
    ]) {
      await click(zoom)
      await shot(id)
    }
    await drag(930, 450, -410, -70)
    await shot('near')
    await drag(900, 450, -260, 0)
    await shot('faces')
    await click('Re-center')
    await drag(1000, 450, -390, -30)
    await click('3×')
    await shot('phone')
    await click('Re-center')
    await drag(300, 450, 430, -40)
    await shot('neighbors')
    await click('Orbit')
    await shot('orbit', 1500)
    await page.mouse.move(720, 450)
    await page.mouse.wheel(0, -650)
    await shot('close', 1600)
    await page.mouse.wheel(0, 650)
    await page.waitForTimeout(1200)
    await page.mouse.wheel(0, 700)
    await drag(800, 270, 0, 270)
    await shot('overhead', 2000)
    await click('Re-center')
    await page.goto(origin + '?crowdStats')
    await page.waitForSelector('canvas[data-crowd]')
    await page.waitForTimeout(2000)
    await drag(930, 450, -410, -70)
    for (let i = 0; i < 5; i++) await shot('gesture' + i, 640)
    await click('Re-center')
    await page.waitForTimeout(2000)
    await click('3×')
    await page.getByLabel('Seek').fill('260')
    const video = await page.evaluate(async () => {
      const stream = document.querySelector('canvas').captureStream(30)
      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8',
        videoBitsPerSecond: 8500000,
      })
      const chunks = []
      recorder.ondataavailable = (e) => chunks.push(e.data)
      const done = new Promise((resolve) => (recorder.onstop = resolve))
      recorder.start()
      await new Promise((resolve) => setTimeout(resolve, 22200))
      recorder.stop()
      await done
      stream.getTracks().forEach((track) => track.stop())
      const reader = new FileReader()
      const result = new Promise(
        (resolve) => (reader.onload = () => resolve(reader.result)),
      )
      reader.readAsDataURL(new Blob(chunks))
      return result
    })
    fs.writeFileSync(
      process.env.REVIEW_MOVIE || '/tmp/phase6-review.webm',
      Buffer.from(video.split(',')[1], 'base64'),
    )
    fs.writeFileSync(
      output + 'diagnostics.json',
      JSON.stringify(
        { stats, matchedToggle: seat.equals(restored), errors },
        null,
        2,
      ),
    )
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
