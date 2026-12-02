import fs from 'node:fs'
import path from 'node:path'
import {
  type ElementNode,
  ElementTypes,
  type ExpressionNode,
  NodeTypes,
  type SimpleExpressionNode,
  type TemplateChildNode,
  extractIdentifiers,
  findDir,
  isSimpleIdentifier,
} from '@vue/compiler-core'
import {
  type SFCStyleBlock,
  invalidateTypeCache,
  parse,
} from '@vue/compiler-sfc'
import {
  EXTNAME_VUE_RE,
  cleanUrl,
  matchEasycom,
  normalizePath,
  parseVueRequest,
  preHtml,
} from '@dcloudio/uni-cli-shared'
import {
  type HmrContext,
  type ModuleNode,
  type Plugin,
  type ResolvedConfig,
  type ViteDevServer,
  isCSSRequest,
} from 'vite'
import {
  type InputPlaceholderCompilerOptions,
  createInputPlaceholderBindings,
  staticName,
} from './inputPlaceholderBindings'

const placeholderBinding = /placeholder-class|placeholderClass/
const inputPropsBinding =
  /<(?:v-uni-)?input(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*\sv-bind\s*=/
const inputTag = /<(?:v-uni-)?input(?=[\s/>])/
const inputTemplateRoot =
  /<template(?:\s[^>]*?)?>\s*(?:<!--[\s\S]*?-->\s*)*<(?:v-uni-)?input(?=[\s/>])/
const conditionalTemplateRoot =
  /<template(?:\s[^>]*?)?>\s*(?:<!--[\s\S]*?-->\s*)*<[^\s/<>]+(?:[^"'<>]|"[^"]*"|'[^']*')*\sv-if\s*=/
const alternateInputRoot =
  /<(?:v-uni-)?input(?=[\s/>])(?:[^"'<>]|"[^"]*"|'[^']*')*\sv-else(?:-if)?(?=[\s=/>])/
const defaultPlaceholderClass = 'input-placeholder'
const styleRevisionKey = 'uniInputPlaceholderRevision'
const ignoredDirectories = new Set([
  '.git',
  'dist',
  'node_modules',
  'unpackage',
])

function styleModuleId(id: string) {
  // Vite 传给 PostCSS 的 from 省略 direct，保留 scoped/index 等样式模块参数。
  return normalizePath(id)
    .replace(/(\?|&)direct=?(?:&|$)/, '$1')
    .replace(/[?&]$/, '')
}

type PlaceholderAttribute = 'placeholderClass' | 'placeholder-class'
type RawPlaceholderBinding = PlaceholderAttribute | '$attrs'

const placeholderAttributeOrders = [
  ['placeholderClass'],
  ['placeholder-class'],
  ['placeholderClass', 'placeholder-class'],
  ['placeholder-class', 'placeholderClass'],
] as const

function isPlaceholderClass(name?: string): name is PlaceholderAttribute {
  return name === 'placeholder-class' || name === 'placeholderClass'
}

function placeholderAttributeBit(order: number, key: PlaceholderAttribute) {
  return 1 << (order * 2 + Number(key === 'placeholder-class'))
}

function getForwardedAttrsMask(bindings: readonly RawPlaceholderBinding[]) {
  let mask = 0
  for (const [order, keys] of placeholderAttributeOrders.entries()) {
    // Vapor 先以原始键合并，再按首次插入顺序转换键名。最后一个键胜出。
    const fromAttrs = new Map<PlaceholderAttribute, boolean>()
    for (const binding of bindings) {
      if (binding === '$attrs') {
        for (const key of keys) fromAttrs.set(key, true)
      } else {
        fromAttrs.set(binding, false)
      }
    }
    const last = [...fromAttrs.keys()].at(-1)
    if (last && fromAttrs.get(last)) {
      mask |= placeholderAttributeBit(order, last)
    }
  }
  return mask
}

function addClasses(classes: Set<string>, value: string) {
  for (const token of value.split(/\s+/)) {
    const name = token.replace(/^\^+/, '')
    if (name && name !== defaultPlaceholderClass) classes.add(name)
  }
}

type Expression = Exclude<SimpleExpressionNode['ast'], false | null | undefined>

function expressionOf(node?: ExpressionNode): Expression | undefined {
  if (node?.type !== NodeTypes.SIMPLE_EXPRESSION || node.ast === false) return
  if (node.ast) return node.ast
  if (isSimpleIdentifier(node.content)) {
    return { type: 'Identifier', name: node.content }
  }
}

function collectBoundClasses(
  expression: Expression,
  classes: Set<string>,
  getConstant: ReturnType<typeof createInputPlaceholderBindings>['getConstant'],
  locals?: ReadonlySet<string>,
  isForwardedBinding?: (expression: Expression) => boolean
) {
  let visiting: Set<string> | undefined
  let forwards = false

  function collect(value: Expression, fromTemplate: boolean) {
    if (fromTemplate && !forwards && isForwardedBinding) {
      const reference =
        value.type === 'MemberExpression' ||
        value.type === 'OptionalMemberExpression'
          ? value.object
          : value
      if (reference.type === 'Identifier' && !locals?.has(reference.name)) {
        forwards = isForwardedBinding(value)
      }
    }
    switch (value.type) {
      case 'StringLiteral':
        addClasses(classes, value.value)
        break
      case 'TemplateLiteral':
        if (!value.expressions.length) {
          addClasses(classes, value.quasis[0].value.cooked ?? '')
        }
        break
      case 'ConditionalExpression':
        collect(value.consequent, fromTemplate)
        collect(value.alternate, fromTemplate)
        break
      case 'LogicalExpression':
        // && 的左侧只有在结果为假值时才会返回，不能提供类名。
        if (value.operator !== '&&') collect(value.left, fromTemplate)
        collect(value.right, fromTemplate)
        break
      case 'TSAsExpression':
      case 'TSNonNullExpression':
        collect(value.expression, fromTemplate)
        break
      case 'Identifier': {
        const { name } = value
        if ((fromTemplate && locals?.has(name)) || visiting?.has(name)) break
        const init = getConstant(name)
        if (!init) break
        const active = (visiting ??= new Set())
        active.add(name)
        // 常量初始化式使用脚本作用域，不受模板局部变量影响。
        if (Array.isArray(init)) {
          for (const value of init) collect(value, false)
        } else {
          collect(init, false)
        }
        active.delete(name)
        break
      }
    }
  }

  collect(expression, true)
  return forwards
}

function withLocals(
  locals: ReadonlySet<string> | undefined,
  node: ExpressionNode | undefined
) {
  const expression = expressionOf(node)
  if (!expression) return locals
  const names = new Set(locals)
  const params =
    expression.type === 'ArrowFunctionExpression'
      ? expression.params
      : [expression]
  for (const param of params) {
    for (const identifier of extractIdentifiers(param))
      names.add(identifier.name)
  }
  return names
}

function resolveComponentFile(root: string, file: string, source: string) {
  if (!EXTNAME_VUE_RE.test(source)) return
  if (source.startsWith('@/') || source.startsWith('~@/')) {
    return path.resolve(root, source.slice(source.indexOf('/') + 1))
  }
  if (source.startsWith('./') || source.startsWith('../')) {
    return path.resolve(path.dirname(file), source)
  }
  if (path.isAbsolute(source)) return path.resolve(source)
}

function resolveEasycomSource(tag: string) {
  try {
    return matchEasycom(tag)
  } catch {
    // 组件兼容性问题由实际引用它的模板编译流程报告。
  }
}

interface PlaceholderSources {
  classes: Set<string>
  forwards: boolean
  forwardedComponents?: Set<string>
  forwardedAttrsComponents?: Set<string>
  calls: Map<string, Set<string>>
  attrsForwarding?: number
  // 这里只补充 calls 中对应调用的原始属性键条件。
  attrsCalls?: Map<string, Map<number, Set<string>>>
  typeDependencies?: { files: Set<string>; failed: boolean }
}

function getBranchRoots(children: TemplateChildNode[]): ElementNode[] {
  let acceptsElse: boolean | undefined
  const roots: ElementNode[] = []
  for (const child of children) {
    if (
      child.type === NodeTypes.COMMENT ||
      (child.type === NodeTypes.TEXT && !child.content.trim())
    ) {
      continue
    }
    if (child.type !== NodeTypes.ELEMENT) return []
    const branch = findDir(child, /^(?:if|else-if|else)$/, true)?.name
    if (acceptsElse === undefined) {
      if (branch && branch !== 'if') return []
    } else if (!acceptsElse || (branch !== 'else-if' && branch !== 'else')) {
      return []
    }
    // 互斥分支共用一个渲染根，只有自身为单根的分支才能接收 attrs。
    acceptsElse = branch === 'if' || branch === 'else-if'
    if (findDir(child, 'for', true)) continue
    if (branch && child.tagType === ElementTypes.TEMPLATE) {
      for (const root of getBranchRoots(child.children)) roots.push(root)
    } else {
      roots.push(child)
    }
  }
  return roots
}

function isInputTag(tag: string) {
  return tag === 'input' || tag === 'v-uni-input'
}

function preservesPlaceholderKeys(node: ElementNode) {
  return node.props.every((prop) => {
    if (prop.type === NodeTypes.ATTRIBUTE) return !isPlaceholderClass(prop.name)
    if (prop.name !== 'bind') return true
    if (prop.arg) {
      return (
        prop.arg.type === NodeTypes.SIMPLE_EXPRESSION &&
        prop.arg.isStatic &&
        !isPlaceholderClass(prop.arg.content)
      )
    }
    const value = expressionOf(prop.exp)
    if (value?.type !== 'ObjectExpression') return false
    return value.properties.every((property) => {
      if (property.type === 'SpreadElement') return false
      const name = staticName(property.key, property.computed)
      // Vapor 也会枚举原型上的属性。
      return (
        name !== undefined && name !== '__proto__' && !isPlaceholderClass(name)
      )
    })
  })
}

function readSources(
  root: string,
  file: string,
  compilerOptions?: InputPlaceholderCompilerOptions,
  inspectForwarding = false
): PlaceholderSources | undefined {
  let source: string
  try {
    source = fs.readFileSync(file, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return
    throw error
  }
  const hasBinding =
    placeholderBinding.test(source) ||
    ((source.includes('defineProps') ||
      source.includes('$attrs') ||
      source.includes('$props')) &&
      inputPropsBinding.test(source))
  if (!inspectForwarding && !hasBinding && !inputTag.test(source)) return
  const hasConditions = source.includes('#endif')
  if (hasConditions) {
    source = preHtml(source, file, { unbalanced: 'skip' })
  }
  // 无显式绑定时，只解析可能由 Input 占据单根或互斥分支根的 SFC。
  if (
    !inspectForwarding &&
    !hasBinding &&
    !inputTemplateRoot.test(source) &&
    !(
      source.includes('v-else') &&
      alternateInputRoot.test(source) &&
      conditionalTemplateRoot.test(source)
    )
  ) {
    return
  }
  const { descriptor } = parse(source, { filename: file, sourceMap: false })
  const bindings = createInputPlaceholderBindings(
    descriptor,
    hasConditions,
    compilerOptions
  )
  const classes = new Set<string>()
  const calls = new Map<string, Set<string>>()
  let forwardedComponents: Set<string> | undefined
  let forwardedAttrsComponents: Set<string> | undefined
  let propsForwardedComponents: Set<string> | undefined
  let forwardsInputProps = false
  let forwardsInputAttrs = false
  let acceptsForwardedAttrs: boolean | undefined
  let attrsCalls: PlaceholderSources['attrsCalls']
  let attrsForwarding: number | undefined
  function resolveTemplateComponent(tag: string) {
    const source = bindings.getComponentSource(tag) ?? resolveEasycomSource(tag)
    return source && resolveComponentFile(root, file, source)
  }
  function addCallClasses(component: string, names: Set<string>) {
    const existing = calls.get(component)
    if (existing) {
      for (const name of names) existing.add(name)
    } else if (names.size) {
      calls.set(component, new Set(names))
    }
  }
  function addAttrsCallClasses(
    component: string,
    rawValues: ReadonlyMap<
      PlaceholderAttribute,
      Expression | string | undefined
    >,
    singleValueNames?: Set<string>,
    locals?: ReadonlySet<string>
  ) {
    const first = rawValues.keys().next().value
    const order =
      (rawValues.size === 1 ? 0 : 2) + Number(first === 'placeholder-class')
    for (const [key, value] of rawValues) {
      if (value === undefined) continue
      const position = placeholderAttributeBit(order, key)
      let groups = attrsCalls?.get(component)
      const existing = groups?.get(position)
      const names = existing ?? singleValueNames ?? new Set<string>()
      if (singleValueNames) {
        if (existing) for (const name of singleValueNames) existing.add(name)
      } else if (typeof value === 'string') {
        addClasses(names, value)
      } else {
        collectBoundClasses(value, names, bindings.getConstant, locals)
      }
      if (names.size && !existing) {
        if (!groups)
          (attrsCalls ??= new Map()).set(component, (groups = new Map()))
        groups.set(position, names)
      }
    }
  }
  const visit = (node: TemplateChildNode, locals?: ReadonlySet<string>) => {
    if (node.type !== NodeTypes.ELEMENT) return
    const input = isInputTag(node.tag)
    const acceptsBinding = input || node.tagType === ElementTypes.COMPONENT
    let values: (Expression | string)[] | undefined
    // 后置的明确占位属性会覆盖整对象的同名字段。
    let propsBinding: string | undefined
    let slot: ExpressionNode | undefined
    let rawInputBindings: RawPlaceholderBinding[] | undefined
    let rawCallValues:
      | Map<PlaceholderAttribute, Expression | string | undefined>
      | undefined
    function addExplicitBinding(
      name: PlaceholderAttribute,
      value?: Expression | string
    ) {
      propsBinding = undefined
      if (input) (rawInputBindings ??= []).push(name)
      else (rawCallValues ??= new Map()).set(name, value)
      if (value !== undefined) (values ??= []).push(value)
    }
    for (const prop of node.props) {
      if (prop.type === NodeTypes.DIRECTIVE) {
        const loop = prop.forParseResult
        if (loop) {
          for (const alias of [loop.value, loop.key, loop.index]) {
            locals = withLocals(locals, alias)
          }
        }
        if (prop.name === 'slot') slot = prop.exp
      }
      if (!acceptsBinding) continue
      if (prop.type === NodeTypes.ATTRIBUTE) {
        if (isPlaceholderClass(prop.name)) {
          addExplicitBinding(prop.name, prop.value?.content)
        }
      } else if (prop.name === 'bind') {
        if (prop.arg) {
          if (
            prop.arg.type === NodeTypes.SIMPLE_EXPRESSION &&
            prop.arg.isStatic &&
            isPlaceholderClass(prop.arg.content)
          ) {
            addExplicitBinding(prop.arg.content, expressionOf(prop.exp))
          }
          continue
        }
        const value = expressionOf(prop.exp)
        if (!value) continue
        if (value.type === 'ObjectExpression') {
          for (const property of value.properties) {
            if (
              property.type === 'SpreadElement' &&
              property.argument.type === 'Identifier' &&
              property.argument.name === '$attrs'
            ) {
              propsBinding = '$attrs'
              if (input) (rawInputBindings ??= []).push('$attrs')
            }
            if (property.type !== 'ObjectProperty') continue
            const name = staticName(property.key, property.computed)
            if (isPlaceholderClass(name)) {
              addExplicitBinding(name, property.value)
            }
          }
        } else if (value.type === 'Identifier') {
          propsBinding = value.name
          if (input && propsBinding === '$attrs') {
            ;(rawInputBindings ??= []).push('$attrs')
          }
        }
      }
    }
    let forwardsProps = false
    let forwardsAttrs = false
    if (propsBinding && !locals?.has(propsBinding)) {
      if (propsBinding === '$attrs') {
        forwardsAttrs = acceptsForwardedAttrs ??=
          bindings.forwardsPlaceholderAttrs()
      } else {
        forwardsProps = bindings.isForwardedPlaceholderProps(propsBinding)
      }
    }
    let names: Set<string> | undefined
    if (values) {
      names = input ? classes : new Set()
      for (const value of values) {
        if (typeof value === 'string') {
          addClasses(names, value)
        } else {
          const forwarded = collectBoundClasses(
            value,
            names,
            bindings.getConstant,
            locals,
            forwardsProps ? undefined : bindings.isForwardedPlaceholderClass
          )
          forwardsProps ||= forwarded
        }
      }
    }
    if (input) {
      forwardsInputProps ||= forwardsProps
      forwardsInputAttrs ||= forwardsAttrs
      if (
        !forwardsInputProps &&
        !forwardsInputAttrs &&
        rawInputBindings?.includes('$attrs') &&
        !locals?.has('$attrs')
      ) {
        const mask = getForwardedAttrsMask(rawInputBindings)
        if (
          mask &&
          (acceptsForwardedAttrs ??= bindings.forwardsPlaceholderAttrs())
        ) {
          attrsForwarding = (attrsForwarding ?? 0) | mask
        }
      }
    } else if (names?.size || forwardsProps || forwardsAttrs) {
      const component = resolveTemplateComponent(node.tag)
      if (component) {
        if (names) addCallClasses(component, names)
        if (names?.size && rawCallValues) {
          addAttrsCallClasses(
            component,
            rawCallValues,
            values?.length === 1 && rawCallValues.size === 1
              ? names
              : undefined,
            locals
          )
        }
        if (forwardsProps || forwardsAttrs) {
          ;(forwardedComponents ??= new Set()).add(component)
        }
        if (forwardsAttrs && !rawCallValues) {
          ;(forwardedAttrsComponents ??= new Set()).add(component)
        }
        if (forwardsProps) {
          ;(propsForwardedComponents ??= new Set()).add(component)
        }
      }
    }
    const childLocals = withLocals(locals, slot)
    node.children.forEach((child) => visit(child, childLocals))
  }
  const children = descriptor.template?.ast?.children
  children?.forEach((child) => visit(child))
  // 即使调用方省略属性，透传给 Input 的默认类也需要生成规则。
  if (forwardsInputProps || propsForwardedComponents) {
    const value = bindings.getPlaceholderClassDefault()
    if (value) {
      const names = forwardsInputProps ? classes : new Set<string>()
      collectBoundClasses(value, names, bindings.getConstant)
      if (!forwardsInputProps && propsForwardedComponents) {
        for (const component of propsForwardedComponents) {
          addCallClasses(component, names)
        }
      }
    }
  }
  let forwards = forwardsInputProps || forwardsInputAttrs
  if (!forwards && children) {
    const roots = getBranchRoots(children)
    if (roots.some((node) => isInputTag(node.tag))) {
      forwards = bindings.inheritsPlaceholderClass()
    } else {
      for (const node of roots) {
        if (node.tagType !== ElementTypes.COMPONENT) continue
        const component = resolveTemplateComponent(node.tag)
        if (!component) continue
        if (!bindings.inheritsPlaceholderClass()) break
        ;(forwardedComponents ??= new Set()).add(component)
        if (preservesPlaceholderKeys(node)) {
          ;(forwardedAttrsComponents ??= new Set()).add(component)
        }
      }
    }
  }
  const typeDependencies = bindings.getTypeDependencies()
  if (typeDependencies) {
    typeDependencies.files = new Set(
      Array.from(typeDependencies.files, (file) => path.resolve(file))
    )
  }
  if (
    classes.size ||
    calls.size ||
    forwards ||
    attrsForwarding ||
    forwardedComponents ||
    typeDependencies
  ) {
    return {
      classes,
      calls,
      forwards,
      attrsCalls,
      attrsForwarding,
      forwardedComponents,
      forwardedAttrsComponents,
      typeDependencies,
    }
  }
}

type FileDependencies = Pick<ReadonlySet<string>, 'has' | 'keys'>

function sameComponents(previous?: Set<string>, next?: Set<string>) {
  if ((previous?.size || 0) !== (next?.size || 0)) return false
  for (const file of previous || []) {
    if (!next?.has(file)) return false
  }
  return true
}

function updateDependencyIndex(
  index: Map<string, Set<string>>,
  file: string,
  previous?: FileDependencies,
  next?: FileDependencies,
  onAdd?: (dependency: string) => void
) {
  let changed = false
  for (const dependency of previous?.keys() || []) {
    if (next?.has(dependency)) continue
    changed = true
    const owners = index.get(dependency)!
    owners.delete(file)
    if (!owners.size) index.delete(dependency)
  }
  for (const dependency of next?.keys() || []) {
    if (previous?.has(dependency)) continue
    changed = true
    let owners = index.get(dependency)
    if (!owners) {
      index.set(dependency, (owners = new Set()))
      onAdd?.(dependency)
    }
    owners.add(file)
  }
  return changed
}

export function createInputPlaceholderClasses(inputDir: string) {
  let root = path.resolve(inputDir)
  let compilerOptions: InputPlaceholderCompilerOptions | undefined
  const sourcesByFile = new Map<string, PlaceholderSources>()
  const requestedComponents = new Set<string>()
  const callersByComponent = new Map<string, Set<string>>()
  const forwardersByComponent = new Map<string, Set<string>>()
  const forwardsToInput = new Set<string>()
  const forwardedAttrsToInput = new Map<string, number>()
  const componentsByTypeFile = new Map<string, Set<string>>()
  const classesByFile = new Map<string, Set<string>>()
  const stylesByClass = new Map<string, Set<string>>()
  const stylesById = new Map<
    string,
    { classes: ReadonlySet<string>; revision: number }
  >()
  // 框架也会创建 Input，默认类独立于项目模板的引用。
  const counts = new Map([[defaultPlaceholderClass, 1]])
  let initialized = false
  let trackStyles = false
  let addedStyles = false
  let styleRevision = 0
  let watchTypeFile: ((file: string) => void) | undefined

  function isProjectSource(file: string) {
    const relative = path.relative(root, file)
    return (
      !path.isAbsolute(relative) &&
      relative !== '..' &&
      !relative.startsWith(`..${path.sep}`) &&
      !relative.split(path.sep).some((dir) => ignoredDirectories.has(dir))
    )
  }

  function readFileSource(file: string) {
    return readSources(
      root,
      file,
      compilerOptions,
      requestedComponents.has(file)
    )
  }

  function invalidateStyles(changed: ReadonlySet<string>) {
    const affected = new Set<string>()
    for (const name of changed) {
      for (const id of stylesByClass.get(name) || []) affected.add(id)
    }
    for (const id of affected) stylesById.get(id)!.revision = ++styleRevision
    return affected
  }

  function removeStyle(id: string, classes: ReadonlySet<string>) {
    updateDependencyIndex(stylesByClass, id, classes)
    stylesById.delete(id)
  }

  function removeStyleDependencies(file: string) {
    if (!EXTNAME_VUE_RE.test(file) && !isCSSRequest(file)) return
    const filename = normalizePath(file)
    for (const [id, { classes }] of stylesById) {
      if (cleanUrl(id) !== filename) continue
      removeStyle(id, classes)
    }
  }

  function invalidateTypeOwners(file: string) {
    const owners = componentsByTypeFile.get(file)
    if (owners) invalidateTypeCache(file)
    return owners
  }

  function updateClasses(
    file: string,
    next: Set<string> | undefined,
    changed: Set<string>
  ) {
    const previous = classesByFile.get(file)
    if (next?.size) classesByFile.set(file, next)
    else classesByFile.delete(file)

    function adjust(name: string, delta: number) {
      const oldCount = counts.get(name) || 0
      const count = oldCount + delta
      if (count) counts.set(name, count)
      else counts.delete(name)
      // 同一批次里，一个类可能从组件本身移到调用处，最终仍是候选。
      if ((!oldCount || !count) && !changed.delete(name)) {
        changed.add(name)
      }
    }

    for (const name of previous || []) {
      if (!next?.has(name)) adjust(name, -1)
    }
    for (const name of next || []) {
      if (!previous?.has(name)) adjust(name, 1)
    }
  }

  function updateForwarders(components: Set<string>, affected: Set<string>) {
    // 只重新计算转发关系变化的组件及其上游包装器。
    for (const component of components) {
      forwardersByComponent
        .get(component)
        ?.forEach((file) => components.add(file))
    }

    const reachable = new Set<string>()
    const reachableAttrs = new Map<string, number>()
    const pendingAttrs = new Set<string>()
    function addAttrs(file: string, mask: number) {
      const previous = reachableAttrs.get(file) || 0
      const next = previous | mask
      if (next === previous) return
      reachableAttrs.set(file, next)
      pendingAttrs.add(file)
    }
    for (const file of components) {
      const source = sourcesByFile.get(file)
      if (source?.forwards) {
        reachable.add(file)
      } else {
        for (const component of source?.forwardedComponents || []) {
          if (!components.has(component) && forwardsToInput.has(component)) {
            reachable.add(file)
            break
          }
        }
      }
      let mask = source?.attrsForwarding || 0
      for (const component of source?.forwardedAttrsComponents || []) {
        if (!components.has(component)) {
          mask |= forwardedAttrsToInput.get(component) || 0
        }
      }
      if (mask) addAttrs(file, mask)
    }
    // 从 Input 终点或未变的有效路径反向传播，断链的循环不会保留旧状态。
    for (const component of reachable) {
      forwardersByComponent
        .get(component)
        ?.forEach((file) => reachable.add(file))
    }
    for (const component of pendingAttrs) {
      pendingAttrs.delete(component)
      const mask = reachableAttrs.get(component)!
      for (const file of forwardersByComponent.get(component) || []) {
        // 仅原样传递的 attrs 能沿用原始键名和顺序。
        if (sourcesByFile.get(file)?.forwardedAttrsComponents?.has(component)) {
          addAttrs(file, mask)
        }
      }
    }
    for (const component of components) {
      const forwards = reachable.has(component)
      const mask = reachableAttrs.get(component) || 0
      if (
        forwardsToInput.has(component) === forwards &&
        (forwardedAttrsToInput.get(component) || 0) === mask
      ) {
        continue
      }
      if (forwards) forwardsToInput.add(component)
      else forwardsToInput.delete(component)
      if (mask) forwardedAttrsToInput.set(component, mask)
      else forwardedAttrsToInput.delete(component)
      callersByComponent.get(component)?.forEach((file) => affected.add(file))
    }
  }

  function updateSources(updates: Map<string, PlaceholderSources | undefined>) {
    const requested = new Set<string>()
    function requestFile(file: string) {
      if (
        !requestedComponents.has(file) &&
        !requested.has(file) &&
        isProjectSource(file)
      ) {
        requested.add(file)
      }
    }
    function requestTargets(source?: PlaceholderSources) {
      source?.calls.forEach((_, component) => requestFile(component))
      source?.forwardedComponents?.forEach(requestFile)
    }
    for (const source of updates.values()) requestTargets(source)
    for (const file of requested) {
      const known = updates.has(file)
        ? updates.get(file)
        : sourcesByFile.get(file)
      if (known) continue
      const source = readSources(root, file, compilerOptions, true)
      updates.set(file, source)
      requestTargets(source)
    }
    // 读取全部完成后记住请求，空结果也保留到该文件再次变化。
    for (const file of requested) requestedComponents.add(file)

    const affected = new Set<string>()
    let changedForwarders: Set<string> | undefined
    for (const [file, next] of updates) {
      const previous = sourcesByFile.get(file)
      if (!previous && !next) continue
      affected.add(file)
      const changedForwarding = updateDependencyIndex(
        forwardersByComponent,
        file,
        previous?.forwardedComponents,
        next?.forwardedComponents
      )
      if (
        changedForwarding ||
        !!previous?.forwards !== !!next?.forwards ||
        (previous?.attrsForwarding || 0) !== (next?.attrsForwarding || 0) ||
        !sameComponents(
          previous?.forwardedAttrsComponents,
          next?.forwardedAttrsComponents
        )
      ) {
        ;(changedForwarders ??= new Set()).add(file)
      }
      updateDependencyIndex(
        callersByComponent,
        file,
        previous?.calls,
        next?.calls
      )
      const oldTypes = previous?.typeDependencies?.files
      const newTypes = next?.typeDependencies
      if (newTypes?.failed) {
        // 类型文件暂时不存在时保留监听，恢复后可重新收集。
        oldTypes?.forEach((typeFile) => newTypes.files.add(typeFile))
      }
      updateDependencyIndex(
        componentsByTypeFile,
        file,
        oldTypes,
        newTypes?.files,
        watchTypeFile
      )
      if (next) sourcesByFile.set(file, next)
      else sourcesByFile.delete(file)
    }
    if (changedForwarders) updateForwarders(changedForwarders, affected)

    const changed = new Set<string>()
    for (const file of affected) {
      const source = sourcesByFile.get(file)
      let forwarded: Set<string> | undefined
      for (const [component, names] of source?.calls || []) {
        if (!forwardsToInput.has(component)) continue
        forwarded ??= new Set(source?.classes)
        names.forEach((name) => forwarded!.add(name))
      }
      for (const [component, lanes] of source?.attrsCalls || []) {
        const mask = forwardedAttrsToInput.get(component)
        if (!mask) continue
        for (const [lane, names] of lanes) {
          if (!(mask & lane)) continue
          forwarded ??= new Set(source?.classes)
          names.forEach((name) => forwarded!.add(name))
        }
      }
      updateClasses(file, forwarded ?? source?.classes, changed)
    }
    return changed
  }

  function scan(directory: string, visit: (file: string) => void) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) {
        scan(path.join(directory, entry.name), visit)
      } else if (entry.isFile() && EXTNAME_VUE_RE.test(entry.name)) {
        visit(path.join(directory, entry.name))
      }
    }
  }

  function updateStyleModules(file: string, server: ViteDevServer) {
    if (!initialized) return
    const isSfc = EXTNAME_VUE_RE.test(file)
    if (!isSfc && !componentsByTypeFile.size) return
    const source = path.resolve(file)
    const typeOwners = invalidateTypeOwners(source)
    if (!isSfc && !typeOwners) return
    const updates = new Map<string, PlaceholderSources | undefined>()
    typeOwners?.forEach((owner) => {
      updates.set(owner, readFileSource(owner))
    })
    if (isSfc && !updates.has(source) && isProjectSource(source)) {
      updates.set(source, readFileSource(source))
    }
    if (!updates.size) return

    let affected: Set<ModuleNode> | undefined
    for (const id of invalidateStyles(updateSources(updates))) {
      const matches: ModuleNode[] = []
      const modules = server.moduleGraph.getModulesByFile(cleanUrl(id))
      for (const module of modules || []) {
        if (module.id && styleModuleId(module.id) === id) {
          matches.push(module)
        }
      }
      if (!matches.length) continue
      if (matches.every((module) => !module.importers.size)) {
        const { query } = parseVueRequest(id)
        if (query.vue && query.type === 'style' && !query.src) {
          // Vue 已卸载的内联样式仍可能留在图中，后续改动也不应再请求它。
          removeStyle(id, stylesById.get(id)!.classes)
          continue
        }
      }
      affected ??= new Set()
      for (const module of matches) affected.add(module)
    }
    return affected
  }

  function buildWatchHooks() {
    let isBuildWatch = false
    let watchedFiles = new Set<string>()
    const changedFiles = new Set<string>()
    const changedTypeOwners = new Set<string>()

    return {
      configResolved(config: ResolvedConfig) {
        const options = config.plugins.find(
          (plugin) => plugin.name === 'vite:vue'
        )?.api?.options as
          | (InputPlaceholderCompilerOptions & {
              compiler?: Pick<typeof import('@vue/compiler-sfc'), 'parse'>
            })
          | undefined
        // 占位类收集与正式编译使用同一脚本语言和类型文件读取配置。
        compilerOptions = {
          script: options?.script,
          defaultScriptLang: options?.defaultScriptLang,
          autoImportVue: config.plugins.some(
            (plugin) => plugin.name === 'unplugin-auto-import'
          ),
        }
        isBuildWatch = config.command === 'build' && config.build.watch != null
        trackStyles = isBuildWatch || config.command === 'serve'
        if (!isBuildWatch) return
        // 跟随 Vite 的符号链接设置，监听索引和编译模块使用同一文件名。
        if (!config.resolve.preserveSymlinks) root = fs.realpathSync(root)
        if (options?.compiler) {
          const { compiler } = options
          options.compiler = {
            ...compiler,
            parse(source, options) {
              const result = compiler.parse(source, options)
              // SFC 源码没变时 Vue 会复用 descriptor 和关联的编译脚本。
              if (
                changedTypeOwners.size &&
                changedTypeOwners.has(path.resolve(result.descriptor.filename))
              ) {
                return { ...result, descriptor: { ...result.descriptor } }
              }
              return result
            },
          }
        }
      },
      buildStart() {
        if (!isBuildWatch || !this.meta.watchMode) return
        const files = new Set<string>()
        const updates = new Map<string, PlaceholderSources | undefined>()
        // 重新发现新增模板，只读取新增和已变动的文件。全局 CSS 会依赖这些类名。
        scan(root, (file) => {
          files.add(file)
          this.addWatchFile(file)
          if (!watchedFiles.has(file) || changedFiles.has(file)) {
            updates.set(file, readFileSource(file))
          }
        })
        for (const file of watchedFiles) {
          if (!files.has(file)) {
            updates.set(file, undefined)
            changedTypeOwners.delete(file)
          }
        }
        // 读取全部成功后再更新候选类，失败重试时仍能基于上一次状态判断 CSS 缓存。
        invalidateStyles(updateSources(updates))
        for (const typeFile of componentsByTypeFile.keys())
          this.addWatchFile(typeFile)
        watchedFiles = files
        changedFiles.clear()
        initialized = true
      },
      buildEnd(error) {
        if (error || !isBuildWatch || !this.meta.watchMode || !addedStyles)
          return
        // 生产 scoped ID 可能随源码变化，清掉构建已不再引用的旧样式入口。
        const activeStyles = new Set<string>()
        for (const id of this.getModuleIds()) {
          if (isCSSRequest(id)) activeStyles.add(styleModuleId(id))
        }
        for (const [id, { classes }] of stylesById) {
          if (!activeStyles.has(id)) removeStyle(id, classes)
        }
        addedStyles = false
      },
      watchChange(file, change?) {
        if (!isBuildWatch) return
        const source = path.resolve(file)
        if (change?.event === 'delete') removeStyleDependencies(source)
        if (EXTNAME_VUE_RE.test(source)) changedFiles.add(source)
        invalidateTypeOwners(source)?.forEach((owner) => {
          changedFiles.add(owner)
          changedTypeOwners.add(owner)
        })
      },
      transform(_code, id) {
        if (!isBuildWatch || !this.meta.watchMode) return
        if (isCSSRequest(id)) {
          const style = stylesById.get(styleModuleId(id))
          if (style) return { meta: { [styleRevisionKey]: style.revision } }
        }
        if (componentsByTypeFile.size && EXTNAME_VUE_RE.test(id)) {
          const source = sourcesByFile.get(path.resolve(id))
          // 让 Rollup 否决该 SFC 的转换缓存，虚拟脚本随主模块重新生成。
          for (const file of source?.typeDependencies?.files || []) {
            this.addWatchFile(file)
          }
        }
      },
      shouldTransformCachedModule: {
        // Vue 的缓存钩子可能先返回 false，Rollup 会据此停止调用后续钩子。
        order: 'pre',
        handler({ id, meta }) {
          if (
            isBuildWatch &&
            this.meta.watchMode &&
            isCSSRequest(id) &&
            meta[styleRevisionKey] !==
              stylesById.get(styleModuleId(id))?.revision
          ) {
            return true
          }
        },
      },
    } satisfies Pick<
      Plugin,
      | 'configResolved'
      | 'buildStart'
      | 'buildEnd'
      | 'watchChange'
      | 'transform'
      | 'shouldTransformCachedModule'
    >
  }

  return {
    getClasses(): ReadonlyMap<string, number> {
      if (!initialized) {
        // 全局样式可能先于页面模板编译，首次转换前先收集候选类名。
        const updates = new Map<string, PlaceholderSources | undefined>()
        scan(root, (file) => {
          const source = readFileSource(file)
          if (source) updates.set(file, source)
        })
        updateSources(updates)
        initialized = true
      }
      return counts
    },
    getStyleRecorder(from: string) {
      if (!trackStyles) return
      const id = styleModuleId(from)
      return (classes: ReadonlySet<string>) => {
        const previous = stylesById.get(id)
        const changed = updateDependencyIndex(
          stylesByClass,
          id,
          previous?.classes,
          classes
        )
        // 构建失败时可能仍使用旧缓存。样式依赖变化也需要推进版本。
        if (changed || !previous) {
          if (!previous) addedStyles = true
          stylesById.set(id, { classes, revision: ++styleRevision })
        }
      }
    },
    async handleHotUpdate({ file, modules, read, server }: HmrContext) {
      const affected = updateStyleModules(file, server)
      if (!affected) return
      // Vue 已更新 descriptor。将占位样式合并到本次更新，避免重复请求。
      const updated = new Set(modules)
      const filename = normalizePath(file)
      let styles: SFCStyleBlock[] | undefined
      let styleRequestChanged = false
      for (const module of affected) {
        const { id } = module
        if (id?.startsWith(filename + '?')) {
          const { query } = parseVueRequest(id)
          if (
            query.vue &&
            query.type === 'style' &&
            query.index != null &&
            !query.src
          ) {
            // 复用 Vue HMR 读取的预处理结果，按最新样式块校验旧请求。
            styles ??= parse(await read(), { filename, sourceMap: false })
              .descriptor.styles
            const style = styles[query.index]
            const lang = `lang.${style?.module ? 'module.' : ''}${
              style?.lang || 'css'
            }`
            if (
              !style ||
              style.src ||
              !!style.scoped !== Object.hasOwn(query, 'scoped') ||
              !Object.hasOwn(query, lang)
            ) {
              updated.delete(module)
              styleRequestChanged = true
              const styleId = styleModuleId(id)
              const previous = stylesById.get(styleId)
              if (previous) removeStyle(styleId, previous.classes)
              continue
            }
          }
        }
        updated.add(module)
      }
      if (styleRequestChanged) {
        // 由组件主模块重新导入新的样式请求。
        const component = server.moduleGraph.getModuleById(filename)
        if (component) updated.add(component)
      }
      return [...updated]
    },
    watch(server: ViteDevServer) {
      trackStyles = true
      watchTypeFile = (file) => server.watcher.add(file)
      for (const file of componentsByTypeFile.keys()) watchTypeFile(file)
      const hmr = server.config.server.hmr !== false
      const onFileChange = (file: string) => {
        const affected = updateStyleModules(file, server)
        if (!affected) return
        if (hmr) {
          for (const module of affected) void server.reloadModule(module)
        } else {
          // 关闭 HMR 时仍需让手动刷新读取最新样式。
          const invalidated = new Set<ModuleNode>()
          for (const module of affected) {
            server.moduleGraph.invalidateModule(module, invalidated)
          }
        }
      }
      server.watcher.on('add', onFileChange)
      if (!hmr) server.watcher.on('change', onFileChange)
      server.watcher.on('unlink', (file) => {
        removeStyleDependencies(file)
        onFileChange(file)
      })
    },
    buildWatchHooks,
  }
}
