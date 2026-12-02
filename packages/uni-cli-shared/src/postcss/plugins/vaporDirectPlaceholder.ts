import postcss, {
  type AtRule,
  type ChildNode,
  type Container,
  type Root,
  type Rule,
} from 'postcss'
import selectorParser from 'postcss-selector-parser'
import {
  INPUT_PLACEHOLDER_DIRECT_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_DIRECT_LAYER,
  INPUT_PLACEHOLDER_LAYER_ORDER,
  INPUT_PLACEHOLDER_LEGACY_CONDITION,
} from '@dcloudio/uni-shared'
import {
  ensureInputPlaceholderLayerOrder,
  markModernPlaceholderLayer,
} from './vaporInputStyles'

const inputGuard = ':where([uni-input])'
const otherGuard = ':where(:not([uni-input]))'
const guard = (selector: string) =>
  selectorParser().astSync(selector).first!.first!
const inputNode = guard(inputGuard)
const otherNode = guard(otherGuard)
const frameworkLayers = new Set(INPUT_PLACEHOLDER_LAYER_ORDER.split(', '))
const vueScopePseudos = new Set([':deep', '::v-deep', ':global', '::v-global'])
type StyleContainer = AtRule | Root | Rule

function isGeneratedRule(rule: Rule) {
  for (let parent = rule.parent; parent; parent = parent.parent) {
    if (parent.type !== 'atrule') continue
    if (
      (parent.name === 'layer' && frameworkLayers.has(parent.params)) ||
      (parent.name === 'supports' &&
        parent.params === INPUT_PLACEHOLDER_LEGACY_CONDITION)
    ) {
      return true
    }
  }
  return false
}

function placeholderTarget(node: selectorParser.Node) {
  if (node.type !== 'pseudo' || node.value.toLowerCase() !== '::placeholder') {
    return
  }
  let target: 'input' | 'shared' = 'shared'
  for (let previous = node.prev(); previous; previous = previous.prev()) {
    if (previous.type === 'combinator') break
    if (previous.type === 'tag' && previous.value.toLowerCase() !== 'input')
      return
    if (previous.type === 'pseudo') {
      const guard = previous.toString()
      if (guard === otherGuard) return
      if (guard === inputGuard) target = 'input'
    } else if (
      previous.type === 'attribute' &&
      previous.attribute === 'uni-input' &&
      previous.namespace === undefined
    ) {
      target = 'input'
    }
  }
  return target
}

function placeholderSubject(selector: selectorParser.Selector) {
  const last = selector.last
  if (
    last?.type === 'pseudo' &&
    vueScopePseudos.has(last.value) &&
    last.nodes[0]
  ) {
    // 保留 Vue 的作用域伪类，由后续 scoped 阶段决定匹配范围。
    return last.nodes[0]
  }
  return selector
}

export interface DirectPlaceholderSelectors {
  input: string
  other: string
}

export function splitDirectPlaceholderSelectors(
  rule: Rule,
  selectors: selectorParser.Root
): DirectPlaceholderSelectors | undefined {
  if (isGeneratedRule(rule)) return
  const input: string[] = []
  const other: string[] = []
  const hasNestedRules = rule.nodes.some(
    (node) => node.type === 'rule' || node.type === 'atrule'
  )
  selectors.each((item) => {
    const subject = placeholderSubject(item)
    const last = subject.last
    const target = last && placeholderTarget(last)
    if (!target) {
      other.push(item.toString())
      return
    }
    if (target === 'input') {
      input.push(item.toString())
      // 已限定到 Input 的简单规则无需生成不会命中的其他元素分支。
      if (!hasNestedRules) return
    } else {
      const guarded = item.clone()
      const guardedSubject = placeholderSubject(guarded)
      guardedSubject.insertBefore(guardedSubject.last, inputNode.clone())
      input.push(guarded.toString())
    }
    subject.insertBefore(last, otherNode.clone())
    other.push(item.toString())
  })
  if (input.length) return { input: input.join(','), other: other.join(',') }
}

