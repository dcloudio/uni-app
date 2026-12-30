import { camelize, isString, isSymbol } from '@vue/shared'
import {
  type AttributeNode,
  ConstantTypes,
  type DirectiveNode,
  type DirectiveTransform,
  type ElementNode,
  ElementTypes,
  type ExpressionNode,
  NodeTypes,
  type Property,
  type TransformContext as VueTransformContext,
  transformModel as baseTransform,
  createCompoundExpression,
  createObjectProperty,
  createSimpleExpression,
  findProp,
  isSimpleIdentifier,
  isStaticExp,
} from '@vue/compiler-core'
import { DOMErrorCodes, createDOMCompilerError } from '@vue/compiler-dom'

import {
  ATTR_DATASET_EVENT_OPTS,
  createBindDirectiveNode,
  createOnDirectiveNode,
  isDirectiveNode,
  isSimpleExpressionNode,
} from '@dcloudio/uni-cli-shared'
import { V_ON, WITH_MODEL_MODIFIERS } from '../runtimeHelpers'
import { genExpr } from '../codegen'
import type { TransformContext } from '../transform'
import type { DirectiveTransformResult } from './transformElement'
import { wrapperVOn } from './vOn'

export const transformModel: DirectiveTransform = (
  dir: DirectiveNode,
  node: ElementNode,
  _context: VueTransformContext
) => {
  const context = _context as unknown as TransformContext
  const baseResult = baseTransform(dir, node, _context)
  // base transform has errors OR component v-model (only need props)
  if (!baseResult.props.length || node.tagType === ElementTypes.COMPONENT) {
    return transformComponentVModel(
      baseResult.props,
      node,
      context
    ) as unknown as DirectiveTransformResult
  }

  if (dir.arg) {
    context.onError(
      createDOMCompilerError(
        DOMErrorCodes.X_V_MODEL_ARG_ON_ELEMENT,
        dir.arg.loc
      )
    )
  }

  function checkDuplicatedValue(binding = 'value') {
    // 只检查动态绑定，保留静态属性的原有行为。
    const prop = findProp(node, binding, true)
    if (prop) {
      context.onError(
        createDOMCompilerError(
          DOMErrorCodes.X_V_MODEL_UNNECESSARY_VALUE,
          prop.loc
        )
      )
    }
  }

  const { tag } = node
  if (context.isX && (tag === 'switch' || tag === 'picker-view')) {
    const binding = tag === 'switch' ? 'checked' : 'value'
    checkDuplicatedValue(binding)
    return transformElementVModel(
      baseResult.props,
      node,
      context,
      ['change'],
      binding
    ) as unknown as DirectiveTransformResult
  }
  if (context.isX && (tag === 'radio-group' || tag === 'checkbox-group')) {
    const { props } = transformElementVModel(baseResult.props, node, context, [
      'change',
    ])
    // group 在子项上绑定 checked，自身只保留 change 监听。
    return { props: props.slice(1) } as unknown as DirectiveTransformResult
  }
  if (tag === 'input' || tag === 'textarea' || tag === 'slider') {
    checkDuplicatedValue()
  } else {
    context.onError(
      createDOMCompilerError(
        DOMErrorCodes.X_V_MODEL_ON_INVALID_ELEMENT,
        dir.loc
      )
    )
  }

  let events = tag === 'slider' ? ['changing', 'change'] : ['input']
  let modelModifiers = dir.modifiers
  if (
    context.isX &&
    process.env.UNI_PLATFORM === 'mp-weixin' &&
    dir.modifiers.includes('lazy') &&
    (tag === 'input' || tag === 'slider')
  ) {
    // 仅 uni-app-x 微信小程序的 input、slider 将 .lazy 绑定到 change。
    events = ['change']
    // lazy 已在编译期处理，其他修饰符仍交给运行时。
    modelModifiers = modelModifiers.filter((modifier) => modifier !== 'lazy')
  }

  if (modelModifiers.length) {
    const arg = dir.arg
    const modifiers = modelModifiers
      .map((m) => (isSimpleIdentifier(m) ? m : JSON.stringify(m)) + `: true`)
      .join(`, `)
    const modifiersKey = arg
      ? isStaticExp(arg)
        ? `${arg.content}Modifiers`
        : createCompoundExpression([arg, ' + "Modifiers"'])
      : `modelModifiers`
    baseResult.props.push(
      createObjectProperty(
        modifiersKey,
        createSimpleExpression(
          `{ ${modifiers} }`,
          false,
          dir.loc,
          ConstantTypes.CAN_HOIST
        )
      )
    )
  }

  return transformElementVModel(
    baseResult.props,
    node,
    context,
    events
  ) as unknown as DirectiveTransformResult
}

