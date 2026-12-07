import { AppContext, ComponentInternalOptions, ComponentPropsOptions, ComponentPublicInstance, CreateAppFunction, EffectScope, EmitFn, EmitsOptions, GenericAppContext, GenericComponentInstance, LifecycleHook, NormalizedPropsOptions, ObjectEmitsOptions, RendererElement, SuspenseBoundary, defineComponent, defineComponent as defineVaporSharedDataComponent, ref, shallowRef } from "@vue/runtime-core";
import { VaporSlotStability, extend, hyphenate } from "@vue/shared";
import { Dep, EffectScope as EffectScope$1, Reactive, Ref, ShallowRef } from "@vue/reactivity";
import "@vue/compiler-dom";
import "@vue/compiler-vapor";
import "@vue/compiler-sfc";
import "@dcloudio/uni-app-x/types/dom2-internal/UniCSSTransform";
import "@dcloudio/uni-app-x/types/dom2-internal/UniNativeDefines";
import "@dcloudio/uni-app-x/types/dom2-internal/UniCSSProperty";
import "@dcloudio/uni-app-x/types/dom2-internal/UniCSSTransition";
import { Element as Element$1 } from "@dcloudio/uni-app-x/types/native";
export * from "@vue/runtime-x";
//#region temp/packages/runtime-vapor-dom2/src/slotBoundary.d.ts
interface SlotBoundaryContext {
  getFallback(): BlockFn | undefined;
  run<T>(fn: () => T, scope?: EffectScope$1): T;
  markDirty(): void;
}
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/renderContext.d.ts
interface RenderContext {
  readonly slotOwner: VaporSharedDataComponentInstance | null;
  readonly slotBoundary: SlotBoundaryContext | null;
}
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/fragment.d.ts
declare class VaporFragment {
  readonly __vf: number;
  nodes: Block;
  anchor?: Node;
  parentComponent?: VaporSharedDataComponentInstance | null;
  insert?: (parent: ParentNode, anchor: Node | null) => void;
  remove?: (parent?: ParentNode) => void;
  onUpdated?: ((nodes?: Block) => void)[];
  constructor(nodes: Block, flags?: number);
}
declare class RenderContextFragment extends VaporFragment {
  readonly renderInstance;
  ctx: RenderContext;
  get slotBoundary(): SlotBoundaryContext | null;
  protected runWithRenderCtx<R>(fn: () => R, scope?: EffectScope$1): R;
}
declare class DynamicFragment extends RenderContextFragment {
  scope: EffectScope$1 | undefined;
  current?: any;
  everUpdated: boolean;
  getScope?: (key: any) => EffectScope$1 | undefined;
  hasFallthroughAttrs?: true;
  constructor(flags?: number, slotRoot?: boolean);
  update(render?: BlockFn | null, key?: any, noScope?: boolean): void;
  private renderBranch;
}
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiTemplateRef.d.ts
type NodeRef = string | Ref | ((ref: Element) => void);
type RefEl = UniElement | VaporSharedDataComponentInstance | DynamicFragment | VaporFragment;
type setRefFn = (el: RefEl | null, ref: NodeRef, refFor?: boolean | null, refKey?: string | null) => void;
export declare function createSharedDataTemplateRefSetter(): setRefFn;
export declare function setSharedDataStaticTemplateRef(el: RefEl | null, ref: NodeRef, refFor?: boolean | null, refKey?: string | null): void;
export declare function setSharedDataTemplateRefBinding(el: RefEl | null, getter: () => any, refFor?: boolean | null, refKey?: string | null): void;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/block.d.ts
type Block = {
  readonly __slotRoot: true;
} | Node | VaporFragment | DynamicFragment | VaporSharedDataComponentInstance | (Block | void)[] | RefEl;
type BlockFn = (...args: any[]) => any;
export declare const sharedDataSlotRoot: {
  readonly __slotRoot: true;
};
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/componentSlots.d.ts
type RawSlots = Record<string, VaporSlot> & {
  $?: DynamicSlotSource[];
};
type StaticSlots = Record<string, VaporSlot>;
type VaporSlot<T extends UniSharedData = any> = BlockFn & {
  sharedDataVFor?: UniSharedDataVFor<T>;
  _?: VaporSlotStability.NON_STABLE;
};
type VaporScopedSlot<T extends UniSharedData = any> = ((slotProps: any, sharedData: T) => Block | void) & {
  sharedDataVFor?: UniSharedDataVFor<T>;
  _?: VaporSlotStability.NON_STABLE;
};
type DynamicSlot = {
  name: string;
  fn: VaporSlot;
  key?: unknown;
};
type DynamicSlotFn = () => DynamicSlot | DynamicSlot[];
export type DynamicSlotSource = StaticSlots | DynamicSlotFn;
declare class SlotSourceCell extends Dep {
  source: DynamicSlotFn;
  committed: ReturnType<DynamicSlotFn> | undefined;
  next: ReturnType<DynamicSlotFn> | undefined;
  constructor(source: DynamicSlotFn);
  get value(): ReturnType<DynamicSlotFn> | undefined;
}
export declare function withSharedDataVaporCtx(fn: (...args: any[]) => any, type?: "string"): BlockFn;
export declare function mergeSharedDataSlotProps(...sources: (Record<string, any> | null | undefined)[]): Record<string, any>;
export declare function guardSharedDataSlotProps(props: Record<string, any> | null | undefined);
export declare function normalizeSharedDataSlotProps(result: Record<string, any> | null): Record<string, any> | null;
export declare function createSharedDataSlot(name?: string | (() => string), rawProps?: LooseRawProps | null, setSharedDataSlotProps?: ((data: UniSharedData) => void) | null, fallback?: VaporSlot | null, flags?: number): DynamicFragment;
export declare function createSharedDataScopedSlot<S extends UniSharedData>(sharedDataVFor: UniSharedDataVFor<S>, fn: VaporScopedSlot<S>): VaporScopedSlot<S>;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/componentProps.d.ts
declare const fallthroughOnlyKey: unique symbol;
type RawProps = Record<string, unknown> & {
  $?: DynamicPropsSource[];
  [fallthroughOnlyKey]?: boolean;
};
type DynamicPropsSource = (() => Record<string, unknown> | null | undefined) | Record<string, unknown>;
interface PropsProxyTarget {
  i: VaporSharedDataComponentInstance;
}
type PropsProxyHandlers = [props: ProxyHandler<PropsProxyTarget> | null, attrs: ProxyHandler<PropsProxyTarget>, readAttrs: (instance: VaporSharedDataComponentInstance) => Record<string, any>];
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/component.d.ts
export type VaporSharedDataComponent = ObjectVaporSharedDataComponent & {
  __className?: string;
  /** 编译器生成的页面或组件最终生效的 script lang。 */
  __scriptLang?: "js" | "ts" | "uts";
  /** 编译器仅在开发模式下为未显式配置 script lang 的组件生成。 */
  __uniDefaultScriptLang?: string;
  externalClasses?: string[];
  styleIsolation?: "isolated" | "app" | "app-shared" | "app-and-page";
  rootElement?: {
    class?: string;
  };
};
type VaporSharedDataSetupFn = (props: any, ctx: Pick<VaporSharedDataComponentInstance, "slots" | "attrs" | "emit" | "expose" | "pageId">) => UniSharedData;
interface ObjectVaporSharedDataComponent extends ComponentInternalOptions, SharedInternalOptions {
  setup?: VaporSharedDataSetupFn;
  inheritAttrs?: boolean;
  props?: ComponentPropsOptions;
  emits?: EmitsOptions;
  render?(ctx: any, props?: any, emit?: EmitFn, attrs?: any, slots?: Record<string, VaporSlot>): Block;
  name?: string;
  vapor?: boolean;
}
interface SharedInternalOptions {
  /**
   * Cached normalized props options.
   * In vapor mode there are no mixins so normalized options can be cached
   * directly on the component
   */
  __propsOptions?: NormalizedPropsOptions;
  /**
   * Cached normalized props proxy handlers.
   */
  __propsHandlers?: PropsProxyHandlers;
  /**
   * Cached normalized emits options.
   */
  __emitsOptions?: ObjectEmitsOptions;
  /**
   * fixed by uts
   * Cached external classes options.
   */
  __externalClassesOptions?: string[];
}
type LooseRawProps = Record<string, unknown> & {
  $?: DynamicPropsSource[];
};
type LooseRawSlots = Record<string, VaporSlot | DynamicSlotSource[]> & {
  $?: DynamicSlotSource[];
};
export declare function createSharedDataComponent<C = any, SharedData extends string = C extends {
  __className: infer K extends string;
} ? `${K}SharedData` : string>(definedComponent: C, rawCid?: string, rawProps?: LooseRawProps | null, rawSlots?: LooseRawSlots | null, flags?: number, appContext?: GenericAppContext): VaporSharedDataComponentInstance<SharedData>;
declare class VaporSharedDataComponentInstance<SharedData extends string = string> implements GenericComponentInstance {
  pageId?: number;
  sharedData?: InferSharedData<SharedData, UniSharedDataComponent> | InferSharedData<SharedData, UniSharedDataPage>;
  component: UniSharedDataComponent;
  _sharedDataScope?: UniSharedDataPage;
  get sharedDataScope(): UniSharedDataPage;
  set sharedDataScope(scope: UniSharedDataPage);
  vapor: true;
  uid: number;
  type: VaporSharedDataComponent;
  root: VaporSharedDataComponentInstance | null;
  parent: VaporSharedDataComponentInstance | null;
  page: UniPage | null;
  appContext: GenericAppContext;
  block: Block;
  scope: EffectScope;
  propsValues: Record<string, any>;
  rawValues: Record<string, any>;
  propsDeps: Map<string | symbol, Dep> | undefined;
  slotSources?: SlotSourceCell[];
  hasDynamicProps: boolean;
  rawProps: RawProps;
  rawSlots: RawSlots;
  props: Record<string, any>;
  attrs: Record<string, any>;
  filteredRootStyles?: {
    properties: readonly string[];
    values: Map<string, string | null>;
  }[];
  propsDefaults: Record<string, any> | null;
  slots: StaticSlots;
  scopeId?: string | null;
  emit: EmitFn;
  emitted: Record<string, boolean> | null;
  expose: (exposed: Record<string, any>) => void;
  exposed: Record<string, any> | null;
  exposeProxy: Record<string, any> | null;
  refs: Record<string, any>;
  provides: Record<string, any>;
  ids: [string, number, number];
  suspense: SuspenseBoundary | null;
  suspenseId: number;
  asyncDep: Promise<any> | null;
  asyncResolved: boolean;
  pendingMountNativeRender: (() => void) | null;
  hasFallthrough: boolean;
  shapeFlag?: number;
  isOnce: boolean;
  isMounted: boolean;
  isUnmounted: boolean;
  isDeactivated: boolean;
  isUpdating: boolean;
  bc?: LifecycleHook;
  c?: LifecycleHook;
  bm?: LifecycleHook;
  m?: LifecycleHook;
  bu?: LifecycleHook;
  u?: LifecycleHook;
  um?: LifecycleHook;
  bum?: LifecycleHook;
  da?: LifecycleHook;
  a?: LifecycleHook;
  rtg?: LifecycleHook;
  rtc?: LifecycleHook;
  ec?: LifecycleHook;
  sp?: LifecycleHook<() => Promise<unknown>>;
  hasVNodeHooks: boolean;
  effectCount: number;
  /**
   * fixed by uts
   * 页面 ready 之前收集到的 mounted 事件列表，包括自己和子组件的
   * 为了确保 mounted 事件在页面 ready 之前执行
   * 目前页面 ready 是 c 层 waitNativeRender 触发的
   * 如果在 mountComponent 的时候，把 mounted 放到 waitNativeRender 里执行，此时还没有任务，会导致执行过早
   * 如果放到 nextTick 或 queuePostFlushCb 里执行，又会导致执行过晚(比如页面 ready 之后才执行)
   * 所以简单起见先收集，等页面 ready 了，再统一执行
   * 另一个方案是 mounted 也由 c 层触发，但这样还要判断开发者是否监听了 mounted 事件，还牵扯多次跨语言通讯的问题
   * 所以采用方案1，简单处理
   */
  mountedJobs?: Array<() => void>;
  setupState?: Record<string, any>;
  devtoolsRawSetupState?: any;
  hmrRerender?: () => void;
  hmrReload?: (newComp: VaporSharedDataComponent) => void;
  propsOptions?: NormalizedPropsOptions;
  emitsOptions?: ObjectEmitsOptions | null;
  isSingleRoot?: boolean;
  /**
   * dev only flag to track whether $attrs was used during render.
   * If $attrs was used during render then the warning for failed attrs
   * fallthrough can be suppressed.
   */
  accessedAttrs: boolean;
  renderer: "app" | "page" | "component";
  componentFlags: number;
  private rawCid;
  private cachedCid;
  constructor(comp: VaporSharedDataComponent, rawProps?: RawProps | null, rawSlots?: RawSlots | null, rawCid?: string, flags?: number, appContext?: GenericAppContext, once?: boolean);
  /**
   * Expose `getKeysFromRawProps` on the instance so it can be used in code
   * paths where it's needed, e.g. `useModel`
   */
  rawKeys(): string[];
  rootEls(roots: RendererElement[]): void;
  hydrating(): boolean;
  $waitNativeRender(fn: () => void): void;
  get cid(): string;
}
export declare function isVaporSharedDataComponent(value: unknown): value is VaporSharedDataComponentInstance;
/**
 * Used when a component cannot be resolved at compile time
 * and needs rely on runtime resolution - where it might fallback to a plain
 * element if the resolution fails.
 */
