import {
  type NodeTransform,
  NodeTypes,
  type SimpleExpressionNode,
  createSimpleExpression,
  findProp,
} from '@vue/compiler-core'

interface VaporTeleportTransformContext {
  options: { ssr?: boolean; inSSR?: boolean }
  ir: { reservedNames: { names: Set<string> } }
  imports: { exp: SimpleExpressionNode; path: string }[]
}

const helperNames = new WeakMap<object, string>()

export const transformWebVaporTeleport: NodeTransform = (node, context) => {
  if (
    node.type !== NodeTypes.ELEMENT ||
    node.tag.toLowerCase() !== 'teleport'
  ) {
    return
  }
  const vapor = context as unknown as VaporTeleportTransformContext
  if (!vapor.options || vapor.options.ssr || vapor.options.inSSR) return

  const to = findProp(node, 'to')
  if (!to) return
  if (to.type === NodeTypes.ATTRIBUTE) {
    if (to.value?.content !== 'page') return
  } else {
    const ast = to.exp?.type === NodeTypes.SIMPLE_EXPRESSION && to.exp.ast
    if (!ast || ast.type !== 'StringLiteral' || ast.value !== 'page') return
  }

  let name = helperNames.get(vapor.ir)
  if (!name) {
    name = '_usePageTeleportTarget'
    const names = vapor.ir.reservedNames.names
    while (names.has(name)) name += '_'
    names.add(name)
    helperNames.set(vapor.ir, name)
    vapor.imports.push({
      exp: createSimpleExpression(`{ usePageTeleportTarget as ${name} }`, true),
      path: '@dcloudio/uni-h5',
    })
  }
  const exp = createSimpleExpression(`${name}()`, false, to.loc)
  if (to.type === NodeTypes.DIRECTIVE) {
    to.exp = exp
  } else {
    node.props[node.props.indexOf(to)] = {
      type: NodeTypes.DIRECTIVE,
      name: 'bind',
      arg: createSimpleExpression('to', true, to.loc),
      exp,
      modifiers: [],
      loc: to.loc,
    }
  }
}
