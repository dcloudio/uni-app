import {
  computed,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  renderEffect,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  setValue,
  watch,
  withModifiers,
} from 'vue'
//#if !_NODE_JS_
import {
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  createIf,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  insert,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  setInsertionState,
} from 'vue'
//#endif
import {
  type NormalizedStyle,
  extend,
  hasOwn,
  normalizeStyle,
} from '@vue/shared'
import { defineBuiltInComponent } from '../../helpers/component'
import { UniInputElement } from './element-vapor'
//#if !_NODE_JS_
import { initInputElement } from './element-vapor'
//#endif
import { emits, props, useInput } from './useInput'

export { UniInputElement }

const vaporProps = /*#__PURE__*/ extend({}, props, {
  placeholderClass: String,
  placeholderStyle: String,
})

export default /*#__PURE__*/ defineBuiltInComponent({
  name: 'Input',
  props: vaporProps,
  externalClasses: ['class', 'placeholder-class'],
  inheritAttrs: false,
  // 原生 change 由 useField 拦截，避免在原生根节点上额外调用组件监听器。
  emits: ['change', ...emits],
  rootElement: { name: 'uni-input', class: UniInputElement },
  setup(props, context) {
    const {
      rootRef,
      fieldRef,
      state,
      fixDisabledColor,
      type,
      autocomplete,
      inputmode,
      cache,
      step,
      onKeyUpEnter,
      onInput,
    } = useInput(props, context)
    // 只在初始化时根据占位样式选择根节点结构。
    const wrapped = !!(props.placeholderClass || props.placeholderStyle)
    // 存在placeholder且不是处于正在输入状态时显示placeholder节点
    const showPlaceholder = computed(
      () =>
        !!props.placeholder &&
        !state.value.length &&
        cache.value !== '-' &&
        !cache.value.includes('.')
    )
    const readonly = computed(() => !!props.disabled && fixDisabledColor)
    const isSearch = computed(() => props.confirmType === 'search')
    const onFieldInput = withModifiers(onInput, ['stop'])
    if (fixDisabledColor) {
      watch(
        readonly,
        (disabled) => {
          if (disabled) fieldRef.value?.blur()
        },
        { flush: 'post' }
      )
    }
    // 单节点时将业务属性透传到原生 input，并保护组件当前控制的原生属性。
    const nativeAttrs = computed(() => {
      const attrs = extend({}, context.attrs)
      const protectedAttrs: Record<string, boolean> = {
        disabled: !!props.disabled,
        form: isSearch.value,
        readonly: readonly.value,
        tabindex: readonly.value,
      }
      // 避免属性别名覆盖组件设置，或在清除别名时移除仍在使用的值。
      for (const [key, value] of Object.entries(attrs)) {
        const name = key.replace(/^[.^]/, '').toLowerCase()
        if (!hasOwn(protectedAttrs, name)) continue
        delete attrs[key]
        if (
          !protectedAttrs[name] &&
          !(name === 'form' && key.startsWith('.'))
        ) {
          attrs[name] = value
        }
      }
      if (props.cursorColor) {
        const style = normalizeStyle([attrs.style]) as NormalizedStyle
        delete style['caret-color']
        style.caretColor = props.cursorColor
        attrs.style = style
      }
      return attrs
    })
    // 处理 SSR 渲染初始值
    const serverValue = __NODE_JS__ ? { value: state.value } : {}
    function renderField() {
      const field = (
        <input
          // 标识 Input 根，供 input 选择器和 UniInputElement 识别。
          uni-input={wrapped ? undefined : ''}
          // 保留 View 选择器匹配和 UniViewElement 身份。
          uni-view={wrapped ? undefined : ''}
          // 供禁用态样式匹配，编辑状态由 disabled 或 readonly 控制。
          uni-disabled={!wrapped && props.disabled ? '' : undefined}
          ref={fieldRef}
          {...serverValue}
          class="uni-input-input"
          style={
            wrapped && props.cursorColor
              ? { caretColor: props.cursorColor }
              : undefined
          }
          placeholder={wrapped ? undefined : props.placeholder}
          // 维持原搜索输入与外部原生表单隔离的行为。
          form={isSearch.value ? '' : undefined}
          disabled={!!props.disabled && !readonly.value}
          readonly={readonly.value}
          tabindex={readonly.value ? -1 : undefined}
          type={type.value}
          maxlength={state.maxlength}
          step={step.value}
          enterkeyhint={readonly.value ? undefined : props.confirmType}
          pattern={
            !readonly.value && props.type === 'number' ? '[0-9]*' : undefined
          }
          autocomplete={readonly.value ? undefined : autocomplete.value}
          inputmode={inputmode.value}
          onInput={(event: Event) => {
            if (!readonly.value) onFieldInput(event)
          }}
          onFocus={(event: Event) => {
            if (readonly.value) (event.target as HTMLInputElement).blur()
          }}
          onKeyup={(event: KeyboardEvent) => {
            if (readonly.value) return
            // 内部监听和业务监听共用节点，由内部监听消费确认键。
            if (!wrapped && event.key === 'Enter') {
              event.stopImmediatePropagation()
            }
            onKeyUpEnter(event)
          }}
          {...(wrapped ? {} : nativeAttrs.value)}
        />
      )
      if (!__NODE_JS__) {
        // 值独立更新，防止其它属性变化时清除直接写入原生节点的值。
        renderEffect(() => {
          void type.value
          setValue(field, state.value)
        })
      }
      return field
    }

    function renderPlaceholder() {
      return (
        <div
          style={props.placeholderStyle}
          class={['uni-input-placeholder', props.placeholderClass]}
        >
          {props.placeholder}
        </div>
      )
    }

    function renderWrapper() {
      //#if _NODE_JS_
      // 直接渲染占位节点或空注释，与客户端认领的节点结构一致。
      const placeholder = showPlaceholder.value ? renderPlaceholder() : null
      //#endif
      return (
        <div
          uni-input=""
          uni-view=""
          uni-disabled={props.disabled ? '' : undefined}
          {...context.attrs}
        >
          {
            //#if _NODE_JS_
            renderField()
            //#endif
          }
          {
            //#if _NODE_JS_
            placeholder
            //#endif
          }
        </div>
      )
    }

    const root = wrapped ? renderWrapper() : renderField()
    //#if !_NODE_JS_
    if (wrapped) {
      // Hydration 时按服务端顺序认领根节点下的 input 和占位节点。
      setInsertionState(root)
      insert(renderField(), root)
      setInsertionState(root, 1)
      createIf(() => showPlaceholder.value, renderPlaceholder)
    }
    initInputElement(root)
    rootRef.value = root
    //#endif
    return root
  },
})
