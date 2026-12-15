import type { UTSBridge } from '@dcloudio/uts'

type Native = NonNullable<UTSBridge['native']>
type Output = NonNullable<Native['flat_outputs']>[number]
type Field = Extract<
  Output['args'][number],
  { fields: unknown }
>['fields'][number]
type TypedResult = NonNullable<Native['methods'][number]['typed_result']>

function fieldWire(field: Field) {
  if (field.wire === 'string') return ['jstring', 'Ljava/lang/String;']
  if (field.wire === 'boolean') {
    return field.nullable
      ? ['jobject', 'Ljava/lang/Boolean;']
      : ['jboolean', 'Z']
  }
  return field.nullable ? ['jobject', 'Ljava/lang/Double;'] : ['jdouble', 'D']
}

function writeField(field: Field, value: string) {
  if (field.wire === 'string') return `WriteString(context, jni, ${value})`
  const boolean = field.wire === 'boolean'
  const convert = boolean ? 'Boolean' : 'Double'
  if (!field.nullable) {
    return `context.${convert}(${value}${boolean ? ' == JNI_TRUE' : ''})`
  }
  const unbox = boolean ? 'unboxBoolean' : 'unboxNumber'
  return `${value} ? context.${convert}(jni->Call${convert}Method(${value}, ${unbox})) : context.Null()`
}

export function flatOutputMethods(
  native: Native,
  resultShape: (value: TypedResult) => string
) {
  const outputs = native.flat_outputs || []
  const bodies: string[] = []
  const registrations: string[] = []
  const names = new Set<string>()
  let unboxBoolean = false
  let unboxNumber = false
  for (const output of outputs) {
    const { name, args } = output
    if (!/^flat[0-9]+$/.test(name) || names.has(name)) {
      throw new Error(`Invalid V3 flat output name: ${name}`)
    }
    names.add(name)
    if (!Array.isArray(args) || !args.some((arg) => arg !== 'value')) {
      throw new Error(`Missing record in V3 flat output ${name}`)
    }
    const params = ['JNIEnv* jni', 'jclass', 'jlong id']
    const descriptors = ['J']
    // Companion 实例接收者和 Long ID 共同占用三个 JVM 参数槽。
    let slots = 3
    function parameter(type: string, descriptor: string, arg: string) {
      params.push(type + ' ' + arg)
      descriptors.push(descriptor)
      slots += descriptor === 'D' ? 2 : 1
    }
    const body: string[] = []
    args.forEach((arg, i) => {
      const v = 'v' + i
      parameter('jobject', 'Ljava/lang/Object;', v)
      if (arg === 'value') {
        body.push(`    args[${i}] = ToJS(context.Env(), jni, ${v});`)
      } else if (arg && typeof arg === 'object' && 'typed' in arg) {
        if (!arg.typed || typeof arg.typed !== 'object' || 'fields' in arg) {
          throw new Error(`Invalid V3 typed output in ${name} argument ${i}`)
        }
        body.push(
          `    args[${i}] = WriteTypedResult(context, jni, ${v}, ${resultShape(
            arg.typed
          )});`
        )
      } else {
        if (
          !arg ||
          !arg.name ||
          !Array.isArray(arg.fields) ||
          arg.fields.length > 15
        ) {
          throw new Error(`Invalid V3 flat record in ${name} argument ${i}`)
        }
        const keys = new Set<string>()
        const dest = `fields${i}`
        body.push(`    std::array<napi_value, ${arg.fields.length}> ${dest}{};`)
        arg.fields.forEach((field, j) => {
          if (
            typeof field.name !== 'string' ||
            field.name.includes('\0') ||
            keys.has(field.name) ||
            'record' in field ||
            !['string', 'double', 'boolean'].includes(field.wire) ||
            typeof field.nullable !== 'boolean'
          ) {
            throw new Error(`Invalid V3 flat field in ${name} argument ${i}`)
          }
          keys.add(field.name)
          if (field.nullable && field.wire === 'double') unboxNumber = true
          if (field.nullable && field.wire === 'boolean') unboxBoolean = true
          const p = `v${i}f${j}`
          const [type, descriptor] = fieldWire(field)
          parameter(type, descriptor, p)
          body.push(`    ${dest}[${j}] = ${writeField(field, p)};`)
          if (field.wire === 'string' || field.nullable) {
            body.push(
              `    if (!${dest}[${j}] || jni->ExceptionCheck()) return false;`
            )
          }
        })
        const keysName = `keys${i}`
        if (keys.size) {
          body.push(
            `    static constexpr const char* ${keysName}[] = {${[...keys]
              .map((k) => JSON.stringify(k))
              .join(', ')}};`
          )
        }
        body.push(
          `    static constexpr FlatRecordShape shape${i}{${
            keys.size ? keysName : 'nullptr'
          }, ${keys.size}};`
        )
        body.push(
          `    args[${i}] = WriteFlatRecord(context, jni, ${v}, shape${i}, ${dest});`
        )
      }
      body.push(`    if (!args[${i}]) return false;`)
    })
    if (slots > 255) throw new Error(`Too many JVM parameter slots in ${name}`)
    bodies.push(`jobject JNICALL Native_${name}(${params.join(', ')}) {
  return DeliverFlat<${
    args.length
  }>(jni, id, [&](fast::Context& context, std::array<napi_value, ${
      args.length
    }>& args) {
${body.join('\n')}
    return true;
  });
}`)
    const signature = `(${descriptors.join('')})Ljava/lang/Object;`
    registrations.push(
      `    {"${name}", "${signature}", reinterpret_cast<void*>(Native_${name})},`
    )
  }
  for (const method of native.methods) {
    if (
      method.flat_result &&
      (method.result !== 'object' || method.result_record || !outputs.length)
    ) {
      throw new Error(`Invalid V3 flat result for method ${method.method_id}`)
    }
  }
  const registration = registrations.length
    ? `  static const JNINativeMethod flatMethods[] = {
${registrations.join('\n')}
  };
  if (jni->RegisterNatives(local, flatMethods, std::size(flatMethods)) != JNI_OK) return false;
`
    : ''
  return {
    source: bodies.join('\n\n'),
    registration,
    unboxNumber,
    unboxBoolean,
  }
}
