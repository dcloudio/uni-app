import type { UTSBridge } from '@dcloudio/uts'
import { flatOutputMethods } from './bridgeV3FlatOutput'
import { collectBridgeTypes, isAndroidElementClass } from './bridgeV3Types'

type Native = NonNullable<UTSBridge['native']>
type Method = Native['methods'][number]
type CallbackInput = NonNullable<Method['callback_inputs']>[number]
type ValueShape = NonNullable<Native['result_records']>[string][string]
type WireType = Method['result']

const descriptor: Record<WireType | 'callback_id', string> = {
  callback_id: 'J',
  double: 'D',
  boolean: 'Z',
  string: 'Ljava/lang/String;',
  object: 'Ljava/lang/Object;',
  void: 'V',
}
const jniType: Record<WireType, string> = {
  double: 'Double',
  boolean: 'Boolean',
  string: 'Object',
  object: 'Object',
  void: 'Void',
}

type Scalar = Exclude<Method['params'][number], object>
type ResultRecord = NonNullable<Method['result_record']>

function layouts(method: Method) {
  const keys: string[][] = []
  const inputs = method.params.map((param) => {
    if (typeof param === 'string') return -1
    return keys.push(param.fields.map((f) => f.name)) - 1
  })
  const output = method.result_record
    ? keys.push(method.result_record.fields.map((f) => f.name)) - 1
    : -1
  return { inputs, output, keys }
}

// 按输入位置引用布局，提前分配索引以支持相互引用的 DTO。
function callbackShapes(native: Native) {
  const indices = new Map<string, number>()
  const declarations: string[] = []
  const definitions: string[] = []
  function shape(input: CallbackInput): string {
    const key = JSON.stringify(input)
    const existing = indices.get(key)
    if (existing !== undefined) return `callbackShape${existing}`
    const id = indices.size
    const name = `callbackShape${id}`
    indices.set(key, id)
    declarations.push(`extern const CallbackShape ${name};`)
    let fields = 'nullptr'
    let size = '0'
    let element = 'nullptr'
    const union = typeof input === 'object' && 'function_or' in input
    const container = union ? input.function_or : input
    if (typeof container === 'object' && 'array' in container) {
      element = '&' + shape(container.array)
    } else if (typeof container === 'object' && 'record' in container) {
      const record = native.callback_records?.[container.record]
      if (!record)
        throw new Error(`Missing callback layout for ${container.record}`)
      fields = `callbackFields${id}`
      const pairs = Object.entries(record).map(
        ([key, child]) => `  {u${JSON.stringify(key)}, &${shape(child)}},`
      )
      definitions.push(
        `const CallbackField ${fields}[] = {\n${pairs.join('\n')}\n};`
      )
      size = `std::size(${fields})`
    }
    definitions.push(
      `const CallbackShape ${name}{${
        union || typeof input === 'string'
      }, ${fields}, ${size}, ${element}};`
    )
    return name
  }
  return { shape, source: () => [...declarations, ...definitions].join('\n') }
}

// 字段描述按完整泛型实参区分，只有 JVM 类名和 R8 保留规则需要擦除泛型。
function resultClassName(record: string) {
  return record.split('<', 1)[0]
}

