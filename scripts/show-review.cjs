const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const output = process.env.REVIEW_OUTPUT || 'output/phase-6/'
async function review() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors = []
    // Drive the real transport with a controlled monotonic clock for frame-exact comparisons.
    await p.addInitScript(() => {
      const read = performance.now.bind(performance)
      performance.now = () => window.reviewTime ?? read()
    })
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('console', (m) => {
      if (m.type() === 'error') {
        console.error(m.text())
        errors.push(m.text())
      }
    })
    await p.goto(process.argv[2] || 'http://127.0.0.1:5255/')
    const click = (name) =>
      p.getByRole('button', { name, exact: true }).click({ timeout: 5000 })
    const time = () => p.locator('canvas').evaluate((c) => +c.dataset.time)
    const seek = async (t) => {
      await p.getByLabel('Seek').fill(String(t))
      await p.waitForFunction(
        (t) => +document.querySelector('canvas').dataset.time === t,
        t,
        { timeout: 3000 },
      )
    }
    const snap = async (name) =>
      p.screenshot({
        path: output + name + '.png',
        style: 'header,footer,aside,section{visibility:hidden!important}',
      })
    await p.waitForTimeout(1300)
    await click('Pause')
    await seek(130)
    await p.screenshot({ path: output + 'controls.png' })
    const frozen = await snap('interaction')
    await p.waitForTimeout(300)
    assert(frozen.equals(await snap('hold')))
    await click('Orbit')
    await p.mouse.wheel(0, 120)
    await click('Re-center')
    assert.equal(await time(), 130)
    await click('Play')
    await p.waitForTimeout(300)
    assert((await time()) > 130)
    await p.evaluate(() => {
      Object.defineProperty(document, 'hidden', {
        value: true,
        configurable: true,
      })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await p.waitForTimeout(100)
    const held = await time()
    await p.waitForTimeout(200)
    assert.equal(await time(), held)
    await p.evaluate(() => {
      delete document.hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await p.waitForTimeout(200)
    assert((await time()) > held)
    await click('Pause')
    await seek(395)
    await click('Replay')
    await p.waitForTimeout(200)
    await click('Pause')
    assert((await time()) < 2)
    console.log('Transport passed')
    await click('3×')
    const matches = {}
    const times = [0, 15, 123, 148, 210, 263, 278, 395]
      .flatMap((t) => (t ? [t - 0.001, t] : [t]))
      .concat([
        18, 42, 65, 117, 130, 144, 173, 250, 267, 270, 275, 290, 317, 355,
      ])
    const images = new Map()
    for (const t of times) {
      await seek(t)
      images.set(t, await snap('cue-' + t))
    }
    for (const t of times.reverse()) {
      await seek(t)
      matches[t] = images
        .get(t)
        .equals(
          await p.screenshot({
            style: 'header,footer,aside,section{visibility:hidden!important}',
          }),
        )
    }
    fs.writeFileSync(output + 'seek.json', JSON.stringify(matches, null, 2))
    console.log(
      'seek mismatches',
      Object.keys(matches).filter((k) => !matches[k]),
    )
    assert(Object.values(matches).every(Boolean))
    await p.evaluate(() => {
      window.reviewTime = 1000000
      window.round = 0
    })
    for (let round = 0; round < 2; round++) {
      await click('Replay')
      for (const t of [...times].sort((a, b) => a - b)) {
        await p.evaluate((t) => {
          window.reviewTime = 1000000 * (1 + window.round) + t * 1000
        }, t)
        await p.waitForFunction(
          (t) => +document.querySelector('canvas').dataset.time === t,
          t,
          { timeout: 3000 },
        )
        const bytes = await p.screenshot({
          style: 'header,footer,aside,section{visibility:hidden!important}',
        })
        assert(images.get(t).equals(bytes), 'playback differs at ' + t)
      }
      await p.evaluate(() => {
        window.reviewTime = 2000000
        window.round = 1
      })
    }
    await seek(275)
    await click('Graphics')
    for (const [q, res] of [
      ['Medium', '768x822'],
      ['Low', '512x548'],
      ['High', '1024x1096'],
    ]) {
      await click(q)
      await p.waitForSelector('canvas[data-resolution="' + res + '"]')
      const bytes = await snap('peak-' + q)
      if (q === 'High')
        assert(images.get(275).equals(bytes), 'restored density')
    }
    await click('Graphics')
    await click('Orbit')
    await snap('peak-orbit')
    await click('Re-center')
    await snap('peak-seat')
    const select = p.getByLabel('Lightstick color')
    await select.selectOption('Mint green')
    await seek(130)
    await click('Replay')
    await click('Pause')
    assert.equal(await select.inputValue(), 'Mint green')
    await seek(130)
    await select.selectOption('Auto')
    await p.waitForTimeout(250)
    assert(frozen.equals(await snap('restored-auto')))
    console.log('Continuous clock, replay, quality and overrides passed')
    fs.writeFileSync(output + 'show-errors.json', JSON.stringify(errors))
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
review().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
