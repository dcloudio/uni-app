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
			await waitForMediaGroup(page, group, componentClass)
			if (canAssertMedia) {
				let state
				await page.waitFor(async () => {
					state = await readMediaState(page, groupConditionClasses[group], componentClass)
					const pointerClasses = group === 'any'
						? ['any-pointer-none', 'any-pointer-coarse', 'any-pointer-fine']
						: ['pointer-none', 'pointer-coarse', 'pointer-fine']
					const hoverClasses = group === 'any'
						? ['any-hover-none', 'any-hover-hover']
						: ['hover-none', 'hover-hover']
					return state != null && (group === 'combination' ||
						pointerClasses.filter(className => state[className]).length === 1 &&
						hoverClasses.filter(className => state[className]).length === 1)
				}, 5000)
				if (group === 'combination') {
					for (const className of groupConditionClasses.combination) {
						expect(typeof state[className]).toBe('boolean')
					}
				}
			}
			await saveMediaGroupScreenshots(page, 'pointer-hover', [group], componentClass)
		}
	})
})
