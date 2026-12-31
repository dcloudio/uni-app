import type { Plugin, ResolvedConfig } from 'vite'
import {
  API_DEPS_CSS,
  BASE_COMPONENTS_STYLE_PATH,
  type FEATURE_DEFINES,
  H5_FRAMEWORK_STYLE_PATH,
  MANIFEST_JSON_JS,
  checkPagesJson,
  defineUniPagesJsonPlugin,
  getWorkers,
  isEnableTreeShaking,
  isUniAppXWebVapor,
  normalizeIdentifier,
  normalizePagePath,
  normalizePagesJson,
  normalizePagesRoute,
  parseManifestJsonOnce,
  preUVueJson,
  resolveWebVaporComponentStyle,
} from '@dcloudio/uni-cli-shared'
import { isSSR } from '../utils'

export function uniPagesJsonPlugin(): Plugin {
  return defineUniPagesJsonPlugin((opts) => {
    return {
      name: 'uni:h5-pages-json',
      enforce: 'pre',
      transform(code, id, opt) {
        if (opts.filter(id)) {
          const { resolvedConfig } = opts
          const ssr = isSSR(opt)
          if (process.env.UNI_APP_X === 'true') {
            // 调整换行符，确保 parseTree 的loc正确
            const jsonCode = code.replace(/\r\n/g, '\n')
            checkPagesJson(
              preUVueJson(jsonCode, 'pages.json'),
              process.env.UNI_INPUT_DIR
            )
          }
          return {
            code:
              registerGlobalCode(resolvedConfig, ssr) +
              generatePagesJsonCode(ssr, code, resolvedConfig),
            map: { mappings: '' },
          }
        }
      },
    }
  })
}

function generatePagesJsonCode(
  ssr: boolean | undefined,
  jsonStr: string,
  config: ResolvedConfig
) {
  const isWebVapor = isUniAppXWebVapor()
  // 标准 Vapor SSR 使用 compiler-ssr，仅客户端使用 Vapor 异步组件包装。
  const useVaporAsyncComponent = isWebVapor && !ssr
  const vueImports = useVaporAsyncComponent
    ? 'defineVaporAsyncComponent as defineAsyncComponent, defineVaporComponent, createAssetComponent'
    : 'defineAsyncComponent, resolveComponent, createVNode, withCtx, openBlock, createBlock'
  const globalName = getGlobal(ssr)
  const pagesJson = normalizePagesJson(jsonStr, process.env.UNI_PLATFORM)
  const { importLayoutComponentsCode, defineLayoutComponentsCode } =
    generateLayoutComponentsCode(globalName, pagesJson)
  const definePagesCode = generatePagesDefineCode(
    pagesJson,
    config,
    useVaporAsyncComponent
  )
  const uniRoutesCode = generateRoutes(
    globalName,
    pagesJson,
    config,
    isWebVapor
  )
  const uniConfigCode = generateConfig(globalName, pagesJson, config)
  const cssCode = generateCssCode(config)
  const vueType = process.env.UNI_APP_X === 'true' ? 'uvue' : 'nvue'

  let workersCode = ''
  if (config.command === 'build' && process.env.UNI_APP_X === 'true') {
    const workers = getWorkers()
    const workerCode = Object.keys(workers).map((key) => {
      return `import('@/${key}?worker')`
    })
    if (workerCode.length) {
      // 仅用于激活动态chunk，运行时不能执行
      workersCode = `if(!Math){\n${workerCode.join('\n')}\n}`
    }
  }

  const pageComponentImport = isWebVapor
    ? 'createVaporPageRouteComponent'
    : 'PageComponent'
  return `
import { ${vueImports} } from 'vue'
import { ${pageComponentImport}, useI18n, setupWindow, setupPage } from '@dcloudio/uni-h5'
import { appId, appName, appVersion, appVersionCode, debug, networkTimeout, router, async, sdkConfigs, qqMapKey, googleMapKey, aMapKey, bMapKey, bMapVersion, aMapSecurityJsCode, aMapServiceHost, ${vueType}, locale, fallbackLocale, darkmode, themeConfig } from './${MANIFEST_JSON_JS}'
const locales = import.meta.glob('./locale/*.json', { eager: true })
${importLayoutComponentsCode}
const extend = Object.assign
${cssCode}
${uniConfigCode}
${defineLayoutComponentsCode}
${definePagesCode}
${uniRoutesCode}
${workersCode}
${config.command === 'serve' ? hmrCode : ''}
export {}
`
}

