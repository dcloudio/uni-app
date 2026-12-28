const fs = require('fs')
const uniI18n = require('@dcloudio/uni-cli-i18n')
const { resolveHBuilderXPluginPath } = require('@dcloudio/uni-cli-shared/lib/hbx/pluginPaths')

process.env.UNI_CLI_CONTEXT = require('@dcloudio/uni-cli-shared/lib/util').getCLIContext()

require('./module-alias')

module.exports = (api, options) => { // 仅处理 app-plus 相关逻辑
  if (process.env.UNI_PLATFORM !== 'app-plus') {
    return
  }

  if (
    !process.env.UNI_USING_V3 &&
    !process.env.UNI_USING_NATIVE &&
    !process.env.UNI_USING_V3_NATIVE
  ) {
    const weappToolsPath = resolveHBuilderXPluginPath('weapp-tools', 'lib/index.js')
    if (!weappToolsPath || !fs.existsSync(weappToolsPath)) {
      console.error(uniI18n.__('pluginHbuilderx.plaseHXCompileAppPlatform'))
      process.exit(0)
    }
  }

  const plugins = []

  const output = {}
  const WebpackAppPlusPlugin = require('./packages/webpack-app-plus-plugin')

  plugins.push(new WebpackAppPlusPlugin())

  api.configureWebpack(webpackConfig => {
    return {
      output,
      plugins
    }
  })
}
