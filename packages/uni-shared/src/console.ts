import type { ComponentInternalInstance, ComponentPublicInstance } from 'vue'

const EXCEPTION_BEGIN_MARK = '---BEGIN:EXCEPTION---'
const EXCEPTION_END_MARK = '---END:EXCEPTION---'

export function getConsoleError(
  type: string,
  args: readonly unknown[]
): Error | string | undefined {
  if (type !== 'error' || args.length !== 1) {
    return
  }
  const arg = args[0]
  if (typeof arg === 'string' && arg.startsWith(EXCEPTION_BEGIN_MARK)) {
    return arg.slice(EXCEPTION_BEGIN_MARK.length, -EXCEPTION_END_MARK.length)
  }
  if (arg instanceof Error) {
    return arg
  }
}

export function formatConsoleError(error: unknown): string {
  if (error instanceof Error && error.stack) {
    if (error.message && !error.stack.includes(error.message)) {
      return error.message + '\n' + error.stack
    }
    return error.stack
  }
  if (typeof error === 'object' && error !== null) {
    try {
      return String(JSON.stringify(error))
    } catch (serializationError) {
      return String(serializationError)
    }
  }
  return String(error)
}

export function formatConsoleLog(
  type: string,
  args: readonly unknown[]
): string {
  // 沿用原生日志协议；正文中的 __LOG、---END:CONSOLE---、---COMMA---
  // 可能与接收端标记处理冲突，此类特殊输入暂不增加转义规则。
  try {
    const error = getConsoleError(type, args)
    if (error !== undefined) {
      return (
        EXCEPTION_BEGIN_MARK + formatConsoleError(error) + EXCEPTION_END_MARK
      )
    }
    return (
      '---BEGIN:CONSOLE---' +
      JSON.stringify(formatConsoleArgs(args)) +
      '---END:CONSOLE---'
    )
  } catch {
    return '---BEGIN:CONSOLE---[]---END:CONSOLE---'
  }
}

interface NormalizeResult {
  name?: string
  type: string
  subType?: string
  className?: string
  description?: string
  value?: any
}

interface ObjectResultValue {
  properties: Array<NormalizeResult>
}
interface ObjectResult extends NormalizeResult {
  value: ObjectResultValue
}
interface ArrayResultValue {
  properties: Array<NormalizeResult>
}
interface ArrayResult extends NormalizeResult {
  value: ArrayResultValue
}
interface SetResultEntry {
  value: NormalizeResult
}
interface SetResultValue {
  entries: Array<SetResultEntry>
}
interface SetResult extends NormalizeResult {
  value: SetResultValue
}
interface MapResultEntry {
  key: NormalizeResult
  value: NormalizeResult
}
interface MapResultValue {
  entries: Array<MapResultEntry>
}
interface MapResult extends NormalizeResult {
  value: MapResultValue
}

interface FormatContext {
  isHarmony: boolean
  references?: {
    depths: Map<object, number>
    changes: Array<[object, number | undefined]>
  }
}

const FORMATTING_OBJECT = -1

export function formatConsoleArgs(args: readonly unknown[]) {
  return formatArgs(args, false)
}

export function formatHarmonyConsoleArgs(args: readonly unknown[]) {
  return formatArgs(args, true)
}

function formatArgs(args: readonly unknown[], isHarmony: boolean) {
  // 仅限制递归深度并处理循环/重复引用，保留属性、集合和字符串内容。
  // 大日志仍有同步格式化和传输开销，出现实际问题后再评估限额。
  const context: FormatContext = { isHarmony }
  return args.map((arg) => formatArg(arg, 0, context))
}

function formatArg(
  arg: unknown,
  depth: number,
  context: FormatContext
): NormalizeResult {
  if (depth >= 7) {
    return {
      type: 'object',
      value: '[Maximum depth reached]',
    }
  }
  const type = typeof arg
  switch (type) {
    case 'string':
      return formatString(arg as string)
    case 'number':
      return formatNumber(arg as number)
    case 'boolean':
      return formatBoolean(arg as boolean)
    case 'object':
      return arg === null
        ? { type: 'null' }
        : formatObject(arg as object, depth, context)
    case 'undefined':
      return formatUndefined()
    case 'function':
      return formatFunction(arg as Function)
    case 'symbol':
      if (context.isHarmony) {
        return formatUnknown('symbol', arg as unknown)
      } else {
        return formatSymbol(arg as symbol)
      }

    case 'bigint':
      return formatBigInt(arg as unknown)
  }
}

