export enum UTSTarget {
  KOTLIN = 'kotlin',
  SWIFT = 'swift',
  ARKTS = 'arkts',
}
export interface UTSParserConfig {
  /**
   * Defaults to `false`
   */
  allowImportWithoutSpecifiers?: boolean
  /**
   * Defaults to `false`
   */
  noGetterOrSetterProp?: boolean
}

export type UTSParseOptions = UTSParserConfig & {
  filename?: string
  comments?: boolean
  noColor?: boolean
}

export type UTSInputOptions = UTSParseOptions & {
  root: string
  pluginId?: string
  filename: string
  fileContent?: string
  fileAppendContent?: string
  paths: Record<string, string>
  externals?: string[]
  uniModules?: string[]
  uniModulesPrefix?: string
  uniXPages?: string[]
  globals?: {
    envs?: Record<string, string>
    vars?: Record<string, string>
  }
  parseOptions?: {
    tsx?: boolean
    noEarlyErrors?: boolean
    allowComplexUnionType?: boolean
    allowTsLitType?: boolean
  }
}

export type UTSOutputOptions = {
  outDir: string
  noEmit?: boolean
  outFilename?: string
  package: string
  utsBridgeName?: string
  utsBridgeV3?: boolean
  banner?: string
  footer?: string
  imports?: string[]
  sourceMap?: boolean | string
  inlineSourcesContent?: boolean
  errorFormat?: 'pretty' | 'json' // 默认 pretty
  extname: string
  logFilename?: boolean
  noColor?: boolean
  public?: boolean // only for swift
  isX?: boolean
  isApp?: boolean
  isSingleThread?: boolean
  isPlugin?: boolean
  isModule?: boolean
  isExtApi?: boolean
  isPureSwift?: boolean
  /**
   * 是否由js驱动，目前仅安卓蒸汽模式使用此选项，用于控制编译插件时是否生成js调用相关的代码，默认值为false
   */
  isJsDriven?: boolean
  isDom2?: boolean
  split?: boolean
  splitClass?: boolean
  disableSplitManifest?: boolean
  disableOpenByDefault?: boolean
  removeImports?: boolean
  dropImports?: string[]
  returnExportIdent?: boolean
  forcePreprocess?: boolean
  uniAppX?: {
    uvueOutDir: string
  }
  transform?: {
    objToMap?: boolean
    disableUTSBooleanConversion?: boolean
    enableSwiftUtsArray?: boolean
    enableSwiftUtsMap?: boolean
    enableUtsNumber?: boolean
    enableNarrowType?: boolean
    enableGenericsParameterDefaults?: boolean
    enableInlineReified?: boolean
    paramDefaultValue?: boolean
    constructorInvocation?: boolean
    uniExtApiDefaultNamespace?: string
    uniExtApiNamespaces?: Record<string, [string, string]>
    uniExtApiDefaultParameters?: Record<string, string[]>
    uniExtApiProviderName?: string
    uniExtApiProviderService?: string
    uniExtApiProviderServicePlugin?: string
    uniExtApiProviders?: [string, string, string][]
    uvueClassNamePrefix?: string
    uvueClassNameOnlyBasename?: boolean
    uvueGenDefaultAs?: string
    disableReactiveObject?: boolean
    reactiveObjects?: string[]
    reactiveAll?: boolean
    uniCloudObjectInfo?: { name: string; methodList: string[] }[]
    autoImports?: Record<string, [string, string?][]>
    autoImportExternals?: Record<string, [string, string?][]>
    uniModulesArtifacts?: {
      name: string
      package: string
      scopedSlots: string[]
      declaration: string
    }[]
  }
  treeshake?: {
    manualPureFunctions?: string[]
    noSideEffects?: boolean
  }
  wrapperFunctionName?: string
  wrapperFunctionArgs?: [string, string][]
}
export interface UTSOptions {
  mode?: string
  hbxVersion: string
  vapor?: boolean
  input: UTSInputOptions
  output: UTSOutputOptions
}

export interface ToCppCodeOptions {
  code: string
  treeshake?: boolean
}

export type UTSBridgeMethodType =
  | 'function'
  | 'constructor'
  | 'staticMethod'
  | 'staticGetter'
  | 'staticSetter'
  | 'method'
  | 'getter'
  | 'setter'

export interface UTSBridgeMethod {
  name: string
  method_id: number
  type: UTSBridgeMethodType
  keep_alive: boolean
  async: boolean
  return_type?: string
}

export interface UTSBridgeFunction extends UTSBridgeMethod {
  is_default?: boolean
}

export interface UTSBridgeVariable {
  name: string
  value: number | boolean | string
}
export interface UTSBridgeClass {
  name: string
  base_class?: string
  prototype_only?: boolean
  is_default?: boolean
  constructor: UTSBridgeMethod
  static_methods: UTSBridgeMethod[]
  methods: UTSBridgeMethod[]
}

export interface UTSBridgeInterface {
  name: string
  methods: UTSBridgeMethod[]
}

type UTSBridgeWireType = 'double' | 'boolean' | 'string' | 'object' | 'void'
export type UTSBridgeCallbackInput =
  | 'function'
  | 'union'
  | { function_or: UTSBridgeCallbackInput }
  | { array: UTSBridgeCallbackInput }
  | { record: string }

type UTSBridgeValueShape =
  | 'number'
  | 'boolean'
  | 'string'
  | 'dynamic'
  | { record: string }
  | { array: UTSBridgeValueShape }

type UTSBridgeTypedResult = Exclude<UTSBridgeValueShape, string>

interface UTSBridgeNativeMethod {
  method_id: number
  receiver: boolean
  completion: boolean
  callback_inputs?: Record<number, UTSBridgeCallbackInput>
  required: number
  params: (
    | 'callback_id'
    | Exclude<UTSBridgeWireType, 'void'>
    | {
        fields: {
          name: string
          wire: Exclude<UTSBridgeWireType, 'object' | 'void'>
        }[]
      }
  )[]
  result: UTSBridgeWireType
  flat_result?: boolean
  typed_result?: UTSBridgeTypedResult
  result_record?: {
    name: string
    fields: { name: string; descriptor: string }[]
  }
}

export interface UTSBridge {
  uts_bridge_name: string
  functions: UTSBridgeFunction[]
  native?: {
    version: 3
    methods: UTSBridgeNativeMethod[]
    flat_outputs?: {
      name: string
      args: (
        | 'value'
        | { typed: UTSBridgeTypedResult }
        | {
            name: string
            fields: {
              name: string
              wire: 'string' | 'double' | 'boolean'
              nullable: boolean
            }[]
          }
      )[]
    }[]
    callback_records?: Record<string, Record<string, UTSBridgeCallbackInput>>
    result_records?: Record<string, Record<string, UTSBridgeValueShape>>
  }
  classes: UTSBridgeClass[]
  interfaces: UTSBridgeInterface[]
  variables?: UTSBridgeVariable[]
}

export interface UTSResult {
  filename?: string
  deps?: string[]
  uni_modules?: string[]
  chunks?: string[]
  changed?: string[]
  inject_apis?: string[]
  scoped_slots?: string[]
  custom_elements?: Record<string, string>
  exports?: string[]
  time?: number
  error?: Error
  uts_bridge?: UTSBridge
}

export interface UTSBundleOptions extends UTSOptions {}
