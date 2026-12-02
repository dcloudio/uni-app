import postcss, {
  type AtRule,
  type Container,
  type Declaration,
  type Root,
  type Rule,
} from 'postcss'
import selectorParser from 'postcss-selector-parser'
import {
  INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_CLASS_LAYER,
  INPUT_PLACEHOLDER_CLASS_PREFIX,
  INPUT_PLACEHOLDER_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_LAYER_ORDER,
  INPUT_PLACEHOLDER_LEGACY_CONDITION,
  type InputPlaceholderClassNames,
  isInputPlaceholderStyleProperty,
} from '@dcloudio/uni-shared'

const inputGuard = selectorParser().astSync(':where([uni-input])').first!.first!
const legacyInputGuard = selectorParser().astSync('[uni-input]').first!.first!
const neverMatches = selectorParser().astSync(':not(*)').first!.first!
const rootStatePseudos = new Set([':hover', ':active', ':focus-within'])
const inputLayers = new Set([
  INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_CLASS_LAYER,
  INPUT_PLACEHOLDER_IMPORTANT_LAYER,
  INPUT_PLACEHOLDER_LAYER_ORDER,
])
const generatedModernLayers = new WeakMap<Root['raws'], Set<AtRule>>()
const legacyPlaceholderRE =
  /(?:::{0,1}-(?:moz|ms-input)|::-webkit-input)-placeholder(?:\s*\))?\s*$/

function resolveNestedSelector(selector: string, parent: string) {
  const parents = selectorParser().astSync(parent).nodes
  const [first] = parents
  const compound =
    parents.length === 1 &&
    first.nodes.length > 0 &&
    first.nodes.every((node) => node.type !== 'combinator')
  const nested = selectorParser().astSync(selector)
  nested.each((item) => {
    let explicit = false
    item.walkNesting(() => {
      explicit = true
      return false
    })
    if (item.first?.type === 'combinator' || !explicit) {
      if (item.first?.type !== 'combinator') {
        item.prepend(selectorParser.combinator({ value: ' ' }))
      }
      item.prepend(selectorParser.nesting({ value: '&' }))
    }
    item.walkNesting((node) => {
      // 复杂父选择器和列表必须整体匹配，列表沿用最大选择器权重。
      if (!compound) {
        node.replaceWith(
          selectorParser.pseudo({
            value: ':is',
            nodes: parents.map((parent) => parent.clone()),
            spaces: { ...node.spaces },
          })
        )
        return
      }
      const replacements = first.nodes.map((node) => node.clone())
      replacements[0].spaces.before = node.spaces.before
      replacements[replacements.length - 1].spaces.after = node.spaces.after
      node.replaceWith(...replacements)
    })
  })
  return nested.toString()
}

function appendSelectorNode(
  selector: selectorParser.Selector,
  node: selectorParser.Selector['nodes'][number]
) {
  node.spaces.after = selector.last.spaces.after
  selector.last.spaces.after = ''
  selector.append(node)
}

function isDiv(node: selectorParser.Node) {
  return (
    node.type === 'tag' &&
    node.namespace === undefined &&
    node.value.toLowerCase() === 'div'
  )
}

function isScopedAttribute(node: selectorParser.Node) {
  return node.type === 'attribute' && node.attribute.startsWith('data-v-')
}

function lastCombinator(nodes: selectorParser.Node[]) {
  let index = nodes.length - 1
  while (index >= 0 && nodes[index].type !== 'combinator') index--
  return index
}

function hasTargetClass(
  nodes: selectorParser.Node[],
  nested: boolean,
  classes: InputPlaceholderClassNames
): boolean {
  return nodes.some(
    (node) =>
      (node.type === 'class' && classes.has(node.value)) ||
      (nested &&
        node.type === 'pseudo' &&
        node.value.toLowerCase() === ':is' &&
        node.nodes.some((item) =>
          hasTargetClass(
            item.nodes.slice(lastCombinator(item.nodes) + 1),
            nested,
            classes
          )
        ))
  )
}