function formatFunction(value: Function): NormalizeResult {
  return {
    type: 'function',
    value: `function ${value.name}() {}`,
  }
}

function formatUndefined(): NormalizeResult {
  return {
    type: 'undefined',
  }
}

function formatBoolean(value: boolean): NormalizeResult {
  return {
    type: 'boolean',
    value: String(value),
  }
}

function formatNumber(value: number): NormalizeResult {
  return {
    type: 'number',
    value: String(value),
  }
}

function formatBigInt(value: unknown): NormalizeResult {
  return {
    type: 'bigint',
    value: String(value),
  }
}

function formatString(value: string): NormalizeResult {
  return {
    type: 'string',
    value,
  }
}

function formatSymbol(value: symbol): NormalizeResult {
  return {
    type: 'symbol',
    value: value.description,
  }
}

function formatUnknown(type: string, value: unknown): NormalizeResult {
  return {
    type,
    value: String(value),
  }
}

function formatObject(
  value: object,
  depth: number,
  context: FormatContext
): NormalizeResult {
  if (!context.references) {
    context.references = { depths: new Map(), changes: [] }
  }
  const { depths, changes } = context.references
  const previousDepth = depths.get(value)
  if (previousDepth === FORMATTING_OBJECT) {
    return { type: 'object', value: '[Circular]' }
  }
  // 较浅的位置能展示更多属性，例如同一对象随后作为独立参数输出。
  if (previousDepth !== undefined && previousDepth <= depth) {
    return { type: 'object', value: '[Reference]' }
  }

  const checkpoint = changes.length
  let expandedDepth = previousDepth
  depths.set(value, FORMATTING_OBJECT)
  try {
    const result = formatObjectValue(value, depth, context)
    if (
      result.subType === undefined ||
      result.subType === 'array' ||
      result.subType === 'map' ||
      result.subType === 'set'
    ) {
      expandedDepth = depth
      if (depth > 0) {
        changes.push([value, previousDepth])
      }
    }
    return result
  } catch {
    // 原生指针等对象可能无法读取；丢弃子树时同步撤销其引用记录。
    while (changes.length > checkpoint) {
      const [object, previousDepth] = changes.pop()!
      if (previousDepth === undefined) {
        depths.delete(object)
      } else {
        depths.set(object, previousDepth)
      }
    }
    return { type: 'object', value: { properties: [] } }
  } finally {
    if (expandedDepth === undefined) {
      depths.delete(value)
    } else {
      depths.set(value, expandedDepth)
    }
    // 顶层参数已完成，后续参数回退时不再需要这些历史记录。
    if (depth === 0) {
      changes.length = 0
    }
  }
}

function formatObjectValue(
  value: object,
  depth: number,
  context: FormatContext
): NormalizeResult {
  if (!context.isHarmony) {
    if (isComponentPublicInstance(value)) {
      return formatComponentPublicInstance(value, depth, context)
    }

    if (isComponentInternalInstance(value)) {
      return formatComponentInternalInstance(value, depth, context)
    }

    if (isUniElement(value)) {
      return formatUniElement(value, depth, context)
    }

    if (isCSSStyleDeclaration(value)) {
      return formatCSSStyleDeclaration(value, depth, context)
    }
  }

  if (Array.isArray(value)) {
    return {
      type: 'object',
      subType: 'array',
      value: {
        properties: value.map(
          (v: any | null, i: number): NormalizeResult =>
            formatArrayElement(v, i, depth + 1, context)
        ),
      },
    } as ArrayResult
  }
  // Map/Set 统一用 entries 传输，按普通对象渲染的接收端会展示 entries 树。
  if (value instanceof Set) {
    return {
      type: 'object',
      subType: 'set',
      className: 'Set',
      description: `Set(${value.size})`,
      value: {
        entries: Array.from(value).map(
          (v: any | null): SetResultEntry =>
            formatSetEntry(v, depth + 1, context)
        ),
      },
    } as SetResult
  }
  if (value instanceof Map) {
    return {
      type: 'object',
      subType: 'map',
      className: 'Map',
      description: `Map(${value.size})`,
      value: {
        entries: Array.from(value.entries()).map(
          (v: Array<any | null>): MapResultEntry =>
            formatMapEntry(v, depth + 1, context)
        ),
      },
    } as MapResult
  }

  if (value instanceof Promise) {
    return {
      type: 'object',
      subType: 'promise',
      value: {
        properties: [],
      },
    } as ObjectResult
  }
  if (value instanceof RegExp) {
    return {
      type: 'object',
      subType: 'regexp',
      value: String(value),
      className: 'Regexp',
    }
  }
  if (value instanceof Date) {
    return {
      type: 'object',
      subType: 'date',
      value: String(value),
      className: 'Date',
    }
  }
  if (value instanceof Error) {
    return {
      type: 'object',
      subType: 'error',
      value: value.message || String(value),
      className: value.name || 'Error',
    }
  }
  let className: string | undefined = undefined
  if (!context.isHarmony) {
    const constructor = value.constructor
    if (constructor) {
      // @ts-expect-error
      if (constructor.get$UTSMetadata$) {
        // @ts-expect-error
        className = constructor.get$UTSMetadata$().name
      }
    }
  }
  let entries = Object.entries(value)
  if (isHarmonyBuilderParams(value)) {
    entries = entries.filter(
      ([key]) => key !== 'modifier' && key !== 'nodeContent'
    )
  }
  return {
    type: 'object',
    className,
    value: {
      properties: entries.map(
        (entry: [string, any | null]): NormalizeResult =>
          formatObjectProperty(entry[0], entry[1], depth + 1, context)
      ),
    },
  } as ObjectResult
}

