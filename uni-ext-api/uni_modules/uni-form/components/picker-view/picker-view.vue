<template>
  <view ref="pickViewRef" class="uni-picker-view">
    <slot></slot>
  </view>
</template>

<script lang="ts" setup>
  import { FORM_KEY, PICKER_VIEW_KEY, sameArrayValues } from '../common.ts'
  import { UniPickerViewElement } from './global.ts'
  import { FormContext, PickerViewColumnApi, PickerViewContext } from '../types.ts'

  interface PickerViewProps {
    modelValue?: number[];
    /**
     * 指示器样式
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
    indicatorStyle?: string;
    /**
     * 指示器类
     * @uniPlatform {
       "app": {
         "ios": {
           "unixVaporVer": "5.36"
         },
         "android": {
           "unixVaporVer": "5.36"
         },
        "harmony": {
           "unixVaporVer": "5.36"
         }
       }
     }
     */
    indicatorClass?: string.ClassString;
    /**
     * 蒙层类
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
         "unixVer": "4.0"
       },
       "mp": {
         "weixin": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "4.41"
         },
         "alipay": {
           "hostVer": "x",
           "uniVer": "x",
           "unixVer": "5.31"
         }
       }
     }
     */
    maskClass?: string.ClassString;
    /**
     * 蒙层顶部样式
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
    maskTopStyle?: string;
    /**
     * 蒙层底部样式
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
    maskBottomStyle?: string;
    /**
     * 蒙层的样式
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
    maskStyle?: string;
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
     * 表单的控件值，作为键值对的一部分与表单(form组件)一同提交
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
    value?: number[];
  }

  const props = withDefaults(defineProps<PickerViewProps>(), {
    indicatorStyle: '',
    indicatorClass: '',
    maskClass: '',
    maskTopStyle: '',
    maskBottomStyle: '',
    maskStyle: '',
    name: '',
    value: () => []
  })

  type UniPickerViewChangeEventDetail = {
    value : number[]
  }

  class UniPickerViewChangeEvent extends UniCustomEvent<UniPickerViewChangeEventDetail> {
    constructor(value : number[]) {
      super('change', {
        detail: { value } as UniPickerViewChangeEventDetail
      } as UniCustomEventOptions<UniPickerViewChangeEventDetail>)
    }
  }

  defineOptions({
    name: 'picker-view',
    // @ts-ignore
    rootElement: {
      class: UniPickerViewElement
    },
    externalClasses: ['mask-class', 'indicator-class']
  })

  const emit = defineEmits<{
    'update:modelValue': [value: number[]]
    'update:value': [value: number[]]
    change: [event: UniPickerViewChangeEvent]
  }>()

  // parse indicator height from style string; fallback 50px
  function parseIndicatorHeight(styleStr: string): number {
    const re = /height\s*:\s*(\d+)px/i
    const m = re.exec(styleStr)
    if (m && m.length > 1) {
      const n = parseInt(m[1])
      if (!isNaN(n) && n > 0) return n
    }
    return 50
  }

  const itemHeight = computed<number>(() => parseIndicatorHeight(props.indicatorStyle))
  const pickViewRef = ref<UniElement | null>(null)
  const offsetHeight = ref(100)
  const containerPaddingPx = computed<string>(() => (offsetHeight.value - itemHeight.value) / 2 + 'px')

  // internal value state synced with prop
  const innerValue = ref<number[]>([])

  const columns: PickerViewColumnApi[] = []

  function normalizeValue(value: number[]): number[] {
    return columns.map((_, i) => value[i] ?? 0)
  }

  function syncFromProp(indexes: number[]) {
    innerValue.value = indexes
    setTimeout(() => {
      // TODO 此处不加延时，会存在滚动异常的问题
      for (let i = 0; i < columns.length; i++) {
        const api = columns[i]
        const index = innerValue.value[i] ?? 0
        api.setScrollTop(index)
      }
    }, 30)
  }

  const valueProp = computed(() => props.modelValue ?? props.value)
  watch(valueProp, (newValue: number[]) => {
    syncFromProp(normalizeValue(newValue))
  }, { deep: true })

  watch(itemHeight, () => {
    setTimeout(() => {
      // #ifdef WEB
      // 输入设备变化时标题栏也会变高或变矮，重新计算滚轮居中所需的留白。
      if (pickViewRef.value) offsetHeight.value = pickViewRef.value.offsetHeight
      // #endif
      // indicatorStyle 高度变化只调整滚动位置，不重置选中值或触发 change。
      for (let i = 0; i < columns.length; i++) {
        const api = columns[i]
        api.setScrollTop(api.getIndex())
      }
    }, 0)
  }, { flush: 'post' })

  function registerColumn(api: PickerViewColumnApi): number {
    columns.push(api)
    const idx = columns.length - 1
    return idx
  }

  function unregisterColumn(api: PickerViewColumnApi) {
    const i = columns.indexOf(api)
    if (i >= 0) {
      columns.splice(i, 1)
    }
  }

  function syncControlledValue() {
    const value = props.modelValue
    if (value == null) return
    const indexes = normalizeValue(value)
    if (!sameArrayValues(innerValue.value, indexes)) syncFromProp(indexes)
  }

  function emitModelValue(indexes: number[]) {
    const controlled = props.modelValue != null
    emit('update:modelValue', indexes.slice())
    emit('update:value', indexes.slice())
    if (controlled) nextTick(syncControlledValue)
  }

  async function onColumnIndexChange(col: number, index: number) {
    // update inner state
    const curr = innerValue.value.slice()
    if (curr[col] !== index) {
      curr[col] = index
      innerValue.value = curr
      const controlled = props.modelValue != null
      emitModelValue(curr)
      if (controlled) await nextTick()
      emit('change', new UniPickerViewChangeEvent(curr))
    }
  }

  provide<PickerViewContext>(PICKER_VIEW_KEY, {
    itemHeight: () => itemHeight.value,
    containerPaddingPx: () => containerPaddingPx.value,
    maskClass: () => props.maskClass,
    indicatorClass: () => props.indicatorClass,
    maskTopStyle: () => props.maskTopStyle,
    maskBottomStyle: () => props.maskBottomStyle,
    maskStyle: () => props.maskStyle,
    indicatorStyle: () => props.indicatorStyle,
    registerColumn,
    unregisterColumn,
    // #ifdef WEB
    getColumnIndex: (col: number) => innerValue.value[col] ?? 0,
    // #endif
    onColumnIndexChange,
  })
  const formCtx = inject<FormContext | null>(FORM_KEY, null)

  onMounted(() => {
    const initialValue = valueProp.value.slice()
    if (formCtx && props.name) {
      formCtx.registerField({
        name: props.name,
        getValue: () => innerValue.value,
        reset: () => {
          const indexes = normalizeValue(initialValue)
          const changed = !sameArrayValues(innerValue.value, indexes) || !sameArrayValues(valueProp.value, initialValue)
          syncFromProp(indexes)
          if (changed) emitModelValue(initialValue)
        }
      })
    }
    offsetHeight.value = pickViewRef.value!.offsetHeight

    syncFromProp(normalizeValue(initialValue))
  })

  onUnmounted(() => {
    if (formCtx && props.name) formCtx.unregisterField(props.name)
    // clear columns
    columns.splice(0, columns.length)
  })
</script>

<style>
.uni-picker-view {
  position: relative;
  flex-direction: row;
  overflow: hidden;
}
</style>