function mapTargetClasses(
  nodes: selectorParser.Node[],
  nested: boolean,
  classes: InputPlaceholderClassNames,
  requireTarget: boolean
) {
  let found = false
  const nestedTargets = requireTarget
    ? nodes.filter((node) => hasTargetClass([node], nested, classes))
    : []
  if (requireTarget && !nestedTargets.length) return false
  for (const node of nodes) {
    if (node.type === 'class') {
      node.value = INPUT_PLACEHOLDER_CLASS_PREFIX + node.value
      found = true
    } else if (node.type === 'tag' && isDiv(node)) {
      node.value = 'input'
    } else if (
      nested &&
      node.type === 'pseudo' &&
      node.value.toLowerCase() === ':is'
    ) {
      let matches = false
      for (const item of node.nodes) {
        if (!item.nodes.length) continue
        const start = lastCombinator(item.nodes)
        if (
          mapTargetClasses(
            item.nodes.slice(start + 1),
            nested,
            classes,
            nestedTargets.length === 1 && nestedTargets[0] === node
          )
        ) {
          matches = true
        } else {
          // 未匹配的分支仍贡献父级列表的权重。
          appendSelectorNode(item, neverMatches.clone())
        }
      }
      if (!matches) return false
      found = true
    } else if (
      node.type !== 'comment' &&
      node.type !== 'universal' &&
      !isScopedAttribute(node)
    ) {
      return false
    }
  }
  return found
}

function mergeInputRootCondition(
  item: selectorParser.Selector,
  start: number,
  legacy: boolean,
  nested: boolean
) {
  if (start < 0) return
  const nodes = item.nodes
  let ancestorStart = start - 1
  while (ancestorStart >= 0 && nodes[ancestorStart].type !== 'combinator')
    ancestorStart--
  const ancestor = nodes.slice(ancestorStart + 1, start)
  // 后代条件可以匹配真实祖先，也可以匹配旧 Input 根的 ID、类或属性。
  if (
    !ancestor.every(
      (node) =>
        node.type === 'class' ||
        node.type === 'id' ||
        node.type === 'attribute' ||
        (node.type === 'tag' &&
          node.value === 'input' &&
          node.namespace === undefined) ||
        (node.type === 'pseudo' &&
          (rootStatePseudos.has(node.value.toLowerCase()) ||
            (nested && node.value.toLowerCase() === ':is') ||
            node.toString().trim() === ':where([uni-input])'))
    )
  )
    return

  const merged = item.clone()
  merged.nodes
    .slice(ancestorStart + 1, start + 1)
    .forEach((node) => node.remove())
  if (legacy) {
    // 旧浏览器也可能缺少 :is()。将匹配同一根节点的条件并入末端选择器。
    for (const node of ancestor) {
      if (node.type === 'tag') {
        const target = merged.nodes[ancestorStart + 1]
        if (target.type === 'universal') target.replaceWith(node.clone())
        else if (target.type !== 'tag')
          merged.insertBefore(target, node.clone())
      } else if (node.toString().trim() !== ':where([uni-input])') {
        const condition = node.clone()
        condition.spaces.before = ''
        appendSelectorNode(merged, condition)
      }
    }
    return merged
  }
  const condition = selectorParser.selector({
    value: '',
    nodes: ancestor.map((node) => node.clone()),
  })
  appendSelectorNode(
    merged,
    selectorParser.pseudo({ value: ':is', nodes: [condition] })
  )
  return merged
}

function expandLegacySelectorGroups(selector: selectorParser.Selector) {
  let result = [selector]
  for (let index = selector.nodes.length - 1; index >= 0; index--) {
    const group = selector.nodes[index]
    if (group.type !== 'pseudo' || group.value.toLowerCase() !== ':is') continue
    const alternatives = group.nodes.filter(
      (item) =>
        item.nodes.length &&
        !item.nodes.some((node) => node.toString().trim() === ':not(*)')
    )
    // 展开简单父级列表，同时限制组合数量，避免成倍增加规则体积。
    if (
      !alternatives.length ||
      alternatives.some((item) =>
        item.nodes.some((node) =>
          ['combinator', 'tag', 'universal'].includes(node.type)
        )
      ) ||
      result.length * alternatives.length > 32
    ) {
      continue
    }
    result = result.flatMap((item) =>
      alternatives.map((alternative) => {
        const expanded = item.clone()
        const replacements = alternative.nodes.map((node) => node.clone())
        const original = expanded.nodes[index]
        replacements[0].spaces.before = original.spaces.before
        replacements[replacements.length - 1].spaces.after =
          original.spaces.after
        original.replaceWith(...replacements)
        return expanded
      })
    )
  }
  return result
}