const hmrCode = `if(import.meta.hot){
  import.meta.hot.on('invalidate', (data) => {
      import.meta.hot.invalidate()
  })
}`

function getGlobal(ssr?: boolean) {
  return ssr ? 'global' : 'window'
}
// 兼容 wx 对象
function registerGlobalCode(config: ResolvedConfig, ssr?: boolean) {
  const name = getGlobal(ssr)
  const enableTreeShaking = isEnableTreeShaking(
    parseManifestJsonOnce(process.env.UNI_INPUT_DIR)
  )

  if (enableTreeShaking && config.command === 'build' && !ssr) {
    // 非 SSR 的发行模式，补充全局 uni 对象
    return `import { upx2px, getApp } from '@dcloudio/uni-h5';${name}.uni = {};${name}.wx = {};${name}.rpx2px = upx2px`
  }

  return `
import {uni,upx2px,getCurrentPages,getApp,UniServiceJSBridge,UniViewJSBridge} from '@dcloudio/uni-h5'
${name}.getApp = getApp
${name}.getCurrentPages = getCurrentPages
${name}.wx = uni
${name}.uni = uni
${name}.UniViewJSBridge = UniViewJSBridge
${name}.UniServiceJSBridge = UniServiceJSBridge
${name}.rpx2px = upx2px
${name}.__setupPage = (com)=>setupPage(com)
`
}

function generateCssCode(config: ResolvedConfig) {
  const define = config.define! as FEATURE_DEFINES
  const cssFiles = [H5_FRAMEWORK_STYLE_PATH + 'base.css']
  const isWebVapor = isUniAppXWebVapor()
  if (!isWebVapor) {
    cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'theme-vdom.css')
  }
  if (config.isProduction) {
    cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'shadow.css')
  }
  // if (define.__UNI_FEATURE_PAGES__) {
  cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'async.css')
  // }
  if (define.__UNI_FEATURE_RESPONSIVE__) {
    cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'layout.css')
  }
  if (define.__UNI_FEATURE_NAVIGATIONBAR__) {
    cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'pageHead.css')
  }
  if (define.__UNI_FEATURE_TABBAR__) {
    cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'tabBar.css')
  }
  // x 项目按渲染模式加载唯一一份框架基础样式
  if (process.env.UNI_APP_X === 'true') {
    if (isWebVapor) {
      cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'uvue-vapor.css')
    } else {
      cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'uvue.css')
    }
  } else {
    if (define.__UNI_FEATURE_NVUE__) {
      cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'nvue.css')
    }
  }

  if (define.__UNI_FEATURE_PULL_DOWN_REFRESH__) {
    cssFiles.push(H5_FRAMEWORK_STYLE_PATH + 'pageRefresh.css')
  }
  if (define.__UNI_FEATURE_NAVIGATIONBAR_SEARCHINPUT__) {
    cssFiles.push(
      isWebVapor
        ? resolveWebVaporComponentStyle('input')!
        : BASE_COMPONENTS_STYLE_PATH + 'input.css'
    )
  }
  const enableTreeShaking = isEnableTreeShaking(
    parseManifestJsonOnce(process.env.UNI_INPUT_DIR)
  )
  if (config.command === 'serve' || !enableTreeShaking) {
    const apiDepsCss = API_DEPS_CSS(process.env.UNI_APP_X === 'true')
    // 开发模式或禁用摇树优化，自动添加所有API相关css
    Object.keys(apiDepsCss).forEach((name) => {
      const styles = apiDepsCss[name as keyof typeof apiDepsCss]
      styles.forEach((style) => {
        if (!cssFiles.includes(style)) {
          cssFiles.push(style)
        }
      })
    })
  }
  return cssFiles.map((file) => `import '${file}'`).join('\n')
}