function findEventDirectiveNode(
  props: (AttributeNode | DirectiveNode)[],
  event: string
) {
  return props.find(
    (prop) =>
      isDirectiveNode(prop) &&
      prop.name === 'on' &&
      prop.arg?.type === NodeTypes.SIMPLE_EXPRESSION &&
      prop.arg.content === event
  ) as DirectiveNode | undefined
}

function transformElementVModel(
  props: Property[],
  node: ElementNode,
  context: TransformContext,
  events: string[],
  binding = 'value'
) {
  const dirs = transformVModel(props, node, context, {
    isComponent: false,
    binding,
    event: events[0],
    formatEventCode(code) {
      return code.replace(/=\s\$event/g, `= $event.detail.value`)
    },
  })
  if (dirs.length === 2) {
    const modelExp = dirs[1].exp!
    dirs.length = 1
    // 按各自事件合并，先更新 v-model，再执行用户的事件处理器。
    for (const event of events) {
      // 快手小程序的 input 事件可能已被转换到 data-e-o 中。
      const eventExp = findDatasetEventOpts(node, event)
      if (eventExp) {
        eventExp.children[2] = combineVOn(
          modelExp,
          eventExp.children[2] as ExpressionNode,
          node,
          context
        )
      } else {
        const eventDir = findEventDirectiveNode(node.props, event)
        if (eventDir && eventDir.exp) {
          eventDir.exp = combineVOn(modelExp, eventDir.exp, node, context)
        } else {
          dirs.push(createOnDirectiveNode(event, modelExp))
        }
      }
    }
  }
  return { props: dirs }
}

/**
 * {
 *  "type": 7,
 *  "name": "bind",
 *  "loc": {},
 *  "modifiers": [],
 *  "arg": {
 *    "type": 4,
 *    "loc": {},
 *    "content": "data-e-o",
 *    "isStatic": true,
 *    "constType": 3
 *  },
 * "exp": {
 *  "type": 8,
 *  "loc": {},
 *  "children": ["{", {
 *   "type": 8,
 *   "loc": {},
 *   "children": ["'input'", ": ", {
 *    "type": 8,
 *    "loc": {},
 *    "children": ["_o(", {
 *     "type": 4,
 *     "content": "_ctx.input",
 *     "isStatic": false,
 *     "constType": 0,
 *     "loc": {}
 *    }, ")"]
 *   }, ","]
 *  }, "}"]
 * }
 * }
 * @param node
 * @returns
 */
function findDatasetEventOpts(node: ElementNode, event: string) {
  const eventOptsProp = findProp(
    node,
    ATTR_DATASET_EVENT_OPTS,
    true,
    false
  ) as DirectiveNode
  if (!eventOptsProp) {
    return
  }
  const { exp } = eventOptsProp
  if (exp?.type !== NodeTypes.COMPOUND_EXPRESSION) {
    return
  }
  for (let i = 0; i < exp.children.length; i++) {
    const childExp = exp.children[i]
    if (isSymbol(childExp) || isString(childExp)) {
      continue
    }
    if (childExp.type !== NodeTypes.COMPOUND_EXPRESSION) {
      continue
    }
    if (childExp.children[0] !== `'${event}'`) {
      continue
    }
    const inputExp = childExp.children[2]
    if (
      isSymbol(inputExp) ||
      isString(inputExp) ||
      inputExp.type !== NodeTypes.COMPOUND_EXPRESSION
    ) {
      continue
    }
    return childExp
  }
}