// 同步返回、回调和 Promise 共用类型描述。先声明再填充字段，以支持递归 type。
function resultShapes(native: Native, prefix: string) {
  const names = new Map<string, string>()
  const declarations: string[] = []
  const definitions: string[] = []
  const scalars = {
    number: 'Number',
    boolean: 'Boolean',
    string: 'String',
    dynamic: 'Dynamic',
  }
  function shape(value: ValueShape): string {
    const key = JSON.stringify(value)
    const existing = names.get(key)
    if (existing) return existing
    const id = names.size
    const name = `resultShape${id}`
    names.set(key, name)
    declarations.push(`extern const ResultShape ${name};`)
    let kind: string
    let clazz = 'nullptr'
    let fields = 'nullptr'
    let count = '0'
    let element = 'nullptr'
    if (
      typeof value === 'string' &&
      Object.prototype.hasOwnProperty.call(scalars, value)
    ) {
      kind = scalars[value]
    } else if (value && typeof value === 'object' && 'array' in value) {
      kind = 'Array'
      element = '&' + shape(value.array)
    } else if (value && typeof value === 'object' && 'record' in value) {
      kind = 'Record'
      const record = native.result_records?.[value.record]
      if (
        !record ||
        !Object.prototype.hasOwnProperty.call(
          native.result_records,
          value.record
        )
      ) {
        throw new Error(`Missing V3 result record for ${value.record}`)
      }
      clazz = JSON.stringify(prefix + resultClassName(value.record))
      const pairs = Object.entries(record).map(([key, child]) => {
        if (key.includes('\0'))
          throw new Error(`Invalid V3 result field in ${value.record}`)
        return `  {u${JSON.stringify(key)}, &${shape(child)}},`
      })
      if (pairs.length) {
        fields = `resultFields${id}`
        count = `std::size(${fields})`
        definitions.push(
          `const ResultField ${fields}[] = {\n${pairs.join('\n')}\n};`
        )
      }
    } else {
      throw new Error(`Invalid V3 result shape: ${key}`)
    }
    definitions.push(
      `const ResultShape ${name}{ResultKind::${kind}, ${clazz}, ${fields}, ${count}, ${element}};`
    )
    return name
  }
  function forMethod(method: Method) {
    if (method.typed_result === undefined) return
    if (
      method.result !== 'object' ||
      method.completion ||
      method.flat_result ||
      method.result_record ||
      typeof method.typed_result !== 'object'
    ) {
      throw new Error(`Invalid V3 typed result for method ${method.method_id}`)
    }
    return shape(method.typed_result)
  }
  return {
    shape,
    forMethod,
    source: () => [...declarations, ...definitions].join('\n'),
  }
}

function overload(
  method: Method,
  argc: number,
  callbacks: ReturnType<typeof callbackShapes>,
  resultShape?: string,
  recordId?: number
) {
  const shape = layouts(method)
  const name = `m${method.method_id}_${argc}`
  const wires: string[] = []
  const length = argc + Number(method.completion)
  const lines: string[] = []
  function read(wire: Scalar, value: string, input?: CallbackInput) {
    const name =
      wire === 'callback_id'
        ? 'CallbackId'
        : input
        ? 'TypedObject'
        : wire[0].toUpperCase() + wire.slice(1)
    const layout =
      input && wire !== 'callback_id' ? ', ' + callbacks.shape(input) : ''
    lines.push(
      `      if (!Read${name}(context, jni, ${value}, values[${wires.length}]${layout})) return ArgumentError(env);`
    )
    wires.push(descriptor[wire])
  }
  if (method.receiver) read('object', 'info.This()')
  method.params.slice(0, argc).forEach((param, i) => {
    const arg = `info.Arg(${i})`
    if (typeof param === 'string')
      return read(param, arg, method.callback_inputs?.[i])
    lines.push(
      `      fast::Object input${i};`,
      `      fast::LocalObjectLayout keys${i};`,
      `      if (!ReadRecord(context, ${arg}, *layouts.values[${shape.inputs[i]}], input${i}, keys${i})) return ArgumentError(env);`
    )
    param.fields.forEach((field, j) => {
      const prop = `p${i}_${j}`
      lines.push(
        `      napi_value ${prop};`,
        `      if (context.GetProperty(input${i}, keys${i}, ${j}, &${prop}) != napi_ok) return ArgumentError(env);`
      )
      read(field.wire, prop)
    })
  })
  // Promise 完成回调始终按 Long ID 传入 Kotlin。
  if (method.completion) read('callback_id', `info.Arg(${length - 1})`)
  const hasDirectCallback = wires.includes(descriptor.callback_id)
  if (method.flat_result) {
    lines.push(
      '      FlatResultScope flatResult(env);',
      `      values[${wires.length}].j = flatResult.Id();`
    )
    wires.push('J')
  }
  const signature = `(${wires.join('')})${descriptor[method.result]}`
  if (wires.length) lines.unshift(`      jvalue values[${wires.length}]{};`)
  const call = `jni->CallStatic${
    jniType[method.result]
  }MethodA(clazz, ${name}, ${wires.length ? 'values' : 'nullptr'})`
  lines.push(
    `      ${method.result === 'void' ? '' : 'auto result = '}${call};`,
    '      if (ThrowIfJavaException(env, jni)) return;'
  )
  if (hasDirectCallback) {
    lines.push('      callbacks.CommitDirectArguments();')
  }
  if (method.flat_result) {
    lines.push(
      '      if (auto value = flatResult.Value()) return info.Return(value);'
    )
  }
  const returns = {
    void: 'return info.ReturnUndefined();',
    boolean: 'return info.ReturnBoolean(result == JNI_TRUE);',
    double: 'return info.ReturnDouble(result);',
    string:
      'return info.Return(WriteString(context, jni, static_cast<jstring>(result)));',
    object: resultShape
      ? `return info.Return(WriteTypedResult(context, jni, result, ${resultShape}));`
      : recordId === undefined
      ? 'return info.Return(ToJS(env, jni, result));'
      : `return info.Return(Result${recordId}(context, jni, result, *layouts.values[${shape.output}]));`,
  }
  lines.push(`      ${returns[method.result]}`)
  return {
    name,
    signature,
    body: [`    case ${length}: {`, ...lines, '    }'].join('\n'),
  }
}

