import { type NodePath, parseSync, types as t, traverse } from '@babel/core'
import generate from '@babel/generator'

// component-vapor 在 setup 中只展开一次渲染函数。根节点的 JS 条件可能直接返回
// null 或 false，导致 Vapor 拿不到 Block，后续条件变化也无法更新。
// TODO: vue-jsx 能将根部条件编译为响应式分支后，复查并移除此校验。
function checkComponentRoot(call: NodePath<t.CallExpression>) {
  const callee = call.get('callee').resolve()
  const vapor = callee.referencesImport('vue', 'defineVaporComponent')
  if (
    !vapor &&
    !callee.referencesImport('./toast-vapor', 'defineToast') &&
    !['@dcloudio/uni-components', '../../helpers/component'].some(
      (source) =>
        callee.referencesImport(source, 'defineBuiltInComponent') ||
        callee.referencesImport(source, 'defineSystemComponent')
    )
  ) {
    return
  }
  const [first, extra] = call.get('arguments')
  const component = first.resolve()
  const options = component.isFunction() ? extra : component
  function option(key: string) {
    if (!options?.isObjectExpression()) return
    const prop = options
      .get('properties')
      .find(
        (p) =>
          (p.isObjectMethod() || p.isObjectProperty()) &&
          !p.node.computed &&
          (t.isIdentifier(p.node.key, { name: key }) ||
            t.isStringLiteral(p.node.key, { value: key }))
      )
    return prop?.isObjectProperty() ? prop.get('value') : prop
  }
  const setup = vapor && component.isFunction() ? component : option('setup')
  if (!setup || option('render')) return

  // 只跟踪 setup 和返回的渲染函数的返回值，跳过内部事件、插槽等回调。
  const seen = new Set<t.Node>()
  function check(value: NodePath<t.Node | null | undefined>) {
    const path = value.resolve()
    if (seen.has(path.node)) return
    seen.add(path.node)
    if (path.isFunction()) {
      const body = path.get('body')
      if (!body.isBlockStatement()) return check(body)
      body.traverse({
        Function(fn) {
          fn.skip()
        },
        ReturnStatement(ret) {
          check(ret.get('argument'))
        },
      })
    } else if (path.isConditionalExpression()) {
      check(path.get('consequent'))
      check(path.get('alternate'))
    } else if (path.isTSAsExpression() || path.isTSNonNullExpression()) {
      check(path.get('expression') as NodePath<t.Expression>)
    } else if (path.isLogicalExpression() && path.node.operator !== '&&') {
      check(path.get('right'))
    } else if (
      !path.node ||
      path.isLogicalExpression({ operator: '&&' }) ||
      path.isNullLiteral() ||
      path.isBooleanLiteral() ||
      path.isStringLiteral() ||
      path.isNumericLiteral() ||
      path.isUnaryExpression({ operator: 'void' }) ||
      (path.isIdentifier({ name: 'undefined' }) &&
        !path.scope.getBinding('undefined'))
    ) {
      const name = option('name')
      const label = name?.isStringLiteral() ? name.node.value : '匿名组件'
      throw new Error(
        `Web Vapor JSX 组件 ${label} 的 setup() 可能返回非 Block 值。动态条件请使用 createIf，固定空节点请返回 []。`
      )
    }
  }
  check(setup)
}

