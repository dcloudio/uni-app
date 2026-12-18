// 移植自 uni-components movable-view/utils.js 的弹簧和匀减速模型。
// 移除原型写法，显式处理零速度，避免惯性计算中出现 0 / 0。
export class Spring {
  start: number = 0
  end: number = 0
  damping: number = 20
  private r1: number = 0
  private r2: number = 0
  private a: number = 0
  private b: number = 0

  reset(start: number, end: number, damping: number) {
    this.start = start
    this.end = end
    this.damping = damping
    const root = Math.sqrt(damping * damping - 4 * 9 * damping * damping / 40)
    this.r1 = (-damping - root) / 2
    this.r2 = (-damping + root) / 2
    const offset = start - end
    this.b = -this.r1 * offset / (this.r2 - this.r1)
    this.a = offset - this.b
  }

  value(seconds: number): number {
    return this.end + this.a * Math.exp(this.r1 * seconds) + this.b * Math.exp(this.r2 * seconds)
  }
}

export class Friction {
  vx: number = 0
  vy: number = 0
  duration: number = 0

  reset(vx: number, vy: number, friction: number) {
    this.vx = Number.isFinite(vx) ? vx : 0
    this.vy = Number.isFinite(vy) ? vy : 0
    this.duration = Math.sqrt(this.vx * this.vx + this.vy * this.vy) / (1000 * friction)
  }

  distance(seconds: number): number {
    if (this.duration <= 0) return 0
    const time = Math.min(seconds, this.duration)
    return time - time * time / (2 * this.duration)
  }
}

export function finite(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function toPixels(value: number | string, rpxRatio: number): number {
  if (typeof value == 'number') return finite(value, 0)
  const text = value.trim().toLowerCase()
  if (text.endsWith('rpx') || text.endsWith('upx')) return finite(parseFloat(text), 0) * rpxRatio
  if (text.endsWith('px')) return finite(parseFloat(text), 0)
  return finite(Number(text), 0)
}
