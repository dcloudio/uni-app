import type { ComponentInternalInstance, ComponentPublicInstance } from 'vue'
import { isArray, isFunction } from '@vue/shared'
import { resolveComponentInstance } from '@dcloudio/uni-shared'
import {
  getCurrentPageVm,
  getPageByComponent,
  getPageIdByVm,
} from '@dcloudio/uni-core'
import { requestComponentInfo } from '@dcloudio/uni-platform'
import type { getContextInfo } from '@dcloudio/uni-components'
import { defineSyncApi } from '../../helpers/api'
import { CanvasContext } from '../context/canvas'
import { EditorContext } from '../context/editor'
import { MapContext } from '../context/createMapContext'
import { VideoContext } from '../context/createVideoContext'

type NodeField = UniApp.NodeField
export interface SelectorQueryNodeInfo
  extends UniApp.NodeInfo,
    Omit<
      Partial<Record<keyof CSSStyleDeclaration, any>>,
      'top' | 'bottom' | 'left' | 'right' | 'height' | 'width'
    > {
  contextInfo?: ReturnType<typeof getContextInfo>
  node?: any
}

export interface SelectorQueryRequest {
  component: ComponentPublicInstance | undefined | null
  selector: string
  single: boolean
  fields: NodeField
}

const ContextClasss = {
  canvas: CanvasContext,
  map: MapContext,
  video: VideoContext,
  editor: EditorContext,
}

function convertContext(result: SelectorQueryNodeInfo | null) {
  if (result && result.contextInfo) {
    const { id, type, page } = (result as SelectorQueryNodeInfo).contextInfo!
    const ContextClass = ContextClasss[type]
    result.context = new ContextClass(id, page)
    delete result.contextInfo
  }
}

class NodesRef implements UniApp.NodesRef {
  private _selectorQuery: SelectorQuery
  private _component: ComponentPublicInstance | null | undefined
  private _selector: string
  private _single: boolean
  constructor(
    selectorQuery: SelectorQuery,
    component: ComponentPublicInstance | null | undefined,
    selector: string,
    single: boolean
  ) {
    this._selectorQuery = selectorQuery
    this._component = component
    this._selector = selector
    this._single = single
  }

  boundingClientRect(
    callback?: (result: SelectorQueryNodeInfo | SelectorQueryNodeInfo[]) => void
  ) {
    this._selectorQuery._push(
      this._selector,
      this._component,
      this._single,
      {
        id: true,
        dataset: true,
        rect: true,
        size: true,
      },
      callback
    )
    return this._selectorQuery
  }

  fields(fields: NodeField, callback: (result: SelectorQueryNodeInfo) => void) {
    this._selectorQuery._push(
      this._selector,
      this._component,
      this._single,
      fields,
      callback
    )
    return this._selectorQuery
  }

  scrollOffset(callback: (result: SelectorQueryNodeInfo) => void) {
    this._selectorQuery._push(
      this._selector,
      this._component,
      this._single,
      {
        id: true,
        dataset: true,
        scrollOffset: true,
      },
      callback
    )
    return this._selectorQuery
  }

  context(callback: (result: SelectorQueryNodeInfo) => void) {
    this._selectorQuery._push(
      this._selector,
      this._component,
      this._single,
      {
        context: true,
      },
      callback
    )
    return this._selectorQuery
  }

  node(callback: (result: any) => void) {
    this._selectorQuery._push(
      this._selector,
      this._component,
      this._single,
      {
        node: true,
      },
      callback
    )
    return this._selectorQuery
  }
}

class SelectorQuery implements UniApp.SelectorQuery {
  private _page: ComponentPublicInstance
  private _queue: Array<SelectorQueryRequest>
  private _component?: ComponentPublicInstance = undefined
  private _queueCb: any[]
  private _nodesRef?: NodesRef
  constructor(page: ComponentPublicInstance) {
    this._page = page
    this._queue = []
    this._queueCb = []
  }

  exec(callback?: (result: any) => void) {
    requestComponentInfo(
      this._page,
      this._queue,
      (res: Array<SelectorQueryNodeInfo | SelectorQueryNodeInfo[] | null>) => {
        const queueCbs = this._queueCb
        res.forEach((result, index) => {
          if (isArray(result)) {
            result.forEach(convertContext)
          } else {
            convertContext(result)
          }
          const queueCb = queueCbs[index]
          if (isFunction(queueCb)) {
            queueCb.call(this, result)
          }
        })
        // isFn(callback) &&
        if (isFunction(callback)) {
          callback.call(this, res)
        }
      }
    )
    // TODO
    return this._nodesRef as NodesRef
  }

  in(component?: ComponentPublicInstance | ComponentInternalInstance) {
    this._component = resolveComponentInstance(component)
    /**
     * 此处修复的解决的问题
     * - 页面切换后的延迟调用中，当前页可能与 component 所属页不同，需同步 _page。 搜索<ref context>查找问题源头
     * - Web 的 $root 指向 App，所属页面（包括弹页）应取 $pageInstance。
     * - 非 uni-app-x App 端从内部实例取页面代理，避免 $root 返回的公开代理（defineExpose）隐藏页面元数据。
     * - web平台蒸汽页面滚动已调整为区域滚动，视口尺寸和滚动偏移应相对于 uni-page-body（selectViewport）
     *
     * 非X也有问题，但是不再更新内容了，为避免产生负面影响，故只在 __X__ 下修正 _page。
     */
    if (__X__) {
      const page = this._component && getPageByComponent(this._component)
      if (page) {
        this._page = page
      }
    }
    return this
  }

  select(selector: string) {
    return (this._nodesRef = new NodesRef(
      this,
      this._component,
      selector,
      true
    ))
  }

  selectAll(selector: string) {
    return (this._nodesRef = new NodesRef(
      this,
      this._component,
      selector,
      false
    ))
  }

  selectViewport() {
    return (this._nodesRef = new NodesRef(this, null, '', true))
  }

  _push(
    selector: string,
    component: ComponentPublicInstance | undefined | null,
    single: boolean,
    fields: NodeField,
    callback?: (result: SelectorQueryNodeInfo | SelectorQueryNodeInfo[]) => void
  ) {
    this._queue.push({
      component,
      selector,
      single,
      fields,
    })
    this._queueCb.push(callback)
  }
}

export const createSelectorQuery = defineSyncApi<
  typeof uni.createSelectorQuery
>('createSelectorQuery', (context?: any) => {
  context = resolveComponentInstance(context)
  if (context && !getPageIdByVm(context)) {
    context = null
  }
  // <ref context> 问题出在此处
  return new SelectorQuery(context || getCurrentPageVm()!)
})
