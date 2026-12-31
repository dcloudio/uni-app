const PAGE_PATH = '/pages/uni-ui/nav-bar/nav-bar'
const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isAndroid = platformInfo.startsWith('android')
const isIos = platformInfo.startsWith('ios')
const isHarmony = platformInfo.startsWith('harmony')
const isApp = isAndroid || isIos || isHarmony
const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW == 'true'
const isMpAlipay = platformInfo === 'mp-alipay'

describe('nav-bar', () => {
  let page
  let screenShotArea = {
    x: 342,
    y: 18,
    width: 40,
    height: 20
  }
  if (isIos) {
    screenShotArea.x = 310
    screenShotArea.y = 20
  } else if (platformInfo.startsWith('android 6')) {
    screenShotArea.x = 204
    screenShotArea.width = 34
    screenShotArea.height = 16
  } else if (platformInfo.startsWith('android 12')) {
    screenShotArea.x = 336
    screenShotArea.y = 3
    screenShotArea.width = 50
  } else if (isHarmony) {
    screenShotArea.x = 295
    screenShotArea.y = 14
  }

  beforeEach(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('scroll-view')
  })


  it('nav-bar snapshot', async () => {
    const image = await program.screenshot({
      fullPage: true
    })
    expect(image).toSaveImageSnapshot()
  })

  if (!isAppWebView && !isMpAlipay) {
    it('setNavigationBarColor-black', async () => {
      await page.callMethod('setNavigationBarColor2')
      await page.waitFor(1000)
      if (isApp) {
        const image = await program.screenshot({ deviceShot: true, area: screenShotArea })
        expect(image).toSaveImageSnapshot()
      }
      const callbackState = await page.callMethod('getNavigationBarCallbackState')
      expect(callbackState.success).toBe(true)
      expect(callbackState.fail).toBe(false)
      expect(callbackState.complete).toBe(true)
      expect(await page.callMethod('getNavigationBarTextColor')).toBe('black')
    })

    it('setNavigationBarColor-white', async () => {
      await page.callMethod('setNavigationBarColor1')
      await page.waitFor(1000)
      if (isApp) {
        const image = await program.screenshot({ deviceShot: true, area: screenShotArea })
        expect(image).toSaveImageSnapshot()
      }
      const callbackState = await page.callMethod('getNavigationBarCallbackState')
      expect(callbackState.success).toBe(true)
      expect(callbackState.fail).toBe(false)
      expect(callbackState.complete).toBe(true)
      expect(await page.callMethod('getNavigationBarTextColor')).toBe('white')
    })
  }

	it('returns to the previous page from the default back button', async () => {
	  const detail = await program.navigateTo('/pages/uni-ui/nav-bar/nav-bar-adaptive-detail')
	  await detail.waitFor('.uni-nav-back')
	  await (await detail.$('.uni-nav-back')).tap()
	  await page.waitFor('scroll-view')
	  expect((await program.currentPage()).path).toBe(PAGE_PATH.slice(1))
	})
})
