import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { ExtractPropTypes, Ref } from 'vue'
import { defineBuiltInComponent } from '../../helpers/component'
import {
  type TouchtrackEvent,
  useTouchtrack,
} from '../../helpers/useTouchtrack'
import { UniElement } from '../../helpers/UniElement'
import {
  type CustomEventTrigger,
  type EmitEvent,
  useCustomEvent,
  withWebEvent,
} from '../../helpers/useEvent'
import { type UniFormCtx, uniFormKey } from '../form'
import { createBackgroundColorStyle, withBackgroundColor } from './utils'

const props = {
  name: {
    type: String,
    default: '',
  },
  min: {
    type: [Number, String],
    default: 0,
  },
  max: {
    type: [Number, String],
    default: 100,
  },
  value: {
    type: [Number, String],
    default: 0,
  },
  modelValue: {
    type: [Number, String],
  },
  step: {
    type: [Number, String],
    default: 1,
  },
  disabled: {
    type: [Boolean, String],
    default: false,
  },
  color: {
    type: String,
  },
  backgroundColor: {
    type: String,
  },
  activeColor: {
    type: String,
  },
  selectedColor: {
    type: String,
  },
  blockColor: {
    type: String,
  },
  blockSize: {
    type: [Number, String],
    default: 28,
  },
  showValue: {
    type: [Boolean, String],
    default: false,
  },
}

type SliderProps = ExtractPropTypes<typeof props>
type HTMLRef = Ref<HTMLElement | null>

class UniSliderElement extends UniElement {}
export default /*#__PURE__*/ defineBuiltInComponent({
  name: 'Slider',
  props,
  emits: ['changing', 'change', 'update:modelValue', 'update:value'],
  //#if _X_ && !_NODE_JS_
  rootElement: {
    name: 'uni-slider',
    class: UniSliderElement,
  },
  //#endif
  setup(props, { emit }) {
    const sliderRef: HTMLRef = ref(null)
    const sliderValueRef: HTMLRef = ref(null)
    const sliderHandleRef: HTMLRef = ref(null)
    const propValue = computed(() => props.modelValue ?? props.value)
    const sliderValue = ref(Number(propValue.value))
    if (sliderValue.value < Number(props.min)) {
      sliderValue.value = Number(props.min)
    }
    if (sliderValue.value > Number(props.max)) {
      sliderValue.value = Number(props.max)
    }
    watch(propValue, (val) => {
      sliderValue.value = Math.max(
        Number(props.min),
        Math.min(Number(props.max), Number(val))
      )
    })

    const trigger = useCustomEvent<EmitEvent<typeof emit>>(sliderRef, emit)
    const updateModelValue = (value: number) => {
      emit('update:modelValue', value)
      emit('update:value', value)
    }

    const state = useSliderState(props, sliderValue)
    const { _onClick, _onTrack } = useSliderLoader(
      props,
      sliderValue,
      sliderRef,
      sliderValueRef,
      trigger,
      updateModelValue
    )

    onMounted(() => {
      useTouchtrack(sliderHandleRef.value!, _onTrack)
    })

    //#if _X_ && !_NODE_JS_
    let sliderValueCache = ref(sliderValue.value)
    watch(
      () => sliderValue.value,
      (val) => {
        sliderValueCache.value = val
      }
    )
    onMounted(() => {
      const rootElement = sliderRef.value as UniSliderElement
      Object.defineProperty(rootElement, 'value', {
        get() {
          return sliderValueCache.value
        },
        set(val: number) {
          sliderValueCache.value = val
          const width = getValueWidth(val, props.min, props.max)
          ;(
            rootElement.querySelector('.uni-slider-track') as HTMLElement
          ).style.width = width
          ;(
            rootElement.querySelector('.uni-slider-thumb') as HTMLElement
          ).style.left = width
          ;(
            rootElement.querySelector('.uni-slider-value') as HTMLElement
          ).innerText = val.toString()
        },
      })
      rootElement.attachVmProps(props)
    })
    //#endif
    return () => {
      const { setBgColor, setBlockBg, setActiveColor, setBlockStyle } = state

      return (
        <uni-slider ref={sliderRef} onClick={withWebEvent(_onClick)}>
          <div
            class={[
              'uni-slider-wrapper',
              { 'uni-slider-disabled': props.disabled },
            ]}
          >
            <div class="uni-slider-tap-area">
              <div style={setBgColor()} class="uni-slider-handle-wrapper">
                <div
                  ref={sliderHandleRef}
                  style={setBlockBg()}
                  class="uni-slider-handle"
                />
                <div style={setBlockStyle()} class="uni-slider-thumb" />
                <div style={setActiveColor()} class="uni-slider-track" />
              </div>
            </div>
            <span
              v-show={props.showValue}
              ref={sliderValueRef}
              class="uni-slider-value"
            >
              {sliderValue.value}
            </span>
          </div>
        </uni-slider>
      )
    }
  },
})

