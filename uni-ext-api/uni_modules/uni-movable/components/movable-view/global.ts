export type MovableChangeDetail = { x: number, y: number, source: string }
export type MovableScaleDetail = { x: number, y: number, scale: number }

class MovableEvent<T> extends UniCustomEvent<T> {
  constructor(type: string, detail: T) {
    // #ifdef WEB
    super(type, { detail } as UniCustomEventOptions<T>)
    // #endif
    // #ifndef WEB
    super(type, detail)
    // #endif
  }
}

export class UniMovableChangeEvent extends MovableEvent<MovableChangeDetail> {
  constructor(x: number, y: number, source: string) {
    super('change', { x, y, source } as MovableChangeDetail)
  }
}

export class UniMovableScaleEvent extends MovableEvent<MovableScaleDetail> {
  constructor(x: number, y: number, scale: number) {
    super('scale', { x, y, scale } as MovableScaleDetail)
  }
}

export class UniMovableViewElement extends UniViewElementImpl {
  override tagName : string = 'MOVABLE-VIEW'
  override nodeName : string = 'MOVABLE-VIEW'
}
