const platformInfo = process.env.uniTestPlatformInfo.toLocaleLowerCase()
const isMP = platformInfo.startsWith('mp')


describe('ExtApi-RequestTask', () => {
  if ( isMP) {
    it('skip', async () => {
      expect(1).toBe(1);
    });
    return;
  }

  const PAGE_PATH = '/pages/API/request/requestTask'
  let page;
  let resultTextarea;

  async function waitForResult(includedTexts, excludedTexts = []) {
    await page.waitFor(async () => {
      const result = await resultTextarea.property('value')
      return includedTexts.every((text) => result.includes(text)) &&
        excludedTexts.every((text) => !result.includes(text))
    })
    return await resultTextarea.property('value')
  }

  beforeAll(async () => {
    page = await program.reLaunch(PAGE_PATH)
    await page.waitFor('view');
    resultTextarea = await page.$('.uni-textarea')
  });


  it('Check RequestTask related api', async () => {
    const onHeadersReceived_observe_1_btn = await page.$('#onHeadersReceived_observe_1')
    await onHeadersReceived_observe_1_btn.tap()

    const onHeadersReceived_observe_2_btn = await page.$('#onHeadersReceived_observe_2')
    await onHeadersReceived_observe_2_btn.tap()


    const onChunkReceived_observe_1_btn = await page.$('#onChunkReceived_observe_1')
    await onChunkReceived_observe_1_btn.tap()

    const onChunkReceived_observe_2_btn = await page.$('#onChunkReceived_observe_2')
    await onChunkReceived_observe_2_btn.tap()


    const checkRequestTask_btn = await page.$('#checkRequestTask')
    await checkRequestTask_btn.tap()


    let res = await waitForResult([
      '流式请求结束',
      'onHeadersReceived监听1',
      'onHeadersReceived监听2',
      'onChunkReceived监听1',
      'onChunkReceived监听2'
    ])
    expect(res).toContain('onHeadersReceived监听1')
    expect(res).toContain('onHeadersReceived监听2')
    expect(res).toContain('onChunkReceived监听1')
    expect(res).toContain('onChunkReceived监听2')

    const offHeadersReceived_id_btn = await page.$('#offHeadersReceived_id')
    await offHeadersReceived_id_btn.tap()

    await checkRequestTask_btn.tap()

    res = await waitForResult([
      '流式请求结束',
      'onHeadersReceived监听1'
    ], ['onHeadersReceived监听2'])
    expect(res).toContain('onHeadersReceived监听1')
    expect(res).not.toContain('onHeadersReceived监听2')

    const offChunkReceived_observe_btn = await page.$('#offChunkReceived_observe')
    await offChunkReceived_observe_btn.tap()
    const offHeadersReceived_observe_btn = await page.$('#offHeadersReceived_observe')
    await offHeadersReceived_observe_btn.tap()

    await checkRequestTask_btn.tap()

    res = await waitForResult([
      '流式请求结束',
      '点击了 offHeadersReceived',
      '点击了 offChunkReceived'
    ])
    expect(res).toContain('点击了 offHeadersReceived')
    expect(res).toContain('点击了 offChunkReceived')
  }, 40000)

});