// setNodes 和 createNodes 把回调返回的数组当作整体替换，单项 key 也无法复用旧组件。
// 只检查作为子节点返回的列表，避免误报 props、事件和 createFor 数据源中的普通 map。
// TODO: vue-jsx 能为有无 key 的列表生成可复用的列表块后，再移除此校验。
function checkListRendering(
  helper: 'setNodes' | 'createNodes',
  args: t.CallExpression['arguments'],
  code: string
) {
  function check(node: t.Node | null): void {
    if (t.isConditionalExpression(node)) {
      check(node.consequent)
      check(node.alternate)
    } else if (t.isLogicalExpression(node)) {
      if (node.operator !== '&&') check(node.left)
      check(node.right)
    } else if (t.isArrayExpression(node)) {
      node.elements.forEach(check)
    } else if (t.isSpreadElement(node)) {
      check(node.argument)
    } else if (t.isTSAsExpression(node) || t.isTSNonNullExpression(node)) {
      check(node.expression)
    } else if (t.isCallExpression(node) || t.isOptionalCallExpression(node)) {
      const { callee } = node
      if (
        t.isArrowFunctionExpression(callee) ||
        t.isFunctionExpression(callee)
      ) {
        checkBody(callee.body)
        return
      }
      if (
        !t.isMemberExpression(callee) &&
        !t.isOptionalMemberExpression(callee)
      )
        return
      const name =
        !callee.computed && t.isIdentifier(callee.property)
          ? callee.property.name
          : t.isStringLiteral(callee.property)
          ? callee.property.value
          : ''
      if (name === 'map') {
        const expr = code.slice(callee.start!, callee.end!)
        throw new Error(
          `Web Vapor JSX 禁止在 ${helper} 中用 ${expr}() 渲染列表，更新时会整组重建。请手写 createFor，第三个参数传 key 获取函数，无 key 时传 undefined。`
        )
      }
      // 只沿返回数组的调用链检查，map(...).join(...) 等文本表达式仍然合法。
      if (
        ['filter', 'slice', 'sort', 'reverse', 'flat', 'concat'].includes(name)
      ) {
        check(callee.object)
        if (name === 'concat') node.arguments.forEach(check)
      }
    }
  }

  function checkBody(body: t.BlockStatement | t.Expression) {
    if (t.isBlockStatement(body)) {
      for (const statement of body.body) {
        if (t.isReturnStatement(statement) && statement.argument)
          check(statement.argument)
      }
    } else check(body)
  }

  // setNodes 的第一个参数是锚点，createNodes 的所有参数都是子节点。
  for (const arg of args.slice(helper === 'setNodes' ? 1 : 0)) {
    if (t.isArrowFunctionExpression(arg) || t.isFunctionExpression(arg))
      checkBody(arg.body)
    else check(arg)
  }
}

// vue-jsx 3.3.0-rc.2 和 rc.8 会将 DOM 内渲染回调中的组件误标为单根。
// 例如 setNodes 中的条件子组件会意外收到父组件的 class、style 等属性。
// TODO: 升级 vue-jsx 后，检查未经本转换的 createComponent 第四个参数（isSingleRoot）。
// 若这些子节点已省略该参数或传入 false，可删除此函数及下方改写 args[3] 的分支，
// 并用 frameworkBuild.spec.ts 和 vaporMap.spec.ts 验证单根透传和控件属性隔离。
function isSetNodesChild(path: NodePath): boolean {
  const fn = path.findParent((p) => p.isFunction() || p.isCallExpression())
  if (!fn?.isFunction() || !fn.parentPath.isCallExpression()) return false
  const call = fn.parentPath
  const callee = call.get('callee')
  if (callee.referencesImport('/vue-jsx/vapor', 'setNodes')) {
    return fn.key !== 0
  }
  // 只穿过立即执行函数、列表和分支的渲染回调，避免跨过插槽或独立组件的边界。
  if (
    fn.key === 'callee' ||
    (fn.key === 1 &&
      (callee.referencesImport('vue', 'createFor') ||
        callee.referencesImport('vue', 'createKeyedFragment') ||
        callee.referencesImport('vue', 'createIf')))
  ) {
    return isSetNodesChild(call)
  }
  return false
}

