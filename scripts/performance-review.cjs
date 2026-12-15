const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const output = process.env.REVIEW_OUTPUT || 'output/phase-6/'
async function review() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    await p.addInitScript(() => {
      // Track actual instance submissions and live GL buffers across preset swaps.
      const proto = WebGL2RenderingContext.prototype
      const create = proto.createBuffer,
        remove = proto.deleteBuffer,
        draw = proto.drawElementsInstanced
      const buffers = new Set()
      proto.createBuffer = function () {
        const b = create.call(this)
        buffers.add(b)
        return b
      }
      proto.deleteBuffer = function (b) {
        buffers.delete(b)
        return remove.call(this, b)
      }
      proto.drawElementsInstanced = function (...args) {
        if (args[1] === 6 && [40000, 22000, 9000].includes(args[4]))
          window.flakes = args[4]
        return draw.apply(this, args)
      }
      window.bufferCount = () => buffers.size
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('console', (m) => {
      if (m.type() === 'error') {
        console.error(m.text())
        errors.push(m.text())
      }
    })
    const click = (name) => p.getByRole('button', { name, exact: true }).click()
    const shot = async (name, ms = 450) => {
      await p.waitForTimeout(ms)
      await p.screenshot({
        path: output + name + '.png',
        style: 'header,footer,aside,section {visibility:hidden!important}',
      })
    }
    const open = async (q) => {
      await p.goto(
        (process.argv[2] || 'http://127.0.0.1:5255/') + '?crowdStats&' + q,
      )
      await p.waitForSelector('canvas[data-crowd]')
    }
    for (const [id, t, a] of [
      ['portrait', 0, 'close'],
      ['sing', 1, 'front'],
      ['left', 26, 'front'],
      ['offer', 126, 'front'],
      ['side', 11, 'profile'],
      ['band', 1, 'wide'],
    ]) {
      await open('inspect&lightingTime=' + t + '&shot=' + a)
      await shot(id, 600)
    }
    for (const [id, t, angle] of [
      ['players', 0, 'players'],
      ['players2', 0.32, 'players'],
      ['kit', 0, 'kit'],
      ['kit2', 0.32, 'kit'],
      ['wand', 2, 'wand'],
      ['arrival', 7.82, 'feet'],
      ['turn', 8, 'feet'],
      ['returning', 12.25, 'feet'],
      ['west', 24, 'feet'],
      ['walk', 19, 'feet'],
    ]) {
      await open('inspect=' + angle + '&lightingTime=' + t)
      await shot(id, 500)
    }
    await open('lightingTime=0')
    await shot('front', 1400)
    await click('3×')
    await shot('stage')
    await click('Graphics')
    await p.getByRole('switch', { name: 'Bloom' }).click()
    await click('Graphics')
    await shot('stage-no-bloom')
    await click('1×')
    await shot('front-no-bloom')
    await click('Graphics')
    await click('Reset to defaults')
    await click('Graphics')
    await click('Orbit')
    await p.mouse.move(600, 340)
    await p.mouse.down()
    await p.mouse.move(695, 305, { steps: 10 })
    await p.mouse.up()
    await shot('angle', 1200)
    await open('lightingTime=15&shot=audience')
    await click('3×')
    await shot('audience-led', 1000)
    const canvas = p.locator('canvas')
    const counts = await canvas.getAttribute('data-crowd')
    await click('Orbit')
    await p.mouse.move(580, 440)
    await p.mouse.down()
    await p.mouse.move(1170, 453, { steps: 10 })
    await p.mouse.up()
    await shot('away')
    await click('Re-center')
    await click('3×')
    await shot('audience-return', 850)
    assert.equal(counts, await canvas.getAttribute('data-crowd'))
    await click('Graphics')
    for (const [name, id] of [
      ['LED light spill', 'spill'],
      ['Reflections', 'reflection'],
      ['Bloom', 'bloom'],
      ['Moving beams', 'beams'],
      ['Atmospheric haze', 'haze'],
      ['Lens flare', 'flare'],
      ['Exposure adaptation', 'exposure'],
    ]) {
      const toggle = p.getByRole('switch', { name })
      await toggle.click()
      await shot(id + '-off')
      await toggle.click()
    }
    await click('Graphics')
    await click('1×')
    const selector = p.getByLabel('Lightstick color')
    for (const [index, name] of [
      'Electric magenta',
      'Lavender',
      'Mint green',
      'Yellow-green',
    ].entries()) {
      await selector.selectOption(name)
      await shot('color-' + index)
    }
    await click('Lightsticks')
    await selector.selectOption('Mint green')
    await shot('dark')
    assert.equal(
      await p
        .getByRole('button', { name: 'Lightsticks' })
        .getAttribute('aria-pressed'),
      'false',
    )
    await click('Lightsticks')
    await shot('relit')
    await p.reload()
    await p.waitForSelector('canvas[data-crowd]')
    assert.equal(await selector.inputValue(), 'Mint green')
    await selector.selectOption('Electric magenta')
    await open('lightingTime=275')
    await click('Graphics')
    const loads = []
    for (const [quality, count] of [
      ['High', 40000],
      ['Medium', 22000],
      ['Low', 9000],
      ['High', 40000],
    ]) {
      await click(quality)
      await p.waitForFunction((n) => window.flakes === n, count, {
        timeout: 4000,
      })
      await p.waitForTimeout(450)
      loads.push(
        await p.evaluate(() => ({
          count: window.flakes,
          buffers: window.bufferCount(),
          textures: +document.querySelector('canvas').dataset.textures,
        })),
      )
    }
    console.log('Peak resources', loads)
    require('node:fs').writeFileSync(
      output + 'resources.json',
      JSON.stringify(loads, null, 2),
    )
    assert.deepEqual(loads[0], loads[3])
    await open('shot=audience')
    await click('Graphics')
    const metrics = []
    for (const [quality, res, fps] of [
      ['High', '1024x1096', 30],
      ['Low', '512x548', 20],
      ['Medium', '768x822', 30],
      ['High', '1024x1096', 30],
    ]) {
      await click(quality)
      await p.waitForSelector('canvas[data-resolution="' + res + '"]')
      await p.waitForTimeout(600)
      const result = await p.evaluate(async () => {
        const el = document.querySelector('canvas')
        const t = performance.now(),
          initial = +el.dataset.feed
        await new Promise((done) => setTimeout(done, 3000))
        return {
          textures: +el.dataset.textures,
          updates: +el.dataset.feed - initial,
          rate: (1000 * (+el.dataset.feed - initial)) / (performance.now() - t),
        }
      })
      console.log(quality, res, result)
      metrics.push({ quality, res, ...result })
      assert(Math.abs(result.rate - fps) < 1)
    }
    assert.equal(metrics[0].textures, metrics[3].textures)
    require('node:fs').writeFileSync(
      output + 'presets.json',
      JSON.stringify(metrics, null, 2),
    )

    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
review().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
