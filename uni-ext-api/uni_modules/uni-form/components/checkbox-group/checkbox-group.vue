<template>
  <view
    <!-- #ifdef WEB -->
    class="uni-form-checkbox-group"
    <!-- #endif -->
  >
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
  import { CHECKBOX_GROUP_KEY, FORM_KEY, sameArrayValues } from '../common.ts'
  import { UniCheckboxGroupElement } from './global.ts'
  import { CheckboxGroupContext, FormContext } from '../types.ts'

  interface CheckboxGroupProps {
    /** 双向绑定值，设置时优先于 value */
    modelValue?: string[];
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

  const props = withDefaults(defineProps<CheckboxGroupProps>(), {
    name: ''
  })

  defineOptions({
    name: 'checkbox-group',
    // @ts-ignore
    rootElement: {
      class: UniCheckboxGroupElement
    }
  })

  type UniCheckboxGroupChangeEventDetail = {
    value : Array<string>
  }

  class UniCheckboxGroupChangeEvent extends UniCustomEvent<UniCheckboxGroupChangeEventDetail> {
    constructor(value : Array<string>) {
      super('change', {
        detail: { value } as UniCheckboxGroupChangeEventDetail
      } as UniCustomEventOptions<UniCheckboxGroupChangeEventDetail>)
    }
  }

  const emit = defineEmits<{
    'update:modelValue': [value: string[]]
    change: [event: UniCheckboxGroupChangeEvent]
  }>()

  // selected values maintained by group
  const selectedValues = ref<Array<string>>([])
  const values = computed(() => props.modelValue ?? selectedValues.value)
  // Track initial selection and child setters for reset
  const initialSelected = ref<Array<string>>([])
  const childSetters = new Map<string, (checked : boolean) => void>()
  // Track selection order to maintain correct sequence
  let elementOrderCounter = 0
  const elementOrderMap = new Map<string, number>()

  const ensureIncluded = (value : string) => {
    if (selectedValues.value.indexOf(value) == -1) {
      selectedValues.value.push(value)
    }
  }

  const ensureExcluded = (value : string) => {
    const i = selectedValues.value.indexOf(value)
    if (i != -1) {
      selectedValues.value.splice(i, 1)
    }
  }

  const updateSelection = (value : string, checked : boolean) => {
    if (checked) {
      ensureIncluded(value)
    } else {
      ensureExcluded(value)
    }
  }

  const sortedValues = () => {
    // Sort by element order to maintain sequence
    return selectedValues.value.slice().sort((a, b) => {
      const orderA = elementOrderMap.get(a) ?? elementOrderCounter
      const orderB = elementOrderMap.get(b) ?? elementOrderCounter
      return orderA - orderB;
    });
  }

  watch(() => props.modelValue, (next, previous) => {
    if (next !== undefined || previous === undefined) return
    const retained = new Set(previous.filter(value => childSetters.has(value)))
    selectedValues.value = Array.from(retained)
    childSetters.forEach((setChecked, value) => setChecked(retained.has(value)))
  })

  const ctx : CheckboxGroupContext = {
    modelChecked: (value) => props.modelValue?.includes(value),
    register: (value, checked, setChecked, previous) => {
      const order = previous === undefined ? undefined : elementOrderMap.get(previous)
      if (previous !== undefined) ctx.unregister(previous)
      childSetters.set(value, setChecked)
      elementOrderMap.set(value, order ?? elementOrderCounter++)
      const initial = initialSelected.value
      if (props.modelValue === undefined) {
        updateSelection(value, checked)
        if (previous === undefined && checked && !initial.includes(value)) initial.push(value)
      }
      if (previous !== undefined && previous !== value) {
        const index = initial.indexOf(previous)
        if (index < 0) return
        if (initial.includes(value)) initial.splice(index, 1)
        else initial[index] = value
      }
    },
    unregister: (value : string) => {
      ensureExcluded(value)
      childSetters.delete(value)
      elementOrderMap.delete(value)
    },
    toggle: (value : string, checked : boolean, emitChange : boolean) => {
      const changed = values.value.includes(value) !== checked
      if (props.modelValue !== undefined) selectedValues.value = props.modelValue.slice()
      updateSelection(value, checked)
      if (emitChange || props.modelValue !== undefined) {
        const next = sortedValues()
        if (changed) emit('update:modelValue', next)
        if (emitChange) emit('change', new UniCheckboxGroupChangeEvent(next))
      }
    },
    isChecked: (value : string) : boolean => {
      return selectedValues.value.indexOf(value) != -1
    },
    name: props.name
  }

  provide(CHECKBOX_GROUP_KEY, ctx)

  const formCtx = inject<FormContext | null>(FORM_KEY, null)

  onMounted(() => {
    if (formCtx && props.name) {
      // Initialize initialSelected after all children mounted (best-effort)
      // Using a microtask to let children register first
      initialSelected.value = values.value.slice()
      formCtx.registerField({
        name: props.name,
        getValue: () => values.value.slice(),
        reset: () => {
          // reset children via stored setters
          const changed = !sameArrayValues(values.value, initialSelected.value)
          const initial = new Set<string>(initialSelected.value)
          // Update selectedValues first to avoid thrashing
          selectedValues.value = initialSelected.value.slice()
          childSetters.forEach((setChecked, val) => {
            setChecked(initial.has(val))
          })
          if (changed) emit('update:modelValue', initialSelected.value.slice())
          emit('change', new UniCheckboxGroupChangeEvent(sortedValues()))
        }
      })
    }
  })

  onUnmounted(() => {
    if (formCtx && props.name) {
      formCtx.unregisterField(props.name)
    }
    elementOrderMap.clear()
    elementOrderCounter = 0
  })
</script>

<style>
  /* #ifdef WEB */
  /* Label 会忽略类名以 uni-checkbox 开头的点击目标，组容器需避开此前缀，保证点击留白时仍能联动。 */
  :where(.uni-form-checkbox-group):focus-within {
    overflow: visible;
  }
  /* #endif */
</style>
