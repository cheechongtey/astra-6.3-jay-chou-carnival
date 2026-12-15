const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const output = 'output/phase-7/'
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    })
    page.setDefaultTimeout(6000)
    const errors = [],
      requests = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text())
    })
    await page.addInitScript(() => {
      window.allocations = 0
      window.releases = 0
      const make = URL.createObjectURL.bind(URL),
        release = URL.revokeObjectURL.bind(URL)
      URL.createObjectURL = (v) => {
        window.allocations++
        return make(v)
      }
      URL.revokeObjectURL = (u) => {
        window.releases++
        release(u)
      }
      const create = document.createElement.bind(document)
      document.createElement = (name, ...args) => {
        const item = create(name, ...args)
        if (name === 'video') {
          item.addEventListener('error', () => {
            if (window.latest === item) window.latest = window.movie
          })
          window.latest = item
          if (item.requestVideoFrameCallback) {
            const capture = (_, metadata) => {
              item.frameTime = metadata.mediaTime
              item.requestVideoFrameCallback(capture)
            }
            item.requestVideoFrameCallback(capture)
          }
          item.addEventListener('canplay', () => (window.movie = item))
        }
        return item
      }
    })
    const click = (name) =>
      page.getByRole('button', { name, exact: true }).click()
    const load = (name) =>
      page
        .locator('input[type=file]')
        .setInputFiles(process.env.MEDIA_DIR + '/' + name)
    const data = () =>
      page.locator('canvas').evaluate((c) => ({ ...c.dataset }))
    const shot = (name) => page.screenshot({ path: output + name + '.png' })
    const seek = async (t) => {
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      await page.getByLabel('Seek').fill(String(t))
      await page.waitForFunction(
        (t) =>
          Math.abs(+document.querySelector('canvas').dataset.time - t) < 0.001,
        t,
      )
    }
    const waitVideo = () =>
      page.waitForFunction(
        () =>
          document.querySelector('canvas').dataset.shot === 'video' &&
          !window.latest.seeking &&
          window.latest === window.movie,
      )
    const url = process.argv[2] || 'http://127.0.0.1:5255/'
    await page.goto(url + '?lightingTime=2')
    await page.waitForFunction(
      () => document.querySelector('canvas')?.dataset.time === '2',
    )
    await click('3×')

    await seek(3)
    await seek(2.1)
    const baseline = (await data()).textures
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) requests.push(r.url())
    })
    const picker = page.waitForEvent('filechooser')
    await page.getByRole('button', { name: 'Add media' }).press('Enter')
    await (await picker).setFiles([])
    await load('portrait.mp4')
    await waitVideo()
    await shot('portrait-media')
    assert.equal(await page.evaluate(() => movie.volume), 0.7)
    for (const n of [0, 100, 42]) {
      await page.getByLabel('Volume').fill(String(n))
      await page.waitForFunction((n) => movie.volume === n / 100, n)
    }
    await click('Mute')
    await load('invalid.mp4')
    await page.getByRole('alert').waitFor()
    await click('Dismiss')
    assert.equal((await data()).shot, 'video')
    await seek(7.6)
    await click('Play')
    await page.waitForFunction(
      () => +document.querySelector('canvas').dataset.time > 8.25,
    )
    assert(await page.evaluate(() => movie.ended))
    await click('Pause')
    await seek(12)
    assert.notEqual((await data()).shot, 'video')
    await seek(3)
    await waitVideo()
    await click('Live')
    await page.waitForFunction(
      () => document.querySelector('canvas').dataset.shot !== 'video',
    )
    await click('Video')
    await waitVideo()
    await load('show.mp4')
    await waitVideo()
    await seek(130)
    await shot('landscape-media')
    await click('Graphics')
    for (const q of ['Low', 'Medium', 'High']) {
      await click(q)
      await page.waitForTimeout(250)
      await shot('video-' + q)
    }
    await click('Graphics')
    await click('1×')
    await shot('video-seat')
    await click('3×')
    const timings = []
    for (const t of [262.999, 263, 278, 277, 130]) {
      await seek(t)
      const d = await data()
      assert.equal(d.shot, t >= 278 ? 'nebula' : 'video')
      const stamp = await page.evaluate(() => movie.currentTime)
      await page.waitForFunction(
        (t) => Math.abs(movie.frameTime - t) <= 1 / 30 + 0.00001,
        t,
      )
      timings.push({
        t,
        stamp,
        frame: await page.evaluate(() => movie.frameTime),
        shot: d.shot,
      })
      assert(Math.abs(stamp - t) <= 1 / 30)
      await shot('media-' + t)
    }
    await seek(394.7)
    await click('Play')
    await page.waitForFunction(
      () => document.querySelector('canvas').dataset.time === '395',
    )
    assert(await page.evaluate(() => movie.paused))
    await click('Replay')
    await page.waitForFunction(() => movie.currentTime < 2 && !movie.paused)
    await click('Pause')
    await seek(130)
    await click('Play')
    await page.waitForFunction(() => movie.currentTime > 130.1)
    await click('Live')
    await click('Video')
    assert(
      await page.evaluate(() => !movie.paused && movie.currentTime > 130.1),
    )
    console.log('before orbit', (await data()).textures)
    await click('Orbit')
    await page.mouse.move(700, 400)
    await page.mouse.down()
    await page.mouse.move(830, 450, { steps: 10 })
    await shot('video-orbit')
    await page.mouse.up()
    console.log('during orbit', (await data()).textures)
    await click('Seat')
    await click('Pause')
    await seek(195)
    await page.evaluate(() => movie.dispatchEvent(new Event('error')))
    await page.getByRole('alert').waitFor()
    assert.equal((await data()).time, '195')
    await click('Dismiss')
    await load('cue.m4a')
    await page.getByLabel('Remove media').waitFor()
    await seek(300)
    await page.evaluate(() => {
      movie.play = () =>
        Promise.reject(new DOMException('blocked', 'NotAllowedError'))
    })
    await click('Play')
    await page.getByRole('alert').waitFor()
    await page.evaluate(() => delete movie.play)
    await click('Play')
    await page.waitForFunction(() => movie.currentTime > 300.1)
    await page.evaluate(() => movie.dispatchEvent(new Event('error')))
    await page.getByRole('alert').waitFor()
    assert.equal((await data()).shot, 'nebula')
    await click('Pause')
    await seek(2.1)
    const afterOrbit = (await data()).textures
    const cycles = []
    for (let i = 0; i < 3; i++) {
      await load('portrait.mp4')
      await waitVideo()
      const loaded = (await data()).textures
      await click('Remove media')
      await page.waitForTimeout(300)
      console.log('resources', baseline, (await data()).textures)
      cycles.push({ loaded, removed: (await data()).textures })
      assert.equal((await data()).textures, afterOrbit)
    }
    const counts = await page.evaluate(() => ({
      created: allocations,
      released: releases,
      storage: JSON.stringify(localStorage),
    }))
    console.log({ baseline, counts, requests, errors, timings })
    assert.equal(counts.created, counts.released)
    assert(!/blob:|\.mp4|\.m4a/.test(counts.storage))
    assert.deepEqual(requests, [])
    await page.reload()
    await page.getByRole('button', { name: 'Add media' }).waitFor()
    await load('short.mp3')
    await page.getByLabel('Unmute').waitFor()
    await click('Unmute')
    assert(await page.evaluate(() => !movie.muted && movie.volume === 0.42))
    await click('Play')
    await page.waitForFunction(() => !movie.paused)
    await load('cue.m4a')
    await page.waitForFunction(
      () =>
        movie === latest &&
        !movie.paused &&
        movie.duration > 400 &&
        movie.currentTime >= 2,
    )
    await click('Remove media')
    await page.waitForFunction(
      () => +document.querySelector('canvas').dataset.time > 2.5,
    )
    await page.addInitScript(() =>
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('disabled')
        },
      }),
    )
    await page.reload()
    await load('short.wav')
    await page.getByLabel('Volume').waitFor()
    assert.equal(await page.evaluate(() => movie.volume), 0.7)
    assert.deepEqual(errors, [])
    fs.writeFileSync(
      output + 'media-checks.json',
      JSON.stringify(
        { baseline, afterOrbit, cycles, counts, requests: [], errors, timings },
        null,
        2,
      ),
    )
  } finally {
    await browser.close()
  }
}
run()
