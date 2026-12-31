<template>
    <text v-if="isStringSlot" class="uni-picker-trigger" :class="classes([disabled, 'uni-picker-trigger--disabled'])" @click="handleClick"
        <!-- #ifdef WEB -->
        role="button" aria-haspopup="dialog"
        :aria-disabled="disabled"
        :tabindex="disabled ? null : 0"
        @keydown="handleKeydown"
        <!-- #endif -->
    >
        <slot></slot>
    </text>
    <view v-else class="uni-picker-trigger" :class="classes([disabled, 'uni-picker-trigger--disabled'])" @click="handleClick"
        <!-- #ifdef WEB -->
        role="button" aria-haspopup="dialog"
        :aria-disabled="disabled"
        :tabindex="disabled ? null : 0"
        @keydown="handleKeydown"
        <!-- #endif -->
    >
        <slot></slot>
    </view>
</template>

<script setup lang="ts">
    import { FORM_KEY, LABEL_KEY, dispatchLabelClick, registerLabelTarget, classes, sameArrayValues } from '../common.ts'
    import { UniPickerElement, PickerValue } from './global.ts'
    import { ActivatableChild, FormContext, LabelContext } from '../types.ts'
    // #ifdef WEB
    import { PickerPopover } from './popup.ts'
    // #endif
	
    const uuid = `${Date.now()}${Math.floor(Math.random() * 1e7)}`
    const baseEventName = `uni_picker_${uuid}`
    const readyEventName = `${baseEventName}_ready`
    const optionsEventName = `${baseEventName}_options`
    // #ifdef WEB
    const layoutEventName = `${optionsEventName}_layout`
    // #endif
    const selectorChangeEventName = `${baseEventName}_selector_change`
    const cancelEventName = `${baseEventName}_cancel_change`
    const multiSelectorChangeEventName = `${baseEventName}_multiSelector_change`
    const timeChangeEventName = `${baseEventName}_time_change`
    const columnChangeEventName = `${baseEventName}_column_change`

    type UniPickerCancelEventDetail = {}

    type UniPickerChangeEventDetail = {
        value : PickerValue
    }

    type UniPickerColumnChangeEventDetail = {
        value : number
        column : number
    }

    /**
     * 取消事件触发
     */
    class UniPickerCancelEvent extends UniCustomEvent<UniPickerCancelEventDetail> {
        constructor() {
            super('cancel', {
                detail: {}
            } as UniCustomEventOptions<UniPickerCancelEventDetail>)
        }
    }

    /**
     * change 事件触发
     */
    class UniPickerChangeEvent extends UniCustomEvent<UniPickerChangeEventDetail> {
        constructor(value : PickerValue) {
            super('change', {
                detail: { value } as UniPickerChangeEventDetail
            } as UniCustomEventOptions<UniPickerChangeEventDetail>)
        }
    }

    /**
     * 列改变 columnchange 事件触发
     */
    class UniPickerColumnChangeEvent extends UniCustomEvent<UniPickerColumnChangeEventDetail> {
        constructor(column : number, value : number) {
            super('columnchange', {
                detail: { value, column } as UniPickerColumnChangeEventDetail
            } as UniCustomEventOptions<UniPickerColumnChangeEventDetail>)
        }
    }


    type Mode = 'selector' | 'multiSelector' | 'time' | 'date'

    type Fields = 'year' | 'month' | 'day'

	defineOptions({
		name: 'picker',
		// @ts-ignore
		rootElement: {
			class: UniPickerElement
		}
	})

    interface PickerProps {
        /**
         * 是否禁用
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }
         */
        disabled ?: boolean
        /**
         * 选择器类型
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        mode ?: Mode
        // #ifdef WEB
        /** 宽屏单列选择器的展示方式，默认与 H5 一致，Apple 触控设备使用 picker，其他设备使用 select */
        selectorType ?: 'picker' | 'select' | ''
        // #endif
        /**
         * mode为 selector 或 multiSelector 时，range 有效
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        range ?: string[]
        /**
         * 当 range 是一个 Object Array 时，通过 range-key 来指定 Object 中 key 的值作为选择器显示内容
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        rangeKey ?: string
        /**
         * 表示选择了 range 中的第几个（下标从 0 开始）
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        value ?: PickerValue
        /** 双向绑定的选中值，优先于 value */
        modelValue ?: PickerValue
        /**
         * 表示有效时间范围的开始
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        start ?: string
        /**
         * 表示有效时间范围的结束
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        end ?: string   
        /**
         * 有效值 year,month,day，表示选择器的粒度
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        fields ?: Fields
        /**
         * 表单的控件名称，作为键值对的一部分与表单(form组件)一同提交
         * @uniPlatform {
         *   "app": {
         *     "ios": {
         *       "unixVaporVer": "5.11"
         *     },
         *     "android": {
         *       "unixVaporVer": "5.21"
         *     },
         *     "harmony": {
         *       "unixVaporVer": "5.0"
         *     }
         *   }
         * }    
         */
        name ?: string
    }

    const props = withDefaults(defineProps<PickerProps>(), {
        disabled: false,
        mode: 'selector',
        // #ifdef WEB
        selectorType: '',
        // #endif
        range: [],
        rangeKey: '',
        value: '',
        start: '',
        end: '',
        fields: 'day',
        name: ''
    })

    const emit = defineEmits<{
        'update:modelValue' : [value: PickerValue]
        'update:value' : [value: PickerValue]
        change : [event: UniPickerChangeEvent]
        columnchange : [event: UniPickerColumnChangeEvent]
        cancel : [event: UniPickerCancelEvent]
    }>()

    const formCtx = inject<FormContext | null>(FORM_KEY, null)
    const labelCtx = inject<LabelContext | null>(LABEL_KEY, null)
    const slots = useSlots()
    const isStringSlot = slots['default']?.['returnType'] == 'string'
    const attrs = useAttrs()
    const id = attrs.id
    const proxy = getCurrentInstance()?.proxy
    let unregisterLabelTarget: (() => void) | null = null

    const valueProp = computed(() => props.modelValue ?? props.value)
    const innerValue = ref<PickerValue>(valueProp.value)
    const isOpening = ref(false)
    const OPEN_LOCK_DURATION = 300
    const DEFAULT_START_YEAR = 1970
    const DEFAULT_END_YEAR = 2099

    watch(valueProp, (value) => {
        innerValue.value = value

        // 解决数据更新视图不更新的问题
        if (props.mode == 'multiSelector') {
          uni.$emit(optionsEventName, {
            range: props.range,
            rangeKey: props.rangeKey,
            multiSelectorValue: value ?? []
          })
        }
    }, { deep: true })

    function handleClick() {
        if (props.disabled) {
            return
        }

        // 防止重复打开
        if (isOpening.value) {
            return
        }

        isOpening.value = true
        uni.openDialogPage({
            url: `/uni_modules/uni-form/pages/picker/picker?readyEventName=${readyEventName}&optionsEventName=${optionsEventName}&cancelEventName=${cancelEventName}&selectorChangeEventName=${selectorChangeEventName}&multiSelectorChangeEventName=${multiSelectorChangeEventName}&timeChangeEventName=${timeChangeEventName}&columnChangeEventName=${columnChangeEventName}`,
            success() {
              setTimeout(() => {
                isOpening.value = false
              }, OPEN_LOCK_DURATION)
            },
            fail() {
                isOpening.value = false
                uni.$off(readyEventName)
                uni.$off(optionsEventName)
            }
        })
    }

    // #ifdef WEB
    let openedByKeyboard = false

    function handleKeydown(event: KeyboardEvent) {
        if (props.disabled || event.target !== event.currentTarget || event.defaultPrevented ||
            event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
        if (event.key !== 'Enter' && event.key !== 'ArrowDown') return
        event.preventDefault()
        if (event.repeat || isOpening.value) return
        openedByKeyboard = true
        handleClick()
    }

    function getPopover(): PickerPopover | null {
        const element = proxy?.$el
        if (element == null) return null
        const { top, left, width, height } = element.getBoundingClientRect()
        return { top, left, width, height }
    }

    function sendLayout() {
        uni.$emit(optionsEventName, {
            layoutOnly: true,
            popover: getPopover()
        })
    }
    // #endif

    function sendOptions(eventName : string) {
        const baseParams = {
            mode: props.mode,
        }
        // #ifdef WEB
        const isAppleTouchDevice = navigator.vendor.indexOf('Apple') === 0 && navigator.maxTouchPoints > 0
        baseParams.selectorType = props.selectorType === 'picker' || props.selectorType === 'select'
            ? props.selectorType : (isAppleTouchDevice ? 'picker' : 'select')
        baseParams.popover = getPopover()
        baseParams.byKeyboard = openedByKeyboard
        openedByKeyboard = false
        // #endif
        const currentValue = innerValue.value
        switch (props.mode) {
            case 'selector':
                baseParams.range = props.range
                baseParams.rangeKey = props.rangeKey
                baseParams.selectorValue = currentValue ?? 0
                break
            case 'multiSelector':
                baseParams.range = props.range
                baseParams.rangeKey = props.rangeKey
                baseParams.multiSelectorValue = currentValue ?? []
                break
            case 'time':
                baseParams.timeValue = getCurrentTimeValue()
                baseParams.start = parseStartAndEndTime('start')
                baseParams.end = parseStartAndEndTime('end')
                break
            case 'date':
                baseParams.dateValue = getCurrentDateValue()
                baseParams.fields = props.fields
                baseParams.start = parseStartAndEndDate('start')
                baseParams.end = parseStartAndEndDate('end')
        }
        uni.$emit(eventName, baseParams)
    }


    function copyValue(value : PickerValue) : PickerValue {
        return Array.isArray(value) ? value.slice() : value
    }

    function updateValue(value : PickerValue) {
        innerValue.value = copyValue(value)
        emit('update:modelValue', copyValue(value))
        emit('update:value', copyValue(value))
        if (props.modelValue != null) {
            // 父组件可能拒绝或修正本次选择，以回传的值为准。
            nextTick(() => { innerValue.value = valueProp.value })
        }
    }

    async function handleChange(value : PickerValue) {
        updateValue(value)
        if (props.modelValue != null) await nextTick()
        emit('change', new UniPickerChangeEvent(value))
    }

    onMounted(() => {
        const target: ActivatableChild = {
            id: id,
            activate: (event: UniPointerEvent) => {
                const element = proxy?.$el
                if (element != null) dispatchLabelClick(element, event)
            },
            getDisabled: () => props.disabled
        }
        if (labelCtx != null) labelCtx.register(target)
        if (id != null && id.length > 0) unregisterLabelTarget = registerLabelTarget(id, target)
        // register with form if available
        if (formCtx && props.name) {
            const initialValue = copyValue(valueProp.value)
            formCtx.registerField({
                name: props.name,
                getValue: () => innerValue.value,
                reset: () => {
                    const current = innerValue.value
                    const unchanged = Array.isArray(current) && Array.isArray(initialValue)
                        ? sameArrayValues(current, initialValue) : current === initialValue
                    if (!unchanged) updateValue(initialValue)
                }
            })
        }

        // #ifdef WEB
        uni.$on(layoutEventName, sendLayout)
        // #endif

        // 监听页面加载
        uni.$on(readyEventName, () => {
            sendOptions(optionsEventName)
        })

        // 监听取消按钮
        uni.$on(cancelEventName, () => {
            emit('cancel', new UniPickerCancelEvent())
        })

        // 单列change触发
        uni.$on(selectorChangeEventName, handleChange)

        // 多列change触发
        uni.$on(multiSelectorChangeEventName, handleChange)

        // 日期时间change触发
        uni.$on(timeChangeEventName, handleChange)

        // 列滚动columnchange 触发
        uni.$on(columnChangeEventName, (column : number, value : number) => {
            emit('columnchange', new UniPickerColumnChangeEvent(column, value))
        })
    })

    onUnmounted(() => {
        if (labelCtx != null) labelCtx.unregister(id)
        unregisterLabelTarget?.()
        unregisterLabelTarget = null
        if (formCtx && props.name) {
            formCtx.unregisterField(props.name)
        }
        // #ifdef WEB
        uni.$off(layoutEventName, sendLayout)
        // #endif
        uni.$off(readyEventName)
        uni.$off(selectorChangeEventName)
        uni.$off(multiSelectorChangeEventName)
        uni.$off(timeChangeEventName)
        uni.$off(columnChangeEventName)
        uni.$off(cancelEventName)
    })

    function getCurrentDateValue() {
        const today = parseTime(new Date())
        const date = innerValue.value
        let date_data : string[] = []
        if (typeof date === 'string' && date.length > 0) {
            const date_val = date.split('-')

            while (date_val.length < 3) {
                date_val.push('1');
            }
            const year = Number(date_val[0]);
            const startYear = props.start ? Number(props.start.split('-')[0]) : DEFAULT_START_YEAR;
            const endYear = props.end ? Number(props.end.split('-')[0]) : DEFAULT_END_YEAR;

            if (year < startYear) {
                date_val[0] = String(startYear);
            } else if (year > endYear) {
                date_val[0] = String(endYear);
            }

            try {
                const year = Number(date_val[0])
                const month = Number(date_val[1])
                const day = Number(date_val[2])
                date_data = parseTime(new Date(year, month - 1, day))
            } catch (_) {
                date_data = today
            }

        } else {
            date_data = today
        }
        return date_data
    }

    function getCurrentTimeValue() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        // 格式化为 ['02', '10']
        const timeArray = [hours, minutes];
        const time = innerValue.value
        if (typeof time !== 'string' || time.length < 2) return timeArray
        return formatTime(time.split(':'))
    }

    function formatTime(time : string[]) {
        const formattedHours = String(time[0]).padStart(2, '0');
        const formattedMinutes = String(time[1]).padStart(2, '0');
        return [formattedHours, formattedMinutes]
    }

    function parseTime(date : Date) : string[] {
        // 格式化为YY-MM-DD（两位数补零）
        const year = (date.getFullYear()).toString().padStart(2, '0'); // 取年份后两位
        const month = (date.getMonth() + 1).toString().padStart(2, '0');    // 月份范围1-12
        const day = date.getDate().toString().padStart(2, '0');
        return [year, month, day]
    }

    function parseStartAndEndTime(type : 'start' | 'end') {
        let time = props[type]
        let defaultVal = ['00', '00']
        if (type == 'end') {
            defaultVal = ['23', '59']
        }
        let val : string[]
        if (time) {
            let timeVal = time.split(':')
            if (time.length < 2) {
                val = defaultVal
            } else {
                val = formatTime(timeVal)
            }
        } else {
            return defaultVal
        }
        return val
    }

    function parseStartAndEndDate(type : 'start' | 'end') : string[] {
        const dateStr = props[type]
        // 默认值设置
        const defaultDate = type == 'start'
            ? [String(DEFAULT_START_YEAR), '01', '01']  // 起始默认日期
            : [String(DEFAULT_END_YEAR), '12', '31']; // 结束默认日期

        // 空值直接返回默认
        if (dateStr == null || dateStr.length == 0) return defaultDate;

        // 分割日期字符串
        const parts = dateStr.split('-');
        if (parts.length != 3) return defaultDate;

        // 格式化各部分（补零 + 截取）
        const formatPart = (value : string, length : number) => {
            return value.padStart(length, '0').slice(0, length);
        };

        const year = formatPart(parts[0], 4);  // 年份补足4位
        const month = formatPart(parts[1], 2); // 月份补足2位
        const day = formatPart(parts[2], 2);   // 日期补足2位

        return [year, month, day];
    }

    defineExpose({
        getPickerValue : () : PickerValue => innerValue.value,
        setPickerValue : updateValue
    })
</script>

<style>
    .uni-picker-trigger {
        min-height: var(--uni-field-min-height);
        align-content: center;
        justify-content: center;
    }

    /* #ifdef WEB */
    /* 让禁用样式优先于页面编译后的单类选择器 */
    .uni-picker-trigger.uni-picker-trigger--disabled[aria-disabled="true"],
    /* #endif */
    .uni-picker-trigger.uni-picker-trigger--disabled {
        color: var(--uni-disabled-text);
        background-color: var(--uni-disabled-bg);
        /* #ifdef WEB */
        cursor: not-allowed;
        /* #endif */
    }

    /* #ifdef WEB */
    .uni-picker-trigger {
        font-size: 16px;
        cursor: pointer;
    }

    .uni-picker-trigger[aria-disabled="false"]:focus-visible {
        outline: none;
    }

    /* 在插槽内容上方绘制内边框，避免父容器裁剪或插槽背景遮挡。 */
    .uni-picker-trigger[aria-disabled="false"]:focus-visible:not([data-picker-escape])::after {
        content: "";
        position: absolute;
        inset: 0;
        border: 1px solid var(--uni-primary-focus);
        border-radius: inherit;
        pointer-events: none;
    }
    /* #endif */
</style>