function placeholderSelector(
  result: selectorParser.Root,
  legacy: boolean,
  nested: boolean,
  classes: InputPlaceholderClassNames
) {
  const collapsed: selectorParser.Selector[] = []
  result.each((item) => {
    const nodes = item.nodes
    const start = lastCombinator(nodes)
    // 旧占位节点的直接父级和同级节点已经移除，保留原规则供其他元素使用。
    if (
      (start >= 0 && nodes[start].toString().trim()) ||
      !mapTargetClasses(nodes.slice(start + 1), nested, classes, true)
    ) {
      item.remove()
      return
    }
    appendSelectorNode(item, (legacy ? legacyInputGuard : inputGuard).clone())
    const merged = mergeInputRootCondition(item, start, legacy, nested)
    if (merged) collapsed.push(merged)
  })
  collapsed.forEach((selector) => result.append(selector))
  result.each((item) => {
    appendSelectorNode(item, selectorParser.pseudo({ value: '::placeholder' }))
  })
  if (legacy && nested) {
    const selectors = result.nodes.flatMap(expandLegacySelectorGroups)
    result.removeAll()
    selectors.forEach((selector) => result.append(selector))
  }
  return result.toString()
}

function copyAtRule({ name, params, raws, source }: AtRule) {
  // clone({ nodes: [] }) 仍会先深拷贝整棵子树。
  const copiedRaws = { ...raws }
  if (raws.params) copiedRaws.params = { ...raws.params }
  return postcss.atRule({ name, params, raws: copiedRaws, source })
}

// 支持层叠层的浏览器已支持标准 ::placeholder，旧语法由独立的回退层生成。
export function markModernPlaceholderLayer(node: AtRule) {
  const key = node.root().raws
  let layers = generatedModernLayers.get(key)
  if (!layers) generatedModernLayers.set(key, (layers = new Set()))
  layers.add(node)
}

export function ensureInputPlaceholderLayerOrder(root: Root) {
  // @import 与 @namespace 之间插入层声明会使后续 @namespace 失效。
  const firstStyle = root.nodes.find(
    (node) =>
      node.type !== 'comment' &&
      !(
        node.type === 'atrule' &&
        /^(?:charset|import|namespace)$/i.test(node.name)
      )
  )!
  if (
    firstStyle.type !== 'atrule' ||
    firstStyle.name !== 'layer' ||
    firstStyle.params !== INPUT_PLACEHOLDER_LAYER_ORDER ||
    firstStyle.nodes
  ) {
    root.insertBefore(
      firstStyle,
      postcss.atRule({ name: 'layer', params: INPUT_PLACEHOLDER_LAYER_ORDER })
    )
  }
}

export function removeRedundantPlaceholderPrefixes(root: Root) {
  for (const node of generatedModernLayers.get(root.raws) || []) {
    node.walkRules(legacyPlaceholderRE, (rule) => {
      if (
        rule.selectors.every((selector) => legacyPlaceholderRE.test(selector))
      ) {
        rule.remove()
      }
    })
  }
}

type PlaceholderTier = 'normal' | 'important' | 'legacy'

interface PlaceholderTarget {
  tier: PlaceholderTier
  node: Container
}

interface PlaceholderRule {
  rule: Rule
  selector: string
  nested: boolean
  modern?: string
  legacy?: string
}

