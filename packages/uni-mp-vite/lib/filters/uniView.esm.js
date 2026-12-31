function handleStartAnimation (newValue, _ownerInstance, instance) {
  var info = {}
  info = JSON.parse(newValue)
  var element = _ownerInstance.selectComponent('#' + info.id)

  // playState leftTimes
  var state = element.getState()
  var animationId = info.animationId || 0
  if (
    info.playState === 'idle' &&
    animationId &&
    state.animationId &&
    state.animationId !== animationId
  ) {
    return
  }
  state.animationId = animationId
  state.playState = info.playState

  var startTime = null

  state.leftTimes = info.options.iterations || 1
  var currentStep = 0
  for (var classIndex = 0; classIndex < info.keyframes.length; classIndex++) {
    element.removeClass('__ct' + classIndex)
  }

  var duration =
    info.options.direction === 'alternate'
      ? info.options.duration * 2
      : info.options.duration

  function interpolateKeyframe (keyframes, usedTime) {
    var index = 0
    for (var i = 0; i < keyframes.length; i++) {
      if (keyframes[i]._startTime + keyframes[i]._duration >= usedTime) {
        index = i
        break
      }
    }
    var currentFrame = keyframes[index]
    return {
      style: currentFrame,
      index: index,
    }
  }

  function step () {
    if (animationId && state.animationId !== animationId) {
      return
    }
    var isCancelled = state.playState === 'idle'
    var currentTime = Date.now()
    if (startTime === null) {
      startTime = currentTime
    }
    var elapsedTime = currentTime - startTime

    if (isCancelled) {
      var lastFrame = info.keyframes[info.keyframes.length - 1]
      lastFrame.transition = 'none'
      element.setStyle(lastFrame)
      element.removeClass('__ct' + currentStep)
      return
    }

    var res = interpolateKeyframe(info.keyframes, elapsedTime)

    // currentStep removeClass
    if (!element.hasClass('__ct' + res.index) && elapsedTime < duration) {
      element.setStyle(res.style)
      element.addClass('__ct' + res.index)
    }
    if (currentStep !== res.index) {
      element.removeClass('__ct' + currentStep)
      currentStep = res.index
    }

    if (elapsedTime <= duration) {
      instance.requestAnimationFrame(step)
    } else {
      // done
      // element.callMethod('animationEnd')
      if (state.leftTimes > 1) {
        state.leftTimes--
        startTime = null
        instance.requestAnimationFrame(step)
        return
      } else if (state.leftTimes === -1) {
        // handle infinite
        startTime = null
        instance.requestAnimationFrame(step)
      }
    }
  }

  instance.requestAnimationFrame(step)
}

function sS (newValue, oldValue, _ownerInstance, instance) {
  if (newValue) {
    instance.setStyle(newValue)
  }
}
function sA (newValue, oldValue, _ownerInstance, instance) {
  if (newValue) {
    handleStartAnimation(newValue, _ownerInstance, instance)
  }
}
function sR (newValue, oldValue, _ownerInstance, instance) {
  if (!newValue) return
  var info = JSON.parse(newValue)
  var properties = {}
  if (typeof info.top === 'number') {
    properties.scrollTop = info.top
  }
  if (typeof info.left === 'number') {
    properties.scrollLeft = info.left
  }
  instance.setDOMProperty(properties)
}

function hs (value) {
  var top = 0
  var right = 0
  var bottom = 0
  var left = 0
  if (typeof value === 'number' && isFinite(value)) {
    top = right = bottom = left = value
  } else if (typeof value === 'string' && value !== '') {
    var number = Number(value)
    if (isFinite(number)) top = right = bottom = left = number
  } else if (value && typeof value === 'object') {
    top = hitSlopValue(value.top)
    right = hitSlopValue(value.right)
    bottom = hitSlopValue(value.bottom)
    left = hitSlopValue(value.left)
  }
  if (top === 0 && right === 0 && bottom === 0 && left === 0) return ''
  return '--uni-hit-slop-inset:' + (-top) + 'px ' + (-right) + 'px ' + (-bottom) + 'px ' + (-left) + 'px'
}

function hitSlopValue (value) {
  return typeof value === 'number' && isFinite(value) ? value : 0
}

var CLASS_MASK_APP = 1
var CLASS_MASK_PAGE = 1 << 1
var CLASS_MASK_COMPONENT = 1 << 2

function pushClass (result, seen, token, mask, keepRaw) {
  if (!token) return
  var type = token.charCodeAt(1)
  // 已带内部前缀的 class 不再按 mask 展开。
  if (
    token.charCodeAt(0) === 45 &&
    token.charCodeAt(2) === 45 &&
    (type === 97 || type === 112 || type === 99)
  ) {
    if (type === 99) {
      var marker = token.charCodeAt(3)
      // -c-: 后是支付宝查找外部样式所需的声明名。
      if (marker === 58) {
        pushUniqueClass(result, seen, token.slice(4))
        return
      }
      // 真实类名只向下级组件传递，不能命中当前组件的同名样式。
      if (keepRaw && marker === 45 && token.slice(3, 6) === '-c-') return
    }
    pushUniqueClass(result, seen, token)
    return
  }
  if (keepRaw) pushUniqueClass(result, seen, token)
  if (mask & CLASS_MASK_APP) pushUniqueClass(result, seen, '-a-' + token)
  if (mask & CLASS_MASK_PAGE) pushUniqueClass(result, seen, '-p-' + token)
  if (mask & CLASS_MASK_COMPONENT) pushUniqueClass(result, seen, '-c-' + token)
}

function pushUniqueClass (result, seen, token) {
  var key = '$' + token
  if (seen[key]) return
  seen[key] = true
  result.push(token)
}

function cls (value, mask, keepRaw) {
  if (!value) return ''
  keepRaw = keepRaw !== 0
  var result = []
  var seen = {}
  var input = '' + value
  var start = -1
  // 支付宝 SJS 禁止 RegExp，单次扫描 HTML 空白字符完成分词，避免额外 tokens 数组。
  for (var i = 0; i <= input.length; i++) {
    var code = i < input.length ? input.charCodeAt(i) : 32
    var isSpace = code === 32 || code === 9 || code === 10 || code === 13 || code === 12
    if (isSpace) {
      if (start !== -1) {
        pushClass(result, seen, input.slice(start, i), mask, keepRaw)
        start = -1
      }
    } else if (start === -1) {
      start = i
    }
  }
  return result.join(' ')
}

function hoverClass (value, mask) {
  // none 是小程序关闭 hover 效果的控制值；其他值复用普通 class 的分词、去重和前缀逻辑。
  return value === 'none' ? value : cls(value, mask)
}

function shouldUseNativeSlot(slots, name) {
  // #36115 具名插槽的 v-if 为 false 时，uS 中仍可能包含该槽名。
  // 此时会走原生插槽，若同时传入默认作用域插槽，支付宝仍可能不显示后备内容。
  // 没有插槽声明信息时，保留原生调用方的插槽行为。
  if (!slots || !slots.length) return true
  for (var i = 0; i < slots.length; i++) {
    var slot = slots[i]
    // uni-app x 用单元素数组标记文本插槽。
    if (
      slot === name ||
      (slot && typeof slot !== 'string' && slot[0] === name)
    ) {
      return true
    }
  }
  return false
}

export default {
  sNS: shouldUseNativeSlot,
  sS,
  sA,
  sR,
  hs,
  c: cls,
  h: hoverClass,
}
