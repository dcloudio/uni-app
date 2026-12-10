<template>
  <text
    v-if="!hasDefaultSlot"
    class="uni-radio-view uni-radio-icon"
    :class="classes(
      [disabled, 'uni-radio-disabled'],
      [isLabelHovered, 'uni-radio-hover'],
      [!disabled && isChecked, 'uni-radio-active'],
      [!disabled && isChecked, radioActiveClass],
      [!disabled && !isChecked, radioClass],
      [!disabled, iconClass]
    )"
    :style="activeStyle"
    <!-- #ifdef WEB -->
    :tabindex="disabled ? -1 : 0"
    @keydown="handleKeydown"
    @keyup="handleKeyup"
    @blur="handleBlur"
    role="radio"
    :aria-checked="isChecked"
    :aria-disabled="disabled"
    <!-- #endif -->
    @click.stop="handleTap"
  >
    {{ isChecked ? fontUnicode : '' }}
  </text>
  <view v-else class="uni-radio"
    <!-- #ifdef WEB -->
    :tabindex="disabled ? -1 : 0"
    @keydown="handleKeydown"
    @keyup="handleKeyup"
    @blur="handleBlur"
    role="radio"
    :aria-checked="isChecked"
    :aria-disabled="disabled"
    <!-- #endif -->
    @click.stop="handleTap"
  >
    <text
      class="uni-radio-view uni-radio-icon"
      :class="classes(
        [disabled, 'uni-radio-disabled'],
        [isLabelHovered, 'uni-radio-hover'],
        [!disabled && isChecked, 'uni-radio-active'],
        [!disabled && isChecked, radioActiveClass],
        [!disabled && !isChecked, radioClass],
        [!disabled, iconClass]
      )"
      :style="activeStyle"
    >
      {{ isChecked ? fontUnicode : '' }}
    </text>
    <text v-if="isStringSlot">
      <slot></slot>
    </text>
    <slot v-else></slot>
  </view>
</template>

