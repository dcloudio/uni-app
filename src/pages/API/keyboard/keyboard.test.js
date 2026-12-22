const PAGE_PATH = '/pages/API/keyboard/keyboard'
const isApp = /^(android|ios|harmony)/i.test(process.env.uniTestPlatformInfo)

describe('keyboard', () => {
  let page
  if (!isApp) {
    it('not support', () => {
      expect(1).toBe(1)
    })
    return
  }

  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor(600)
  })

  it('Toggle keyboard diagnostics', async () => {
    const initiallyVisible = (await page.$('#keyboard-details')) !== null
    const toggle = await page.$('#toggle-keyboard-details')
    await toggle.tap()
    await page.waitFor(100)
    expect((await page.$('#keyboard-details')) !== null).toBe(!initiallyVisible)
    await toggle.tap()
    await page.waitFor(100)
    expect((await page.$('#keyboard-details')) !== null).toBe(initiallyVisible)
    expect(await page.$('#uni-input-box')).not.toBeNull()
  })

  async function waitForKeyboardState(visible, previousEventCount, timeout = 5000) {
    const start = Date.now()
    while (Date.now() - start < timeout) {
      const keyboardHeight = await page.data('data.keyboardHeight')
      const animation = await page.data('keyboardAnimationData')
      if (animation.keyboardAnimationEventCount > previousEventCount &&
        animation.keyboardAnimationState === 'end' &&
        (visible ? keyboardHeight > 0 : keyboardHeight === 0) &&
        animation.keyboardAnimationHeight === keyboardHeight) {
        return true
      }
      await page.waitFor(100)
    }
    return false
  }

  async function waitForPanelBottom(expectedBottom, timeout = 3000) {
    const start = Date.now()
    while (Date.now() - start < timeout) {
      const bottom = await page.callMethod('getKeyboardPanelBottom')
      if (bottom >= 0 && Math.abs(bottom - expectedBottom) <= 2) return true
      await page.waitFor(100)
    }
    return false
  }

  async function tapInputArea(selector) {
    const element = await page.$(selector)
    const { left, top } = await element.offset()
    const { width, height } = await element.size()
    expect(height).toBeGreaterThan(0)
    const { safeAreaInsets, navigationBarHeight } = await program.callUniMethod('getWindowInfo')
    // offset 相对页面内容，设备点击坐标还需计入状态栏和原生导航栏。
    const pageTop = safeAreaInsets.top + (navigationBarHeight ?? 44)
    await program.device.tap(Math.round(left + width / 2), Math.round(pageTop + top + height / 2))
  }

  async function checkKeyboardAnimation(open, focusKey, rounds = 1) {
    const initialBottom = await page.callMethod('getKeyboardPanelBottom')
    expect(initialBottom).toBeGreaterThan(0)
    const safeAreaBottom = await page.data('keyboardBottomSafeArea')
    // 每轮操作前记录计数，避免使用上一轮的 end 事件通过断言。
    for (let index = 0; index < rounds; index++) {
      const hiddenEventCount = await page.data('keyboardAnimationData.keyboardAnimationEventCount')
      await open()
      expect(await waitForKeyboardState(true, hiddenEventCount)).toBe(true)
      expect(await page.data('data.isFocus')).toBe(focusKey === 'isFocus')
      expect(await page.data('data.textareaFocus')).toBe(focusKey === 'textareaFocus')
      expect(await page.data('data.keyboardStatus')).toBe('显示中')
      const height = await page.data('keyboardAnimationData.keyboardAnimationHeight')
      const offset = Math.max(0, height - safeAreaBottom)
      expect(await waitForPanelBottom(initialBottom - offset)).toBe(true)

      const openedEventCount = await page.data('keyboardAnimationData.keyboardAnimationEventCount')
      const dismiss = await page.$('#keyboard-dismiss')
      await dismiss.tap()
      expect(await waitForKeyboardState(false, openedEventCount)).toBe(true)
      expect(await page.data('data.isFocus')).toBe(false)
      expect(await page.data('data.textareaFocus')).toBe(false)
      expect(await page.data('data.keyboardStatus')).toBe('已隐藏')
      expect(await waitForPanelBottom(initialBottom)).toBe(true)
    }
  }

  it('Check keyboard animation lifecycle', async () => {
    await checkKeyboardAnimation(async () => {
      const hint = await page.$('#keyboard-composer-hint')
      await hint.tap()
    }, 'isFocus', 3)
  })

  it('Check textarea keyboard animation lifecycle', async () => {
    await checkKeyboardAnimation(() => tapInputArea('#uni-textarea-box'), 'textareaFocus')
  })

  it('Check web-view keyboard animation lifecycle', async () => {
    await page.waitFor(async () => await page.data('data.webViewReady'))
    await checkKeyboardAnimation(() => tapInputArea('#keyboard-webview'), null)
  })
})
