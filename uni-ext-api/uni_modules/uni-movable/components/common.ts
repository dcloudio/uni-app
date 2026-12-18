import { MovableElement } from './movable-area/global.ts'

export const MOVABLE_AREA_KEY = 'UNI_MOVABLE_AREA'

export type MovableSize = { width: number, height: number }

export type MovableChild = {
  element: () => MovableElement | null,
  resize: () => void,
  beginScale: () => boolean,
  setScale: (ratio: number) => void,
  endScale: () => void
}

export type MovableAreaContext = {
  element: () => MovableElement | null,
  size: () => MovableSize,
  register: (child: MovableChild) => void,
  unregister: (child: MovableChild) => void
}

// #ifdef WEB
export type MovableElement = HTMLElement
// #endif
// #ifndef WEB
export type MovableElement = UniElement
// #endif