function groupWithNodes(group: AtRule, nodes: ChildNode[]) {
  return postcss.atRule({
    name: group.name,
    params: group.params,
    raws: { ...group.raws },
    source: group.source,
    nodes,
  })
}

type Declarations = Record<'normal' | 'important' | 'legacy', ChildNode[]>

function splitDeclarations(source: Container): Declarations {
  const declarations: Declarations = { normal: [], important: [], legacy: [] }
  for (const node of source.nodes || []) {
    if (node.type === 'decl') {
      declarations[node.important ? 'important' : 'normal'].push(node.clone())
      declarations.legacy.push(node.clone())
    } else if (node.type === 'atrule' && node.nodes) {
      const nested = splitDeclarations(node)
      for (const kind of ['normal', 'important', 'legacy'] as const) {
        if (nested[kind].length) {
          declarations[kind].push(groupWithNodes(node, nested[kind]))
        }
      }
    }
  }
  return declarations
}

function createLayer(name: string) {
  return {
    node: postcss.atRule({ name: 'layer', params: name }),
    groups: new Map<AtRule | Rule, Container>(),
  }
}

type Layer = ReturnType<typeof createLayer>
function layerParent(source: StyleContainer, layer: Layer): Container {
  if (source.type === 'root') return layer.node
  const existing = layer.groups.get(source)
  if (existing) return existing
  const clone =
    source.type === 'rule'
      ? postcss.rule({
          selector: source.selector,
          source: source.source,
        })
      : groupWithNodes(source, [])
  layerParent(source.parent!, layer).append(clone)
  layer.groups.set(source, clone)
  return clone
}

export function transformVaporDirectPlaceholder(
  root: Root,
  candidates: readonly (AtRule | Rule)[],
  plans: ReadonlyMap<Rule, DirectPlaceholderSelectors>
) {
  const normal = createLayer(INPUT_PLACEHOLDER_DIRECT_LAYER)
  const important = createLayer(INPUT_PLACEHOLDER_DIRECT_IMPORTANT_LAYER)
  if (
    !plans.size &&
    root.nodes.some(
      (node) =>
        node.type === 'atrule' &&
        node.name === 'layer' &&
        (node.params === normal.node.params ||
          node.params === important.node.params)
    )
  )
    return

  for (const node of candidates) {
    const parent = node.parent!
    if (node.type === 'atrule') {
      // 先建立层序，再复用同一个块接收后续匹配的规则。
      for (const target of [normal, important]) {
        if (node.nodes) layerParent(node, target)
        else {
          const targetParent = layerParent(parent, target)
          targetParent.append(node.clone())
          targetParent.raws.semicolon = true
        }
      }
      continue
    }
    const plan = plans.get(node)
    if (!plan) continue
    const declarations = splitDeclarations(node)
    for (const [target, nodes] of [
      [normal, declarations.normal],
      [important, declarations.important],
    ] as const) {
      if (nodes.length) {
        layerParent(parent, target).append(
          postcss.rule({ selector: plan.input, source: node.source, nodes })
        )
      }
    }
    // 层外回退保留同组选择器，旧内核不支持 :where() 时也能应用普通分支。
    if (declarations.legacy.length) {
      node.after(
        postcss
          .atRule({
            name: 'supports',
            params: INPUT_PLACEHOLDER_LEGACY_CONDITION,
          })
          .append(
            postcss.rule({
              selector: node.selector,
              source: node.source,
              nodes: declarations.legacy,
            })
          )
      )
    }
  }
  // 生成规则时读取原祖先选择器，完成后再保留其他元素分支。
  for (const [rule, { other }] of plans) {
    if (other) rule.selector = other
    else rule.remove()
  }
  const layers = [normal.node, important.node].filter(
    (layer) => layer.nodes?.length
  )
  if (!layers.length) return
  ensureInputPlaceholderLayerOrder(root)
  root.append(...layers)
  layers.forEach(markModernPlaceholderLayer)
}
