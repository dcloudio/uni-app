import { extend } from '@vue/shared'
import type { Declaration, Plugin, Result, Root, Rule } from 'postcss'
import selectorParser from 'postcss-selector-parser'
import {
  COMPONENT_SELECTOR_PREFIX,
  createRpx2Unit,
  defaultRpx2Unit,
  defaultWebVaporRpx2Unit,
  isBuiltInComponent,
  isDom2WebVueComponentTag,
} from '@dcloudio/uni-shared'
import { BG_PROPS } from './constants'
import { adaptAlipayPageBackground } from './alipayPageBackground'
import { isUniAppXWebVapor } from '../../x'
import { parseVueRequest } from '../../vite/utils/url'
import {
  UNI_MP_WEIXIN_PAGE_SELECTOR,
  createUniCSSPageColor,
  createUniCSSVariables,
} from '../uniCSSVariables'

export interface UniAppCssProcessorOptions {
  unit?: string // 目标单位，Web Vapor 默认 vw，其他默认 rem
  unitRatio?: number // 单位转换比例
  unitPrecision?: number // 单位精度，默认5
  transformRoot?: boolean
}

const ROOT_PORTAL_INHERITED_PROPERTIES = new Set([
  'color',
  'font',
  'font-family',
  'font-size',
  'font-weight',
  'line-height',
  'text-align',
])

function isRootPortalPageSelector(selector: selectorParser.Selector) {
  const nodes = selector.nodes.filter((node) => node.type !== 'comment')
  return (
    nodes.length === 1 &&
    nodes[0].type === 'tag' &&
    nodes[0].value.toLowerCase() === 'page'
  )
}

function isRootPortalProperty(prop: string) {
  return prop.startsWith('--') || ROOT_PORTAL_INHERITED_PROPERTIES.has(prop)
}

function addRootPortalRules(root: Root) {
  root.walkRules((rule) => {
    if (rule.parent?.type !== 'root' && rule.parent?.type !== 'atrule') {
      return
    }
    const selectors = selectorParser().astSync(rule.selector)
    if (!selectors.nodes.some(isRootPortalPageSelector)) {
      return
    }

    const declarations: Declaration[] = []
    const allDeclarations: Declaration[] = []
    rule.each((node) => {
      if (node.type !== 'decl') {
        return
      }
      allDeclarations.push(node)
      if (isRootPortalProperty(node.prop.toLowerCase())) {
        declarations.push(node.clone())
      }
    })
    if (!declarations.length) {
      return
    }

    if (declarations.length === allDeclarations.length) {
      rule.selector += ', root-portal-content'
      return
    }

    const portalRule = rule.clone({
      selector: 'root-portal-content',
      nodes: [],
    })
    portalRule.raws.before = rule.raws.before || '\n'
    portalRule.append(declarations)
    rule.parent?.insertAfter(rule, portalRule)
  })
}

function transform(
  selector: selectorParser.Node,
  state: { body: boolean },
  { rewriteTag, vapor }: TransformOptions
) {
  if (selector.type !== 'tag') {
    return
  }

  const { value } = selector
  if (vapor && value !== 'page') {
    rewriteVaporTag(selector)
    return
  }
  selector.value = rewriteTag(value)
  if (value === 'page' && selector.value === 'uni-page-body') {
    state.body = true
  }
}

function createBodyRule(origRule: Rule) {
  const bodyDecls: Declaration[] = []
  origRule.walkDecls((decl) => {
    if (BG_PROPS.indexOf(decl.prop) !== -1) {
      bodyDecls.push(decl.clone())
    }
    // css变量也要提升到body
    if (decl.prop.startsWith('--')) {
      bodyDecls.push(decl.clone())
    }
  })
  if (bodyDecls.length) {
    const { rule } = require('postcss')
    origRule.after(rule({ selector: 'body' }).append(bodyDecls))
  }
}

type RewriteTag = (tag: string) => string

interface TransformOptions {
  rewriteTag: RewriteTag
  vapor?: boolean
}

function hasVaporMarker(node: selectorParser.Node | undefined, marker: string) {
  return (
    node?.type === 'pseudo' &&
    node.value === ':where' &&
    node.nodes.length === 1 &&
    node.nodes[0].nodes.every((child) => child.type === 'attribute') &&
    node.nodes[0].nodes.some(
      (child) =>
        child.type === 'attribute' &&
        child.attribute === marker &&
        child.namespace === undefined &&
        !child.operator
    )
  )
}

