import { createRpx2Unit, defaultWebVaporRpx2Unit } from './dom/style'

const { unit, unitRatio, unitPrecision } = defaultWebVaporRpx2Unit
const rpx2unit = /*#__PURE__*/ createRpx2Unit(unit, unitRatio, unitPrecision)
const hasRpxRE = /[ru]px/

// Web Vapor 模板、动态样式和 SSR 与样式表使用相同的换算规则。
export function normalizeRpx(value: string): string {
  return hasRpxRE.test(value) ? rpx2unit(value) : value
}
