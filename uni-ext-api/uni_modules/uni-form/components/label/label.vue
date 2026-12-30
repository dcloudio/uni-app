<template>
  <view
    <!-- #ifdef WEB -->
    @mouseover.capture="handleMouseover"
    @mouseleave="handleMouseleave"
    class="uni-label-root"
    :class="cursorClass"
    :aria-disabled="disabled"
    <!-- #endif -->
    @click="handleTap"
  >
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
  // #ifdef WEB
  import { subscribeLabelTargets } from '../common.ts'
  // #endif
  // Label that supports internal form controls (checkbox/radio/switch)
  // via provide/inject registration. Clicking the label will activate
  // the first registered control, or the one matching `for` if provided.
  import { LABEL_KEY, findLabelTarget } from '../common.ts'
  import { UniLabelElement } from './global.ts'
  import { ActivatableChild, LabelContext } from '../types.ts'

  interface LabelProps {
    /**
     * 是否禁用
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
        "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    disabled?: boolean;
    /**
     * 绑定控件的 id
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.11"
         },
         "android": {
           "unixVaporVer": "5.21"
         },
        "harmony": {
           "unixVaporVer": "5.0"
         }
       }
     }
     */
    for?: string;
  }

  const props = withDefaults(defineProps<LabelProps>(), {
    disabled: false,
    for: ''
  })

  defineOptions({
    name: 'label',
    // @ts-ignore
    rootElement: {
      class: UniLabelElement
    }
  })

  // Keep a small registry of children inside this label
  const children: Array<ActivatableChild> = []

  function register(child: ActivatableChild) {
    // #ifdef WEB
    // Use identity so anonymous children can also unregister reliably.
    const index = child.id ? children.findIndex(c => c.id === child.id) : -1
    if (index !== -1) children[index] = child
    else children.push(child)
    syncLabelHover()
    return () => {
      const index = children.indexOf(child)
      if (index !== -1) children.splice(index, 1)
      syncLabelHover()
    }
    // #endif
    // #ifndef WEB
    // prevent duplicate by id if available
    if (child.id && child.id.length > 0) {
      const idx = children.findIndex(c => c.id === child.id)
      if (idx !== -1) {
        children[idx] = child
        return
      }
    }
    children.push(child)
    // #endif
  }

  function unregister(id?: string) {
    if (!id) return
    const idx = children.findIndex(c => c.id === id)
    if (idx !== -1) {
      children.splice(idx, 1)
      // #ifdef WEB
      syncLabelHover()
      // #endif
    }
  }

  const ctx: LabelContext = { register, unregister }
  provide(LABEL_KEY, ctx)

  function findTarget(): ActivatableChild | null {
    // Prefer matching by `for` if provided
    if (props.for && props.for.length > 0) {
      const byId = children.find(c => c.id === props.for)
      if (byId) return byId
      const byScopeId = findLabelTarget(props.for)
      if (byScopeId) return byScopeId
    }
    if (children.length === 0) return null
    // Fallback to first child
    return children[0]
  }

  // #ifdef WEB
  const hoverSource = {}
  let mouseInside = false
  const hoverTarget = shallowRef<ActivatableChild | null>(null)
  // 鼠标停在文字上时，控件的选中或禁用状态也可能变化。
  const cursorClass = computed(() => {
    const target = hoverTarget.value
    if (props.disabled || target?.getDisabled?.()) return 'uni-label-disabled'
    return target?.canShowPointer?.() ? 'uni-label-pointer' : ''
  })

  function syncLabelHover() {
    const next = mouseInside && !props.disabled ? findTarget() : null
    if (next === hoverTarget.value) return
    hoverTarget.value?.setLabelHovered?.(hoverSource, false)
    hoverTarget.value = next
    next?.setLabelHovered?.(hoverSource, true)
  }

  // 在标签文字和控件之间移动时，控件及其子节点的悬停样式由控件自身处理。
  function handleMouseover(event: MouseEvent) {
    const target = event.target as Node
    mouseInside = !children.some(child => child.getElement?.()?.contains(target))
    syncLabelHover()
  }

  function handleMouseleave() {
    mouseInside = false
    syncLabelHover()
  }

  watch(() => [props.for, props.disabled], syncLabelHover)
  const unsubscribeLabelTargets = subscribeLabelTargets(syncLabelHover)
  onBeforeUnmount(() => {
    unsubscribeLabelTargets()
    handleMouseleave()
  })
  // #endif

  const handleTap = (event: UniPointerEvent) => {
    // #ifdef WEB
    // Web 通过 DOM 祖先识别按钮：旧宿主使用 uni-button 标签，Vapor 使用同名属性，新 UVue 使用同名根类。
    // 按钮已处理自身点击，跳过 Label 联动以免激活其他控件，同时保留业务事件冒泡。
    // Node、Element 和 closest 仅用于 Web，App 保持原有处理流程。
    const eventTarget = event.target as Node | null
    const element = eventTarget?.nodeType === 1
      ? eventTarget as Element
      : eventTarget?.parentElement
    if (element?.closest('uni-button, [uni-button], .uni-button')) {
      return
    }
    // #endif
    const classList: string[] = event.target?.classList ? event.target.classList : []
    // 索引遍历同时兼容 App 的数组和 Web 的 DOMTokenList，避免额外转换。
    for (let i = 0; i < classList.length; i++) {
      if (/^uni-(checkbox|radio|switch)/.test(classList[i])) {
        return
      }
    }
    if (props.disabled) {
      return
    }
    const target = findTarget()
    if (target == null) return
    if (target.getDisabled && target.getDisabled()) return
    // Activate the child control
    target.activate(event)
  }
</script>

<style>
  /* #ifdef WEB */
  /* 避免默认 overflow: hidden 裁剪子控件的焦点框。 */
  :where(.uni-label-root):focus-within {
    overflow: visible;
  }

  .uni-label-disabled {
    cursor: not-allowed;
  }

  .uni-label-pointer {
    cursor: pointer;
  }
  /* #endif */
</style>