function generateLayoutComponentsCode(
  globalName: string,
  pagesJson: UniApp.PagesJson
) {
  const windowNames = {
    topWindow: -1,
    leftWindow: -2,
    rightWindow: -3,
  }
  let importLayoutComponentsCode = ''
  let defineLayoutComponentsCode = `${globalName}.__uniLayout = ${globalName}.__uniLayout || {}\n`
  Object.keys(windowNames).forEach((name) => {
    const windowConfig = pagesJson[name as keyof typeof windowNames]
    if (windowConfig && windowConfig.path) {
      importLayoutComponentsCode += `const ${name} = defineAsyncComponent(()=>import('./${
        windowConfig.path
      }').then(com=>setupWindow(com.default || com,${
        windowNames[name as keyof typeof windowNames]
      })))\n`
      defineLayoutComponentsCode += `${globalName}.__uniConfig.${name}.component = ${name}\n`
    }
  })

  return {
    importLayoutComponentsCode,
    defineLayoutComponentsCode,
  }
}

function generatePageDefineCode(pageOptions: UniApp.PagesJsonPageOptions) {
  let pagePathWithExtname = normalizePagePath(pageOptions.path, 'h5')
  if (!pagePathWithExtname) {
    // 不存在时，仍引用，此时编译会报错文件不存在
    pagePathWithExtname = pageOptions.path + '.vue'
  }
  const pageIdent = normalizeIdentifier(pageOptions.path)
  return `const ${pageIdent}Loader = ()=>import('./${pagePathWithExtname}').then(com => setupPage(com.default || com, '${pagePathWithExtname}'))
const ${pageIdent} = defineAsyncComponent(extend({loader:${pageIdent}Loader},AsyncComponentOptions))`
}

function generatePagesDefineCode(
  pagesJson: UniApp.PagesJson,
  _config: ResolvedConfig,
  useVaporAsyncComponent: boolean
) {
  const { pages } = pagesJson
  const asyncFallbackComponentsCode = useVaporAsyncComponent
    ? `if(async.loading){
      AsyncComponentOptions.loadingComponent = defineVaporComponent({
        name:'SystemAsyncLoading',
        setup(){
          return createAssetComponent(async.loading, null, null, true)
        }
      })
    }
    if(async.error){
      AsyncComponentOptions.errorComponent = defineVaporComponent({
        name:'SystemAsyncError',
        props:['error'],
        setup(props){
          return createAssetComponent(async.error, { error: () => props.error }, null, true)
        }
      })
    }`
    : `if(async.loading){
      AsyncComponentOptions.loadingComponent = {
        name:'SystemAsyncLoading',
        render(){
          return createVNode(resolveComponent(async.loading))
        }
      }
    }
    if(async.error){
      AsyncComponentOptions.errorComponent = {
        name:'SystemAsyncError',
        props:['error'],
        render(){
          return createVNode(resolveComponent(async.error), { error: this.error })
        }
      }
    }`
  return (
    `const AsyncComponentOptions = {
      delay: async.delay,
      timeout: async.timeout,
      suspensible: async.suspensible
    }
    ${asyncFallbackComponentsCode}
  ` + pages.map((pageOptions) => generatePageDefineCode(pageOptions)).join('\n')
  )
}

