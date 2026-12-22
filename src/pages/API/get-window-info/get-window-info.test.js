const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isAndroid = platformInfo.startsWith('android')
const isMP = platformInfo.startsWith('mp')

describe('ExtApi-GetWindowInfo', () => {
  if ( isMP) {
    it('skip', async () => {
      expect(1).toBe(1);
    });
    return;
  }

  const PAGE_PATH = '/pages/API/get-window-info/get-window-info'
  let page;
  let res;
  const numberProperties = [
    'pixelRatio', 'screenWidth', 'screenHeight', 'statusBarHeight',
    'windowWidth',
    'windowHeight', 'windowTop', 'windowBottom', 'screenTop', 'navigationBarHeight'
  ]

  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor(600);
    res = await program.callUniMethod('getWindowInfo');
  });

  it('Check GetWindowInfo', async () => {
    for (const key in res) {
      const value = res[key];
      if (key === 'navigationBarHeight' && value == null) continue;
      expect(value).not.toBeNull();
      if (numberProperties.indexOf(key) != -1) {
        expect(value).toBeGreaterThanOrEqual(0);
      }
    }
    if (isAndroid) {
      const navigationBarHeight = res.navigationBarHeight ?? 44;
      const contentBottom = res.safeAreaInsets.top + navigationBarHeight + res.windowHeight;
      const expectedBottom = res.safeAreaInsets.bottom > 0 ? res.screenHeight : res.safeArea.bottom;
      expect(contentBottom).toBe(expectedBottom);
    }
  });
});
