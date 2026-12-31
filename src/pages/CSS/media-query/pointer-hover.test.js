const { canAssertMedia, readMediaState, waitForMediaGroup, saveMediaGroupScreenshots } = require('./test-utils.js')
const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const componentClass = 'pointer-hover-component'
const conditionClasses = [
	'pointer-none', 'pointer-coarse', 'pointer-fine', 'hover-none', 'hover-hover',
	'any-pointer-none', 'any-pointer-coarse', 'any-pointer-fine', 'any-hover-none', 'any-hover-hover',
	'pointer-boolean', 'hover-boolean', 'any-pointer-boolean', 'any-hover-boolean', 'not-fine', 'mixed-pointer',
]
const groupConditionClasses = {
	primary: conditionClasses.slice(0, 5),
	any: conditionClasses.slice(5, 10),
	combination: conditionClasses.slice(10)
}

jest.setTimeout(120000)

describe('css-media-pointer-hover', () => {
	if (platformInfo.startsWith('mp-') && !platformInfo.startsWith('mp-weixin')) {
		it.skip('当前小程序尚未开放输入设备示例', () => {})
		return
	}

	it('按分组验证输入设备条件并保存单组截图', async () => {
		const groups = ['primary', 'any', 'combination']
		for (const group of groups) {
			// 微信小程序更新自定义组件的 group 属性后，组件内部节点查询可能一直使用旧节点。
			// 每个分组重新进入页面，确保查询和截图都基于当前分组的实际节点。
			const page = await program.reLaunch('/pages/CSS/media-query/pointer-hover?group=' + group)
			let stage = '查询分组节点'
			let state = null
			try {
				await waitForMediaGroup(page, group, componentClass)
				if (canAssertMedia) {
					stage = '读取媒体条件'
					await page.waitFor(async () => {
						state = await readMediaState(page, groupConditionClasses[group], componentClass)
						return state != null
					}, 5000)
					stage = '校验媒体条件'
					if (group === 'primary') {
						expect(['pointer-none', 'pointer-coarse', 'pointer-fine'].filter(key => state[key])).toHaveLength(1)
						expect(state['hover-none']).toBe(!state['hover-hover'])
					} else if (group === 'any') {
						// 触屏和鼠标可同时命中 coarse 和 fine，只有两者均不匹配时才命中 none。
						expect(state['any-pointer-none']).toBe(!state['any-pointer-coarse'] && !state['any-pointer-fine'])
						expect(state['any-hover-none']).toBe(!state['any-hover-hover'])
					} else {
						for (const className of groupConditionClasses.combination) {
							expect(typeof state[className]).toBe('boolean')
						}
					}
				}
				stage = '保存截图'
				await saveMediaGroupScreenshots(page, 'pointer-hover', [group], componentClass)
			} catch (error) {
				error.message = `[pointer-hover/${group}] ${stage}，状态 ${JSON.stringify(state)}，${error.message}`
				throw error
			}
		}
	})
})
