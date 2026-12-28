const fs = require('fs')
const path = require('path')
const moduleAlias = require('module-alias')

const { hasModule } = require('@dcloudio/uni-cli-shared/lib/util')
const { createPreprocessorAlias } = require('@dcloudio/uni-cli-shared/lib/hbx/pluginPaths')

// nvue override
moduleAlias.addAlias('weex-styler', path.resolve(__dirname, 'packages/weex-styler'))
moduleAlias.addAlias('weex-template-compiler', path.resolve(__dirname, 'packages/weex-template-compiler'))
moduleAlias.addAlias('@vue/component-compiler-utils', require.resolve(
  '@dcloudio/vue-cli-plugin-uni/packages/@vue/component-compiler-utils'))
moduleAlias.addAlias('@vue/component-compiler-utils/package.json', require.resolve(
  '@dcloudio/vue-cli-plugin-uni/packages/@vue/component-compiler-utils/package.json'))

// 仅编译器上下文启用 HBuilderX 预处理器别名，避免普通 CLI 受 about 目录影响。
const isHBuilderXCli = process.env.UNI_PROJECT_TYPE === 'hbuilder' ||
  (process.env.UNI_PROJECT_TYPE !== 'cli' &&
    process.env.UNI_CLI_CONTEXT &&
    fs.existsSync(path.resolve(process.env.UNI_CLI_CONTEXT, 'bin/uniapp-cli.js')))
if (isHBuilderXCli && !process.env.UNI_HBUILDERX_PLUGINS) {
  process.env.UNI_HBUILDERX_PLUGINS = path.resolve(__dirname, '../../../../')
}

if (isHBuilderXCli) {
  moduleAlias.addAlias('typescript', createPreprocessorAlias('compile-typescript'))
  moduleAlias.addAlias('less', createPreprocessorAlias('compile-less'))
  moduleAlias.addAlias('node-sass', createPreprocessorAlias('compile-node-sass'))
  moduleAlias.addAlias('stylus', createPreprocessorAlias('compile-stylus'))
  moduleAlias.addAlias('pug', createPreprocessorAlias('compile-pug-cli'))

  if (!hasModule('typescript')) { // 因为 cli-plugin-typescript 会直接读取typescript/package.json，故，如果未安装 typescript，则先设置一个假的
    moduleAlias.addAlias('typescript/package.json', path.resolve(__dirname, 'typescript.json'))
    moduleAlias.addAlias('fork-ts-checker-webpack-plugin', path.resolve(__dirname,
      'fork-ts-checker-webpack-plugin.fake.js'))
  }
}