const primitiveReaders: Record<string, string> = {
  Z: 'Boolean',
  I: 'Int',
  J: 'Long',
  S: 'Short',
  B: 'Byte',
  D: 'Double',
  F: 'Float',
}

function resultReader(record: ResultRecord, id: number) {
  const reads = record.fields.map(({ descriptor }, i) => {
    const field = `record${id}[${i}]`
    const primitive = primitiveReaders[descriptor]
    if (primitive) {
      const get = `jni->Get${primitive}Field(result, ${field})`
      return `  values[${i}] = context.${
        primitive === 'Boolean' ? 'Boolean' : 'Double'
      }(${get});`
    }
    let convert: string
    if (descriptor === 'Ljava/lang/String;')
      convert = 'WriteString(context, jni, static_cast<jstring>(value))'
    else if (descriptor === 'Ljava/lang/Boolean;')
      convert =
        'context.Boolean(jni->CallBooleanMethod(value, unboxBoolean) == JNI_TRUE)'
    else convert = 'context.Double(jni->CallDoubleMethod(value, unboxNumber))'
    return `  {
    jobject value = jni->GetObjectField(result, ${field});
    values[${i}] = value ? ${convert} : context.Null();
    if (value) jni->DeleteLocalRef(value);
  }`
  })
  return `napi_value Result${id}(fast::Context& context, JNIEnv* jni, jobject result, const fast::ObjectLayout& shape) {
  if (!result) return context.Null();
  fast::LocalObjectLayout layout;
  context.BindLayout(shape, &layout);
  std::array<napi_value, ${record.fields.length}> values;
${reads
  .map(
    (read, i) =>
      read +
      `\n  if (ThrowIfJavaException(context.Env(), jni) || !values[${i}]) return nullptr;`
  )
  .join('\n')}
  return context.CreateObject(layout, values);
}`
}