<script lang="ts" setup>
  // #ifdef WEB
  import { createSpaceKeyHandlers, createLabelHoverState } from '../common.ts'
  // #endif
  import { LABEL_KEY, RADIO_GROUP_KEY, dispatchLabelClick, registerLabelTarget, classes, toStringOrEmpty } from '../common.ts'
  import { UniRadioElement } from './global.ts'
  import { ActivatableChild, LabelContext } from '../types.ts'

  interface InjectedRadioGroupContext {
    selectedValue: Ref<string | null>
    queueOptionChecked: (value: string, checked: boolean) => void
    renameOption: (previous: string, next: string) => void
    change: (val: string) => void
    setSelectedValue: (val: string | null, notify?: boolean) => void
  }

  interface RadioProps {
    /**
     * radio 的颜色，同css的color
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
    value?: string;
    /**
     * 单选框图标区域的公共类名
     * @deprecated 已废弃，请使用 radioClass 和 radioActiveClass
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
    iconClass?: string.ClassString;
    /**
     * 单选框未选中的类名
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
    radioClass?: string.ClassString;
    /**
     * 单选框选中的类名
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
    radioActiveClass?: string.ClassString;
  }

  const props = withDefaults(defineProps<RadioProps>(), {
    color: '',
    disabled: false,
    checked: false,
    value: '',
    iconClass: '',
    radioClass: '',
    radioActiveClass: ''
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
    name: 'radio',
    // @ts-ignore
    rootElement: {
      class: UniRadioElement
    },
    externalClasses: ['icon-class', 'radio-class', 'radio-active-class'],
  })

  const attrs = useAttrs()
  const id = attrs.id

  const slots = useSlots()
  const isStringSlot = slots['default']?.['returnType'] == 'string'
  const hasDefaultSlot = slots['default'] != null

  const proxy = getCurrentInstance()?.proxy

  const isChecked = ref(false)

  const activeStyle = computed(() => {
    if (isChecked.value && !props.disabled && props.color) {
      return {
        'background-color': props.color,
        'border-color': props.color
      }
    }
    return {}
  })
  const groupCtx = inject<InjectedRadioGroupContext | null>(RADIO_GROUP_KEY, null)
  const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
  let unregisterLabelTarget: (() => void) | null = null

  // TODO 需编译器修复
  const fontUnicode = '\ueA08'

  const setChecked = (checked : boolean, syncGroup : boolean, notify = false) => {
    if (syncGroup && groupCtx != null) {
      const value = toStringOrEmpty(props.value)
      if (checked) {
        groupCtx.setSelectedValue(value, notify)
      } else if (groupCtx.selectedValue.value == value) {
        groupCtx.setSelectedValue(null, notify)
      }
      return
    }
    isChecked.value = checked
  }

  // Sync checked state: if in group, derive from group's selectedValue; else use own checked prop
  if (groupCtx != null) {
    watch(() => groupCtx!.selectedValue.value == toStringOrEmpty(props.value), (checked) => {
      setChecked(checked, false)
    }, { immediate: true })

    watch(() => props.value, (next, previous) => {
      groupCtx.renameOption(toStringOrEmpty(previous), toStringOrEmpty(next))
    })

    watch(() => props.checked, (checked : boolean) => {
      groupCtx.queueOptionChecked(toStringOrEmpty(props.value), checked)
    })
  } else {
    watch(() => props.checked, (value : boolean) => {
      setChecked(value, false)
    }, { immediate: true })
  }

  const handleTap = () => {
    if (props.disabled || isChecked.value) {
      return
    }
    if (groupCtx != null) {
      groupCtx.change(toStringOrEmpty(props.value))
    } else {
      // Standalone: just toggle to checked
      setChecked(true, false)
    }
  }

  // If inside group and this radio is marked checked initially, set group's value
  onMounted(() => {
    if (groupCtx != null && props.checked) {
      // Only set if group has no selection yet
      if (groupCtx.selectedValue.value == null || groupCtx.selectedValue.value.length == 0) {
        groupCtx.setSelectedValue(toStringOrEmpty(props.value))
      }
    }
    // Register with label if present
    const target: ActivatableChild = {
        id: id || toStringOrEmpty(props.value),
        activate: (event: UniPointerEvent) => {
          const element = proxy?.$el
          if (element != null) {
            dispatchLabelClick(element, event)
          }
        },
        // #ifdef WEB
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
  })

  onUnmounted(() => {
    // #ifdef WEB
    unregisterLabelChild?.()
    unregisterLabelChild = null
    // #endif
    // #ifndef WEB
    if (labelCtx != null) {
      labelCtx.unregister(id || toStringOrEmpty(props.value))
    }
    // #endif
    unregisterLabelTarget?.()
    unregisterLabelTarget = null
  })

  defineExpose({
    getRadioChecked : () => {
      return isChecked.value
    },
    setRadioChecked : (checked : boolean) => {
      setChecked(checked, true, true)
    }
  })
</script>

<style>
  .uni-radio {
    flex-direction: row;
    align-items: center;
  }

  .uni-radio-view {
    width: 24px;
    height: 24px;
    border: 1px solid #d1d1d1;
    background-color: var(--uni-field-fill);
    border-radius: 50%;
    /* #ifdef WEB */
    /* Web 蒸汽模式下 text 的 display 默认为 block，需设为 flex 使图标居中。 */
    display: flex;
    /* #endif */
    align-items: center;
    justify-content: center;
    margin-right: 5px;
    /* #ifndef WEB */
    text-align: center;
    line-height: 24px;
    /* #endif */
  }

  .uni-radio-icon {
    font-size: 16px;
    font-family: uni-icon;
    color: #ffffff;
  }

  /* #ifdef WEB */
  @media (hover: hover) {
    .uni-radio-view:not(.uni-radio-disabled):not(.uni-radio-active):hover,
    .uni-radio:hover > .uni-radio-view:not(.uni-radio-disabled):not(.uni-radio-active),
    .uni-radio-view.uni-radio-hover:not(.uni-radio-disabled):not(.uni-radio-active) {
      border-color: var(--uni-primary-color);
    }
  }

  @media (hover: hover) and (prefers-color-scheme: dark) {
    .uni-radio-view:not(.uni-radio-disabled):not(.uni-radio-active):hover,
    .uni-radio:hover > .uni-radio-view:not(.uni-radio-disabled):not(.uni-radio-active),
    .uni-radio-view.uni-radio-hover:not(.uni-radio-disabled):not(.uni-radio-active) {
      border-color: var(--uni-primary-color);
    }
  }
  /* #endif */

  .uni-radio-disabled {
    background-color: #e1e1e1;
    border-color: #d1d1d1;
    color: #adadad;
  }

  .uni-radio-active {
    background-color: var(--uni-primary-color);
    border-color: var(--uni-primary-color);
  }

  @media (prefers-color-scheme: dark) {
    .uni-radio-view,
    .uni-radio-disabled {
      background-color: #2c2c2c;
      border-color: #656565;
    }

    .uni-radio-disabled {
      border-color: #373737;
      color: #656565;
    }

    .uni-radio-active {
      background-color: var(--uni-primary-color);
      border-color: var(--uni-primary-color);
      color: #ffffff;
    }
  }
</style>
