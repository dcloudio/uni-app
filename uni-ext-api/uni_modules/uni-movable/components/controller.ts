import { Spring, Friction, clamp, finite } from './physics.ts'

export type MovableOptions = {
  direction: string,
  inertia: boolean,
  outOfBounds: boolean,
  damping: number,
  friction: number,
  disabled: boolean,
  scale: boolean,
  scaleMin: number,
  scaleMax: number,
  animation: boolean
}

export type MovableUpdate = (x: number, y: number, scale: number, source: string, moved: boolean, scaled: boolean) => void

export class MovableController {
  options: MovableOptions
  update: MovableUpdate
  x: number = 0
  y: number = 0
  scale: number = 1
  width: number = 0
  height: number = 0
  areaWidth: number = 0
  areaHeight: number = 0
  ready: boolean = false
  dragging: boolean = false
  scaling: boolean = false
  frame: number = 0
  destroyed: boolean = false
  targetX: number = 0
  targetY: number = 0
  targetScale: number = 1
  private revision: number = 0
  private originX: number = 0
  private originY: number = 0
  private startX: number = 0
  private startY: number = 0
  private lastX: number = 0
  private lastY: number = 0
  private lastTime: number = 0
  private vx: number = 0
  private vy: number = 0
  private axis: string = ''
  private pinchScale: number = 1
  private animationTime: number = 0
  private mode: string = ''
  private source: string = ''
  private pending: boolean = false
  private pendingX: number = 0
  private pendingY: number = 0
  private springX: Spring = new Spring()
  private springY: Spring = new Spring()
  private springScale: Spring = new Spring()
  private friction: Friction = new Friction()

  constructor(options: MovableOptions, update: MovableUpdate) {
    this.options = options
    this.update = update
  }

  canX(): boolean { return this.options.direction == 'all' || this.options.direction == 'horizontal' }
  canY(): boolean { return this.options.direction == 'all' || this.options.direction == 'vertical' }

  adjustScale(value: number): number {
    if (!this.options.scale) return this.scale
    const min = clamp(finite(this.options.scaleMin, 0.1), 0.1, 10)
    const max = clamp(finite(this.options.scaleMax, 10), min, 10)
    return clamp(finite(value, 1), min, max)
  }

  limitX(value: number, scale: number): number {
    const bound = this.areaWidth - this.width * scale
    return clamp(value, Math.min(0, bound), Math.max(0, bound))
  }

  limitY(value: number, scale: number): number {
    const bound = this.areaHeight - this.height * scale
    return clamp(value, Math.min(0, bound), Math.max(0, bound))
  }

  apply(x: number, y: number, scale: number, source: string, notify: boolean = true) {
    if (this.destroyed) return
    x = finite(x, this.x)
    y = finite(y, this.y)
    scale = this.adjustScale(scale)
    const moved = Math.abs(x - this.x) > 0.001 || Math.abs(y - this.y) > 0.001
    const scaled = Math.abs(scale - this.scale) > 0.00001
    this.x = x
    this.y = y
    this.scale = scale
    this.targetX = x
    this.targetY = y
    this.targetScale = scale
    this.update(x, y, scale, source, notify && moved, notify && scaled)
  }

  cancel() {
    this.revision++
    if (this.frame != 0) cancelAnimationFrame(this.frame)
    this.frame = 0
    this.mode = ''
    this.pending = false
  }

  resize(areaWidth: number, areaHeight: number, width: number, height: number) {
    if (this.ready && this.areaWidth == areaWidth && this.areaHeight == areaHeight && this.width == width && this.height == height) return
    this.cancel()
    this.dragging = false
    this.scaling = false
    this.areaWidth = Math.max(0, finite(areaWidth, 0))
    this.areaHeight = Math.max(0, finite(areaHeight, 0))
    this.width = Math.max(0, finite(width, 0))
    this.height = Math.max(0, finite(height, 0))
    if (this.ready) this.apply(this.limitX(this.x, this.scale), this.limitY(this.y, this.scale), this.scale, '')
    this.ready = true
  }

  private schedule() {
    if (!this.destroyed && this.frame == 0) this.frame = requestAnimationFrame(() => { this.tick() })
  }

  flush() {
    if (!this.pending) return
    const x = this.pendingX
    const y = this.pendingY
    this.pending = false
    this.apply(x, y, this.scale, this.source)
  }

  private tick() {
    this.frame = 0
    if (this.destroyed) return
    if (this.mode == 'drag') {
      this.flush()
      return
    }
    const seconds = Math.max(0, Date.now() - this.animationTime) / 1000
    if (this.mode == 'spring') {
      const x = this.springX.value(seconds)
      const y = this.springY.value(seconds)
      const scale = this.springScale.value(seconds)
      const done = (Math.abs(x - this.springX.end) < 0.05 && Math.abs(y - this.springY.end) < 0.05 && Math.abs(scale - this.springScale.end) < 0.0001) || seconds > 5
      if (done) {
        this.mode = ''
        this.apply(this.springX.end, this.springY.end, this.springScale.end, this.source)
        return
      }
      const targetX = this.springX.end
      const targetY = this.springY.end
      const targetScale = this.springScale.end
      const revision = this.revision
      this.apply(x, y, scale, this.source)
      if (revision == this.revision) { this.targetX = targetX; this.targetY = targetY; this.targetScale = targetScale }
    } else if (this.mode == 'friction') {
      if (!this.options.inertia || this.options.disabled) { this.cancel(); return }
      const distance = this.friction.distance(seconds)
      const x = this.limitX(this.startX + this.friction.vx * distance, this.scale)
      const y = this.limitY(this.startY + this.friction.vy * distance, this.scale)
      const done = seconds >= this.friction.duration || (x == this.x && y == this.y)
      if (done) this.mode = ''
      this.apply(x, y, this.scale, 'friction')
      if (done) return
    } else {
      return
    }
    // 用户回调可能在派发事件时中断动画或卸载组件。
    if (this.mode == 'spring' || this.mode == 'friction') this.schedule()
  }

