// Compare JS function identities before the bridge wraps them in native callbacks.
const callbacks = new Map()
let nextId = 0
let activeDispatch = null

function dispatch(event) {
  for (const [callback, id] of Array.from(callbacks)) {
    // A previous listener may have removed and re-added this function.
    if (callbacks.get(callback) !== id) continue
    try {
      callback({ height: event.height, state: event.state })
    } catch (error) {
      console.error(error)
    }
  }
}

export function initOnKeyboardAnimationChange(on) {
  return function (callback) {
    if (callbacks.has(callback)) return
    if (callbacks.size === 0) {
      const listener = event => {
        if (activeDispatch === listener) dispatch(event)
      }
      on(listener)
      activeDispatch = listener
    }
    callbacks.set(callback, ++nextId)
  }
}

export function initOffKeyboardAnimationChange(off) {
  return function (callback) {
    if (callback == null) {
      callbacks.clear()
    } else if (!callbacks.delete(callback)) {
      return
    }
    if (callbacks.size === 0) {
      activeDispatch = null
      off(null)
    }
  }
}
