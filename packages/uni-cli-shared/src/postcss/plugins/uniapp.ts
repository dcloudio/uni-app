import path from 'node:path'
import { extend } from '@vue/shared'
import type {
  AtRule,
  Container,
  Declaration,
  Plugin,
  Root,
  Rule,
} from 'postcss'
import selectorParser from 'postcss-selector-parser'
import {
  COMPONENT_SELECTOR_PREFIX,
  INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_CLASS_LAYER,
  INPUT_PLACEHOLDER_CLASS_PREFIX,
  INPUT_PLACEHOLDER_LAYER_ORDER,
  INPUT_PLACEHOLDER_LEGACY_CONDITION,
  type InputPlaceholderClassNames,
  createRpx2Unit,
  defaultRpx2Unit,
  isBuiltInComponent,
  isDom2WebVueComponentTag,
  isInputPlaceholderStyleProperty,
} from '@dcloudio/uni-shared'
import { BG_PROPS } from './constants'
import { adaptAlipayPageBackground } from './alipayPageBackground'
import { resolveBuiltIn } from '../../resolve'
import { isUniAppXWebVapor } from '../../x'
import { transformVaporInputStyles } from './vaporInputStyles'
import {
  type DirectPlaceholderSelectors,
  splitDirectPlaceholderSelectors,
  transformVaporDirectPlaceholder,
} from './vaporDirectPlaceholder'

export interface UniAppCssProcessorOptions {
  unit?: string // 目标单位，默认rem
  unitRatio?: number // 单位转换比例，默认10/320
  unitPrecision?: number // 单位精度，默认5
  getInputPlaceholderClasses?: () => InputPlaceholderClassNames
  getInputPlaceholderStyleRecorder?: (
    id: string
  ) => ((names: ReadonlySet<string>) => void) | undefined
}

const defaultUniAppCssProcessorOptions = extend({}, defaultRpx2Unit)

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

