import {
  type HTMLAttributes,
  type PropType,
  type Ref,
  computed,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  renderEffect,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  setValue,
  watch,
} from 'vue'
// 专用 SSR 构建使用 VNode，普通 CJS 和浏览器构建共用 Vapor Block。
//#if !_X_VAPOR_SSR_
import {
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  createComponent,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  createFor,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  createIf,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  insert,
  // @ts-expect-error 当前 Vue 类型尚未升级到 3.6，Vapor runtime 已导出该方法
  setInsertionState,
} from 'vue'
//#else
import { type VNodeChild, h } from 'vue'
//#endif
import {
  type NormalizedStyle,
  extend,
  hasOwn,
  normalizeStyle,
} from '@vue/shared'
import { defineBuiltInComponent } from '../../helpers/component'
import ResizeSensor from '../resize-sensor/index-vapor'
import { UniTextareaElement, initTextareaElement } from './element-vapor'
import { emits, fixMargin, props, useTextarea } from './useTextarea'

export { UniTextareaElement }

const linechangeListener = Function as PropType<(event: unknown) => void>
const vaporProps = /*#__PURE__*/ extend({}, props, {
  placeholderClass: String,
  placeholderStyle: String,
  // 监听器同时作为 prop 读取，按需保留行数测量层。
  onLinechange: linechangeListener,
  onLinechangeOnce: linechangeListener,
})