// fixed by uts：仅在 uni-h5 内部 Web Vapor 客户端构建时适配 vue-jsx 3.3.0-rc.2。
// Vue rc.20 改了 createIf 参数，rc.21 将逐属性 getter 改为整个对象的工厂。
// 兼容逻辑和编译校验可独立移除，全部移除后再删除 Vite 插件入口。
export function transformWebVaporJsx(code: string) {
  if (
    !code.includes('createIf as ') &&
    !code.includes('createPlainElement as ') &&
    !code.includes('/vue-jsx/vapor') &&
    !/define(?:BuiltInComponent|SystemComponent|VaporComponent|Toast)\b/.test(
      code
    )
  ) {
    return code
  }
  const ast = parseSync(code, {
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
  })!
  let changed = false
  let mergeProps: t.Identifier | undefined
  // vue-jsx 将动态值（含监听函数）统一包成无参 getter，静态值保持原样。
  function unwrap(prop: t.Expression) {
    if (t.isArrowFunctionExpression(prop) && !t.isBlockStatement(prop.body))
      return prop.body
    return prop
  }
  function unwrapGroup(group: t.ObjectExpression) {
    let dynamic = false
    for (const prop of group.properties) {
      if (t.isObjectProperty(prop) && t.isArrowFunctionExpression(prop.value)) {
        prop.value = unwrap(prop.value)
        dynamic = true
      }
    }
    return dynamic
  }
  traverse(ast, {
    CallExpression(path) {
      const callee = path.get('callee')
      const args = path.node.arguments
      if (
        t.isObjectExpression(args[0]) ||
        t.isIdentifier(args[0]) ||
        t.isFunction(args[0])
      ) {
        checkComponentRoot(path)
      }
      if (callee.referencesImport('/vue-jsx/vapor', 'setNodes')) {
        checkListRendering('setNodes', args, code)
      } else if (callee.referencesImport('/vue-jsx/vapor', 'createNodes')) {
        checkListRendering('createNodes', args, code)
      } else if (callee.referencesImport('vue', 'createIf')) {
        const [select, yes, no, flags] = args
        if (
          !t.isArrowFunctionExpression(select) ||
          t.isBlockStatement(select.body) ||
          !t.isArrowFunctionExpression(yes) ||
          (!t.isArrowFunctionExpression(no) && !t.isNullLiteral(no)) ||
          !t.isNumericLiteral(flags)
        )
          return
        const bits = flags.value
        // 无 else 时旧调用为 createIf(test, yes, null, flags)。保留布尔条件，
        // 将 once、slotRoot 和分支索引移到第三个参数，否则 v-once 会随条件更新。
        let ifFlags = ((bits >> 4) & 1) | ((bits >> 5) & 4) | ((bits >> 8) << 3)
        let render = yes
        if (t.isArrowFunctionExpression(no)) {
          // 只有双分支需要按下标选择，保持条件求值次数和分支作用域。
          ifFlags |= 2 // CHAIN
          const index = path.scope.generateUidIdentifier('branch')
          const body = (fn: t.ArrowFunctionExpression) =>
            t.isBlockStatement(fn.body)
              ? fn.body
              : t.blockStatement([t.returnStatement(fn.body)])
          select.body = t.conditionalExpression(
            select.body,
            t.numericLiteral(0),
            t.numericLiteral(1)
          )
          render = t.arrowFunctionExpression(
            [index],
            t.blockStatement([t.ifStatement(index, body(no), body(yes))])
          )
        }
        // 旧 flags 的第 5、6 位和低四位的两组根节点形状分别转为两个分支掩码。
        const noScope = (bits >> 5) & 3
        const multi =
          Number((bits & 3) === 2) | (Number((bits & 12) === 8) << 1)
        path.node.arguments = [select, render, t.numericLiteral(ifFlags)]
        if (noScope || multi)
          path.node.arguments.push(t.numericLiteral(noScope))
        if (multi) path.node.arguments.push(t.numericLiteral(multi))
        changed = true
      } else if (
        callee.referencesImport('/vue-jsx/vapor', 'createComponent') ||
        callee.referencesImport('vue', 'createPlainElement')
      ) {
        const props = args[1]
        let flags =
          t.isBooleanLiteral(args[3], { value: true }) && !isSetNodesChild(path)
            ? 1
            : 0
        if (t.isObjectExpression(props)) {
          const dynamic = unwrapGroup(props)
          const last = props.properties[props.properties.length - 1]
          // 展开前的属性在对象上，后续各组在末尾的 $ 数组中，按原顺序合并。
          if (
            t.isObjectProperty(last) &&
            t.isIdentifier(last.key, { name: '$' }) &&
            t.isArrayExpression(last.value)
          ) {
            flags |= 8 // DYNAMIC_PROPS
            props.properties.pop()
            const groups: t.Expression[] = props.properties.length
              ? [props]
              : []
            for (const group of last.value.elements) {
              if (!t.isExpression(group)) continue
              if (t.isObjectExpression(group)) unwrapGroup(group)
              groups.push(unwrap(group))
            }
            let source = groups[0] || t.objectExpression([])
            if (groups.length > 1) {
              mergeProps ||= path.scope
                .getProgramParent()
                .generateUidIdentifier('mergeProps')
              source = t.callExpression(mergeProps, groups)
            }
            args[1] = t.arrowFunctionExpression([], source)
          } else if (dynamic) {
            args[1] = t.arrowFunctionExpression([], props)
            changed = true
          }
        }
        if (flags || t.isBooleanLiteral(args[3])) {
          args[2] ||= t.nullLiteral()
          args[3] = t.numericLiteral(flags)
          changed = true
        }
      }
    },
  })
  if (!changed) return code
  if (mergeProps) {
    ast.program.body.unshift(
      t.importDeclaration(
        [t.importSpecifier(mergeProps, t.identifier('mergeProps'))],
        t.stringLiteral('vue')
      )
    )
  }
  return generate(ast).code
}
