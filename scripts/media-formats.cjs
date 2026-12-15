const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage()
    await page.setContent('<input type=file multiple>')
    await page
      .locator('input')
      .setInputFiles(
        [
          'short.mp3',
          'cue.m4a',
          'portrait.mp4',
          'short.wav',
          'invalid.mp4',
        ].map((f) => process.env.MEDIA_DIR + '/' + f),
      )
    const results = await page.evaluate(() =>
      Promise.all(
        [...document.querySelector('input').files].map(
          (file) =>
            new Promise((resolve) => {
              const v = document.createElement('video')
              v.oncanplay = () => resolve(v.videoWidth || 'audio')
              v.onerror = () => resolve('invalid')
              v.src = URL.createObjectURL(file)
            }),
        ),
      ),
    )
    console.log(browser.version(), results)
    assert.deepEqual(results, ['audio', 'audio', 360, 'audio', 'invalid'])
  } finally {
    await browser.close()
  }
}
run()
