import type { ResolvedConfig } from 'vite'
import { type UniVitePlugin, isUniAppXWebVapor } from '@dcloudio/uni-cli-shared'
import { createHandleHotUpdate } from './handleHotUpdate'
import { createTransformIndexHtml } from './transformIndexHtml'
import { createConfigureServer } from './configureServer'
import { createUni } from './uni'

import { createConfig } from './config'
import { createInputPlaceholderClasses } from './inputPlaceholderClasses'

export function uniH5Plugin(): UniVitePlugin {
  const inputDir = process.env.UNI_INPUT_DIR
  const inputPlaceholderClasses =
    isUniAppXWebVapor() && inputDir
      ? createInputPlaceholderClasses(inputDir)
      : undefined
  const configOptions = {
    resolvedConfig: null as ResolvedConfig | null,
    getInputPlaceholderClasses: inputPlaceholderClasses?.getClasses,
    getInputPlaceholderStyleRecorder: inputPlaceholderClasses?.getStyleRecorder,
  }
  const inputPlaceholderWatch = inputPlaceholderClasses?.buildWatchHooks()
  const configureServer = createConfigureServer()
  return {
    name: 'uni:h5',
    uni: createUni(),
    ...inputPlaceholderWatch,
    config: createConfig(configOptions),
    configResolved(config) {
      configOptions.resolvedConfig = config
      inputPlaceholderWatch?.configResolved(config)
    },
    configureServer(server) {
      inputPlaceholderClasses?.watch(server)
      return configureServer?.(server)
    },
    handleHotUpdate: createHandleHotUpdate(
      inputPlaceholderClasses?.handleHotUpdate
    ),
    transformIndexHtml: createTransformIndexHtml(configOptions),
  }
}
