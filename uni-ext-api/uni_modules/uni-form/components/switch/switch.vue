<template>
  <view
    class="uni-switch"
    :class="classes(
      [enableTransition, 'transition-enabled'],
      [disabled, 'uni-switch-disabled'],
      [isLabelHovered, 'uni-switch-hover'],
      [isChecked, 'uni-switch-active'],
      [isChecked, switchActiveClass]
    )"
    :style="activeStyle"
    <!-- #ifdef WEB -->
    :tabindex="disabled ? -1 : 0"
    @keydown="handleKeydown"
    @keyup="handleKeyup"
    @blur="handleBlur"
    role="switch"
    :aria-checked="isChecked"
    :aria-disabled="disabled"
    <!-- #endif -->
    @click.stop="handleTap"
  >
    <view
      class="uni-switch-thumb"
      :class="classes(
        [enableTransition, 'thumb-transition-enabled'],
        [isChecked, 'uni-switch-active-thumb'],
        [isChecked, thumbActiveClass, thumbClass]
      )"
    ></view>
  </view>
</template>

<script lang="ts" setup>
  // #ifdef WEB
  import { createSpaceKeyHandlers, createLabelHoverState } from '../common.ts'
  // #endif
  import { FORM_KEY, LABEL_KEY, dispatchLabelClick, registerLabelTarget, classes } from '../common.ts'
  import { UniSwitchElement } from './global.ts'
  import { ActivatableChild, FormContext, LabelContext } from '../types.ts'

  interface SwitchProps {
    modelValue?: boolean;
    /**
     * switch 的颜色，同css的color
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.41"
         },
         "android": {
           "unixVaporVer": "5.41"
         },
         "harmony": {
           "unixVaporVer": "5.41"
         }
       }
     }
     */
    color?: string;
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
     * 当前是否选中，可用来设置默认选中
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
    checked?: boolean;
    /**
     * 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交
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
    name?: string;
    /**
     * 开关选择器滑块的类名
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
       },
       "web": {
         "uniVer": "x",
         "unixVer": "x"
       },
       "mp": {
         "weixin": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "x"
         },
         "alipay": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "x"
         }
       }
     }
     */
    thumbClass?: string.ClassString;
    /**
     * 开关选择器滑块选中的类名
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
       },
       "web": {
         "uniVer": "x",
         "unixVer": "x"
       },
       "mp": {
         "weixin": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "x"
         },
         "alipay": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "x"
         }
       }
     }
     */
    thumbActiveClass?: string.ClassString;
    /**
     * 开关选择器选中的类名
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
       },
       "web": {
         "uniVer": "x",
         "unixVer": "x"
       },
       "mp": {
         "weixin": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "x"
         },
         "alipay": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "x"
         }
       }
     }
     */
    switchActiveClass?: string.ClassString;
  }

  const props = withDefaults(defineProps<SwitchProps>(), {
    color: '',
    disabled: false,
    checked: false,
    modelValue: undefined,
    name: '',
    thumbClass: '',
    thumbActiveClass: '',
    switchActiveClass: ''
  })

  // #ifdef WEB
  const { handleKeydown, handleKeyup, handleBlur } = createSpaceKeyHandlers(() => props.disabled)
  const { isLabelHovered, setLabelHovered } = createLabelHoverState()
  let unregisterLabelChild: (() => void) | null = null
  // #endif
  // #ifndef WEB
  const isLabelHovered = false
  // #endif

  defineOptions({
    name: 'switch',
    // @ts-ignore
    rootElement: {
      class: UniSwitchElement
    },
    externalClasses: ['thumb-class', 'thumb-active-class', 'switch-active-class']
  })

  const attrs = useAttrs()
  const id = attrs.id

  const proxy = getCurrentInstance()?.proxy

  type UniSwitchChangeEventDetail = {
    value : boolean
  }

  class UniSwitchChangeEvent extends UniCustomEvent<UniSwitchChangeEventDetail> {
    constructor(value : boolean) {
      super('change', {
        detail: { value } as UniSwitchChangeEventDetail
      } as UniCustomEventOptions<UniSwitchChangeEventDetail>)
    }
  }

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    'update:checked': [value: boolean]
    change : [event: UniSwitchChangeEvent]
  }>()

  const formCtx = inject<FormContext | null>(FORM_KEY, null)
  const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
  let unregisterLabelTarget: (() => void) | null = null

  const localChecked = ref(props.checked)
  const isChecked = computed(() => props.modelValue ?? localChecked.value)
  const activeStyle = computed(() => {
    if (isChecked.value && props.color) {
      return { 'background-color': props.color }
    }
    return {}
  })
  const initialChecked = ref(false)
  const enableTransition = ref(false)

  const setChecked = (checked : boolean) => {
    if (isChecked.value === checked) return
    if (props.modelValue == null) localChecked.value = checked
    emit('update:modelValue', checked)
    emit('update:checked', checked)
  }

  watch(() => props.modelValue, (value, previous) => {
    if (value == null && previous != null) localChecked.value = previous
  }, { flush: 'sync' })

  watch(() => props.checked, (value : boolean) => {
    localChecked.value = value
  })

  onMounted(() => {
    initialChecked.value = isChecked.value
    // register with form if available
    if (formCtx && props.name) {
      formCtx.registerField({
        name: props.name,
        getValue: () => isChecked.value,
        reset: () => { setChecked(initialChecked.value) }
      })
    }
    // register with label if available
    const target: ActivatableChild = {
        id: id || props.name,
        activate: (event: UniPointerEvent) => {
          const element = proxy?.$el
          if (element != null) {
            dispatchLabelClick(element, event)
          }
        },
        // #ifdef WEB
        getElement: () => proxy?.$el,
        canShowPointer: () => !props.disabled,
        setLabelHovered,
        // #endif
        getDisabled: () => props.disabled
    }
    if (labelCtx != null) {
      // #ifdef WEB
      unregisterLabelChild = labelCtx.register(target)
      // #endif
      // #ifndef WEB
      labelCtx.register(target)
      // #endif
    }
    if (id != null && id.length > 0) {
      unregisterLabelTarget = registerLabelTarget(id, target)
    }

    enableTransition.value = true
  })

  onUnmounted(() => {
    if (formCtx && props.name) {
      formCtx.unregisterField(props.name)
    }
    // #ifdef WEB
    unregisterLabelChild?.()
    unregisterLabelChild = null
    // #endif
    // #ifndef WEB
    if (labelCtx != null) {
      labelCtx.unregister(id || props.name)
    }
    // #endif
    unregisterLabelTarget?.()
    unregisterLabelTarget = null
  })

  const handleTap = async () => {
    if (props.disabled) {
      return
    }
    const controlled = props.modelValue != null
    const checked = !isChecked.value
    setChecked(checked)
    if (controlled) await nextTick()
    emit('change', new UniSwitchChangeEvent(checked))
  }

  defineExpose({
    getSwitchChecked : () => {
      return isChecked.value
    },
    setSwitchChecked : (checked : boolean) => {
      setChecked(checked)
    }
  })
