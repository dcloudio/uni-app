import {
  type AttributeNode,
  type DirectiveNode,
  type ElementNode,
  NodeTypes,
  createSimpleExpression,
} from '@vue/compiler-core'
import {
  addStaticClass,
  createAttributeNode,
  createBindDirectiveNode,
  isAttributeNode,
  isDirectiveNode,
  isElementNode,
  isSimpleExpressionNode,
} from '@dcloudio/uni-cli-shared'
import type { NodeTransform } from '../transform'
import { genExpr } from '../codegen'
import { addUniViewAutoImportFilter, filterName } from './utils'

const HIT_SLOP_ATTRIBUTE = 'hit-slop'
const HIT_SLOP_CLASS = 'uni-hit-slop'
const HIT_SLOP_STYLE_PROPERTY = '--uni-hit-slop-inset'

/**
 * 小程序使用伪元素扩大命中区域。模板中保留 hit-slop 属性，另外生成
 * 框架样式所需的 class 和 CSS 变量。
 * MP 原生节点不支持通用 v-bind="obj"，这里只处理静态属性和显式
 * :hit-slop 绑定，不为单个属性扩展 v-bind 语义。
 */
export const transformHitSlop: NodeTransform = (node, context) => {
  if (
    !context.isX ||
    (process.env.UNI_PLATFORM !== 'mp-weixin' &&
      process.env.UNI_PLATFORM !== 'mp-alipay') ||
    !isElementNode(node) ||
    !isHitSlopElement(node)
  ) {
    return
  }

  const hitSlop = findHitSlopProp(node)
  if (!hitSlop) {
    return
  }

  if (isAttributeNode(hitSlop)) {
    const inset = stringifyStaticHitSlop(hitSlop.value?.content)
    if (!inset) return
    addStaticClass(node, HIT_SLOP_CLASS)
    addStaticHitSlopStyle(node, inset)
    return
  }

  if (!hitSlop.exp) {
    return
  }

  addStaticClass(node, HIT_SLOP_CLASS)
  addUniViewAutoImportFilter(context)
  const expression = `${filterName('hs')}(${genExpr(hitSlop.exp)})`
  addDynamicHitSlopStyle(node, expression)
}

function isHitSlopElement(node: ElementNode) {
  return node.tag === 'view' || node.tag === 'text'
}

function findHitSlopProp(
  node: ElementNode
): AttributeNode | DirectiveNode | undefined {
  for (let i = 0; i < node.props.length; i++) {
    const prop = node.props[i]
    if (
      (isAttributeNode(prop) && prop.name === HIT_SLOP_ATTRIBUTE) ||
      (isDirectiveNode(prop) &&
        prop.name === 'bind' &&
        !!prop.arg &&
        isSimpleExpressionNode(prop.arg) &&
        prop.arg.isStatic &&
        prop.arg.content === HIT_SLOP_ATTRIBUTE)
    ) {
      return prop as AttributeNode | DirectiveNode
    }
  }
  return
}

function stringifyStaticHitSlop(value: string | undefined) {
  if (value == null) {
    return ''
  }
  const number = Number(value.trim())
  if (!Number.isFinite(number) || number === 0) {
    return ''
  }
  const inset = `${-number}px`
  return `${HIT_SLOP_STYLE_PROPERTY}:${inset} ${inset} ${inset} ${inset}`
}

function addStaticHitSlopStyle(node: ElementNode, value: string) {
  const style = node.props.find(
    (prop) => isAttributeNode(prop) && prop.name === 'style'
  ) as AttributeNode | undefined
  if (style) {
    style.value = style.value || {
      type: NodeTypes.TEXT,
      loc: style.loc,
      content: '',
    }
    style.value.content = style.value.content
      ? `${style.value.content};${value}`
      : value
    return
  }
  node.props.push(createAttributeNode('style', value))
}

function addDynamicHitSlopStyle(node: ElementNode, expression: string) {
  const style = node.props.find(
    (prop) =>
      isDirectiveNode(prop) &&
      prop.name === 'bind' &&
      !!prop.arg &&
      isSimpleExpressionNode(prop.arg) &&
      prop.arg.isStatic &&
      prop.arg.content === 'style'
  ) as DirectiveNode | undefined
  if (!style || !style.exp) {
    node.props.push(createBindDirectiveNode('style', expression))
    return
  }
  style.exp = createSimpleExpression(
    `[${genExpr(style.exp)},${expression}]`,
    false,
    style.exp.loc
  )
}