function rewriteVaporTag(selector: selectorParser.Tag) {
  // 显式命名空间属于原生 CSS，不将 svg|image 等当成 uni 组件。
  if (selector.namespace !== undefined) return
  let tag = selector.value.replace(/^v-uni-/, '')
  if (tag === 'cover-view') tag = 'view'
  if (tag === 'cover-image') tag = 'image'
  if (!isBuiltInComponent(tag) && !isDom2WebVueComponentTag(tag)) return

  let host = 'div'
  if (tag === 'text') host = 'span'
  else if (tag === 'image') host = 'img'
  else if (tag === 'canvas') host = 'canvas'
  else if (tag === 'input') host = 'input'
  // Button、Navigator 会使用 View 或 Text 根，切换分支后仍须匹配。
  else if (tag === 'button' || tag === 'navigator') host = ':is(div,span)'

  // 框架样式及本插件产物可能再次经过此处。统一识别紧邻的纯属性
  // :where，已有身份时只转换宿主；不推导分支、后代或否定选择器。
  const marker = `uni-${tag}`
  const next = selector.next()
  const hasMarker =
    next?.type === 'pseudo' &&
    next.value === ':where' &&
    next.nodes.length === 1 &&
    next.nodes[0].nodes.every((node) => node.type === 'attribute') &&
    next.nodes[0].nodes.some(
      (node) =>
        node.type === 'attribute' &&
        node.attribute === marker &&
        node.namespace === undefined &&
        !node.operator
    )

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

function isInLastCompound(node: selectorParser.Node) {
  for (let next = node.next(); next; next = next.next()) {
    if (next.type === 'combinator') return false
  }
  return true
}

interface NestedStyleClasses {
  names?: string[]
  blockedNames?: string[]
  parent?: Rule
  inheritsForOwnRule: boolean
}

type StyleRuleClasses = WeakMap<Rule, string[] | NestedStyleClasses>

function getParentRule(node: Rule | Declaration) {
  let parent = node.parent
  while (parent?.type === 'atrule') parent = parent.parent
  if (parent?.type === 'rule') return parent
}

function rewriteRule(
  rule: Rule,
  options: TransformOptions,
  classes?: { names: InputPlaceholderClassNames; rules: Set<Rule | AtRule> },
  styleRuleClasses?: StyleRuleClasses
) {
  const state = { body: false }
  let styleNames: string[] | undefined
  let blockedStyleNames: string[] | undefined
  let inheritsStyleClasses = false
  let inheritsOwnStyleClasses = false
  let matchesClass = false
  let inheritsClass = false
  const selectors = selectorParser((selectors) =>
    selectors.walk((selector) => {
      transform(selector, state, options)
      if (styleRuleClasses && selector.type === 'selector') {
        // 候选已命中时也要记录其他分支，伪函数内部的分支保守保留。
        const { nodes } = selector
        const start = styleNames?.length ?? 0
        let hasNesting = false
        let blocked = false
        for (let i = nodes.length - 1; i >= 0; i--) {
          const node = nodes[i]
          if (node.type === 'combinator') break
          if (node.type === 'class') (styleNames ||= []).push(node.value)
          else if (node.type === 'nesting') hasNesting = true
          else if (
            node.type === 'pseudo' &&
            selector.parent?.type === 'root' &&
            node.value.toLowerCase() !== ':is'
          ) {
            blocked = true
          }
        }
        if (blocked) {
          if (styleNames && styleNames.length > start) {
            const names = styleNames.splice(start)
            if (blockedStyleNames) blockedStyleNames.push(...names)
            else blockedStyleNames = names
          }
        } else if (hasNesting) {
          inheritsOwnStyleClasses = true
        }
        inheritsStyleClasses ||= hasNesting
      }
      if (!classes || matchesClass) return
      if (selector.type === 'class' && classes.names.has(selector.value)) {
        matchesClass = isInLastCompound(selector)
      } else if (selector.type === 'nesting') {
        inheritsClass ||= isInLastCompound(selector)
      }
    })
  ).astSync(rule.selector)
  const parent =
    inheritsStyleClasses || (!matchesClass && inheritsClass)
      ? getParentRule(rule)
      : undefined
  if (styleRuleClasses) {
    if (blockedStyleNames || (parent && inheritsStyleClasses)) {
      styleRuleClasses.set(rule, {
        names: styleNames?.length ? styleNames : undefined,
        blockedNames: blockedStyleNames,
        parent: inheritsStyleClasses ? parent : undefined,
        inheritsForOwnRule: inheritsOwnStyleClasses,
      })
    } else if (styleNames?.length) {
      styleRuleClasses.set(rule, styleNames)
    }
  }
  rule.selector = selectors.toString()
  if (state.body && !options.vapor) createBodyRule(rule)
  if (!classes) return selectors
  if (!matchesClass && inheritsClass) {
    // 只有末端的 & 可以保留父选择器中的占位类。
    matchesClass = !!parent && classes.rules.has(parent)
  }
  if (matchesClass) classes.rules.add(rule)
  return selectors
}

function recordPlaceholderStyleDependencies(
  decl: Declaration,
  styleClasses: Set<string>,
  styleRuleClasses: StyleRuleClasses
) {
  let rule = getParentRule(decl)
  if (!rule) return
  let current = styleRuleClasses.get(rule)
  if (
    !current ||
    (!Array.isArray(current) &&
      !current.names &&
      !(current.inheritsForOwnRule && current.parent))
  ) {
    return
  }
  const prop = decl.prop.startsWith('--') ? decl.prop : decl.prop.toLowerCase()
  if (!isInputPlaceholderStyleProperty(prop)) return

  let inherited = false
  while (current) {
    const names = Array.isArray(current) ? current : current.names
    if (names) {
      for (const name of names) styleClasses.add(name)
    }
    if (Array.isArray(current)) {
      styleRuleClasses.delete(rule)
      break
    }

    const parent: Rule | undefined =
      inherited || current.inheritsForOwnRule ? current.parent : undefined
    if (inherited) {
      // 末端 & 依赖父规则的候选判定，父级受伪类限制的分支也要保留。
      if (current.blockedNames) {
        for (const name of current.blockedNames) styleClasses.add(name)
      }
      styleRuleClasses.delete(rule)
    } else {
      current.names = undefined
      if (parent) current.parent = undefined
      if (!current.blockedNames && !current.parent)
        styleRuleClasses.delete(rule)
    }
    if (!parent) break
    rule = parent
    current = styleRuleClasses.get(rule)
    inherited = true
  }
}

function findGeneratedClassContainer(rule: Rule) {
  if (!rule.selector.includes(INPUT_PLACEHOLDER_CLASS_PREFIX)) return
  let parent = rule.parent
  while (parent && parent.type !== 'root' && parent.parent?.type !== 'root')
    parent = parent.parent
  if (
    parent?.type === 'atrule' &&
    ((parent.name === 'layer' &&
      (parent.params === INPUT_PLACEHOLDER_CLASS_LAYER ||
        parent.params === INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER)) ||
      (parent.name === 'supports' &&
        parent.params === INPUT_PLACEHOLDER_LEGACY_CONDITION))
  ) {
    return parent
  }
}

const frameworkInputLayers = new Set(INPUT_PLACEHOLDER_LAYER_ORDER.split(', '))

function isAuthorLayer(node: AtRule) {
  if (!node.params || node.params === INPUT_PLACEHOLDER_LAYER_ORDER)
    return false
  for (
    let layer: AtRule | Rule | Root | undefined = node;
    layer && layer.type !== 'root';
    layer = layer.parent
  ) {
    if (
      layer.type === 'atrule' &&
      layer.name.toLowerCase() === 'layer' &&
      frameworkInputLayers.has(layer.params)
    )
      return false
  }
  return true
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

function createFrameworkStyleFilter(directory?: string) {
  const sources = new Map<string, boolean>()
  return (rule: Rule) => {
    const file = rule.source?.input.file
    if (!directory || !file) return false
    const cached = sources.get(file)
    if (cached !== undefined) return cached
    // @import 展开后的规则保留各自的来源文件。
    const relative = path.relative(directory, file)
    const withinFramework =
      !path.isAbsolute(relative) &&
      relative !== '..' &&
      !relative.startsWith(`..${path.sep}`)
    sources.set(file, withinFramework)
    return withinFramework
  }
}

function transformVaporStyles(
  root: Root,
  normalizeUnits: (decl: Declaration) => void,
  classNames?: InputPlaceholderClassNames,
  frameworkStyleDir?: string,
  styleClasses?: Set<string>
) {
  const classRules = new Set<AtRule | Rule>()
  const styleRuleClasses: StyleRuleClasses | undefined = styleClasses
    ? new WeakMap()
    : undefined
  const directRules: (AtRule | Rule)[] = []
  const directPlans = new Map<Rule, DirectPlaceholderSelectors>()
  const layerOrders = new Map<Container, Set<string>>()
  const generatedClassContainers = new Set<AtRule>()
  const classes = classNames?.size
    ? { names: classNames, rules: classRules }
    : undefined
  const options = { rewriteTag: rewriteUniH5Tags, vapor: true }
  const isFrameworkStyle = createFrameworkStyleFilter(frameworkStyleDir)
  // 单次遍历保留规则和业务层声明的源码顺序。
  root.walk((node) => {
    if (node.type === 'decl') {
      normalizeUnits(node)
      if (styleClasses && styleRuleClasses) {
        recordPlaceholderStyleDependencies(node, styleClasses, styleRuleClasses)
      }
    } else if (node.type === 'rule') {
      const hasPlaceholder = /::placeholder/i.test(node.selector)
      const generated = hasPlaceholder
        ? findGeneratedClassContainer(node)
        : undefined
      const framework =
        !generated && (hasPlaceholder || styleClasses) && isFrameworkStyle(node)
      const selectors = rewriteRule(
        node,
        options,
        classes,
        generated || framework ? undefined : styleRuleClasses
      )
      if (!hasPlaceholder) return
      if (generated) {
        generatedClassContainers.add(generated)
      } else if (!framework) {
        // 原选择器已存入规则，供旧内核回退和嵌套规则使用。
        const plan = splitDirectPlaceholderSelectors(node, selectors)
        if (plan) {
          directRules.push(node)
          directPlans.set(node, plan)
        }
      }
    } else if (node.type === 'atrule' && node.name.toLowerCase() === 'layer') {
      if (
        node.parent?.type === 'root' &&
        node.nodes &&
        (node.params === INPUT_PLACEHOLDER_CLASS_LAYER ||
          node.params === INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER)
      ) {
        generatedClassContainers.add(node)
      } else if (isAuthorLayer(node)) {
        // 同一父容器内只镜像首次声明，保留不同条件和匿名层各自的层序。
        const parent = node.parent!
        let orders = layerOrders.get(parent)
        if (!orders) layerOrders.set(parent, (orders = new Set()))
        if (orders.has(node.params)) return
        orders.add(node.params)
        if (classes) classRules.add(node)
        directRules.push(node)
      }
    }
  })
  const convertClasses =
    classNames && (classRules.size > 0 || generatedClassContainers.size > 0)
  if (!convertClasses && !directRules.length) return

  if (convertClasses) {
    transformVaporInputStyles(
      root,
      classNames,
      classRules,
      isFrameworkStyle,
      generatedClassContainers
    )
  }
  if (directRules.length) {
    transformVaporDirectPlaceholder(root, directRules, directPlans)
  }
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
  const vapor = isUniAppXWebVapor()
  let h5StyleDir: string | undefined
  if (vapor) {
    try {
      const packageFile = resolveBuiltIn('@dcloudio/uni-h5/package.json')
      h5StyleDir = path.join(path.dirname(packageFile), 'style')
    } catch {
      // 单独使用 PostCSS 插件时可能没有安装 H5 运行时。
    }
  }
  const { unit, unitRatio, unitPrecision } = extend(
    {},
    defaultUniAppCssProcessorOptions,
    opts
  )
  const normalizeUnits = walkDecls(
    createRpx2Unit(unit, unitRatio, unitPrecision)
  )
  const rewriteTag = transforms[platform]
  const rewriteOptions = rewriteTag && { rewriteTag }
  return {
    postcssPlugin: 'uni-app',
    prepare() {
      return {
        OnceExit(root, { result }) {
          filterPrefersColorScheme(root)
          if (vapor) {
            const { from } = result.opts
            const record = from
              ? opts?.getInputPlaceholderStyleRecorder?.(from)
              : undefined
            const styleClasses = record ? new Set<string>() : undefined
            transformVaporStyles(
              root,
              normalizeUnits,
              opts?.getInputPlaceholderClasses?.(),
              h5StyleDir,
              styleClasses
            )
            if (styleClasses) record?.(styleClasses)
            return
          }
          root.walkDecls(normalizeUnits)
          adaptAlipayPageBackground(root)
          if (rewriteOptions)
            root.walkRules((rule) => {
              rewriteRule(rule, rewriteOptions)
            })
        },
      }
    },
  } as Plugin
}
uniapp.postcss = true
export default uniapp
