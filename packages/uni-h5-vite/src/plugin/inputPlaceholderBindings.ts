import {
  type SimpleExpressionNode,
  extractIdentifiers,
  unwrapTSNode,
} from '@vue/compiler-core'
import {
  type SFCDescriptor,
  type SFCScriptBlock,
  type SFCScriptCompileOptions,
  type SimpleTypeResolveContext,
  babelParse,
  invalidateTypeCache,
  resolveTypeElements,
} from '@vue/compiler-sfc'
import { camelize, capitalize } from '@vue/shared'
import {
  type UniAppXVaporScriptLang,
  createVueCompilerFs,
  preJs,
} from '@dcloudio/uni-cli-shared'

type Expression = SimpleExpressionNode['ast']
type Node = Exclude<Expression, false | null | undefined>
type ObjectExpression = Extract<Node, { type: 'ObjectExpression' }>
type CallExpression = Extract<Node, { type: 'CallExpression' }>
type VueReactiveHelper = 'ref' | 'computed'

export interface InputPlaceholderCompilerOptions {
  autoImportVue?: boolean
  defaultScriptLang?: UniAppXVaporScriptLang
  script?: Pick<SFCScriptCompileOptions, 'fs'>
}

class TypeLookupDependencies extends Set<string> {
  add(file: string) {
    // Vue 在加载类型前记录依赖。只刷新正在读取的文件，避免复用缺少传递依赖的缓存。
    if (!this.has(file)) invalidateTypeCache(file)
    return super.add(file)
  }
}

function parseScript(
  block: SFCScriptBlock | null,
  filename: string,
  hasConditions: boolean,
  defaultScriptLang?: UniAppXVaporScriptLang
) {
  if (!block || block.src) return []
  const ast = block.setup ? block.scriptSetupAst : block.scriptAst
  if (ast) return ast
  type Options = NonNullable<Parameters<typeof babelParse>[1]>
  const plugins: NonNullable<Options['plugins']> = ['importAttributes']
  const lang =
    block.lang ??
    (Object.hasOwn(block.attrs, 'lang') ? undefined : defaultScriptLang)
  if (lang === 'jsx' || lang === 'tsx') plugins.push('jsx')
  if (lang === 'ts' || lang === 'tsx' || lang === 'uts') {
    plugins.push('typescript')
    plugins.push(lang === 'uts' ? 'decorators' : 'decorators-legacy')
  }
  try {
    const { content } = block
    // 对齐正式编译的脚本条件编译，避免同时读取互斥平台的绑定。
    const source =
      hasConditions && content.includes('#endif')
        ? preJs(content, filename, { unbalanced: 'skip' })
        : content
    return babelParse(source, { sourceType: 'module', plugins }).program.body
  } catch {
    // 这里只收集占位绑定，脚本语法错误仍由实际编译流程报告。
    return []
  }
}

export function staticName(node: Node, computed = false) {
  if (!computed && node.type === 'Identifier') return node.name
  if (node.type === 'StringLiteral') return node.value
}

function isVueReactiveHelper(name?: string): name is VueReactiveHelper {
  return name === 'ref' || name === 'computed'
}

function collectGetterReturns(
  statement: Node,
  values: Node[],
  reachable = true
): boolean | undefined {
  // true 表示一定返回，undefined 表示包含未处理的语句。
  switch (statement.type) {
    case 'ReturnStatement':
      if (reachable && statement.argument) values.push(statement.argument)
      return true
    case 'IfStatement': {
      const condition =
        statement.test.type === 'BooleanLiteral'
          ? statement.test.value
          : undefined
      const consequent = collectGetterReturns(
        statement.consequent,
        values,
        reachable && condition !== false
      )
      if (consequent === undefined) return
      const alternate = statement.alternate
        ? collectGetterReturns(
            statement.alternate,
            values,
            reachable && condition !== true
          )
        : false
      if (alternate === undefined) return
      if (condition === true) return consequent
      if (condition === false) return alternate
      return consequent && alternate
    }
    case 'BlockStatement': {
      let returned = false
      for (const child of statement.body) {
        // 不可达的声明也可能遮蔽外层变量，仍校验语句类型。
        const result = collectGetterReturns(
          child,
          values,
          reachable && !returned
        )
        if (result === undefined) return
        returned ||= result
      }
      return returned
    }
    case 'EmptyStatement':
      return false
  }
}

function isPlaceholderName(name?: string) {
  return name === 'placeholderClass' || name === 'placeholder-class'
}

