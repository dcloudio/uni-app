<template>
  <view
    <!-- #ifdef WEB -->
    role="radiogroup"
    @keydown="handleKeydown"
    <!-- #endif -->
  >
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
  import { FORM_KEY, RADIO_GROUP_KEY, toStringOrEmpty } from '../common.ts'
  import { UniRadioGroupElement } from './global.ts'
  import { FormContext } from '../types.ts'

  interface RadioGroupContext {
    selectedValue : Ref<string | null>
    change : (val : string) => void
    setSelectedValue : (val : string | null, notify? : boolean) => void
  }

  type UniRadioGroupChangeEventDetail = {
    value : string
  }

  class UniRadioGroupChangeEvent extends UniCustomEvent<UniRadioGroupChangeEventDetail> {
    constructor(value : string) {
      super('change', {
        detail: { value } as UniRadioGroupChangeEventDetail
      } as UniCustomEventOptions<UniRadioGroupChangeEventDetail>)
    }
  }

  const emit = defineEmits<{
    'update:modelValue': [value: string | null]
    change: [event: UniRadioGroupChangeEvent]
  }>()

  interface RadioGroupProps {
    /** 双向绑定值，设置时优先于 value */
    modelValue?: string | null;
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
  }

  const props = withDefaults(defineProps<RadioGroupProps>(), {
    name: ''
  })

  defineOptions({
    name: 'radio-group',
    // @ts-ignore
    rootElement: {
      class: UniRadioGroupElement
    }
  })

  // Internal selected value ref
  const localValue = ref<string | null>(null)
  const selectedValue = computed(() => props.modelValue === undefined ? localValue.value : props.modelValue)
  const initialValue = ref<string | null>(null)

  function setSelectedValue(val : string | null, notify = false) {
    if (selectedValue.value == val || (!notify && props.modelValue !== undefined)) {
      return
    }
    localValue.value = val
    if (notify) emit('update:modelValue', val)
  }

  function change(val : string) {
    setSelectedValue(val, true)
    emit('change', new UniRadioGroupChangeEvent(val))
  }

  // #ifdef WEB
  function handleKeydown(event: KeyboardEvent) {
    const direction = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1
      : event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : 0
    if (direction === 0 || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return
    }
    const target = event.target
    const group = event.currentTarget
    // Slotted controls and nested groups handle their own keyboard events.
    if (!(target instanceof HTMLElement) || !(group instanceof HTMLElement) ||
        !target.matches('[role="radio"]') || target.closest('[role="radiogroup"]') !== group) {
      return
    }
    const radios = Array.from(group.querySelectorAll<HTMLElement>('[role="radio"]')).filter(radio =>
      radio.getAttribute('aria-disabled') !== 'true' && radio.closest('[role="radiogroup"]') === group
    )
    const index = radios.indexOf(target)
    if (index < 0) {
      return
    }
    event.preventDefault()
    const next = radios[(index + direction + radios.length) % radios.length]
    if (next !== target) {
      next.focus()
      next.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    }
  }
  // #endif

  const ctx : RadioGroupContext = {
    selectedValue: selectedValue,
    change: change,
    setSelectedValue: setSelectedValue
  }

  provide(RADIO_GROUP_KEY, ctx)

  const formCtx = inject<FormContext | null>(FORM_KEY, null)

  onMounted(() => {
    // Capture initial after potential child radios set a default
    initialValue.value = selectedValue.value
    if (formCtx && props.name) {
      formCtx.registerField({
        name: props.name,
        getValue: () => toStringOrEmpty(selectedValue.value),
        reset: () => {
          setSelectedValue(initialValue.value, true)
          emit('change', new UniRadioGroupChangeEvent(toStringOrEmpty(initialValue.value)))
        }
      })
    }
  })

  onUnmounted(() => {
    if (formCtx && props.name) {
      formCtx.unregisterField(props.name)
    }
  })
</script>
