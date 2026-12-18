// 鸿蒙平台jsvm运行时仅uni-app 内置插件支持interceptor.js，请勿在别处使用

export function initGetUniVerifyManager(originalGetUniVerifyManager) {
	return function(options) {
		const manager = originalGetUniVerifyManager(options);
		if (manager) {
			const oldCustomLogin = manager.customLogin;
			return new Proxy(manager, {
				get(target, p) {
					if (p === 'customLogin') {
						return function(options) {
							const privacyCheckBoxElementChecked = options.privacyCheckBoxElement && options.privacyCheckBoxElement.checked;
							options.privacyCheckBoxElementChecked = privacyCheckBoxElementChecked;
							return oldCustomLogin.call(this, options);
						}
					}
					return manager[p]
				}
			})
		}
	}
}