function rewriteVaporTag(selector: selectorParser.Tag) {
  // 显式命名空间属于原生 CSS，不将 svg|image 等当成 uni 组件。
  if (selector.namespace !== undefined) return
  let tag = selector.value.replace(/^v-uni-/, '')
  if (tag === 'cover-view') tag = 'view'
  if (tag === 'cover-image') tag = 'image'
  if (!isBuiltInComponent(tag) && !isDom2WebVueComponentTag(tag)) return

  const isField = tag === 'input' || tag === 'textarea'
  let host = 'div'
  if (tag === 'text') host = 'span'
  else if (tag === 'image') host = 'img'
  else if (tag === 'canvas') host = 'canvas'
  else if (tag === 'web-view') host = 'iframe'
  else if (isField) host = `:is(${tag},div)`
  else if (tag === 'view') host = ':is(div,input,textarea)'
  // Button、Navigator 会使用 View 或 Text 根，切换分支后仍须匹配。
  else if (tag === 'button' || tag === 'navigator') host = ':is(div,span)'

  // 框架样式及本插件产物可能再次经过此处。统一识别紧邻的纯属性
  // :where，已有身份时只转换宿主；不推导分支、后代或否定选择器。
  const marker = `uni-${tag}`
  const next = selector.next()
  const hasMarker = hasVaporMarker(next, marker)
  if (isField && selector.value === tag) {
    const group = selector.parent?.parent
    // 保留框架显式限定的原生表单控件，避免再次转换已生成的原生分支。
    if (
      hasMarker ||
      (next?.type === 'attribute' &&
        next.attribute === marker &&
        next.namespace === undefined) ||
      (selector.parent?.nodes.length === 1 &&
        group?.type === 'pseudo' &&
        group.value === ':is' &&
        (hasVaporMarker(group.next(), marker) ||
          hasVaporMarker(group.next(), 'uni-view')))
    ) {
      return
    }
  }

  // 用 div:where([uni-view]) 而不是 [uni-view]：保留原标签的 (0,0,1)
  // 优先级，避免属性选择器的 (0,1,0) 改变与 class、scoped 样式的覆盖关系。
  // :is(div,span) 同样只有标签权重；已有标识直接参与匹配，不排除复合组件根。
  const nodes = selectorParser().astSync(
    host + (hasMarker ? '' : `:where([${marker}])`)
  ).first!.nodes
  nodes[0].spaces.before = selector.spaces.before
  nodes[nodes.length - 1].spaces.after = selector.spaces.after
  selector.replaceWith(...nodes)
}

function walkRules(options: TransformOptions) {
  return (rule: Rule) => {
    const state = { body: false }
    rule.selector = selectorParser((selectors) =>
      selectors.walk((selector) => transform(selector, state, options))
    ).processSync(rule.selector)
    if (state.body && !options.vapor) {
      createBodyRule(rule)
    }
  }
}

function walkDecls(rpx2unit: ReturnType<typeof createRpx2Unit>) {
  return (decl: Declaration) => {
    const { value } = decl
    if (value.indexOf('rpx') === -1 && value.indexOf('upx') === -1) {
      return
    }
    decl.value = rpx2unit(decl.value)
  }
}

function validateRootSelectors(root: Root, result: Result) {
  // 按入口样式判断归属；@import 子节点的 source 指向被导入文件。
  if (parseVueRequest(result.opts.from || '').query.componentType === 'app') {
    return
  }
  root.walkRules((rule) => {
    if (!rule.source || !rule.selector.includes(':')) return
    let removed = false
    const selectors = selectorParser().astSync(rule.selector)
    selectors.each((selector) => {
      let hasRoot = false
      selector.walkPseudos((pseudo) => {
        if (pseudo.value.toLowerCase() === ':root') hasRoot = true
      })
      if (hasRoot) {
        selector.remove()
        removed = true
      }
    })
    if (!removed) return
    rule.warn(
      result,
      ':root is only allowed in App.uvue global styles and their CSS imports.'
    )
    if (selectors.nodes.length) rule.selector = selectors.toString()
    else rule.remove()
  })
}

function transformRootSelectors(root: Root) {
  root.walkRules((rule) => {
    // 跳过 Alipay 兼容逻辑生成的 page 背景规则。
    if (!rule.source || !rule.selector.includes(':')) return
    rule.selector = selectorParser((selectors) => {
      selectors.each((selector) => {
        if (
          selector.nodes.length === 1 &&
          selector.nodes[0].type === 'pseudo' &&
          selector.nodes[0].value.toLowerCase() === ':root'
        ) {
          selector.nodes[0].replaceWith(selectorParser.tag({ value: 'page' }))
        }
      })
    }).processSync(rule.selector)
  })
}