function property(node: ObjectExpression, name: string) {
  for (const prop of node.properties) {
    if (
      prop.type === 'ObjectProperty' &&
      staticName(prop.key, prop.computed) === name
    ) {
      return prop.value
    }
  }
}

function hasStaticObjectKeys(node: ObjectExpression) {
  return node.properties.every(
    (prop) =>
      prop.type !== 'SpreadElement' &&
      staticName(prop.key, prop.computed) !== undefined
  )
}

function isCall(
  node: Node | null | undefined,
  name: string
): node is CallExpression {
  return (
    node?.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    node.callee.name === name
  )
}

function findPlaceholderProp(
  node: Node | undefined,
  localTypes: ReadonlyMap<string, Node>
) {
  if (node?.type === 'ArrayExpression') {
    return node.elements.find(
      (item) => item?.type === 'StringLiteral' && isPlaceholderName(item.value)
    )
  }
  if (node?.type === 'ObjectExpression') {
    return node.properties.find(
      (prop) =>
        prop.type !== 'SpreadElement' &&
        isPlaceholderName(staticName(prop.key, prop.computed))
    )
  }
  if (node?.type === 'TSTypeReference' && node.typeName.type === 'Identifier') {
    node = localTypes.get(node.typeName.name)
  }
  if (node?.type === 'TSTypeAliasDeclaration') node = node.typeAnnotation
  const members =
    node?.type === 'TSInterfaceDeclaration'
      ? node.body.body
      : node?.type === 'TSTypeLiteral'
      ? node.members
      : []
  return members.find(
    (member) =>
      member.type === 'TSPropertySignature' &&
      isPlaceholderName(staticName(member.key, member.computed))
  )
}

