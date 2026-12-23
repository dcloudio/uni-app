<template>
  <view
    <!-- #ifdef WEB -->
    class="uni-form-radio-group"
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
    queueOptionChecked : (value : string, checked : boolean) => void
    renameOption : (previous : string, next : string) => void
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
    /** 绑定值优先于子项的 checked。null 清空选中，undefined 使用组内状态。 */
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

  watch(() => props.modelValue, (next, previous) => {
    if (next === undefined && previous !== undefined) localValue.value = previous
  })

  // Apply renames first so checked updates refer to the new option values.
  const renamedOptions = reactive(new Map<string, string>())
  const pendingChecked = reactive(new Map<string, boolean>())
  watch(() => renamedOptions.size + pendingChecked.size, () => {
    if (props.modelValue === undefined) {
      if (localValue.value !== null) localValue.value = renamedOptions.get(localValue.value) ?? localValue.value
      if (initialValue.value !== null) initialValue.value = renamedOptions.get(initialValue.value) ?? initialValue.value
      pendingChecked.forEach((checked, value) => {
        if (checked) localValue.value = value
        else if (localValue.value === value) localValue.value = null
      })
    }
    renamedOptions.clear()
    pendingChecked.clear()
  }, { flush: 'post' })

  function setSelectedValue(val : string | null, notify = false) {
    if (selectedValue.value === val) {
      return
    }
    if (props.modelValue === undefined) localValue.value = val
    if (notify) emit('update:modelValue', val)
  }

  async function change(val : string | null) {
    const controlled = props.modelValue !== undefined
    setSelectedValue(val, true)
    if (controlled) await nextTick()
    emit('change', new UniRadioGroupChangeEvent(toStringOrEmpty(val)))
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
    renameOption: (previous, next) => {
      if (props.modelValue === undefined) renamedOptions.set(previous, next)
    },
    queueOptionChecked: (value, checked) => {
      if (props.modelValue === undefined) pendingChecked.set(value, checked)
    },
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
        reset: () => { change(initialValue.value) }
      })
    }
  })

  onUnmounted(() => {
    if (formCtx && props.name) {
      formCtx.unregisterField(props.name)
    }
  })
</script>

<style>
  /* #ifdef WEB */
  /* Label 会忽略类名以 uni-radio 开头的点击目标，组容器需避开此前缀，保证点击留白时仍能联动。 */
  :where(.uni-form-radio-group):focus-within {
    overflow: visible;
  }
  /* #endif */
</style>