</script>

<style>
  .uni-switch {
    width: 52px;
    height: 32px;
    border-radius: 16px;
    padding: 2px 0;
    background-color: var(--uni-noborder-click-fill);
  }

  .uni-switch.transition-enabled {
    transition-duration: 0.1s;
    transition-property: background-color;
  }

  /* #ifdef WEB */
  .uni-switch:focus-visible {
    outline: 1px solid var(--uni-primary-focus);
    outline-offset: 1px;
  }

  .uni-switch.uni-switch-disabled {
    cursor: not-allowed;
  }

  .uni-switch:not(.uni-switch-disabled) {
    cursor: pointer;
  }

  @media (hover: hover) and (pointer: fine) {
    .uni-switch.transition-enabled {
      transition-property: background-color, box-shadow;
    }

    :where(.uni-switch:not(.uni-switch-disabled):is(:hover, .uni-switch-hover)) {
      box-shadow: inset 0 0 0 999px var(--uni-hover-bg);
    }

    :where(.uni-switch.uni-switch-active:not(.uni-switch-disabled):is(:hover, .uni-switch-hover)) {
      box-shadow: inset 0 0 0 999px rgba(255, 255, 255, 0.2);
    }
  }
  /* #endif */

  .uni-switch-disabled {
    opacity: 0.7;
  }

  .uni-switch-active {
    background-color: var(--uni-primary-color);
  }

  .uni-switch-thumb {
    width: 28px;
    height: 28px;
    margin-left: 2px;
    border-radius: 50%;
    transform: translate(0);
    background-color: #ffffff;
  }

  .uni-switch-thumb.thumb-transition-enabled {
    transition-duration: 0.15s;
    transition-property: transform;
  }

  .uni-switch-active-thumb {
    transform: translateX(20px);
  }
</style>