  moveTo(x: number, y: number, scale: number, source: string = '', animate: boolean = true) {
    this.cancel()
    this.dragging = false
    this.scaling = false
    scale = this.adjustScale(scale)
    x = this.limitX(finite(x, this.x), scale)
    y = this.limitY(finite(y, this.y), scale)
    this.targetX = x
    this.targetY = y
    this.targetScale = scale
    if (x == this.x && y == this.y && scale == this.scale) return
    if (!animate || !this.options.animation || !this.ready) {
      this.apply(x, y, scale, source)
      return
    }
    const damping = clamp(finite(this.options.damping, 20), 1, 1000)
    this.springX.reset(this.x, x, damping)
    this.springY.reset(this.y, y, damping)
    this.springScale.reset(this.scale, scale, damping)
    this.source = source
    this.animationTime = Date.now()
    this.mode = 'spring'
    this.schedule()
  }

  begin(x: number, y: number, time: number): boolean {
    if (!this.ready || this.destroyed || this.options.disabled || this.scaling || (!this.canX() && !this.canY())) return false
    this.cancel()
    this.targetX = this.x
    this.targetY = this.y
    this.targetScale = this.scale
    this.dragging = true
    this.originX = x
    this.originY = y
    this.startX = this.x
    this.startY = this.y
    this.lastX = this.x
    this.lastY = this.y
    this.lastTime = time
    this.vx = 0
    this.vy = 0
    this.axis = ''
    return true
  }

  drag(x: number, y: number, time: number): boolean {
    if (!this.dragging || this.options.disabled || this.scaling) return false
    const dx = x - this.originX
    const dy = y - this.originY
    if (this.axis == '' && Math.max(Math.abs(dx), Math.abs(dy)) >= 3) this.axis = Math.abs(dx) >= Math.abs(dy) ? 'horizontal' : 'vertical'
    if (this.axis == '' || (this.options.direction != 'all' && this.options.direction != this.axis)) return false
    let nextX = this.canX() ? this.startX + dx : this.x
    let nextY = this.canY() ? this.startY + dy : this.y
    const boundX = this.limitX(nextX, this.scale)
    const boundY = this.limitY(nextY, this.scale)
    this.source = 'touch'
    if (nextX != boundX || nextY != boundY) {
      if (this.options.outOfBounds) {
        this.source = 'touch-out-of-bounds'
        nextX = boundX + Math.sign(nextX - boundX) * Math.sqrt(Math.abs(nextX - boundX))
        nextY = boundY + Math.sign(nextY - boundY) * Math.sqrt(Math.abs(nextY - boundY))
      } else {
        nextX = boundX
        nextY = boundY
      }
    }
    const dt = time - this.lastTime
    if (dt > 0 && (nextX != this.lastX || nextY != this.lastY)) {
      this.vx = (nextX - this.lastX) * 1000 / dt
      this.vy = (nextY - this.lastY) * 1000 / dt
      this.lastTime = time
      this.lastX = nextX
      this.lastY = nextY
    }
    if (!this.pending && nextX == this.x && nextY == this.y) return true
    this.pendingX = nextX
    this.pendingY = nextY
    this.pending = true
    this.mode = 'drag'
    this.schedule()
    return true
  }

  end(time: number, cancelled: boolean = false) {
    if (!this.dragging) return
    const revision = this.revision
    this.flush()
    if (this.destroyed || revision != this.revision) return
    this.cancel()
    this.dragging = false
    const x = this.limitX(this.x, this.scale)
    const y = this.limitY(this.y, this.scale)
    if (x != this.x || y != this.y) {
      this.moveTo(x, y, this.scale, 'out-of-bounds')
    } else if (!cancelled && this.options.inertia && time - this.lastTime < 100 && (this.vx != 0 || this.vy != 0)) {
      const friction = finite(this.options.friction, 2)
      this.friction.reset(this.vx, this.vy, friction > 0 ? friction : 2)
      this.startX = this.x
      this.startY = this.y
      this.animationTime = Date.now()
      this.mode = 'friction'
      this.schedule()
    }
  }

  beginScale(): boolean {
    if (!this.ready || this.options.disabled || !this.options.scale || this.destroyed) return false
    const revision = this.revision
    this.flush()
    if (this.destroyed || revision != this.revision) return false
    this.cancel()
    this.dragging = false
    this.scaling = true
    this.pinchScale = this.scale
    return true
  }

  setScale(ratio: number) {
    if (!this.scaling || this.options.disabled || !this.options.scale) return
    const scale = this.adjustScale(this.pinchScale * ratio)
    const x = this.limitX(this.x + this.width * (this.scale - scale) / 2, scale)
    const y = this.limitY(this.y + this.height * (this.scale - scale) / 2, scale)
    if (scale != this.scale || x != this.x || y != this.y) this.apply(x, y, scale, '')
  }

  endScale() { this.scaling = false }

  destroy() {
    this.cancel()
    this.dragging = false
    this.scaling = false
    this.destroyed = true
  }
}