export function createInputPlaceholderBindings(
  descriptor: SFCDescriptor,
  hasConditions: boolean,
  compilerOptions?: InputPlaceholderCompilerOptions
) {
  function collect() {
    const constants = new Map<string, Node>()
    const imports = new Map<string, string>()
    let typeImports: Set<string> | undefined
    let vueImports: Map<string, VueReactiveHelper | '*'> | undefined
    const locals = new Set<string>()
    const forwarded = new Set<string>()
    const propsObjects = new Set<string>()
    const localTypes = new Map<string, Node>()
    const props: Node[] = []
    let options: ObjectExpression | undefined
    let setupOptions: ObjectExpression | undefined
    let unknownOptions = false
    let propDefaults: ObjectExpression | undefined
    let destructuredDefault: Node | undefined
    let propsType: Node | undefined

    function recordProps(node: Node | null | undefined) {
      let defaults: Node | undefined
      if (isCall(node, 'withDefaults')) {
        defaults = node.arguments[1]
        node = node.arguments[0]
      }
      if (!isCall(node, 'defineProps')) return false
      if (defaults?.type === 'ObjectExpression') propDefaults = defaults
      if (node.arguments[0]) props.push(unwrapTSNode(node.arguments[0]))
      const parameter =
        node.typeParameters?.type === 'TSTypeParameterInstantiation' &&
        node.typeParameters.params[0]
      if (parameter) {
        props.push(parameter)
        propsType = parameter
      }
      return true
    }

    const { filename } = descriptor
    const defaultScriptLang = compilerOptions?.defaultScriptLang
    const script = parseScript(
      descriptor.script,
      filename,
      hasConditions,
      defaultScriptLang
    )
    const setup = parseScript(
      descriptor.scriptSetup,
      filename,
      hasConditions,
      defaultScriptLang
    )
    for (const [statements, isSetup] of [
      [script, false],
      [setup, true],
    ] as const) {
      for (const item of statements) {
        if (
          !isSetup &&
          item.type === 'ExportNamedDeclaration' &&
          item.specifiers.some(
            ({ exported }) => staticName(exported) === 'default'
          )
        ) {
          unknownOptions = true
        }
        const node =
          item.type === 'ExportNamedDeclaration' ? item.declaration : item
        if (
          node?.type === 'TSInterfaceDeclaration' ||
          node?.type === 'TSTypeAliasDeclaration'
        ) {
          localTypes.set(node.id.name, node)
        } else if (node?.type === 'ImportDeclaration') {
          for (const specifier of node.specifiers) {
            if (
              node.importKind === 'type' ||
              (specifier.type === 'ImportSpecifier' &&
                specifier.importKind === 'type')
            ) {
              ;(typeImports ??= new Set()).add(specifier.local.name)
            } else {
              const { name } = specifier.local
              const source = node.source.value
              imports.set(name, source)
              if (source === 'vue') {
                const imported =
                  specifier.type === 'ImportNamespaceSpecifier'
                    ? '*'
                    : specifier.type === 'ImportSpecifier'
                    ? staticName(specifier.imported)
                    : undefined
                if (imported === '*' || isVueReactiveHelper(imported)) {
                  ;(vueImports ??= new Map()).set(name, imported)
                }
              }
            }
          }
        } else if (
          (node?.type === 'FunctionDeclaration' ||
            node?.type === 'ClassDeclaration') &&
          node.id
        ) {
          locals.add(node.id.name)
        } else if (
          node?.type === 'VariableDeclaration' &&
          !node.declare &&
          descriptor.scriptSetup
        ) {
          for (const { id, init } of node.declarations) {
            for (const { name } of extractIdentifiers(id)) {
              locals.add(name)
              constants.delete(name)
            }
            if (node.kind === 'const' && id.type === 'Identifier' && init) {
              constants.set(id.name, init)
            }
            if (!isSetup || !recordProps(init) || node.kind !== 'const')
              continue
            if (id.type === 'Identifier') propsObjects.add(id.name)
            if (id.type !== 'ObjectPattern') continue
            for (const prop of id.properties) {
              if (
                prop.type !== 'ObjectProperty' ||
                !isPlaceholderName(staticName(prop.key, prop.computed))
              )
                continue
              let local = prop.value
              if (local.type === 'AssignmentPattern') {
                destructuredDefault = local.right
                local = local.left
              }
              if (local.type === 'Identifier') forwarded.add(local.name)
            }
          }
        } else if (node?.type === 'ExpressionStatement' && isSetup) {
          const { expression } = node
          if (isCall(expression, 'defineOptions')) {
            const argument = expression.arguments[0]
            if (argument) {
              const object = unwrapTSNode(argument)
              if (object.type === 'ObjectExpression') setupOptions = object
              else unknownOptions = true
            }
          } else {
            recordProps(expression)
          }
        } else if (node?.type === 'ExportDefaultDeclaration' && !isSetup) {
          const declaration = node.declaration
          const object = isCall(declaration, 'defineComponent')
            ? declaration.arguments[0]
            : declaration
          if (object?.type === 'ObjectExpression') options = object
          else unknownOptions = true
        }
      }
    }
    const components = descriptor.scriptSetup
      ? new Map(imports)
      : new Map<string, string>()
    if (options) {
      const declaredProps = property(options, 'props')
      if (declaredProps) props.push(unwrapTSNode(declaredProps))
      const registrations = property(options, 'components')
      if (registrations?.type === 'ObjectExpression') {
        for (const prop of registrations.properties) {
          if (
            prop.type !== 'ObjectProperty' ||
            prop.value.type !== 'Identifier'
          )
            continue
          const name = staticName(prop.key, prop.computed)
          const source = imports.get(prop.value.name)
          if (name && source && !components.has(name))
            components.set(name, source)
        }
      }
    }
    let placeholderProp: Node | null | undefined
    for (const node of props) {
      placeholderProp = findPlaceholderProp(node, localTypes)
      if (placeholderProp) break
    }
    const typeName =
      propsType?.type === 'TSTypeReference' &&
      propsType.typeName.type === 'Identifier'
        ? propsType.typeName.name
        : undefined
    const localType = typeName ? localTypes.get(typeName) : undefined
    const hasImportedPropsType =
      !!typeName &&
      !localType &&
      (imports.has(typeName) || !!typeImports?.has(typeName))
    const localAliasType =
      localType?.type === 'TSTypeAliasDeclaration'
        ? localType.typeAnnotation
        : undefined
    const rootType = localAliasType ?? propsType
    const needsTypeResolution =
      hasImportedPropsType ||
      (propsType?.type === 'TSTypeReference' &&
        !!propsType.typeParameters?.params.length) ||
      rootType?.type === 'TSUnionType' ||
      rootType?.type === 'TSIntersectionType' ||
      (localType?.type === 'TSInterfaceDeclaration' &&
        !!localType.extends?.length) ||
      localAliasType?.type === 'TSTypeReference'
    return {
      components,
      constants,
      placeholderProp,
      destructuredDefault,
      forwarded,
      hasImportedPropsType,
      imports,
      locals,
      options,
      propDefaults,
      propDeclarations: props,
      propsObjects,
      propsType,
      typeToResolve: needsTypeResolution ? propsType : undefined,
      script,
      setup,
      setupOptions,
      unknownOptions,
      vueImports,
    }
  }

  let bindings: ReturnType<typeof collect> | undefined
  const getBindings = () => (bindings ??= collect())
  // 默认值只在模板直接读取占位属性时提取，复用已解析的 AST。
  let defaultValue: Node | null | undefined
  function getPlaceholderClassDefault() {
    if (defaultValue === undefined) {
      const { propDefaults, destructuredDefault, placeholderProp } =
        getBindings()
      const runtimeOptions =
        placeholderProp?.type === 'ObjectProperty' &&
        placeholderProp.value.type === 'ObjectExpression'
          ? placeholderProp.value
          : undefined
      defaultValue =
        (propDefaults && property(propDefaults, 'placeholderClass')) ??
        destructuredDefault ??
        (runtimeOptions && property(runtimeOptions, 'default')) ??
        null
    }
    return defaultValue
  }

  let typeLookup:
    | {
        declared: boolean
        dependencies: { files: Set<string>; failed: boolean }
      }
    | undefined
  function resolvePlaceholderPropType(
    typeToResolve = getBindings().typeToResolve
  ) {
    if (typeLookup) return typeLookup.declared
    if (!typeToResolve) return false

    // 只在透传无法从直接声明确定时查询类型，复用已解析的脚本。
    const { script, setup } = getBindings()
    const { filename, source } = descriptor
    const dependencies = { files: new TypeLookupDependencies(), failed: false }
    const context: SimpleTypeResolveContext = {
      filename,
      source,
      ast: script.length ? script.concat(setup) : setup,
      options: { fs: compilerOptions?.script?.fs ?? createVueCompilerFs() },
      deps: dependencies.files,
      propsTypeDecl: typeToResolve,
      propsRuntimeDefaults: undefined,
      propsDestructuredBindings: {},
      emitsTypeDecl: undefined,
      isCE: false,
      helper: (name) => name,
      getString: (node) => source.slice(node.start ?? 0, node.end ?? 0),
      error(message) {
        throw new Error(message)
      },
    }
    let declared = false
    try {
      const { props } = resolveTypeElements(context, typeToResolve)
      declared =
        Object.hasOwn(props, 'placeholderClass') ||
        Object.hasOwn(props, 'placeholder-class')
    } catch {
      // 类型错误由正式编译报告，同时保留已找到的监听依赖。
      dependencies.failed = true
    } finally {
      // 正式编译需要重新记录完整的传递依赖，清掉本次解析留下的类型缓存。
      for (const file of dependencies.files) invalidateTypeCache(file)
    }
    typeLookup = { declared, dependencies }
    return declared
  }

  function declaresPlaceholderClass() {
    // 本地声明和 withDefaults 已能确认该属性时，无需进一步解析类型。
    return !!(getBindings().placeholderProp || getPlaceholderClassDefault())
  }

  function isForwardedPlaceholderProps(name: string) {
    const { propsObjects, locals, imports } = getBindings()
    return (
      (propsObjects.has(name) ||
        (name === '$props' && !locals.has(name) && !imports.has(name))) &&
      (declaresPlaceholderClass() || resolvePlaceholderPropType())
    )
  }

  function canForwardPlaceholderAttrs(implicit: boolean) {
    if (descriptor.script?.src || descriptor.scriptSetup?.src) return false
    const setup = descriptor.scriptSetup?.content || ''
    if (
      !descriptor.script &&
      !/defineProps|defineOptions/.test(setup) &&
      (implicit || !setup.includes('$attrs'))
    ) {
      return true
    }
    const {
      options,
      setupOptions,
      unknownOptions,
      propDeclarations,
      propsType,
      locals,
      imports,
    } = getBindings()
    if (
      unknownOptions ||
      (!implicit && (locals.has('$attrs') || imports.has('$attrs'))) ||
      declaresPlaceholderClass()
    ) {
      return false
    }
    for (const object of [options, setupOptions]) {
      if (
        object &&
        (!hasStaticObjectKeys(object) ||
          property(object, 'extends') ||
          property(object, 'mixins'))
      ) {
        return false
      }
    }
    if (implicit) {
      const inheritAttrs =
        (setupOptions && property(setupOptions, 'inheritAttrs')) ??
        (options && property(options, 'inheritAttrs'))
      if (inheritAttrs) {
        const value = unwrapTSNode(inheritAttrs)
        if (value.type !== 'BooleanLiteral' || !value.value) return false
      }
    }
    // 已声明的 prop 不属于 attrs，未知的运行时声明也无法确认透传。
    for (const prop of propDeclarations) {
      if (prop === propsType) continue
      if (
        prop.type === 'ObjectExpression'
          ? !hasStaticObjectKeys(prop)
          : prop.type !== 'ArrayExpression' ||
            prop.elements.some((element) => element?.type !== 'StringLiteral')
      ) {
        return false
      }
    }
    return (
      !propsType ||
      (!resolvePlaceholderPropType(propsType) &&
        !typeLookup?.dependencies.failed)
    )
  }

  function getVueReactiveHelper(callee: CallExpression['callee']) {
    const { imports, locals, vueImports } = getBindings()
    if (callee.type === 'Identifier' && !locals.has(callee.name)) {
      const imported = vueImports?.get(callee.name)
      if (isVueReactiveHelper(imported)) return imported
      if (
        compilerOptions?.autoImportVue &&
        !imports.has(callee.name) &&
        isVueReactiveHelper(callee.name)
      ) {
        return callee.name
      }
    }
    if (
      callee.type === 'MemberExpression' &&
      callee.object.type === 'Identifier' &&
      !locals.has(callee.object.name) &&
      vueImports?.get(callee.object.name) === '*'
    ) {
      const name = staticName(callee.property, callee.computed)
      if (isVueReactiveHelper(name)) return name
    }
  }

  function getConstant(name: string): Expression | Node[] {
    if (!descriptor.scriptSetup) return
    const init = getBindings().constants.get(name)
    const call = init && unwrapTSNode(init)
    if (call?.type !== 'CallExpression') return init

    // 只沿模板实际引用的脚本初始值展开已确认的 Vue 调用。
    const helper = getVueReactiveHelper(call.callee)
    if (call !== init && helper !== 'ref') return init
    const argument = call.arguments[0]
    if (helper === 'ref') {
      const value = argument && unwrapTSNode(argument)
      if (
        value?.type === 'StringLiteral' ||
        value?.type === 'TemplateLiteral'
      ) {
        return value
      }
    } else if (
      helper === 'computed' &&
      (argument?.type === 'ArrowFunctionExpression' ||
        argument?.type === 'FunctionExpression') &&
      !argument.params.length &&
      !argument.async &&
      !argument.generator
    ) {
      const { body } = argument
      if (body.type !== 'BlockStatement') return body
      const values: Node[] = []
      if (collectGetterReturns(body, values) !== undefined) {
        return values.length > 1 ? values : values[0]
      }
    }
  }

  return {
    getConstant,
    getPlaceholderClassDefault,
    inheritsPlaceholderClass: () => canForwardPlaceholderAttrs(true),
    forwardsPlaceholderAttrs: () => canForwardPlaceholderAttrs(false),
    isForwardedPlaceholderClass(expression: Expression) {
      if (!expression) return false
      if (expression.type === 'Identifier') {
        const { forwarded, imports, locals } = getBindings()
        return (
          forwarded.has(expression.name) ||
          (expression.name === 'placeholderClass' &&
            (!descriptor.scriptSetup ||
              (!locals.has(expression.name) &&
                !imports.has(expression.name))) &&
            (declaresPlaceholderClass() || resolvePlaceholderPropType()))
        )
      }
      if (
        (expression.type === 'MemberExpression' ||
          expression.type === 'OptionalMemberExpression') &&
        expression.object.type === 'Identifier' &&
        staticName(expression.property, expression.computed) ===
          'placeholderClass'
      ) {
        const { hasImportedPropsType, propsObjects } = getBindings()
        const { name } = expression.object
        // 直接导入的命名 props 沿用明确读取属性的判断，组合类型按需查询。
        return (
          (hasImportedPropsType && propsObjects.has(name)) ||
          isForwardedPlaceholderProps(name)
        )
      }
      return false
    },
    isForwardedPlaceholderProps,
    getTypeDependencies() {
      return typeLookup?.dependencies
    },
    getComponentSource(tag: string) {
      const { components } = getBindings()
      const camel = camelize(tag)
      return (
        components.get(tag) ??
        components.get(camel) ??
        components.get(capitalize(camel))
      )
    },
  }
}