export function transformVaporInputStyles(
  root: Root,
  classes: InputPlaceholderClassNames,
  candidates: ReadonlySet<AtRule | Rule>,
  isFrameworkStyle: (rule: Rule) => boolean,
  generatedClassContainers?: ReadonlySet<AtRule>
) {
  if (!candidates.size) {
    generatedClassContainers?.forEach((node) => node.remove())
    return
  }

  // 候选节点按源码顺序收集。只访问这些节点及其祖先。
  const paths = new Map<Container, Set<AtRule | Rule>>()
  for (let child of candidates) {
    while (child.parent) {
      const parent = child.parent
      let children = paths.get(parent)
      if (!children) paths.set(parent, (children = new Set()))
      if (children.has(child)) break
      children.add(child)
      if (parent.type === 'root') break
      child = parent
    }
  }
  const outputs = (
    [
      ['normal', INPUT_PLACEHOLDER_CLASS_LAYER],
      ['important', INPUT_PLACEHOLDER_CLASS_IMPORTANT_LAYER],
      ['legacy', INPUT_PLACEHOLDER_LEGACY_CONDITION],
    ] as const
  ).map(([tier, params]) => ({
    tier,
    node: postcss.atRule({
      name: tier === 'legacy' ? 'supports' : 'layer',
      params,
      raws: { before: '\n', between: ' ', after: '\n' },
    }),
  }))
  const emittedRules = { normal: 0, important: 0, legacy: 0 }

  function emitDeclarations(
    context: PlaceholderRule,
    declarations: [Declaration, string][],
    targets: PlaceholderTarget[]
  ) {
    context.modern ??= placeholderSelector(
      selectorParser().astSync(context.selector),
      false,
      context.nested,
      classes
    )
    if (!context.modern) return
    const { rule } = context
    for (const { tier, node } of targets) {
      const legacy = tier === 'legacy'
      const items = legacy
        ? declarations
        : declarations.filter(
            ([decl]) => !!decl.important === (tier === 'important')
          )
      if (!items.length) continue
      const selector = legacy
        ? (context.legacy ??= placeholderSelector(
            selectorParser().astSync(context.selector),
            true,
            context.nested,
            classes
          ))
        : context.modern
      if (!selector) continue
      node.append(
        postcss
          .rule({
            selector,
            raws: { ...rule.raws, before: '\n' },
            source: rule.source,
          })
          .append(
            items.map(([declaration, prop]) => declaration.clone({ prop }))
          )
      )
      emittedRules[tier]++
    }
  }

  function visit(
    source: Container,
    targets: PlaceholderTarget[],
    context?: PlaceholderRule
  ) {
    let declarations: [Declaration, string][] = []
    const canMatchClass = !!context && candidates.has(context.rule)
    const children = paths.get(source)
    // 声明可以与子规则交错，按出现顺序输出每批同一选择器的声明。
    function flush() {
      if (!context || !declarations.length) return
      emitDeclarations(context, declarations, targets)
      declarations = []
    }

    for (const node of (canMatchClass ? source.nodes : children) || []) {
      if (node.type === 'decl' && canMatchClass) {
        const prop = node.prop.startsWith('--')
          ? node.prop
          : node.prop.toLowerCase()
        if (isInputPlaceholderStyleProperty(prop))
          declarations.push([node, prop])
      } else if (
        node.type === 'rule' &&
        children?.has(node) &&
        !isFrameworkStyle(node)
      ) {
        flush()
        visit(node, targets, {
          rule: node,
          nested: !!context,
          selector: context
            ? resolveNestedSelector(node.selector, context.selector)
            : node.selector,
        })
      } else if (node.type === 'atrule') {
        const layer = node.name.toLowerCase() === 'layer'
        if (
          (layer && inputLayers.has(node.params)) ||
          /(?:^|-)keyframes$/i.test(node.name)
        )
          continue
        flush()
        const nestedTargets = targets
          .filter(({ tier }) => !layer || tier !== 'legacy')
          .map(({ tier, node: parent }) => ({
            tier,
            node: copyAtRule(node),
            parent,
            rulesBeforeLayer: emittedRules[tier],
          }))
        if (node.nodes) visit(node, nestedTargets, context)
        for (const {
          tier,
          node: copy,
          parent,
          rulesBeforeLayer,
        } of nestedTargets) {
          // 匿名层有独立身份。只在其中有占位规则时按原位置创建它。
          if (layer && !node.params && emittedRules[tier] === rulesBeforeLayer)
            continue
          // 没有占位规则时，只保留首次出现的层序声明。
          if (copy.nodes?.length || (layer && candidates.has(node))) {
            if (layer && node.nodes && !copy.nodes) copy.nodes = []
            if (layer && !node.nodes) parent.raws.semicolon = true
            copy.raws.before = '\n'
            parent.append(copy)
          }
        }
      }
    }
    flush()
  }
  visit(root, outputs)
  const previous = new Set(generatedClassContainers)
  const generated = outputs.filter(({ node }) => node.nodes?.length)
  if (generated.length) {
    ensureInputPlaceholderLayerOrder(root)
    for (const { tier, node } of generated) {
      const original = [...previous].find((rule) => rule.params === node.params)
      if (original) {
        original.replaceWith(node)
        previous.delete(original)
      } else {
        root.append(node)
      }
      if (tier !== 'legacy') markModernPlaceholderLayer(node)
    }
  }
  for (const node of previous) node.remove()
}