const getValueWidth = (
  value: number,
  min: string | number,
  max: string | number
) => {
  max = Number(max)
  min = Number(min)
  return max > min ? (100 * (value - min)) / (max - min) + '%' : '0%'
}

function useSliderState(props: SliderProps, sliderValue: Ref<number>) {
  const _getValueWidth = () => {
    return getValueWidth(sliderValue.value, props.min, props.max)
  }
  return {
    setBgColor: () =>
      createBackgroundColorStyle(props.backgroundColor || props.color),
    setBlockBg: () => ({ left: _getValueWidth() }),
    setActiveColor: () =>
      withBackgroundColor(
        { width: _getValueWidth() },
        props.activeColor || props.selectedColor
      ),
    setBlockStyle: () =>
      withBackgroundColor(
        {
          width: props.blockSize + 'px',
          height: props.blockSize + 'px',
          marginLeft: -props.blockSize / 2 + 'px',
          marginTop: -props.blockSize / 2 + 'px',
          left: _getValueWidth(),
        },
        props.blockColor
      ),
  }
}

function useSliderLoader(
  props: SliderProps,
  sliderValue: Ref<number>,
  sliderRef: HTMLRef,
  sliderValueRef: HTMLRef,
  trigger: CustomEventTrigger,
  updateModelValue: (value: number) => void
) {
  const truthStep = computed(() => {
    const step = Number(props.step)
    if (isNaN(step)) {
      return 1
    }
    return step
  })

  const _onClick = ($event: MouseEvent) => {
    if (props.disabled) {
      return
    }
    _onUserChangedValue($event)
    trigger('change', $event, {
      value: sliderValue.value,
    })
  }

  const _filterValue = (min: number, step: number, value: number) => {
    return Math.round((value - min) / step) * step + min
  }

  const _onUserChangedValue = (e: MouseEvent) => {
    const previousValue = sliderValue.value
    const max = Number(props.max)
    const min = Number(props.min)
    const sliderRightBox = sliderValueRef.value!
    const sliderRightBoxLeft = getComputedStyle(sliderRightBox, null).marginLeft
    let sliderRightBoxWidth = sliderRightBox.offsetWidth
    sliderRightBoxWidth = sliderRightBoxWidth + parseInt(sliderRightBoxLeft)
    const slider = sliderRef.value!
    const offsetWidth =
      slider.offsetWidth - (props.showValue ? sliderRightBoxWidth : 0)
    const boxLeft = slider.getBoundingClientRect().left
    const proportion = (e.x - boxLeft) / offsetWidth
    const stepDecimal = (truthStep.value + '').split('.')[1]
    sliderValue.value = parseFloat(
      _filterValue(min, truthStep.value, lerp(min, max, proportion)).toFixed(
        stepDecimal ? stepDecimal.length : 0
      )
    )
    if (sliderValue.value !== previousValue) {
      updateModelValue(sliderValue.value)
    }
  }

  const _onTrack = (e: TouchtrackEvent) => {
    if (!props.disabled) {
      return e.detail.state === 'move'
        ? (_onUserChangedValue({
            x: e.detail.x,
          } as MouseEvent),
          trigger('changing', e as any, {
            value: sliderValue.value,
          }),
          !1)
        : e.detail.state === 'end' &&
            trigger('change', e as any, {
              value: sliderValue.value,
            })
    }
  }

  const uniForm = inject<UniFormCtx>(uniFormKey, false as unknown as UniFormCtx)
  if (!!uniForm) {
    const field = {
      reset: () => {
        const value = Number(props.min)
        if (sliderValue.value !== value) {
          sliderValue.value = value
          updateModelValue(value)
        }
      },
      submit: () => {
        const data: [string, any] = ['', null]
        if (props.name !== '') {
          data[0] = props.name
          data[1] = sliderValue.value
        }
        return data
      },
    }
    uniForm.addField(field)
    onBeforeUnmount(() => {
      uniForm.removeField(field)
    })
  }

  return { _onClick, _onTrack }
}

function lerp(min: number, max: number, t: number) {
  t = Math.min(1, Math.max(0, t))
  return min * (1 - t) + max * t
}