function isHarmonyBuilderParams(value: any) {
  return value.modifier && value.modifier._attribute && value.nodeContent
}

function isComponentPublicInstance(
  value: any
): value is ComponentPublicInstance {
  return value.$ && isComponentInternalInstance(value.$)
}

function isComponentInternalInstance(
  value: any
): value is ComponentInternalInstance {
  return value.type && value.uid != null && value.appContext
}

function formatComponentPublicInstance(
  value: ComponentPublicInstance,
  depth: number,
  context: FormatContext
) {
  return {
    type: 'object',
    className: 'ComponentPublicInstance',
    value: {
      properties: Object.entries(value.$.type).map(
        ([name, value]): NormalizeResult =>
          formatObjectProperty(name, value, depth + 1, context)
      ),
    },
  }
}

function formatComponentInternalInstance(
  value: ComponentInternalInstance,
  depth: number,
  context: FormatContext
) {
  return {
    type: 'object',
    className: 'ComponentInternalInstance',
    value: {
      properties: Object.entries(value.type).map(
        ([name, value]): NormalizeResult =>
          formatObjectProperty(name, value, depth + 1, context)
      ),
    },
  }
}

function isUniElement(value: any): boolean {
  return value.style && value.tagName != null && value.nodeName != null
}

function formatUniElement(
  value: object,
  depth: number,
  context: FormatContext
) {
  return {
    type: 'object',
    // 非 x 没有 UniElement 的概念
    // className: 'UniElement',
    value: {
      properties: Object.entries(value)
        .filter(([name]) =>
          [
            'id',
            'tagName',
            'nodeName',
            'dataset',
            'offsetTop',
            'offsetLeft',
            'style',
          ].includes(name)
        )
        .map(
          ([name, value]): NormalizeResult =>
            formatObjectProperty(name, value, depth + 1, context)
        ),
    },
  }
}

function isCSSStyleDeclaration(
  value: any
): value is CSSStyleDeclaration & { $styles: Record<string, string | null> } {
  return (
    typeof value.getPropertyValue === 'function' &&
    typeof value.setProperty === 'function' &&
    value.$styles
  )
}

function formatCSSStyleDeclaration(
  style: CSSStyleDeclaration & { $styles: Record<string, string | null> },
  depth: number,
  context: FormatContext
) {
  return {
    type: 'object',
    value: {
      properties: Object.entries(style.$styles).map(([name, value]) =>
        formatObjectProperty(name, value, depth + 1, context)
      ),
    },
  }
}

function formatObjectProperty(
  name: string,
  value: any | null,
  depth: number,
  context: FormatContext
) {
  const result = formatArg(value, depth, context)
  result.name = name
  return result
}

function formatArrayElement(
  value: any | null,
  index: number,
  depth: number,
  context: FormatContext
) {
  const result = formatArg(value, depth, context)
  result.name = `${index}`
  return result
}

function formatSetEntry(
  value: any | null,
  depth: number,
  context: FormatContext
): SetResultEntry {
  return {
    value: formatArg(value, depth, context),
  }
}

function formatMapEntry(
  value: Array<any | null>,
  depth: number,
  context: FormatContext
): MapResultEntry {
  return {
    key: formatArg(value[0], depth, context),
    value: formatArg(value[1], depth, context),
  }
}
