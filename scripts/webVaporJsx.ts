import { parseSync, types as t, traverse } from '@babel/core'
import generate from '@babel/generator'

// fixed by uts：仅在 uni-h5 内部 Web Vapor 客户端构建时适配 vue-jsx 3.3.0-rc.2。
// Vue rc.20 改了 createIf 参数，并将组件监听函数默认视为直接回调。
// 升级 vue-jsx 后，若条件分支和监听均已按新协议生成，可删除此转换和 Vite 插件入口。
export function transformWebVaporJsx(code: string) {
  if (!code.includes('createIf as ') && !code.includes('/vue-jsx/vapor')) {
    return code
  }
  const ast = parseSync(code, {
    babelrc: false,
    configFile: false,
    parserOpts: { plugins: ['typescript', 'jsx'] },
  })!
  let changed = false
  let listeners: t.Identifier | undefined
  function markListeners(props: t.ObjectExpression, uid: () => t.Identifier) {
    let hasListeners = false
    for (const prop of props.properties) {
      if (!t.isObjectProperty(prop) || prop.computed) continue
      const key = t.isIdentifier(prop.key)
        ? prop.key.name
        : t.isStringLiteral(prop.key)
        ? prop.key.value
        : ''
      if (key === '$' && t.isArrayExpression(prop.value)) {
        // 展开绑定后还有静态属性组，只有这些组里的监听才是 getter。
        for (const group of prop.value.elements) {
          if (t.isObjectExpression(group)) markListeners(group, uid)
        }
      } else if (
        /^on[^a-z]/.test(key) &&
        t.isArrowFunctionExpression(prop.value)
      ) {
        hasListeners = true
      }
    }
    if (hasListeners) {
      // 旧版 JSX 将监听包装为 () => handler，rc.20 需要按属性组标记这些 getter。
      listeners ||= uid()
      props.properties.unshift(
        t.objectProperty(listeners, t.booleanLiteral(true), true)
      )
    }
  }
  traverse(ast, {
    CallExpression(path) {
      const callee = path.get('callee')
      const args = path.node.arguments
      if (callee.referencesImport('vue', 'createIf')) {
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
      } else if (callee.referencesImport('/vue-jsx/vapor', 'createComponent')) {
        if (t.isObjectExpression(args[1])) {
          markListeners(args[1], () =>
            path.scope
              .getProgramParent()
              .generateUidIdentifier('listenerGetters')
          )
        }
      }
    },
  })
  if (!changed && !listeners) return code
  if (listeners) {
    ast.program.body.unshift(
      t.importDeclaration(
        [t.importSpecifier(listeners, t.identifier('listenerGetters'))],
        t.stringLiteral('vue')
      )
    )
  }
  return generate(ast).code
}
