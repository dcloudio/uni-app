const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isAndroid = platformInfo.startsWith('android')
const isIos = platformInfo.startsWith('ios')
const isHarmony = platformInfo.startsWith('harmony')
const isApp = isAndroid || isIos || isHarmony
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW === 'true'

describe('css-text-align-content', () => {
  if (!isApp || isAppWebView) {
    it('skip', () => {
      expect(1).toBe(1)
    });
    return
  }

  beforeAll(async () => {
    const page = await program.reLaunch('/pages/CSS/text/align-content')
    await page.waitFor(500)
  })

  it('screenshot', async () => {
    const image = await program.screenshot({ fullPage: true })
    expect(image).toSaveImageSnapshot()
  })
})
