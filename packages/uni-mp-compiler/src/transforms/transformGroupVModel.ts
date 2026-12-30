import { getBindingIdentifiers } from '@babel/types'
import {
  type ElementNode,
  ElementTypes,
  NodeTypes,
  createSimpleExpression,
  findDir,
  findProp,
  isStaticArgOf,
} from '@vue/compiler-core'
import {
  createBindDirectiveNode,
  isAttributeNode,
  isDirectiveNode,
  isElementNode,
  isPlainElementNode,
  isSimpleExpressionNode,
} from '@dcloudio/uni-cli-shared'
import { genExpr } from '../codegen'
import { parseExpr, parseParam } from '../ast'
import type { NodeTransform } from '../transform'
import { isReferencedByIds } from './utils'

// 将 group 的模型展开为各选项的 :checked，后续走普通属性绑定。
export const transformGroupVModel: NodeTransform = (group, context) => {
  if (
    !context.isX ||
    !isPlainElementNode(group) ||
    (group.tag !== 'radio-group' && group.tag !== 'checkbox-group')
  ) {
    return
  }
  const model = findDir(group, 'model')
  if (!model?.exp || model.arg || !isSimpleExpressionNode(model.exp)) return

  const source = model.exp.content
  const expression = parseExpr(model.exp, context)
  if (!expression) return
  const options: ElementNode[] = []
  const groupTag = group.tag
  const tag = groupTag === 'radio-group' ? 'radio' : 'checkbox'
  let shadowed = false
  function collect(parent: ElementNode, parentShadowsModel = false) {
    for (const child of parent.children) {
      if (!isElementNode(child) || child.tag === groupTag) continue
      const loop = findDir(child, 'for')?.forParseResult
      const params = [
        loop?.value,
        loop?.key,
        loop?.index,
        findDir(child, 'slot')?.exp,
      ]
      const shadowsModel =
        parentShadowsModel ||
        params.some((param) => {
          if (!param || !isSimpleExpressionNode(param)) return false
          const ids = getBindingIdentifiers(
            parseParam(param.content, context, param)
          )
          return isReferencedByIds(expression!, Object.keys(ids))
        })
      if (child.tag === tag && isPlainElementNode(child)) {
        options.push(child)
        shadowed ||= shadowsModel
      }
      collect(child, shadowsModel)
    }
  }
  collect(group)
  if (!options.length) return

  let selected = source
  if (shadowed) {
    // 在组作用域保存读取函数，避免子项循环的同名变量遮蔽模型。
    let alias = '__groupModel' + group.loc.start.offset
    while (group.loc.source.includes(alias) || alias in context.bindingMetadata)
      alias += '_'
    group.children = [
      {
        type: NodeTypes.ELEMENT,
        ns: group.ns,
        tag: 'template',
        tagType: ElementTypes.TEMPLATE,
        loc: group.loc,
        codegenNode: undefined,
        children: group.children,
        props: [
          {
            ...model,
            name: 'for',
            exp: createSimpleExpression(alias + ' in [() => (' + source + ')]'),
          },
        ],
      },
    ]
    selected = alias + '()'
  }
  for (const option of options) {
    const prop = findProp(option, 'value')
    const value =
      prop && isDirectiveNode(prop)
        ? genExpr(prop.exp!)
        : JSON.stringify(prop?.value?.content ?? '')
    const checked =
      tag === 'radio'
        ? `(${selected}) === (${value})`
        : `(${selected} ?? []).includes((${value}))`
    option.props = option.props.filter((prop) =>
      isAttributeNode(prop)
        ? prop.name !== 'checked'
        : prop.name !== 'bind' || !isStaticArgOf(prop.arg, 'checked')
    )
    option.props.push(createBindDirectiveNode('checked', checked))
  }
}
