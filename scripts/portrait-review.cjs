const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function review() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    for (const [id, t, shot] of [
      ['front', 0, 'close'],
      ['offer', 10, 'close'],
      ['three-quarter', 1, 'close'],
      ['side', 11, 'profile'],
      ['blink', 1.947, 'close'],
      ['stage', 0, 'front'],
      ['screens', 1, 'close'],
    ]) {
      const inspect = id === 'stage' || id === 'screens' ? '' : '&inspect'
      await p.goto(
        (process.argv[2] || 'http://127.0.0.1:5255/') +
          '?lightingTime=' +
          t +
          '&shot=' +
          shot +
          inspect,
      )
      await p.waitForSelector('canvas[data-feed]')
      if (!inspect) await p.getByRole('button', { name: '3×' }).click()
      await p.waitForTimeout(550)
      await p.screenshot({
        path: 'output/phase-5/portrait-review/' + id + '.png',
        style: 'header,footer,aside,section{visibility:hidden!important}',
      })
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
review().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
