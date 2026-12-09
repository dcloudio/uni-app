<template>
  <text
    v-if="!hasDefaultSlot"
    class="uni-checkbox-view uni-checkbox-icon"
    :class="classes(
      [isChecked, 'uni-checkbox-active'],
      [disabled, 'uni-checkbox-disabled'],
      [isLabelHovered, 'uni-checkbox-hover'],
      [!disabled && isChecked, checkboxActiveClass],
      [!disabled && !isChecked, checkboxClass],
      [!disabled, iconClass]
    )"
    :style="activeStyle"
    <!-- #ifdef WEB -->
    :tabindex="disabled ? -1 : 0"
    @keydown="handleKeydown"
    @keyup="handleKeyup"
    @blur="handleBlur"
    role="checkbox"
    :aria-checked="isChecked"
    :aria-disabled="disabled"
    <!-- #endif -->
    @click.stop="handleTap"
  >
    {{ isChecked ? fontUnicode : '' }}
  </text>
  <view v-else class="uni-checkbox"
    <!-- #ifdef WEB -->
    :tabindex="disabled ? -1 : 0"
    @keydown="handleKeydown"
    @keyup="handleKeyup"
    @blur="handleBlur"
    role="checkbox"
    :aria-checked="isChecked"
    :aria-disabled="disabled"
    <!-- #endif -->
    @click.stop="handleTap"
  >
    <text
      class="uni-checkbox-view uni-checkbox-icon"
      :class="classes(
        [isChecked, 'uni-checkbox-active'],
        [disabled, 'uni-checkbox-disabled'],
        [isLabelHovered, 'uni-checkbox-hover'],
        [!disabled && isChecked, checkboxActiveClass],
        [!disabled && !isChecked, checkboxClass],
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
  import { CHECKBOX_GROUP_KEY, FORM_KEY, LABEL_KEY, dispatchLabelClick, registerLabelTarget, classes, toStringOrEmpty } from '../common.ts'
  import { UniCheckboxElement } from './global.ts'
  import { ActivatableChild, LabelContext, CheckboxGroupContext } from '../types.ts'

  interface CheckboxProps {
    /**
     * checkbox 的颜色，同css的color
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
     * 复选框图标区域的公共类名
     * @deprecated 已废弃，请使用 checkboxClass 和 checkboxActiveClass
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
     * 复选框未选中的类名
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
    checkboxClass?: string.ClassString;
    /**
     * 复选框选中的类名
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
    checkboxActiveClass?: string.ClassString;
  }

  const props = withDefaults(defineProps<CheckboxProps>(), {
    color: '',
    disabled: false,
    checked: false,
    value: '',
    iconClass: '',
    checkboxClass: '',
    checkboxActiveClass: ''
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
    name: 'checkbox',
    // @ts-ignore
    rootElement: {
      class: UniCheckboxElement
    },
    externalClasses: ['icon-class', 'checkbox-class', 'checkbox-active-class'],
  })

  const attrs = useAttrs()
  const id = attrs.id

  const slots = useSlots()
  const isStringSlot = slots['default']?.['returnType'] == 'string'
  const hasDefaultSlot = slots['default'] != null

  const proxy = getCurrentInstance()?.proxy

  const group = inject<CheckboxGroupContext | null>(CHECKBOX_GROUP_KEY, null)
  const localChecked = ref(props.checked)
  const isChecked = computed(() => group?.modelChecked(toStringOrEmpty(props.value)) ?? localChecked.value)

  const activeStyle = computed(() => {
    if (isChecked.value && !props.disabled && props.color) {
      return { color: props.color }
    }
    return {}
  })

  // TODO 需编译器修复
  const fontUnicode = '\ueA08'

  const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
  let unregisterLabelTarget: (() => void) | null = null

  const setChecked = (checked : boolean, syncGroup : boolean) => {
    if (isChecked.value == checked) {
      return
    }
    localChecked.value = checked
    if (syncGroup && group != null) {
      group.toggle(toStringOrEmpty(props.value), checked, false)
    }
  }

  watch(() => props.checked, (value : boolean) => {
    if (group?.modelChecked(toStringOrEmpty(props.value)) === undefined) setChecked(value, true)
  })

  onMounted(() => {
    // If inside a group, prefer group's current state
    if (group != null) {
      const value = toStringOrEmpty(props.value)
      const current = group.isChecked(value)
      // if group has no opinion yet, fall back to prop
      const initial = current ? true : props.checked
      localChecked.value = initial
      const setLocalChecked = (checked: boolean) => { localChecked.value = checked }
      group.register(value, initial, setLocalChecked)
      watch(() => props.value, (next, previous) => {
        group.register(toStringOrEmpty(next), localChecked.value, setLocalChecked, toStringOrEmpty(previous))
      })
    }
    // Register with enclosing label if any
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
    if (group != null) {
      group.unregister(toStringOrEmpty(props.value))
    }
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

  const handleTap = () => {
    if (props.disabled) {
      return
    }
    const checked = !isChecked.value
    localChecked.value = checked
    if (group != null) {
      group.toggle(toStringOrEmpty(props.value), checked, true)
    }
  }

  defineExpose({
    getCheckboxChecked : () => {
      return isChecked.value
    },
    setCheckboxChecked : (checked : boolean) => {
      setChecked(checked, true)
    }
  })
</script>

<style>
  .uni-checkbox {
    flex-direction: row;
    align-items: center;
  }

  .uni-checkbox-view {
    width: 22px;
    height: 22px;
    border: 1px solid #d1d1d1;
    background-color: var(--uni-field-fill);
    border-radius: 3px;
    /* #ifdef WEB */
    /* Web 蒸汽模式下 text 的 display 默认为 block，需设为 flex 使图标居中。 */
    display: flex;
    box-sizing: content-box;
    /* #endif */
    align-items: center;
    justify-content: center;
    margin-right: 5px;
    /* #ifndef WEB */
    text-align: center;
    line-height: 22px;
    /* #endif */
  }

  .uni-checkbox-icon {
    font-size: 16px;
    color: var(--uni-primary-color);
    font-family: uni-icon;
  }

  /* #ifdef WEB */
  @media (hover: hover) {
    .uni-checkbox-view:not(.uni-checkbox-disabled):not(.uni-checkbox-active):hover,
    .uni-checkbox:hover > .uni-checkbox-view:not(.uni-checkbox-disabled):not(.uni-checkbox-active),
    .uni-checkbox-view.uni-checkbox-hover:not(.uni-checkbox-disabled):not(.uni-checkbox-active) {
      border-color: var(--uni-primary-color);
    }
  }

  @media (hover: hover) and (prefers-color-scheme: dark) {
    .uni-checkbox-view:not(.uni-checkbox-disabled):not(.uni-checkbox-active):hover,
    .uni-checkbox:hover > .uni-checkbox-view:not(.uni-checkbox-disabled):not(.uni-checkbox-active),
    .uni-checkbox-view.uni-checkbox-hover:not(.uni-checkbox-disabled):not(.uni-checkbox-active) {
      border-color: var(--uni-primary-color);
    }
  }
  /* #endif */

  .uni-checkbox-disabled {
    background-color: #e1e1e1;
    border-color: #d1d1d1;
    color: #adadad;
  }

  @media (prefers-color-scheme: dark) {
    .uni-checkbox-icon {
      color: var(--uni-primary-color);
    }

    .uni-checkbox-view,
    .uni-checkbox-disabled {
      background-color: #2c2c2c;
      border-color: #656565;
    }

    .uni-checkbox-disabled {
      border-color: #373737;
      color: #656565;
    }
  }
</style>
