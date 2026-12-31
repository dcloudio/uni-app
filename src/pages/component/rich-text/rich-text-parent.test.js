const PAGE_PATH = '/pages/component/rich-text/rich-text-parent'
const platform = process.env.uniTestPlatformInfo.toLowerCase()
const isVapor = process.env.UNI_APP_X_DOM2 === 'true'
const mode = platform.startsWith('ios') && !isVapor ? 'web' : 'native'

const testClick = platform.startsWith('mp') ? it.skip : it
testClick(`rich-text ${mode} parent click`, async () => {
  const page = await program.reLaunch(PAGE_PATH)
  await page.waitFor(1000)
  const richText = await page.$(`#rich-text-${mode}`)
  const count = await page.$('#count')
  expect(await count.text()).toBe('0')
  for (let i = 1; i <= 2; i++) {
    await richText.tap()
    await page.waitFor(500)
    expect(await count.text()).toBe(String(i))
  }
})