export function filterPrefersColorScheme(root: Root, force: boolean = false) {
  if (process.env.VUE_APP_DARK_MODE !== 'true') {
    const filePath = root.source?.input.file
    if (force || (filePath && filePath.includes('@dcloudio'))) {
      root.walkAtRules((rule) => {
        if (/prefers-color-scheme\s*:\s*dark/.test(rule.params)) {
          rule.remove()
        }
      })
    }
  }
}

const baiduTags: Record<string, string> = {
  navigator: 'nav',
}

function rewriteBaiduTags(tag: string) {
  return baiduTags[tag] || tag
}

function rewriteUniH5Tags(tag: string) {
  if (tag === 'page') {
    return 'uni-page-body'
  }
  if (isBuiltInComponent(tag)) {
    return COMPONENT_SELECTOR_PREFIX + tag
  }
  return tag
}

function rewriteUniAppTags(tag: string) {
  if (tag === 'page') {
    return 'body'
  }
  if (isBuiltInComponent(tag)) {
    return COMPONENT_SELECTOR_PREFIX + tag
  }
  return tag
}

const transforms: Record<string, RewriteTag | undefined> = {
  h5: rewriteUniH5Tags,
  app: rewriteUniAppTags,
  'app-harmony': rewriteUniAppTags,
  'mp-baidu': rewriteBaiduTags,
}

const uniapp = (opts?: UniAppCssProcessorOptions) => {
  const platform = process.env.UNI_PLATFORM
  const { unit, unitRatio, unitPrecision } = extend(
    {},
    isUniAppXWebVapor() ? defaultWebVaporRpx2Unit : defaultRpx2Unit,
    opts
  )
  const rpx2unit = createRpx2Unit(unit, unitRatio, unitPrecision)
  return {
    postcssPlugin: 'uni-app',
    prepare() {
      return {
        OnceExit(root, { result }) {
          let builtinVariables: Root | undefined
          root.walkDecls(walkDecls(rpx2unit))
          const rewriteTag = transforms[platform]
          const isUniAppXMpWeixin =
            process.env.UNI_APP_X === 'true' && platform === 'mp-weixin'
          if (
            process.env.UNI_APP_X === 'true' &&
            (platform === 'h5' ||
              platform === 'web' ||
              platform?.startsWith('mp-'))
          ) {
            validateRootSelectors(root, result)
            const { query } = parseVueRequest(result.opts.from || '')
            if (
              query.componentType === 'app' &&
              query.index === 0 &&
              (isUniAppXWebVapor() || platform?.startsWith('mp-'))
            ) {
              // 各 style 块独立编译，仅根据 App 首个块及其本地导入裁剪并注入内置变量。
              // 后续块按 CSS 层叠覆盖，不参与裁剪，避免引入跨块收集与重编译依赖。
              builtinVariables = createUniCSSVariables(
                opts?.transformRoot
                  ? isUniAppXMpWeixin
                    ? UNI_MP_WEIXIN_PAGE_SELECTOR
                    : 'page'
                  : ':root',
                root
              )
              if (
                opts?.transformRoot &&
                (platform === 'mp-weixin' || platform === 'mp-alipay')
              ) {
                builtinVariables.append(createUniCSSPageColor())
              }
            }
          }
          filterPrefersColorScheme(root)
          adaptAlipayPageBackground(root)
          if (opts?.transformRoot) {
            transformRootSelectors(root)
          }
          if (isUniAppXMpWeixin) {
            addRootPortalRules(root)
          }
          if (rewriteTag) {
            root.walkRules(
              walkRules({
                rewriteTag,
                vapor: isUniAppXWebVapor(),
              })
            )
          }
          if (builtinVariables) {
            // 保留 @import、@charset、@layer 顺序声明等头部语句的位置。
            // Web 的远程 @import 原样保留，由浏览器加载，不参与内置变量裁剪。
            // 内置声明位于该导入之后，远程同名声明的覆盖顺序不在本次优化范围内。
            const firstRule = root.nodes.find(
              (node) =>
                node.type === 'rule' || (node.type === 'atrule' && node.nodes)
            )
            if (firstRule) root.insertBefore(firstRule, builtinVariables)
            else root.append(builtinVariables)
          }
        },
      }
    },
  } as Plugin
}
uniapp.postcss = true
export default uniapp