function generatePageRoute(
  { path, meta }: UniApp.UniRoute,
  _config: ResolvedConfig,
  isWebVapor: boolean
) {
  const { isEntry } = meta
  const alias = isEntry ? `\n  alias:'/${path}',` : ''
  const pageComponent = normalizeIdentifier(path)
  if (isWebVapor) {
    return `{
  path:'/${isEntry ? '' : path}',${alias}
  component:createVaporPageRouteComponent(${pageComponent}),
  loader: ${pageComponent}Loader,
  meta: ${JSON.stringify(meta)}
}`
  }
  // 目前单页面未处理 query=>props
  const queryCode =
    process.env.UNI_APP_X === 'true'
      ? 'app && app.vm && app.vm.$route && app.vm.$route.query || {};'
      : 'app && app.$route && app.$route.query || {};'
  return `{
  path:'/${isEntry ? '' : path}',${alias}
  component:{setup(){ const app = getApp(); const query = ${queryCode} return ()=>renderPage(${pageComponent},query)}},
  loader: ${pageComponent}Loader,
  meta: ${JSON.stringify(meta)}
}`
}

function generatePagesRoute(
  pagesRouteOptions: UniApp.UniRoute[],
  config: ResolvedConfig,
  isWebVapor: boolean
) {
  return pagesRouteOptions.map((pageOptions) =>
    generatePageRoute(pageOptions, config, isWebVapor)
  )
}

function generateRoutes(
  globalName: string,
  pagesJson: UniApp.PagesJson,
  config: ResolvedConfig,
  isWebVapor: boolean
) {
  const pagesRouteOptions = normalizePagesRoute(pagesJson)
  // 布局直接读取路由 meta，仅补齐窗口显隐的全局配置，页面配置优先。
  for (const key of ['topWindow', 'leftWindow', 'rightWindow'] as const) {
    const value = pagesJson.globalStyle?.[key]
    if (value !== undefined) {
      for (const { meta } of pagesRouteOptions) {
        if (meta[key] === undefined) {
          meta[key] = value
        }
      }
    }
  }
  const routesCode = [
    ...generatePagesRoute(pagesRouteOptions, config, isWebVapor),
  ].join(',')
  if (isWebVapor) {
    return `
${globalName}.__uniRoutes=[${routesCode}].map(uniRoute=>(uniRoute.meta.route = (uniRoute.alias || uniRoute.path).slice(1),uniRoute))`
  }
  return `
function renderPage(component,props){
  return (openBlock(), createBlock(PageComponent, null, {page: withCtx(() => [createVNode(component, extend({},props,{ref: "page"}), null, 512 /* NEED_PATCH */)]), _: 1 /* STABLE */}))
}
${globalName}.__uniRoutes=[${routesCode}].map(uniRoute=>(uniRoute.meta.route = (uniRoute.alias || uniRoute.path).slice(1),uniRoute))`
}

function generateConfig(
  globalName: string,
  pagesJson: Record<string, any>,
  config: ResolvedConfig
) {
  const isX = process.env.UNI_APP_X === 'true'
  delete pagesJson.pages
  delete pagesJson.subPackages
  delete pagesJson.subpackages
  pagesJson.compilerVersion = process.env.UNI_COMPILER_VERSION

  const vueType = isX ? 'uvue' : 'nvue'
  let tabBarCode = ''
  if (isX) {
    const tabBar = pagesJson.tabBar
    delete pagesJson.tabBar
    tabBarCode = `${globalName}.__uniConfig.getTabBarConfig = () => {return ${
      tabBar ? JSON.stringify(tabBar) : 'undefined'
    }};
    ${globalName}.__uniConfig.tabBar = __uniConfig.getTabBarConfig();`
  }
  return `${isX ? `${globalName}.__uniX = true` : ''}
  ${globalName}.__uniConfig=extend(${JSON.stringify(pagesJson)},{
  appId,
  appName,
  appVersion,
  appVersionCode,
  async,
  debug,
  networkTimeout,
  sdkConfigs,
  qqMapKey,
  bMapKey,
  bMapVersion,
  googleMapKey,
  aMapKey,
  aMapSecurityJsCode,
  aMapServiceHost,
  ${vueType},
  locale,
  fallbackLocale,
  locales:Object.keys(locales).reduce((res,name)=>{const locale=name.replace(/\\.\\/locale\\/(uni-app.)?(.*).json/,'$2');extend(res[locale]||(res[locale]={}),locales[name].default);return res},{}),
  router,
  darkmode,
  themeConfig,
})
${tabBarCode}
`
}