export declare function createSharedDataComponentWithFallback(comp: VaporSharedDataComponent | string | any, rawCid?: string, rawProps?: LooseRawProps | null, rawSlots?: LooseRawSlots | null, flags?: number, appContext?: GenericAppContext): VaporSharedDataComponentInstance | null;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateApp.d.ts
export declare const createVaporApp: CreateAppFunction<ParentNode, VaporSharedDataComponent>;
export declare const createVaporSSRApp: CreateAppFunction<ParentNode, VaporSharedDataComponent>;
export declare const createApp: CreateAppFunction<ParentNode, VaporSharedDataComponent>;
//#endregion
//#region temp/packages/compiler-vapor-dom2/src/utils/options.d.ts
declare enum DOM2_APP_TARGET {
  C = "c",
  DOM_C = "dom-c",
  DOM_KT = "dom-kt",
  NV_KT = "nv-kt",
  TXT_KT = "txt-kt",
  DOM_OC = "dom-oc",
  NV_C = "nv-c",
  TXT_C = "txt-c",
  DOM_TS = "dom-ts"
}
//#endregion
//#region temp/packages/compiler-vapor-dom2/src/style/processors/color.d.ts
export declare function toUniNativeColor(target: DOM2_APP_TARGET, value: string | number, defaultValue?: number): number | undefined;
//#endregion
//#region temp/packages/compiler-vapor-dom2/src/style/processors/runtime/index.d.ts
export declare function toSharedDataStyle(target: DOM2_APP_TARGET, style: Map<string, unknown>, result?: Record<number, unknown>, options?: {
  filename?: string | null;
}): Record<number, unknown>;
export declare function getComputedStyle(element: {
  readonly style: {
    getPropertyValue(property: string): string;
  };
}): Record<string, string>;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiMountPage.d.ts
export declare function createMountPage(appContext: AppContext): (pageComponent: ReturnType<typeof defineComponent> | VaporSharedDataComponent, pageProps: Record<string, any>, pageContainer?: Element$1) => ComponentPublicInstance;
export declare function unmountPage(pageInstance: ComponentPublicInstance): void;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateIf.d.ts
export declare function createSharedDataIf(condition: () => any, b1: BlockFn, b2?: BlockFn | null, flags?: number): Block | void;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateIfChain.d.ts
export declare function createSharedDataIfChain(select: () => number, blocks: BlockFn[], branchFlags: number[] | null, flags: number): Block | void;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateFor.d.ts
type ItemOf<S> = S extends readonly (infer T)[] ? T : S extends Reactive<readonly (infer T)[]> ? T : S extends Set<infer T> ? T : S extends Map<infer K, infer V> ? [K, V] : S extends string ? string : S extends number ? number : S extends Record<any, infer V> ? V : S extends Iterable<infer T> ? T : any;
type KeyOf<S> = S extends readonly unknown[] | Iterable<unknown> ? number : S extends Record<any, any> ? string : number;
type IndexOfKey<K> = K extends string ? number : undefined;
declare class SharedDataForHandle extends VaporFragment {
  resetListeners?: (() => void)[];
  constructor();
  onReset(fn: () => void): void;
}
export declare const createSharedDataFor: <S extends UniSharedData, Source>(sharedDataVFor: UniSharedDataVFor<S>, src: () => Source, renderItem: (shareDataVForItem: S, item: ShallowRef<ItemOf<Source>>, key: ShallowRef<KeyOf<Source>>, index: ShallowRef<number | undefined>) => Block | void | null, getKey?: (shareDataVForItem: S, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any, flags?: number) => SharedDataForHandle;
interface SharedDataSelector {
  (key: any, oper: () => void): void;
  reset(): void;
}
export declare function createSharedDataSelector(source: () => any): SharedDataSelector;
export declare function createSharedDataForSlots<S extends UniSharedData, Source>(sharedDataVFor: UniSharedDataVFor<S>, rawSource: () => Source, renderSlot: (sharedData: S, item: ShallowRef<ItemOf<Source>>, key?: ShallowRef<KeyOf<Source>>, index?: ShallowRef<IndexOfKey<KeyOf<Source>> | undefined>) => VaporSlot, getName: (item: ItemOf<Source>, key: KeyOf<Source>, index?: IndexOfKey<KeyOf<Source>>) => unknown, setName: (sharedData: S, item: ItemOf<Source>, key: KeyOf<Source>, index?: IndexOfKey<KeyOf<Source>>) => unknown, getKey?: (item: ItemOf<Source>, key: KeyOf<Source>, index?: IndexOfKey<KeyOf<Source>>) => unknown): () => DynamicSlot[];
export declare function getSharedDataRestElement(val: any, keys: string[]): any;
export declare function getSharedDataDefaultValue(val: any, defaultVal: any): any;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateRecycleFor.d.ts
export declare const preCreateSharedDataRecycleFor: <Source>(src: () => Source, getKey?: (item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any, getId?: (item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) => (() => Source);
declare class RecycleContext {}
export declare function createRecycleContext(): RecycleContext;
export declare const createSharedDataRecycleFor: <S extends UniSharedData, Source>(recycleContext: RecycleContext, sharedDataVFor: UniSharedDataVFor<S>, src: () => Source, renderItem: (shareDataVForItem: S, item: ShallowRef<ItemOf<Source>>, key: ShallowRef<KeyOf<Source>>, index: ShallowRef<number | undefined>) => Block | void | null, getKey?: (shareDataVForItem: S, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any, getType?: (shareDataVForItem: S, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any, flags?: number) => VaporFragment;
/**
 * list-item内的组件在进入等待复用状态时不会触发onUnmount钩子
 * 复用时如果需要移除此时会触发onUnmount钩子
 */
export declare function useRecycleState<T>(getState: () => T): Ref<T>;
declare function onReused(callback: () => void): void;
declare function onBeforeRecycle(callback: () => void): void;
export declare const onRecycle: typeof onBeforeRecycle;
export declare const onReuse: typeof onReused;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiResolveBuiltInComponent.d.ts
export declare function resolveBuiltInComponent(name: string): VaporSharedDataComponent;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateDynamicComponent.d.ts
export declare function createSharedDataDynamicComponent(getter: () => any, setter: (ins: VaporSharedDataComponentInstance | null, isEmpty: boolean) => any, rawCid?: string, rawProps?: RawProps | null, rawSlots?: RawSlots | null, flags?: number, key?: () => any): Block;
export declare function resolveSharedDataOwnerComponent(name: string);
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateFragment.d.ts
/**
 * Create a dynamic fragment keyed by a reactive value for Vapor transitions.
 * The fragment is re-rendered when the key changes to trigger enter/leave
 * animations.
 *
 * Example:
 * <VaporTransition>
 *   <h1 :key="count">{{ count }}</h1>
 * </VaporTransition>
 */
export declare function createSharedDataKeyedFragment(key: () => any, render: BlockFn, slotRoot?: boolean): Block;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiCreateTeleport.d.ts
export type SharedDataTeleportPropSetters = {
  to?: () => void;
  disabled?: () => void;
  defer?: () => void;
};
export type SharedDataTeleportSlots = {
  default?: BlockFn | null;
};
export declare function createSharedDataTeleport(propSetters?: SharedDataTeleportPropSetters | null, slots?: SharedDataTeleportSlots | null): void;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/apiUseComputedStyle.d.ts
type UseComputedStyleOptions = {
  /**
   * 需要监听的样式属性列表
   */
  properties: string[];
  /**
   * 是否从原根节点过滤 properties 中的属性，默认过滤
   * @default true
   */
  filterProperties?: boolean | null;
  /** 查询根节点对应的伪元素样式；须在 setup 顶层直接调用，同名仅一次，名称须为字面量。 */
  pseudoElement?: "::selection";
};
export declare function useComputedStyle(options: UseComputedStyleOptions): Map<string, any | null>;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/helpers/useCssVars.d.ts
export declare function useSharedDataCssVars(getter: (ctx: any) => Record<string, unknown>): void;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/renderEffect.d.ts
export declare function renderSharedDataEffect(fn: () => unknown, noLifecycle?: boolean): void;
export declare function nextSharedDataTick(fn: () => void): Promise<void>;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/sharedData/index.d.ts
type SharedDataRootDatasetSource = "own" | "fallthrough";
export declare function setSharedData<S extends UniSharedData, V>(sharedData: S, key: string, value: V, useCache?: boolean): V;
/**
 * 仅用于当前 scope 持有生命周期的 UniSharedDataVFor（createSharedDataVSlot 也是 VFor 别名）。
 * scope dispose 时清理 _cacheProps 引用，scoped value 等所属页面刷新完成后释放。
 * 不清空 sharedData[key]，避免向宿主提交额外更新。
 */
export declare function setSharedDataScoped<S extends UniSharedData, V extends UniSharedDataVFor<any> | null | undefined>(sharedData: S, key: string, value: V): V;
export declare function normalizeExternalClasses(classes: unknown): string;
export declare function setSharedDataDynamicProps<S extends UniSharedData>(sharedData: S, key: string, value: any[], root?: boolean): UniSharedDataJSONObject;
export declare function setSharedDataDynamicEvents<S extends UniSharedData>(sharedData: S, key: string, events: Record<string, (...args: any[]) => any>): UniSharedDataJSONObject;
export declare function setSharedDataClass<S extends UniSharedData, V>(sharedData: S, key: string, value: V): string[];
export declare function setSharedDataStyle<S extends UniSharedData, V>(sharedData: S, key: string, value: V): UniElementStyles;
export declare function setSharedDataAttr<S extends UniSharedData, V>(sharedData: S, key: string, value: V): V;
export declare function setSharedDataColorOrNull<S extends UniSharedData>(sharedData: S, key: string, value: any | null): number | null;
export declare function setSharedDataEvent<S extends UniSharedData>(sharedData: S, key: string, value: UniSharedDataFunctionEventListener): UniSharedDataFunctionEventListener;
/**
 * @deprecated 当前编译流程不再生成该调用，仅保留以兼容历史生成代码。
 */
export declare function setSharedDataModel<S extends UniSharedData, V>(sharedData: S, key: string, get: () => V, set: (v: V) => void, modifiers?: {
  [key: string]: true;
}): UniSharedDataFunctionEventListener;
export declare function setSharedDataDataset(dataset: Record<string, unknown>): UniSharedDataFunctionSetTemplateRef;
export declare function setSharedDataRootDataset(dataset: Record<string, unknown>, source: SharedDataRootDatasetSource): UniSharedDataFunctionSetTemplateRef;
export declare function setSharedDataElementCallback<S extends UniSharedData>(sharedData: S, key: string, value: UniSharedDataFunctionSetTemplateRef): UniSharedDataFunctionSetTemplateRef;
export declare function setSharedDataTemplateRef<S extends UniSharedData>(sharedData: S, key: string, value: UniSharedDataFunctionSetTemplateRef): UniSharedDataFunctionSetTemplateRef;
export declare function toSharedDataBoolean(value: any | null): boolean;
export declare function toSharedDataAttrBoolean(value: any | null, defaultValue?: boolean): boolean;
export declare function toSharedDataNumber(value: any | null): number;
export declare function toSharedDataString(value: any | null): string;
export declare function toSharedDataTeleportTarget(value: any | null): string | null;
export declare function toSharedDataColor(value: any | null): number;
export declare function toSharedDataColorOrNull(value: any | null): number | null | undefined;
export declare function createSharedDataVFor<T extends UniSharedData>(scope: UniSharedDataPage, create: () => T): UniSharedDataVFor<T>;
export declare const createSharedDataVSlot: typeof createSharedDataVFor;
interface WithSharedDataComponentOptions {
  scriptCpp?: boolean;
}
export declare function useSharedDataRenderer(): "app" | "page" | "component";
export declare function withSharedDataPage<T extends UniSharedDataPage>(sharedData: T, options?: WithSharedDataComponentOptions | null): T;
export declare function withSharedDataComponent<T extends UniSharedDataComponent>(sharedData: T, options?: WithSharedDataComponentOptions | null): T;
/**
 * 仅限页面 renderSharedData 紧跟着 useSharedDataPage 使用，用于及时给页面示例挂靠 sharedDataScope
 * 这样组件 create 的时候，就可以及时获取到sharedDataScope
 * @param scope
 * @returns
 */
export declare function useSharedDataScope<T extends UniSharedDataPage>(scope?: T): T;
export declare function useSharedDataPageId(): number;
declare enum UniSharedDataComponentStyleIsolation {
  Isolated = 0,
  App = 1,
  AppAndPage = 2
}
declare enum UniSharedDataComponentRenderer {
  Component = 0,
  Page = 1
}
declare enum UniSharedDataComponentFlatten {
  None = 0,
  True = 1,
  False = 2
}
interface UniSharedDataComponentOptions {
  vueId: number;
  styleIsolation: UniSharedDataComponentStyleIsolation;
  renderer: UniSharedDataComponentRenderer;
  flatten: UniSharedDataComponentFlatten;
}
interface UniDynamicSharedDataComponentOptions extends UniSharedDataComponentOptions, UniDynamicSharedDataInitOptions {}
/**
 * 动态 sharedData 的初始化参数。
 *
 * 这是 renderSharedData 直接使用的构造参数。
 */
interface UniDynamicSharedDataInitOptions {
  /**
   * 当前动态 bundle 的稳定标识。
   */
  readonly bundleKey: string;
  /**
   * 当前实例对应的 sharedData class 编号。
   *
   * 约束：
   * - root page：0
   * - root component：0
   * - scoped sharedData：编译器分配的实际 classId
   */
  readonly sharedDataClassId: number;
}
export declare function useSharedDataPageOptions(options?: UniDynamicSharedDataInitOptions): UniSharedDataComponentOptions | UniDynamicSharedDataComponentOptions;
export declare function useSharedDataComponentOptions(options?: UniDynamicSharedDataInitOptions): UniSharedDataComponentOptions | UniDynamicSharedDataComponentOptions;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/sharedData/enum/global.d.ts
/**
 * 将字符串值转换为 UniSlotType 枚举类型
 * @param value - 字符串值
 * @returns UniSlotType 枚举值
 */
export declare function toSharedDataGlobalSlot(value: string): UniSlotType;
export declare const toSharedDataViewSlot: (value: string) => UniSlotType;
export declare const toSharedDataTextSlot: (value: string) => UniSlotType;
export declare const toSharedDataImageSlot: (value: string) => UniSlotType;
export declare const toSharedDataScrollViewSlot: (value: string) => UniSlotType;
export declare const toSharedDataNativeViewSlot: (value: string) => UniSlotType;
export declare const toSharedDataNestedScrollHeaderSlot: (value: string) => UniSlotType;
export declare const toSharedDataNestedScrollBodySlot: (value: string) => UniSlotType;
export declare const toSharedDataRichTextNativeSlot: (value: string) => UniSlotType;
export declare const toSharedDataGlassEffectViewSlot: (value: string) => UniSlotType;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/sharedData/enum/image.d.ts
/**
 * 将字符串值转换为 UniImageModeType 枚举类型
 * @param value - 字符串值
 * @returns UniImageModeType 枚举值
 */
export declare function toSharedDataImageMode(value: string): UniImageModeType;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/sharedData/enum/scroll-view.d.ts
/**
 * 将字符串值转换为 UniNativeScrollViewDirectionType 枚举类型
 * @param value - 字符串值
 * @returns UniNativeScrollViewDirectionType 枚举值
 */
export declare function toSharedDataScrollViewDirection(value: string): UniNativeScrollViewDirectionType;
/**
 * 将字符串值转换为 UniNativeScrollViewRefresherStyleType 枚举类型
 * @param value - 字符串值
 * @returns UniNativeScrollViewRefresherStyleType 枚举值
 */
export declare function toSharedDataScrollViewRefresherDefaultStyle(value: string): UniNativeScrollViewRefresherStyleType;
/**
 * 将字符串值转换为 UniNativeScrollViewType 枚举类型
 * @param value - 字符串值
 * @returns UniNativeScrollViewType 枚举值
 */
export declare function toSharedDataScrollViewType(value: string): UniNativeScrollViewType;
/**
 * 将字符串值转换为 UniNativeScrollViewAssociativeContainerType 枚举类型
 * @param value - 字符串值
 * @returns UniNativeScrollViewAssociativeContainerType 枚举值
 */
export declare function toSharedDataScrollViewAssociativeContainer(value: string): UniNativeScrollViewAssociativeContainerType;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/sharedData/enum/glass-effect-view.d.ts
/**
 * 将字符串值转换为 UniGlassEffectViewStyle 枚举类型
 * @param value - 字符串值
 * @returns UniGlassEffectViewStyle 枚举值
 */
export declare function toSharedDataGlassEffectViewGlassStyle(value: string): UniGlassEffectViewStyle;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/types/common.d.ts
export interface VaporSlotHandler {
  fn: VaporSlot;
  readonly nonStable: boolean;
}
export type NativeRawSlots = Record<string, VaporSlot | VaporSlotHandler | DynamicSlotSource[]> & {
  $?: DynamicSlotSource[];
};
export declare function toVueForItemKey(key: any): string | number;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/types/element.d.ts
export declare function getCurrentElementVaporComponentInstance(): VaporSharedDataComponentInstance | null;
export declare function createElementTextPlaceholder(): Block;
type TemplateFactory = (page: UniPage) => UniElement & {
  $root?: true;
};
export declare function elementFactory(page: UniPage, factory: TemplateFactory, root?: boolean): () => UniElement;
export declare function renderElementEffect(fn: (first: boolean) => void, noLifecycle?: boolean): void;
export declare function nextElement(node: UniElement): UniElement;
export declare function nthChildElement(node: UniElement, i: number): UniElement;
export declare function childElement(node: UniElement): UniElement;
export declare function createElementComponent<S extends UniSharedDataComponent>(sharedData?: S | null, rawProps?: LooseRawProps | null, rawSlots?: NativeRawSlots | null, isSingleRoot?: boolean | null, appContext?: GenericAppContext): VaporSharedDataComponentInstance;
export declare function createElementComponentWithFallback<S extends UniSharedDataComponent>(page: UniPage, sharedData?: S | null, rawProps?: LooseRawProps | null, rawSlots?: NativeRawSlots | null, isSingleRoot?: boolean): VaporSharedDataComponentInstance;
export declare function createElementDynamicComponent(page: UniPage, getter: () => any, getIsEmpty: () => boolean, rawProps?: RawProps | null, rawSlots?: NativeRawSlots | null, flags?: number): VaporFragment;
export declare function createElementTeleport(page: UniPage, props: VueElementCreateTeleportProps, children?: BlockFn | null): VaporFragment;
export declare function withElementVaporCtx<T>(fn: () => T): () => T;
export declare function withElementVaporCtx<T>(fn: (slotProps: UniSharedData | null) => T): (slotProps: UniSharedData | null) => T;
export declare function createElementSlot(page: UniPage, name: string | (() => string), getSlotProps?: (() => UniSharedData | null) | null, fallback?: VaporSlot | null, flags?: number): Block;
export declare function createElementFor<Source extends UniSharedData>(page: UniPage, src: () => UniSharedDataVFor<Source> | string | number, renderItem: (shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index: number | undefined) => void, getKey?: ((shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) | null, flags?: number, setup?: (_: {
  createSelector: (source: () => any) => (cb: () => void) => void;
}) => void): VaporFragment;
export declare function createElementStaticFor(source: number, renderItem: (item: number, key: number, index: number | undefined) => UniElementBlock): UniElementBlock;
export declare function createElementRecycleFor<Source extends UniSharedData>(page: UniPage, recycleContext: ElementRecycleContext, src: () => UniSharedDataVFor<Source>, renderItem: (shareDataVForItem: Source, item: ShallowRef<ItemOf<Source>>, key: ShallowRef<KeyOf<Source>>, index: ShallowRef<number | undefined>) => void, getKey?: ((shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) | null, getType?: ((shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) | null, flags?: number): VaporFragment;
export declare class ElementRecycleContext {}
export declare function createElementRecycleContext(): ElementRecycleContext;
export declare function createElementForSlots<Source extends UniSharedData>(rawSource: UniSharedDataVFor<Source>, getSlot: (shareDataVForItem: Source, key: KeyOf<Source>, index?: number) => DynamicSlot): DynamicSlot[];
declare global {
  type UniElementSlotHandler = VaporSlotHandler;
  type UniElementDynamicSlot = DynamicSlot;
  type UniElementForSlots = Array<UniElementDynamicSlot>;
  type UniElementDynamicSlotVector = Array<UniElementDynamicSlot>;
}
export declare function createElementForSlots<Source extends UniSharedData>(rawSource: () => UniSharedData, getSlot: (item: ItemOf<Source>, key: KeyOf<Source>, index: number, previous: DynamicSlot | null) => DynamicSlot): () => DynamicSlot[];
export declare function createElementDynamicSlot(name: string, fn: VaporSlot | VaporSlotHandler, previous?: DynamicSlot | null): DynamicSlot;
export declare function createElementForSlots<Source extends UniSharedData>(rawSource: UniSharedDataVFor<Source>, getSlot: (item: ItemOf<Source>, key: KeyOf<Source>, index: number) => UniElementDynamicSlot): UniElementDynamicSlotVector;
export declare function createElementIf(page: UniPage, condition: () => any, b1: BlockFn, b2?: BlockFn | null, flags?: number): Block;
export declare function createElementIfChain(page: UniPage, select: () => number, blocks: BlockFn[], branchFlags: number[] | null, flags: number): Block;
export declare function setElementText(el: UniElement | UniText | null, value: string): void;
export declare function setElementHtml(el: UniElement, value: string): void;
export declare function setElementAttr(el: UniElement, key: string, value: any): void;
export declare function bindElementPseudoElement(component: UniSharedDataComponent, el: UniElement, pseudoElement: string): void;
export declare function setElementClass(component: UniSharedDataComponent, el: UniElement, value: any): void;
export declare function setElementHoverClass(component: UniSharedDataComponent, el: UniElement, value: any): void;
export declare function setElementStyle(component: UniSharedDataComponent, el: UniElement, value: UniElementStyles): void;
export declare function setElementExtStyle(el: UniElement, value: unknown): void;
export declare function setElementDynamicProps(component: UniSharedDataComponent, el: UniElement, args: UniSharedDataJSONObject): void;
export declare function setElementDynamicEvents(el: UniElement, args: UniSharedDataJSONObject): void;
type setElementRefFn = (el: UniElement, refId: number, refFor?: boolean) => void;
export declare function createElementTemplateRefSetter(): setElementRefFn;
export declare function applyElementTextModel(el: UniElement, get: () => any, listener: UniSharedDataFunctionEventListener, options?: {
  trim?: true;
  number?: true;
  lazy?: true;
}): void;
export declare function applyElementDynamicModel(el: UniElement, get: () => any, listener: UniSharedDataFunctionEventListener, options?: {
  trim?: true;
  number?: true;
  lazy?: true;
}): void;
export declare function applyElementVShow(target: UniElement, source: () => boolean): void;
export declare function setElementInsertionState(parent: UniElement, anchor?: UniElement | 0 | null): void;
export declare function getElementInsertionParent(): UniElement | null;
export declare function onElement(node: UniElement, event: string, fn: (event: UniEvent) => void, options?: AddEventListenerOptions & {
  effect?: boolean;
  stop?: boolean;
  prevent?: boolean;
}): void;
export declare function onElementRef(node: UniElement | VaporSharedDataComponentInstance<any>, fn: Function): void;
export declare function createElementDynamicSlotVector(slots: any | null): any | null;
export declare function createElementKeyedFragment(page: UniPage, key: () => string, render: BlockFn, slotRoot?: boolean): Block;
export declare function createElementScopedSlot<S extends UniSharedData>(sharedDataVFor: UniSharedDataVFor<S>, fn: VaporSlot): VaporSlot;
export declare function createElementSlotHandler(fn: VaporSlot, nonStable: boolean): VaporSlotHandler;
export declare function createElementSlotCache(initialize: () => VaporSlotHandler): () => VaporSlotHandler;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/types/nativeView.d.ts
export declare function getCurrentNativeViewVaporComponentInstance(): VaporSharedDataComponentInstance | null;
export declare function createNativeViewTextPlaceholder(): Block;
type NativeViewFactory = (page: UniPage) => UniNativeBaseView & {
  $root?: true;
};
type NativeViewArrayFactory = (page: UniPage) => UniNativeBaseViewArray;
export declare function nativeViewFactory(page: UniPage, factory: NativeViewFactory, root?: boolean): () => UniNativeBaseView;
export declare function nativeViewFactory(page: UniPage, factory: NativeViewArrayFactory, root?: boolean): () => UniNativeBaseViewArray;
export declare function renderNativeViewEffect(fn: (first: boolean) => void, noLifecycle?: boolean): void;
export declare function nextNativeView(node: UniNativeBaseView): UniNativeBaseView;
export declare function nthChildNativeView(node: UniNativeBaseView, i: number): UniNativeBaseView;
export declare function childNativeView(node: UniNativeBaseView): UniNativeBaseView;
/**
 * 因为nativeView本身并没有提供树状结构，需要内部通过ext存储子元素的树形结构，然后next，child，nthChild等API从ext中获取
 * @param node
 * @param child
 */
export declare function appendNativeViewChild(node: UniNativeBaseView, child: UniNativeBaseView | null): void;
export declare function createNativeViewFor<Source extends UniSharedData>(page: UniPage, src: () => UniSharedDataVFor<Source> | string | number, renderItem: (shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index: number | undefined) => void, getKey?: ((shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) | null, flags?: number, setup?: (_: {
  createSelector: (source: () => any) => (cb: () => void) => void;
}) => void): VaporFragment;
export declare function createNativeViewStaticFor(source: number, renderItem: (item: number, key: number, index: number | undefined) => UniNativeViewBlock): UniNativeViewBlock;
export declare function createNativeViewRecycleFor<Source extends UniSharedData>(page: UniPage, recycleContext: NativeViewRecycleContext, src: () => UniSharedDataVFor<Source>, renderItem: (shareDataVForItem: Source, item: ShallowRef<ItemOf<Source>>, key: ShallowRef<KeyOf<Source>>, index: ShallowRef<number | undefined>) => void, getKey?: ((shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) | null, getType?: ((shareDataVForItem: Source, item: ItemOf<Source>, key: KeyOf<Source>, index?: number) => any) | null, flags?: number): VaporFragment;
export declare class NativeViewRecycleContext {}
export declare function createNativeViewRecycleContext(): NativeViewRecycleContext;
export declare function createNativeViewIf(page: UniPage, condition: () => any, b1: BlockFn, b2?: BlockFn | null, flags?: number): Block;
export declare function createNativeViewIfChain(page: UniPage, select: () => number, blocks: BlockFn[], branchFlags: number[] | null, flags: number): Block;
export declare function setNativeViewAttr(el: UniNativeBaseView, key: string, value: any): void;
export declare function setNativeViewInsertionState(parent: UniNativeBaseView, anchor?: UniNativeBaseView | 0 | null): void;
export declare function getNativeViewInsertionParent(): UniNativeBaseView | null;
export declare function createNativeViewComponent<S extends UniSharedDataComponent>(sharedData?: S | null, rawProps?: LooseRawProps | null, rawSlots?: NativeRawSlots | null, isSingleRoot?: boolean | null, appContext?: GenericAppContext): VaporSharedDataComponentInstance;
export declare function createNativeViewComponentWithFallback<S extends UniSharedDataComponent>(page: UniPage, sharedData?: S | null, rawProps?: LooseRawProps | null, rawSlots?: NativeRawSlots | null, isSingleRoot?: boolean): VaporSharedDataComponentInstance;
export declare function createNativeViewDynamicComponent(page: UniPage, getter: () => any, getIsEmpty: () => boolean, rawProps?: RawProps | null, rawSlots?: NativeRawSlots | null, flags?: number): VaporFragment;
export declare function createNativeViewTeleport(page: UniPage, props: VueNativeViewCreateTeleportProps, children?: BlockFn | null): VaporFragment;
export declare function setNativeViewDynamicProps(component: UniSharedDataComponent, view: UniNativeBaseView, args: UniSharedDataJSONObject): void;
export declare function withNativeViewVaporCtx<T>(fn: () => T): () => T;
export declare function withNativeViewVaporCtx<T>(fn: (slotProps: UniSharedData | null) => T): (slotProps: UniSharedData | null) => T;
export declare function createNativeViewSlot(page: UniPage, name: string | (() => string), getSlotProps?: (() => UniSharedData | null) | null, fallback?: VaporSlot | null, flags?: number): Block;
export declare function createNativeViewForSlots<Source extends UniSharedData>(rawSource: UniSharedDataVFor<Source>, getSlot: (shareDataVForItem: Source, key: KeyOf<Source>, index?: number) => DynamicSlot): DynamicSlot[];
declare global {
  type UniNativeViewSlotHandler = VaporSlotHandler;
  type UniNativeViewDynamicSlot = DynamicSlot;
  type UniNativeViewForSlots = Array<UniNativeViewDynamicSlot>;
  type UniNativeViewDynamicSlotVector = Array<UniNativeViewDynamicSlot>;
}
export declare function createNativeViewForSlots<Source extends UniSharedData>(rawSource: () => UniSharedData, getSlot: (item: ItemOf<Source>, key: KeyOf<Source>, index: number, previous: DynamicSlot | null) => DynamicSlot): () => DynamicSlot[];
export declare function createNativeViewDynamicSlot(name: string, fn: VaporSlot | VaporSlotHandler, previous?: DynamicSlot | null): DynamicSlot;
export declare function createNativeViewForSlots<Source extends UniSharedData>(rawSource: UniSharedDataVFor<Source>, getSlot: (item: ItemOf<Source>, key: KeyOf<Source>, index: number) => UniNativeViewDynamicSlot): UniNativeViewDynamicSlotVector;
export declare function createNativeViewDynamicSlotVector(slots: any | null): any | null;
export declare function createNativeViewKeyedFragment(page: UniPage, key: () => string, render: BlockFn, slotRoot?: boolean): Block;
export declare function createNativeViewScopedSlot<S extends UniSharedData>(sharedDataVForGetter: () => UniSharedDataVFor<S>, fn: VaporSlot): VaporSlot;
export declare function createNativeViewSlotHandler(fn: VaporSlot, nonStable: boolean): VaporSlotHandler;
export declare function createNativeViewSlotCache(initialize: () => VaporSlotHandler): () => VaporSlotHandler;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/types/index.d.ts
export declare function runOnMainQueue(fn: () => void): void;
export declare function createUserClass<T>(): T;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/registry.d.ts
/**
 * 根据 uid 查找 Vue 实例
 * 主要用于 root element 通过 uid 获取对应的 vue 实例，以访问组件数据和方法
 * 1. 内置组件的 Element 暴露的属性方法需要访问组件实例
 * 2. 自动化测试框架需要通过 Element 获取组件实例，以访问组件数据和方法
 * @param uid
 * @returns
 */
export declare function findVueInstanceByUid(uid: number): VaporSharedDataComponentInstance | null;
//#endregion
//#region temp/packages/runtime-vapor-dom2/src/index.d.ts
export declare const ssrRef: typeof ref;
export declare const shallowSsrRef: typeof shallowRef;
//#endregion
export { defineVaporSharedDataComponent, extend, hyphenate };