/** 每个内置 Android UTS 模块生成一个可独立编译的 C++ 文件。 */
export function genBridgeV3Cpp(
  bridge: UTSBridge,
  kotlinPackage: string
): string {
  const native = bridge.native
  if (native?.version !== 3) {
    throw new Error(
      `UTS compiler did not emit V3 JNI metadata for ${bridge.uts_bridge_name}`
    )
  }
  const prefix = kotlinPackage.replace(/\./g, '/') + '/'
  const types = collectBridgeTypes(bridge)
  const elements = new Set(
    bridge.classes
      .filter((type) => isAndroidElementClass(type.name))
      .map((type) => type.name)
  )
  const members: string[] = []
  const descriptors: string[] = []
  for (const [name, type] of types) {
    if (elements.has(name)) continue
    const table = `members${descriptors.length}`
    if (type.size) {
      const entries = Array.from(
        type.values(),
        ({ name, method, getter, setter }) =>
          `  {${JSON.stringify(name)}, ${method?.method_id ?? -1}, ${
            getter?.method_id ?? -1
          }, ${setter?.method_id ?? -1}, ${
            (method ?? getter)?.async ?? false
          }},`
      )
      members.push(
        `static constexpr InstanceMember ${table}[] = {\n${entries.join(
          '\n'
        )}\n};`
      )
    }
    descriptors.push(
      `  {${JSON.stringify(prefix + name)}, ${
        type.size ? table + ', std::size(' + table + ')' : 'nullptr, 0'
      }},`
    )
  }
  if (descriptors.length) {
    members.push(
      `static constexpr InstanceType types[] = {\n${descriptors.join('\n')}\n};`
    )
  }
  const records: ResultRecord[] = []
  const results = resultShapes(native, prefix)
  const flat = flatOutputMethods(native, results.shape)
  const callbacks = callbackShapes(native)
  const accessors = native.methods.map((method) => {
    const resultShape = results.forMethod(method)
    let recordId: number | undefined
    if (method.result_record) {
      const name = method.result_record.name
      const index = records.findIndex((record) => record.name === name)
      recordId = index === -1 ? records.push(method.result_record) - 1 : index
    }
    const arms: ReturnType<typeof overload>[] = []
    for (let argc = method.required; argc <= method.params.length; argc++) {
      arms.push(overload(method, argc, callbacks, resultShape, recordId))
    }
    const keys = layouts(method).keys
    const body = `void Call${method.method_id}(fast::CallbackInfo& info) {
  auto& context = info.GetContext();
  napi_env env = context.Env();
${
  keys.length ? '  auto& layouts = *static_cast<Layouts*>(info.Data());\n' : ''
}  auto* jni = GetJNIEnv();
  if (!jni) { napi_throw_error(env, nullptr, "UTS bridge JNI is unavailable"); return; }
  if (jni->PushLocalFrame(32) != JNI_OK) { ThrowIfJavaException(env, jni); return; }
  LocalFrame frame{jni};
${
  method.callback_inputs && Object.keys(method.callback_inputs).length
    ? '  CallbackArgumentScope callbacks{env, jni};\n'
    : ''
}  switch (info.Length()) {
${arms.map((arm) => arm.body).join('\n')}
    default: return ArgumentError(env);
  }
}`
    return { id: method.method_id, arms, body, keys }
  })
  const arms = accessors.flatMap((accessor) => accessor.arms)
  const fields = records.flatMap((r) => r.fields)
  const unbox = [
    {
      enabled:
        flat.unboxBoolean ||
        fields.some((f) => f.descriptor === 'Ljava/lang/Boolean;'),
      name: 'unboxBoolean',
      clazz: 'java/lang/Boolean',
      method: 'booleanValue',
      signature: '()Z',
    },
    {
      enabled:
        flat.unboxNumber ||
        fields.some(
          (f) =>
            f.descriptor.startsWith('L') &&
            !['Ljava/lang/String;', 'Ljava/lang/Boolean;'].includes(
              f.descriptor
            )
        ),
      name: 'unboxNumber',
      clazz: 'java/lang/Number',
      method: 'doubleValue',
      signature: '()D',
    },
  ].filter((item) => item.enabled)
  const cache = arms.length
    ? `jclass clazz{};
${arms.map(({ name }) => `jmethodID ${name}{};`).join('\n')}
${unbox.map(({ name }) => `jmethodID ${name}{};`).join('\n')}
${records
  .map((record, i) => `jfieldID record${i}[${record.fields.length}]{};`)
  .join('\n')}

${flat.source ? flat.source + '\n\n' : ''}bool CacheMethods(JNIEnv* jni) {
  static std::mutex mutex;
  std::lock_guard<std::mutex> lock(mutex);
  if (clazz) return true;
  if (jni->PushLocalFrame(16) != JNI_OK) return false;
  LocalFrame frame{jni};
  jclass local = FindClass(jni, ${JSON.stringify(prefix + 'UniUTSBridgeV3')});
  if (!local) return false;
${arms
  .map(
    ({
      name,
      signature,
    }) => `  ${name} = jni->GetStaticMethodID(local, "${name}", "${signature}");
  if (!${name}) return false;`
  )
  .join('\n')}
${unbox
  .map(
    ({
      name,
      clazz,
      method,
      signature,
    }) => `  ${name} = InstanceMethod(jni, "${clazz}", "${method}", "${signature}");
  if (!${name}) return false;`
  )
  .join('\n')}
${records
  .map(
    (r, i) => `  {
    static constexpr const char* fields[][2] = {${r.fields
      .map(
        (f) => `{${JSON.stringify(f.name)}, ${JSON.stringify(f.descriptor)}}`
      )
      .join(', ')}};
    if (!CacheRecord(jni, ${JSON.stringify(
      prefix + r.name
    )}, fields, record${i}, ${r.fields.length})) return false;
  }`
  )
  .join('\n')}
${flat.registration}  clazz = static_cast<jclass>(jni->NewGlobalRef(local));
  return clazz != nullptr;
}`
    : ''
  return `#include "uniappx/uts/bridge_v3_fast.h"
#include <iterator>
#include <mutex>

namespace {
using namespace uniappx::uts::v3;
${[results.source(), cache, callbacks.source()].filter(Boolean).join('\n')}
${members.join('\n')}

${records.map(resultReader).join('\n\n')}
${accessors.map((a) => a.body).join('\n\n')}

napi_status Install([[maybe_unused]] napi_env env, [[maybe_unused]] napi_value exports) {
${
  arms.length
    ? `  auto* jni = GetJNIEnv();
  if (!jni || !CacheMethods(jni)) {
    if (!jni || !ThrowIfJavaException(env, jni)) napi_throw_error(env, nullptr, "Failed to resolve generated UTS bridge methods");
    return napi_pending_exception;
  }\n`
    : ''
}${
    accessors.some((a) => a.keys.length)
      ? `  napi_value sample, prototype;
  if (auto s = napi_create_object(env, &sample); s != napi_ok) return s;
  if (auto s = napi_get_prototype(env, sample, &prototype); s != napi_ok) return s;\n`
      : ''
  }${accessors
    .map(
      ({ id, keys }) => `  {
${keys.length ? '    auto layouts = std::make_unique<Layouts>();\n' : ''}${keys
        .map(
          (
            names,
            index
          ) => `    static constexpr const char* keys${index}[] = {${names
            .map((n) => JSON.stringify(n))
            .join(', ')}};
    if (auto s = layouts->Add(env, prototype, keys${index}); s != napi_ok) return s;\n`
        )
        .join(
          ''
        )}    if (auto s = ExportMethod(env, exports, ${id}, "m${id}", Call${id}, ${
        keys.length ? 'std::move(layouts)' : 'nullptr'
      }); s != napi_ok) return s;
  }\n`
    )
    .join('')}  return ${
    descriptors.length
      ? 'DefineInstanceTypes(env, exports, types, std::size(types))'
      : 'napi_ok'
  };
}

[[maybe_unused]] const bool registered = RegisterModule(${JSON.stringify(
    bridge.uts_bridge_name
  )}, Install);
}  // namespace
`
}

/** 保留 JNI 按名查找的类型和固定布局字段，防止 R8 改名或消除。 */
export function genBridgeV3KeepRules(bridge: UTSBridge, kotlinPackage: string) {
  const rules = new Set(
    [...bridge.classes, ...bridge.interfaces].map(
      ({ name }) => `-keep class ${kotlinPackage}.${name}`
    )
  )
  if (bridge.native?.flat_outputs?.length) {
    rules.add(`-keepclassmembers class ${kotlinPackage}.UniUTSBridgeV3 {
    native <methods>;
}`)
  }
  for (const name of Object.keys(bridge.native?.result_records || {})) {
    rules.add(
      `-keep class ${kotlinPackage}.${resultClassName(name)} { <fields>; }`
    )
  }
  for (const method of bridge.native?.methods || []) {
    const record = method.result_record
    if (record) {
      rules.add(
        `-keep class ${kotlinPackage}.${record.name} {\n${record.fields
          .map(({ name }) => `    *** ${name};`)
          .join('\n')}\n}`
      )
    }
  }
  return Array.from(rules, (rule) => rule + '\n').join('')
}
