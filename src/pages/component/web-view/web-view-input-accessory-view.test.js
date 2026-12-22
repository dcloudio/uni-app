jest.setTimeout(40000)
const fs = require('fs')
const os = require('os')
const path = require('path')
const {
  execFileSync
} = require('child_process')

const PAGE_PATH = '/pages/component/web-view/web-view-input-accessory-view'
const ACCESSORY_DIFF_THRESHOLD = 1000
const RESTORE_DIFF_THRESHOLD = 100
const INPUT_Y_IN_WEB_VIEW = 175
const DIFF_IMAGE_TEMP_DIR = path.join(__dirname, 'web-view-input-accessory-view-image-diff-temp')

const cliNodeModulesPath = path.join(process.env.UNI_CLI_PATH, 'node_modules')
const pixelmatchModule = require(path.join(cliNodeModulesPath, 'pixelmatch'))
const pixelmatch = pixelmatchModule.default || pixelmatchModule
const {
  PNG
} = require(path.join(cliNodeModulesPath, 'pngjs'))

const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isIOS = platformInfo.startsWith('ios')
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW == 'true'

function captureScreenshot(options) {
  if (process.platform !== 'darwin' || process.env.UNI_DEVICE_TYPE !== '模拟器') {
    return program.screenshot(options)
  }

  const simulatorId = require(process.env.UNI_AUTOMATOR_CONFIG)['app-plus']['uni-app-x'].ios.id
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'web-view-accessory-'))
  try {
    const imagePath = path.join(directory, 'screen.png')
    execFileSync('xcrun', ['simctl', 'io', simulatorId, 'screenshot', imagePath], {
      timeout: 5000
    })
    const screen = PNG.sync.read(fs.readFileSync(imagePath))
    const height = Math.min(screen.height, Math.round(options.area.height * screen.width / options.area.width))
    const image = new PNG({
      width: screen.width,
      height
    })
    PNG.bitblt(screen, image, 0, screen.height - height, screen.width, height, 0, 0)
    return PNG.sync.write(image).toString('base64')
  } finally {
    fs.rmSync(directory, {
      recursive: true,
      force: true
    })
  }
}

function compareScreenshotPixels(beforeImage, afterImage) {
  const beforePng = PNG.sync.read(Buffer.from(beforeImage, 'base64'))
  const afterPng = PNG.sync.read(Buffer.from(afterImage, 'base64'))

  expect(afterPng.width).toBe(beforePng.width)
  expect(afterPng.height).toBe(beforePng.height)

  return pixelmatch(
    beforePng.data,
    afterPng.data,
    null,
    beforePng.width,
    beforePng.height, {
      threshold: 0.1
    }
  )
}

function writeComparisonImages(images) {
  fs.mkdirSync(DIFF_IMAGE_TEMP_DIR, {
    recursive: true
  })
  Object.keys(images).forEach(name => {
    fs.writeFileSync(
      path.join(DIFF_IMAGE_TEMP_DIR, `${name}.png`),
      Buffer.from(images[name], 'base64')
    )
  })
}

function removeComparisonImages() {
  fs.rmSync(DIFF_IMAGE_TEMP_DIR, {
    recursive: true,
    force: true
  })
}

describe('web-view ios-hide-input-accessory-view', () => {
  if (!isIOS || isAppWebView) {
    it('skip', () => {
      expect(1).toBe(1)
    })
    return
  }

  let page
  let screenshotOptions
  let windowInfo

  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('web-view')
    await page.waitFor(500)

    windowInfo = await program.callUniMethod('getWindowInfo')
    const screenshotHeight = Math.min(400, windowInfo.screenHeight)
    screenshotOptions = {
      deviceShot: true,
      area: {
        x: 0,
        y: windowInfo.screenHeight - screenshotHeight,
        width: windowInfo.screenWidth,
        height: screenshotHeight
      }
    }
  })

  it('hides and restores the input accessory view', async () => {
    const webView = await page.$('web-view')
    const webViewOffset = await webView.offset()
    const webViewSize = await webView.size()
    const inputX = webViewOffset.left + webViewSize.width / 2
    const inputY = windowInfo.safeAreaInsets.top + (windowInfo.navigationBarHeight ?? 44) + webViewOffset.top + INPUT_Y_IN_WEB_VIEW

    await program.device.tap(inputX, inputY)
    await page.waitFor(2000)

    const images = {}
    for (const [name, hideAccessory] of [
        ['accessory-visible', null],
        ['accessory-hidden', true],
        ['accessory-restored', false]
      ]) {
      if (hideAccessory !== null) {
        await page.callMethod('onHideInputAccessoryViewChange', hideAccessory)
        await page.waitFor(500)
      }
      images[name] = await captureScreenshot(screenshotOptions)
    }
    writeComparisonImages(images)

    const accessoryVisibleImage = images['accessory-visible']
    const accessoryHiddenImage = images['accessory-hidden']
    const accessoryRestoredImage = images['accessory-restored']

    expect(compareScreenshotPixels(accessoryVisibleImage, accessoryHiddenImage))
      .toBeGreaterThan(ACCESSORY_DIFF_THRESHOLD)
    expect(compareScreenshotPixels(accessoryVisibleImage, accessoryRestoredImage))
      .toBeLessThan(RESTORE_DIFF_THRESHOLD)

    removeComparisonImages()
  })
})
