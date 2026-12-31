/**
 * 集中维护升级中心使用的平台能力。
 * 普通 Harmony 不支持 Vapor WGT；Harmony JSVM 与 Android/iOS Vapor 共用 WGT 流程。
 */
let supportsVaporWgt = false
// #ifdef VUE3-VAPOR && APP && (!APP-HARMONY || APP-HARMONY-JSVM)
supportsVaporWgt = true
// #endif

let isHarmonyJSVM = false
// #ifdef APP-HARMONY-JSVM
isHarmonyJSVM = true
// #endif

export { supportsVaporWgt, isHarmonyJSVM }
