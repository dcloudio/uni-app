import type { UTSBridge, UTSBridgeMethod } from '@dcloudio/uts'

// 与 UTS 编译器识别自定义 Element 的命名规则一致。
export function isAndroidElementClass(name: string) {
  return /^Uni.*Element(?:Impl)?$/.test(name)
}

export interface BridgeMember {
  name: string
  method?: UTSBridgeMethod
  getter?: UTSBridgeMethod
  setter?: UTSBridgeMethod
}

export function groupBridgeMembers(methods: UTSBridgeMethod[]) {
  const members = new Map<string, BridgeMember>()
  for (const method of methods) {
    let entry = members.get(method.name)
    if (!entry) {
      entry = { name: method.name }
      members.set(method.name, entry)
    }
    switch (method.type) {
      case 'method':
      case 'staticMethod':
        entry.method = method
        break
      case 'getter':
      case 'staticGetter':
        entry.getter = method
        break
      case 'setter':
      case 'staticSetter':
        entry.setter = method
        break
    }
  }
  return members
}

export function collectBridgeTypes(bridge: UTSBridge) {
  const classes = new Map(bridge.classes.map((type) => [type.name, type]))
  const types = new Map<string, Map<string, BridgeMember>>()
  function collect(name: string, path: string[]): Map<string, BridgeMember> {
    const cached = types.get(name)
    if (cached) return cached
    const cls = classes.get(name)
    if (!cls || path.includes(name)) {
      throw new Error(
        `Invalid UTS class hierarchy in ${bridge.uts_bridge_name} (${
          cls ? 'cyclic' : 'unknown base'
        }): ${[...path, name].join(' -> ')}`
      )
    }
    // 子类的同名属性覆盖基类；每个普通对象直接获得完整成员表。
    const members = new Map(
      cls.base_class ? collect(cls.base_class, [...path, name]) : undefined
    )
    for (const [key, value] of groupBridgeMembers(cls.methods)) {
      members.set(key, value)
    }
    types.set(name, members)
    return members
  }
  for (const type of bridge.classes) collect(type.name, [])
  // UTS 编译器已经为接口收集所有可见的继承成员和覆盖项。
  for (const type of bridge.interfaces) {
    types.set(type.name, groupBridgeMembers(type.methods))
  }
  return types
}
