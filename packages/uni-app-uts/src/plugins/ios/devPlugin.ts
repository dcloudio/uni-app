import {
  DEFAULT_APPID,
  type UniVitePlugin,
  exitWithPluginInstallMessage,
  parseManifestJsonOnce,
  resolveUTSCompiler,
} from '@dcloudio/uni-cli-shared'

export function uniAppXIOSEngineDevPlugin(): UniVitePlugin {
  const { getSwiftCompilerServer } = resolveUTSCompiler()
  const compilerServer = getSwiftCompilerServer(exitWithPluginInstallMessage)
  if (!compilerServer) {
    process.exit(0)
  }
  if (compilerServer.checkEnv) {
    const { code, msg } = compilerServer.checkEnv()
    if (code) {
      console.error(msg)
    }
  }
  const appId =
    parseManifestJsonOnce(process.env.UNI_INPUT_DIR).appid || DEFAULT_APPID
  return {
    name: 'uni:app-x-ios-dev',
    async writeBundle() {
      if (!compilerServer) {
        return
      }
      const res = await compilerServer.compileCpp({
        appId,
        projectPath: process.env.UNI_INPUT_DIR,
        cppPath: process.env.UNI_APP_X_DOM2_CPP_DIR!,
      })
      if (res.code) {
        throw new Error(res.msg)
      }
    },
  }
}
