const PAGE_PATH = '/pages/component/swiper/swiper-anim'

describe('swiper-touch-test', () => {
  const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
  const isAndroid = platformInfo.startsWith('android')
  const isAppWebView = process.env.UNI_AUTOMATOR_APP_WEBVIEW == 'true'
  // 仅测试Android平台
  if (!isAndroid) {
    it('other platform', () => {
      expect(1).toBe(1)
    })
    return
  }

  let page
  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor(100);
  })


  it('swiper-anim-test', async () => {

    await page.waitFor(1500);
    const windowInfo = await page.callMethod('jest_getWindowInfo')
    const windowHeight = windowInfo.windowHeight * windowInfo.pixelRatio;
    const windowWidth = windowInfo.windowWidth * windowInfo.pixelRatio;

    let area = {
      x: 0,
      y: 60,
      height: windowHeight - 60,
      width: windowWidth
    }
    if (isAppWebView) {
      // 与 action-sheet.test.js 使用相同的 app-webview 设备安全区修正。
      let topSafeArea = 24
      windowInfo.safeArea.bottom = 867
      if (platformInfo.startsWith('android 5')) {
        topSafeArea = 25
      }
      if (platformInfo.startsWith('android 6')) {
        windowInfo.safeArea.bottom = 592
      }
      if (platformInfo.startsWith('android 8')) {
        windowInfo.safeArea.bottom = 534
      } else if (platformInfo.startsWith('android 11')) {
        topSafeArea = 52
      } else if (platformInfo.startsWith('android 12')) {
        topSafeArea = 24
        windowInfo.safeArea.bottom = 716
      } else if (platformInfo.startsWith('android 13')) {
        topSafeArea = 50
        windowInfo.safeArea.bottom = 824
      } else if (platformInfo.startsWith('android 14') || platformInfo.startsWith('android 15')) {
        topSafeArea = 49
        windowInfo.safeArea.bottom = 891
      }
      const top = topSafeArea + (windowInfo.navigationBarHeight ?? 44)
      const bottom = windowInfo.safeArea.bottom
      const left = windowInfo.safeArea.left
      const right = windowInfo.safeArea.right
      area = {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top
      }
    }
    const image = await program.screenshot({
      deviceShot: true,
      area,
    });
    expect(image).toSaveImageSnapshot();

  })

})