export default /*#__PURE__*/ defineBuiltInComponent({
  name: 'Textarea',
  props: vaporProps,
  emits,
  externalClasses: ['class', 'placeholder-class'],
  inheritAttrs: false,
  rootElement: { name: 'uni-textarea', class: UniTextareaElement },
  //#if _X_VAPOR_SSR_
  render() {
    return this.renderRoot()
  },
  //#endif
  setup(props, context) {
    const {
      rootRef,
      wrapperRef: heightTargetRef,
      fieldRef,
      state,
      fixDisabledColor,
      valueCompute,
      lineRef,
      onResize,
      onChange,
      onKeyDownEnter,
      onKeyUpEnter,
    } = useTextarea(props, context)
    // 初始化时确定根节点以及是否需要占位和测量节点。
    const customPlaceholder = !!(
      props.placeholderClass || props.placeholderStyle
    )
    const measure = !!(
      props.autoHeight ||
      props.onLinechange ||
      props.onLinechangeOnce
    )
    const wrapped = customPlaceholder || measure
    const showPlaceholder = computed(
      () => !!props.placeholder && !state.value.length
    )
    const readonly = computed(() => !!props.disabled && fixDisabledColor)
    const isSearch = computed(() => props.confirmType === 'search')
    if (fixDisabledColor) {
      watch(
        readonly,
        (disabled) => {
          if (disabled) fieldRef.value?.blur()
        },
        { flush: 'post' }
      )
    }

    const nativeAttrs = computed(() => {
      const attrs = extend({}, context.attrs)
      const protectedAttrs: Record<string, boolean> = {
        disabled: !!props.disabled,
        form: isSearch.value,
        readonly: readonly.value,
        tabindex: readonly.value,
      }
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

    function renderField() {
      const field = (
        <textarea
          uni-textarea={wrapped ? undefined : ''}
          uni-view={wrapped ? undefined : ''}
          uni-disabled={!wrapped && props.disabled ? '' : undefined}
          ref={fieldRef}
          class={{
            'uni-textarea-textarea': true,
            'uni-textarea-textarea-fix-margin': fixMargin,
          }}
          style={
            wrapped
              ? {
                  overflowY: measure && props.autoHeight ? 'hidden' : 'auto',
                  caretColor: props.cursorColor || undefined,
                }
              : undefined
          }
          placeholder={customPlaceholder ? undefined : props.placeholder}
          form={isSearch.value ? '' : undefined}
          disabled={!!props.disabled && !readonly.value}
          readonly={readonly.value}
          tabindex={readonly.value ? -1 : undefined}
          maxlength={state.maxlength}
          enterkeyhint={readonly.value ? undefined : props.confirmType}
          inputmode={props.inputmode as HTMLAttributes['inputmode']}
          onFocus={(event: Event) => {
            if (readonly.value) (event.target as HTMLTextAreaElement).blur()
          }}
          onKeydown={(event: KeyboardEvent) => {
            if (!readonly.value) onKeyDownEnter(event)
          }}
          onKeyup={(event: KeyboardEvent) => {
            if (!readonly.value) onKeyUpEnter(event)
          }}
          onChange={(event: Event) => {
            if (!readonly.value) onChange(event)
          }}
          {...(wrapped ? {} : nativeAttrs.value)}
        >
          {
            //#if _NODE_JS_
            state.value
            //#endif
          }
        </textarea>
      )
      if (!__NODE_JS__) {
        // 值独立更新，防止其它属性变化时清除直接写入原生节点的值。
        renderEffect(() => setValue(field, state.value))
      }
      return field
    }

    function renderPlaceholder() {
      return (
        <div
          style={props.placeholderStyle}
          class={['uni-textarea-placeholder', props.placeholderClass]}
        >
          {props.placeholder}
        </div>
      )
    }

    function renderLine() {
      return (
        <div ref={lineRef} class="uni-textarea-line">
          {' '}
        </div>
      )
    }

    function measureLine(value: string) {
      return value.trim() ? value : '.'
    }

    function renderCompute() {
      const compute = (
        <div
          class={{
            'uni-textarea-compute': true,
            'uni-textarea-compute-auto-height': props.autoHeight,
          }}
        >
          {
            //#if _X_VAPOR_SSR_
            valueCompute.value.map((item) => (
              <div>{measureLine(item)}</div>
            ))
            //#endif
          }
          {
            //#if _X_VAPOR_SSR_
            <ResizeSensor initial />
            //#endif
          }
        </div>
      )
      //#if !_X_VAPOR_SSR_
      setInsertionState(compute)
      createFor(
        () => valueCompute.value,
        (item: Ref<string>) => <div>{measureLine(item.value)}</div>
      )
      setInsertionState(compute, 1)
      createComponent(ResizeSensor, { initial: true, onResize: () => onResize })
      //#endif
      return compute
    }

    function renderWrapper() {
      const attrs = () =>
        extend(
          {
            'uni-textarea': '',
            'uni-view': '',
            'uni-disabled': props.disabled ? '' : undefined,
            'auto-height': measure ? props.autoHeight : undefined,
          },
          context.attrs
        )
      //#if _X_VAPOR_SSR_
      const children: VNodeChild[] = [renderField()]
      if (measure) children.push(renderLine(), renderCompute())
      if (customPlaceholder) {
        children.push(showPlaceholder.value ? renderPlaceholder() : null)
      }
      return h('div', attrs(), children)
      //#else
      return <div {...attrs()} />
      //#endif
    }

    //#if _X_VAPOR_SSR_
    return {
      renderRoot: () => (wrapped ? renderWrapper() : renderField()),
    }
    //#else
    const root = wrapped ? renderWrapper() : renderField()
    if (wrapped) {
      // Hydration 时按服务端顺序认领根节点下的控件和所需的辅助节点。
      setInsertionState(root)
      const field = renderField()
      insert(field, root)
      if (measure) {
        // 自动高度通过 textarea 撑开网格行，宿主的 padding 由网格保留。
        heightTargetRef.value = field
        setInsertionState(root, 1)
        insert(renderLine(), root)
        setInsertionState(root, 2)
        insert(renderCompute(), root)
      }
      if (customPlaceholder) {
        setInsertionState(root, measure ? 3 : 1)
        createIf(() => showPlaceholder.value, renderPlaceholder)
      }
    }
    initTextareaElement(root, state)
    rootRef.value = root
    return root
    //#endif
  },
})