function parseVOn(exp: ExpressionNode, context: TransformContext) {
  // @ts-expect-error
  const rawVOnExpr = exp.__withoutKeysVOnExpr
  if (rawVOnExpr) {
    exp = rawVOnExpr
  }
  return genExpr(exp).slice(context.helperString(V_ON).length + 1, -1)
}

function combineVOn(
  exp1: ExpressionNode,
  exp2: ExpressionNode,
  node: ElementNode,
  context: TransformContext
) {
  return wrapperVOn(
    createCompoundExpression([
      `[`,
      parseVOn(exp1, context),
      ',',
      parseVOn(exp2, context),
      `]`,
    ]),
    node,
    context
  )
}

function transformComponentVModel(
  props: Property[],
  node: ElementNode,
  context: TransformContext
) {
  return {
    props: transformVModel(props, node, context, {
      isComponent: true,
      formatEventCode(code) {
        return code
      },
    }),
  }
}

function transformVModel(
  props: Property[],
  node: ElementNode,
  context: TransformContext,
  {
    isComponent,
    binding,
    event,
    formatEventCode,
  }: {
    isComponent: boolean
    binding?: string
    event?: string
    formatEventCode: (code: string) => string
  }
) {
  if (props.length < 2) {
    return []
  }
  const { key: modelValueArg, value: modelValeExpr } = props[0]
  const { key: onUpdateArg, value: onUpdateExpr } = props[1]

  if (modelValueArg.type !== NodeTypes.SIMPLE_EXPRESSION) {
    return []
  }
  if (
    onUpdateArg.type !== NodeTypes.SIMPLE_EXPRESSION ||
    !onUpdateArg.content.startsWith('onUpdate:')
  ) {
    return []
  }
  const vBindModelValue = createBindDirectiveNode(
    binding || modelValueArg.content,
    genExpr(modelValeExpr as ExpressionNode)
  )
  const modifiers = parseVModelModifiers(props[2])
  // onUpdateExpr 通常是 ExpressionNode 或者被 cache 的 ExpressionNode
  const vOnValue = (
    onUpdateExpr.type === NodeTypes.JS_CACHE_EXPRESSION
      ? onUpdateExpr.value
      : onUpdateExpr
  ) as ExpressionNode

  let vOnExpr: ExpressionNode | string = wrapperVOn(
    modifiers
      ? wrapperVModelModifiers(vOnValue, modifiers, context, isComponent)
      : vOnValue,
    node,
    context
  )
  // @ts-expect-error
  const rawVOnExpr = vOnExpr.__withoutKeysVOnExpr
  vOnExpr = formatEventCode(genExpr(vOnExpr))
  if (rawVOnExpr) {
    vOnExpr = createSimpleExpression(vOnExpr, false)
    // @ts-expect-error
    vOnExpr.__withoutKeysVOnExpr = formatEventCode(genExpr(rawVOnExpr))
  }
  const vOnUpdate = createOnDirectiveNode(
    event || camelize(onUpdateArg.content.replace('onUpdate:', 'update-')),
    vOnExpr
  )
  return [vBindModelValue, vOnUpdate]
}

function parseVModelModifiers(property?: Property) {
  if (
    property &&
    isSimpleExpressionNode(property.key) &&
    property.key.content.endsWith('Modifiers') &&
    isSimpleExpressionNode(property.value)
  ) {
    return property.value.content
  }
}
function wrapperVModelModifiers(
  exp: ExpressionNode,
  modifiers: string,
  context: TransformContext,
  isComponent = false
) {
  return createCompoundExpression([
    `${context.helperString(WITH_MODEL_MODIFIERS)}(`,
    exp,
    ',',
    modifiers,
    `${isComponent ? `, true` : ``}`,
    `)`,
  ])
}
