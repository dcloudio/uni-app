import { AllowedComponentProps, App, AsyncComponentInternalOptions, AsyncComponentLoader, AsyncComponentOptions, BaseTransitionProps, Component, ComponentCustomElementInterface, ComponentCustomProps, ComponentInternalOptions, ComponentObjectPropsOptions, ComponentPropsOptions, ComponentTypeEmits, ConcreteComponent, CreateAppFunction, CustomElementOptions, DirectiveModifiers, EffectScope, EmitFn, EmitsOptions, EmitsToProps, ExtractDefaultPropTypes, ExtractPropTypes, GenericAppContext, GenericComponentInstance, KeepAliveProps, LifecycleHook, MoveType, NULL_DYNAMIC_COMPONENT, NormalizedPropsOptions, ObjectEmitsOptions, Plugin, ReservedProps, SchedulerJob, ShallowUnwrapRef, SuspenseBoundary, TeleportProps, TransitionGroupProps, TransitionHooks, TransitionProps, TransitionState, TypeEmitsToOptions, VNode, VueElementBase } from "@vue/runtime-dom";
import { EffectScope as EffectScope$1, ReactiveEffect, Ref, ShallowRef } from "@vue/reactivity";
import { IsKeyValues, Namespace, NormalizedStyle, Prettify, VaporSingleRoot, VaporSlotStability, extend } from "@vue/shared";
type NodeRef = string | Ref | ((ref: Node | Record<string, any> | null, refs: Record<string, any>) => void);
type RefEl = Element | VaporComponentInstance | DynamicFragment | VaporFragment;
type setRefFn = (el: RefEl, ref: NodeRef, refFor?: boolean, refKey?: string) => void;
export declare function createTemplateRefSetter(): setRefFn;
/**
 * Lightweight path for static `ref="foo"` bindings (outside `v-for`, not a
 * function ref). Supports plain elements, components, teleports, dynamic/async
 * components, and VDOM interop while keeping dynamic/function/`ref_for` ref
 * machinery tree-shakable when unused.
 */
export declare function setStaticTemplateRef(el: RefEl, ref: string | Ref, refKey?: string): void;
export declare function setTemplateRefBinding(el: RefEl, getter: () => any, refFor?: boolean, refKey?: string): void;
export declare const VaporDefaultTransition: FunctionalVaporComponent<TransitionProps>;
export declare const VaporTransition: FunctionalVaporComponent<TransitionProps>;
interface KeyContext {
  key: any;
  type?: any;
  slot?: boolean;
  index?: number;
}
interface SlotBoundaryContext {
  run<R>(fn: () => R, scope?: EffectScope$1): R;
  markDirty: () => void;
  isHolding: () => boolean;
  isHeld: () => boolean;
  fallthroughOwner?: FallthroughOwner;
}
export declare let isHydrating: boolean;
export declare let currentHydrationNode: Node | null;
export declare function runWithoutHydration<T>(fn: () => T): T;
type Anchor = Node & {
  $vha?: number;
  $fe?: Anchor;
};
export type CommentAnchor = Comment & Anchor;
export declare const isRangeEnd: (node: Node) => node is CommentAnchor;
export declare const isComment: (node: Node, data: string) => node is CommentAnchor;
/**
 * Consume a `<!--[-->` or `<!--[!-->` range start under the cursor and return
 * it, or null when the cursor is not on one.
 */
export declare function claimFragmentStart(allowFallback?: boolean): CommentAnchor | null;
export declare function setCurrentHydrationNode(node: Node | null, parent?: ParentNode | null): void;
export declare function advanceHydrationNode(node: Node): void;
/**
 * Hydration cursor token: `true` when the enclosing scope's `(node, parent)`
 * was pushed onto `cursorStack` and must be popped on exit; `false` when the
 * scope shares the ambient cursor directly.
 */
export type HydrationCursor = boolean;
export declare function enterHydrationCursor(isBlankText?: boolean): HydrationCursor;
export declare function nextLogicalSibling(node: Node): Node | null;
export declare function locateEndAnchor(node: CommentAnchor, open?: string, close?: string): Node | null;
/**
 * The close marker of a claimed range once its content hydrated. The cursor
 * normally rests on it, so only a mismatch pays for the walk from `start`.
 */
export declare function locateClaimedEnd(start: CommentAnchor): Node | null;
/**
 * Warn on a hydration mismatch at `node`, remove the stale server unit (unless
 * `node` is a preserved boundary), run `mount` outside hydration to insert the
 * replacement, update logical-child bookkeeping, and advance the cursor.
 *
 * When `mount` returns a trailing anchor node (e.g. a `v-for` or `Teleport`
 * end anchor), that node stands in for the replaced logical slot while nodes
 * inserted before it are marked untracked.
 */
export declare function replaceHydrationUnit(node: Node | null, expected: string, mount: (container: ParentNode, next: Node | null) => Node): void;
export declare function warnHydrationNodeMismatch(node: Node | null, expected: unknown, parent?: Element | null): void;
export declare function claimAnchor<T extends Node>(node: T): T;
export declare function hydrateBlock<T extends Block>(fn: () => T, close?: Node): T;
export declare function isRecreatedNode(node: Node | null | undefined): boolean;
/** Trim the unclaimed SSR nodes left between the cursor and `close`. */
export declare function trimHydrationBoundary(close: Node | null): void;
interface RenderContext {
  readonly slotOwner: GenericComponentInstance | null;
  readonly slotBoundary: SlotBoundaryContext | null;
  readonly slotScopeIds: string[] | null;
  readonly suspense: SuspenseBoundary | null;
  readonly nested: GenericComponentInstance | null;
}
export declare let currentRenderContext: RenderContext;
export declare function withRenderContext<R>(ctx: RenderContext, fn: () => R, instance?: GenericComponentInstance | null): R;
export declare const vaporInteropPlugin: Plugin;
interface InteropDirsOwner {
  comp: VaporComponentInstance;
  vnode: VNode;
  el: Element | null;
  carried: VNode;
  updating: VaporComponentInstance | null;
  patching: InteropDirsOwner | null;
  pending: VNode | null;
}
interface SlotResolutionState {
  boundary: SlotBoundaryContext;
  ownerScope?: EffectScope$1;
  fallback?: BlockFn;
  activeFallback?: Block | null;
  fallbackScope?: EffectScope$1;
  fallbackDirty?: boolean;
  getFallback?: (depth: number) => BlockFn | undefined;
  skippedFallbacks?: Block[];
  held?: "leaving" | "placing" | "entering";
  lastNodesValid?: boolean;
  pendingRecheck?: boolean;
  isReconciling?: boolean;
  $transition?: VaporTransitionHooks;
  getContent(): Block;
  getParentNode(): ParentNode | null;
  getAnchor(): Node | null;
  isUpdating?: boolean;
  disposed?: boolean;
  isContentValid(): boolean;
  syncNodes(): void;
  notifyParent?: (() => void) | null;
  bm?: ((nodes: Block) => void)[];
  fallthrough?: FallthroughOwner;
  awaitLeavingRoot?(cb: () => void): boolean;
}
export interface VaporKeepAliveContext {
  withCacheKey<T>(key: any, fn: () => T): T;
  shouldDeferRemoval(frag: DynamicFragment): boolean;
  runBranchRender(frag: DynamicFragment, fn: () => void, useScope: boolean, removePrevious?: () => void): void;
  cacheBlock(target?: Block): void;
  getStorageContainer(): ParentNode;
  uncached(render: BlockFn): BlockFn;
  inUncachedBranch: boolean;
}
export declare class VaporFragment<T extends Block = Block> implements TransitionOptions {
  $key?: any;
  $transition?: VaporTransitionHooks | undefined;
  $tkey?: any;
  $ttype?: any;
  $keyCtx?: KeyContext;
  nodes: T;
  vnode?: VNode | null;
  anchor?: Node;
  isBlockValid?: (componentAsValid?: boolean) => boolean;
  rootScopeIds?: string[];
  getContent?(): Block;
  slotState?: SlotResolutionState;
  rootDirs?: InteropDirsOwner;
  slotName?: string;
  insert?(parent: ParentNode, anchor: Node | null, parentSuspense?: SuspenseBoundary | null, transitionHooks?: TransitionHooks): void;
  move?(parent: ParentNode, anchor: Node | null, moveType: MoveType, parentComponent?: VaporComponentInstance, parentSuspense?: SuspenseBoundary | null, transitionHooks?: TransitionHooks): void;
  remove?(parent?: ParentNode, transitionHooks?: TransitionHooks): void;
  hydrate?(...args: any[]): void;
  scope?: EffectScope$1;
  setRef?: (instance: VaporComponentInstance, ref: NodeRef, refFor: boolean, refKey: string | undefined) => void;
  /** beforeMount: a fresh branch carries its transition hooks but is not
   * inserted yet */
  bm?: ((nodes: Block) => void)[];
  /** beforeUnmount */
  bum?: (() => void)[];
  /** beforeUpdate */
  bu?: ((nodes: Block) => void)[];
  /** updated */
  u?: ((nodes: Block) => void)[];
  constructor(nodes: T, flags?: number);
}
declare class RenderContextFragment<T extends Block = Block> extends VaporFragment<T> {
  readonly renderInstance: GenericComponentInstance | null;
  readonly keepAliveCtx?: VaporKeepAliveContext | null;
  ctx: RenderContext;
  constructor(nodes: T, flags: number, nested?: ParentNode | true);
}
export declare function nestedContentContext(): RenderContext;
export declare class ForFragment extends VaporFragment<Block[]> {
  resetListeners?: (() => void)[];
  constructor(nodes: Block[]);
  onReset(fn: () => void): void;
}
export declare class ForBlock extends EffectScope$1 {
  readonly __vf: number;
  nodes: Block;
  key: any;
  itemRef: ShallowRef<any>;
  keyRef: ShallowRef<any> | undefined;
  indexRef: ShallowRef<number | undefined> | undefined;
  constructor(nodes: Block, item: ShallowRef<any>, key: ShallowRef<any> | undefined, index: ShallowRef<number | undefined> | undefined, renderKey: any);
  get scope(): EffectScope$1;
}
export declare class DynamicFragment extends RenderContextFragment {
  anchor: Node;
  scope: EffectScope$1 | undefined;
  current?: any;
  pending?: {
    render?: BlockFn;
    key: any;
    noScope: boolean;
    branchKey?: any;
    renderArg?: any;
    prevKey?: any;
  };
  anchorLabel?: string;
  branchKey?: any;
  /** hydration: this `v-if` branch's SSR range start marker */
  hydrationStart?: CommentAnchor | null;
  fallthrough?: FallthroughOwner;
  constructor(flags?: number, anchorLabel?: string, keyed?: boolean, slotRoot?: boolean, adoptAnchor?: Node | null, insertionParent?: ParentNode);
  update(render?: BlockFn, key?: any, noScope?: boolean, branchKey?: any, renderArg?: any): void;
  renderBranch(render: BlockFn | undefined, transition: VaporTransitionHooks | undefined, parent: ParentNode | null, key: any, noScope: boolean, notifyUpdated: boolean, removePrevious?: () => void, branchKey?: any, renderArg?: any): void;
}
/**
 * Adopt the template `<!>` placeholder passed through the insertion state as
 * the fragment anchor instead of creating (and later inserting) a runtime
 * anchor. Restricted to comments: adopting any other node would remove user
 * DOM on removeFragment. Callers detect adoption by identity: the returned
 * node is the adopted anchor iff it equals the passed one.
 */
export declare function resolveFragmentAnchor(adopt?: Node | null, anchorLabel?: string): Node;
/**
 * Shared tail for every block-creating API (`createIf`, `createFor`,
 * `createKeyedFragment`, `createDynamicComponent`, slot outlets): the block is
 * built, now hand it over to the scope that asked for it.
 *
 * Client render: insert it at the captured insertion point, unless it adopted
 * that point's `<!>` placeholder as its own anchor and therefore already
 * rendered in place. Hydration: there is nothing to insert — the block adopted
 * server nodes where they already stood — so hand back the cursor instead.
 *
 * Site-specific hydration work (claiming a leftover `<!---->`, advancing past
 * an anchor, running an interop fragment's `hydrate()`) belongs *before* this
 * call, guarded by `isHydrating`; keeping it out of here avoids allocating a
 * callback on the client-render path, which never needs one.
 */
export declare function finishBlockCreation(block: Block, anchor: Node | undefined, cursor: HydrationCursor, insertionParent: ParentNode | undefined, insertionAnchor: Node | null | undefined, force?: boolean): void;
export declare function isFragment(val: unknown): val is VaporFragment;
interface VaporTransitionState extends TransitionState {
  props?: BaseTransitionProps<Element>;
  root?: Block;
  refresh?: (hooks: VaporTransitionHooks) => void;
  pendingLeave?: () => void;
  awaitLeave?: (cb: () => void) => boolean;
  leavingFrag?: DynamicFragment;
}
export interface VaporTransitionHooks extends TransitionHooks {
  __vapor: true;
  state: VaporTransitionState;
  props: TransitionProps;
  instance: VaporComponentInstance;
  $tkey?: any;
  $ttype?: any;
  g?: (block: Block) => void;
}
declare const enum VShowFlags {
  APPLIED = 1,
  MOUNT_SHOWN = 2,
  LEAVING = 4,
  MOUNT_HIDDEN = 8
}
interface TransitionOptions {
  $key?: any;
  $transition?: VaporTransitionHooks;
  $vshow?: VShowFlags;
  $tkey?: any;
  $ttype?: any;
  $lkey?: any;
  $keyCtx?: KeyContext;
  $removing?: VaporTransitionHooks;
  $rendered?: VaporTransitionHooks;
}
export type Block = Node | VaporFragment | DynamicFragment | VaporComponentInstance | Block[];
type BlockFn = (...args: any[]) => Block;
export declare function isValidSlot(block: Block | null | undefined): boolean;
export declare function insert(block: Block, parent: ParentNode, anchor?: Node | null, parentSuspense?: SuspenseBoundary | null): void;
export declare function insertNode(block: Node, parent: ParentNode, anchor?: Node | null, parentSuspense?: SuspenseBoundary | null): void;
export declare function insertFragment(block: VaporFragment | DynamicFragment, parent: ParentNode, anchor?: Node | null, parentSuspense?: SuspenseBoundary | null): void;
export declare function move(block: Block, parent: ParentNode, anchor?: Node | null, moveType?: MoveType, parentComponent?: VaporComponentInstance, parentSuspense?: SuspenseBoundary | null): void;
export declare function remove(block: Block, parent?: ParentNode): void;
export declare function removeNode(block: Node, parent?: ParentNode): void;
/**
 * First node of a block as it appears in its own container, or `undefined`
 * when the block has no node there: an empty array of blocks, an async setup
 * component not mounted yet, or a block whose content lives elsewhere (a
 * teleport target) and has no marker left.
 */
export declare function getBlockFirstNode(block: Block): Node | undefined;
export declare function findBlockBoundary(block: Block): {
  parentNode: Node | null;
  nextNode: Node | null;
};
type RawSlots = Record<string, VaporSlot> & {
  $?: DynamicSlotSource[];
};
type LooseRawSlots = VaporSlot | (Record<string, VaporSlot | DynamicSlotSource[]> & {
  $?: DynamicSlotSource[];
});
type StaticSlots = Record<string, VaporSlot>;
export type VaporSlot = BlockFn & {
  returnType?: "string";
  _?: VaporSlotStability.NON_STABLE;
};
type SlotRecord = {
  fn: VaporSlot;
};
type DynamicSlot = SlotRecord & {
  name: string;
};
type DynamicSlotMap = Map<string, SlotRecord>;
type DynamicSlotFn = () => DynamicSlot | DynamicSlotMap;
type DynamicSlotSource = StaticSlots | DynamicSlotFn;
export declare function createDynamicSlots(slots: DynamicSlotSource[]): DynamicSlotSource[];
export declare function markNonStableSlot<T extends VaporSlot>(fn: T): T;
export declare function markTextSlot<T extends VaporSlot>(fn: T): T;
export declare function createDynamicSlot(name: string | (() => string), rawProps?: RawProps | null, fallback?: VaporSlot, flags?: number): Block;
export declare function createSlotProps(rawProps: RawProps): RawProps;
export declare function createDynamicSlotProps(source: () => Record<string, unknown>): RawProps;
export declare const createRefSlot: typeof createSlot;
export declare function createSlot(name?: string | (() => string), rawProps?: RawProps | null, fallback?: VaporSlot, flags?: number): Block;
declare const interopKey: unique symbol;
declare const fallthroughOnlyKey: unique symbol;
export declare const listenerGetters: unique symbol;
type RawProps = Record<string, unknown> & {
  $?: DynamicPropsSource[];
  [listenerGetters]?: boolean;
  [interopKey]?: boolean;
  [fallthroughOnlyKey]?: boolean;
};
type DynamicPropsSource = (() => Record<string, unknown>) | Record<string, unknown>;
/**
 * What the props and attrs proxies of an instance wrap. Not the instance
 * itself: a proxy checks every enumeration against all the own keys of its
 * target.
 */
interface PropsProxyTarget {
  i: VaporComponentInstance;
}
type PropsProxyHandlers = [props: ProxyHandler<PropsProxyTarget> | null, attrs: ProxyHandler<PropsProxyTarget>];
declare const enum FallthroughKind {
  NONE = 0,
  STATIC = 1,
  DYNAMIC = 2
}
declare class RenderEffect extends ReactiveEffect {
  i: VaporComponentInstance | null;
  ctx: RenderContext | null;
  job?: SchedulerJob;
  updateJob?: SchedulerJob;
  render: () => void;
  order: number;
  constructor(render: () => void, noLifecycle?: boolean);
  fn(): void;
  notify(): void;
}
export declare function renderEffect(fn: () => void, noLifecycle?: boolean): void;
type SelectElement = Element & {
  $selectUpdate?: (SchedulerJob & (() => void)) | undefined;
  $selectSync?: (() => void) | undefined;
};
export declare function queueSelectUpdate(el: SelectElement): void;
type EventHandler = ((...args: any[]) => any) & {
  __wwe?: boolean;
};
type EventHandlerValue = EventHandler | EventHandler[];
type MaybeEventHandlerValue = EventHandlerValue | null | undefined;
export declare function setNativeEventNormalizer(normalize?: (event: Event) => Event): void;
export declare function on(el: Element, event: string, handler: EventHandlerValue, options?: AddEventListenerOptions): void;
export declare function onBinding(el: Element, event: string, handler: EventHandlerValue, options?: AddEventListenerOptions): void;
interface Invoker {
  own?: MaybeEventHandlerValue;
  attrs?: MaybeEventHandlerValue;
  handlers: EventHandler[];
  listener?: (e: Event) => void;
  fired?: boolean;
}
/**
 * A dynamic listener keeps one native listener per key across effect re-runs,
 * like a vdom invoker. A root's own `on*` binding and the fallthrough one are
 * two layers of it: the own handlers run first, then the fallthrough ones not
 * already among them, so re-binding either layer keeps that order. #15635
 */
export declare function setListener(el: Element & {
  $vei?: Record<string, Invoker>;
}, key: string, value: MaybeEventHandlerValue): void;
export declare function delegate(el: any, event: string, handler: EventHandler): void;
export declare const delegateEvents: (...names: string[]) => void;
export declare function getEventOwner(): GenericComponentInstance | null;
export declare function withVaporModifiers<T extends (event: Event, ...args: unknown[]) => any>(fn: T | null | undefined, modifiers: string[], native?: boolean): T;
export declare function withVaporKeys<T extends (event: KeyboardEvent) => any>(fn: T | null | undefined, modifiers: string[], native?: boolean): T;
export declare function createInvoker(handler: MaybeEventHandlerValue, native?: boolean): EventHandler;
type RootMeta = {
  readonly cls?: string;
  readonly sty?: NormalizedStyle;
};
export declare function template(html: string, flags?: number, ns?: Namespace): () => Node & {
  $root?: () => RootMeta;
};
type ClassSource = "own" | "attrs" | "hover";
type ClassBinding = {
  raw: string;
  value: string;
  owner: unknown;
  level: number;
  scopes: string[];
};
type ClassBindings = Partial<Record<ClassSource, ClassBinding>>;
type ExternalClassElement = Element & {
  $externalClass?: ClassBindings;
};
export declare function resolveExternalClass(el: ExternalClassElement, value: string, source?: ClassSource): string;
type TargetElement = ExternalClassElement & {
  $root?: () => RootMeta;
  $tpl?: () => RootMeta;
  $html?: string;
  $cls?: string | null;
  $textMaxLines?: number;
  $hoverUpdateClass?: () => void;
  $clsFlags?: number;
  $clsi?: string;
  $clsi$?: string;
  $styi?: NormalizedStyle;
  $styi$?: NormalizedStyle;
  $sty?: NormalizedStyle | string | undefined;
  value?: string;
  _value?: any;
  $valueBound?: boolean;
  $syncSelect?: (el: TargetElement, key?: string, props?: Record<string, any>) => void;
  $dprops?: Record<string, any>;
};
export declare const shouldSkipFallthroughKey: (el: TargetElement, key: string) => boolean;
export declare function setProp(el: any, key: string, value: any): void;
export declare function setAttr(el: any, key: string, value: any, isSVG?: boolean, forceHydrate?: boolean, removed?: boolean): void;
export declare function setDOMProp(el: any, key: string, value: any, forceHydrate?: boolean, attrName?: string): void;
export declare function setClass(el: TargetElement, value: any, isSVG?: boolean, isNormalized?: boolean): void;
export declare function setClassName(el: TargetElement, flags: number, cls: string | string[], prefix?: string, suffix?: string): void;
export declare function setTextMaxLines(el: HTMLElement & TargetElement, value: unknown): void;
export declare function setStyle(el: TargetElement, value: any): void;
export declare function setSelectValue(el: TargetElement, value: any, local?: boolean): void;
export declare function setValue(el: TargetElement, value: any, forceHydrate?: boolean): void;
/**
 * Only called on text nodes!
 * Compiler should also ensure value passed here is already converted by
 * `toDisplayString`
 */
export declare function setText(el: Text & {
  $txt?: string;
}, value: string): void;
/**
 * One-time text initialization for text nodes that never update reactively
 * (e.g. v-for key-only bindings). Skips the `$txt` expando cache while keeping
 * SSR hydration mismatch handling.
 */
export declare function setTextOnce(el: Text, value: string): void;
/**
 * Used by setDynamicProps and `textContent` bindings. Like vdom, the value is
 * assigned as it is: the dom property turns it into a string.
 */
export declare function setElementText(el: Node & {
  $txt?: unknown;
}, value: unknown, forceHydrate?: boolean): void;
export declare function setHtml(el: TargetElement, value: any, forceHydrate?: boolean): void;
export declare function setDynamicProps(el: any, args: any[], staticKeys?: string[], isSVG?: boolean): void;
export declare function syncSelectValue(el: TargetElement, staticKeys?: string[]): void;
export declare function setDynamicEvents(el: HTMLElement, events: Record<string, EventHandlerValue>): void;
export declare function patchDynamicProps(el: any, props: Record<string, any>, isSVG?: boolean, staticKeys?: string[]): void;
export type VaporPublicProps = ReservedProps & AllowedComponentProps & ComponentCustomProps;
export type VaporRenderResult<T = Block> = VNode | T | VaporRenderResult<T>[];
type VaporComponentInstanceConstructor<T extends VaporComponentInstance> = {
  __isFragment?: never;
  __isTeleport?: never;
  __isSuspense?: never;
  new (...args: any[]): T;
};
export type DefineVaporComponent<RuntimePropsOptions = {}, RuntimePropsKeys extends string = string, InferredProps = string extends RuntimePropsKeys ? ComponentObjectPropsOptions extends RuntimePropsOptions ? {} : ExtractPropTypes<RuntimePropsOptions> : { [key in RuntimePropsKeys]?: any; }, Emits extends EmitsOptions = {}, RuntimeEmitsKeys extends string = string, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, TypeBlock extends Block = Block, TypeRefs extends Record<string, unknown> = {}, MakeDefaultsOptional extends boolean = true, PublicProps = VaporPublicProps, ResolvedProps = InferredProps & EmitsToProps<Emits>, Defaults = ExtractDefaultPropTypes<RuntimePropsOptions>> = VaporComponentInstanceConstructor<VaporComponentInstance<MakeDefaultsOptional extends true ? keyof Defaults extends never ? Prettify<ResolvedProps> & PublicProps : Partial<Defaults> & Omit<Prettify<ResolvedProps> & PublicProps, keyof Defaults> : Prettify<ResolvedProps> & PublicProps, Emits, Slots, Exposed, TypeBlock, TypeRefs>> & VaporComponentOptions<RuntimePropsOptions | RuntimePropsKeys[], Emits, RuntimeEmitsKeys, Slots, Exposed>;
export type DefineVaporSetupFnComponent<Props extends Record<string, any> = {}, Emits extends EmitsOptions = {}, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, TypeBlock extends Block = Block, ResolvedProps extends Record<string, any> = Props & EmitsToProps<Emits> & VaporPublicProps> = new () => VaporComponentInstance<ResolvedProps, Emits, Slots, Exposed, TypeBlock>;
export declare function defineVaporComponent<Props extends Record<string, any>, Emits extends EmitsOptions = {}, RuntimeEmitsKeys extends string = string, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, TypeBlock extends Block = Block>(setup: (props: Props, ctx: {
  emit: EmitFn<Emits>;
  slots: Slots;
  attrs: Record<string, any>;
  expose: (exposed?: Exposed) => void;
}) => VaporRenderResult<TypeBlock> | Promise<VaporRenderResult<TypeBlock>> | void, extraOptions?: VaporComponentOptions<(keyof NoInfer<Props>)[], Emits, RuntimeEmitsKeys, Slots, Exposed> & ThisType<void>): DefineVaporSetupFnComponent<Props, Emits, Slots, Exposed, TypeBlock>;
export declare function defineVaporComponent<Props extends Record<string, any>, Emits extends EmitsOptions = {}, RuntimeEmitsKeys extends string = string, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, TypeBlock extends Block = Block>(setup: (props: Props, ctx: {
  emit: EmitFn<Emits>;
  slots: Slots;
  attrs: Record<string, any>;
  expose: (exposed?: Exposed) => void;
}) => VaporRenderResult<TypeBlock> | Promise<VaporRenderResult<TypeBlock>> | void, extraOptions?: VaporComponentOptions<ComponentObjectPropsOptions<Props>, Emits, RuntimeEmitsKeys, Slots, Exposed> & ThisType<void>): DefineVaporSetupFnComponent<Props, Emits, Slots, Exposed, TypeBlock>;
export declare function defineVaporComponent<TypeProps, RuntimePropsOptions extends ComponentObjectPropsOptions = ComponentObjectPropsOptions, RuntimePropsKeys extends string = string, TypeEmits extends ComponentTypeEmits = {}, RuntimeEmitsOptions extends EmitsOptions = {}, RuntimeEmitsKeys extends string = string, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, ResolvedEmits extends EmitsOptions = {} extends RuntimeEmitsOptions ? TypeEmitsToOptions<TypeEmits> : RuntimeEmitsOptions, InferredProps = IsKeyValues<TypeProps> extends true ? TypeProps : string extends RuntimePropsKeys ? ComponentObjectPropsOptions extends RuntimePropsOptions ? {} : ExtractPropTypes<RuntimePropsOptions> : { [key in RuntimePropsKeys]?: any; }, TypeRefs extends Record<string, unknown> = {}, TypeBlock extends Block = Block>(options: VaporComponentOptions<RuntimePropsOptions | RuntimePropsKeys[], ResolvedEmits, RuntimeEmitsKeys, Slots, Exposed, TypeBlock, InferredProps> & {
  [key: string]: any;
  /**
   * @private for language-tools use only
   */
  __typeProps?: TypeProps;
  /**
   * @private for language-tools use only
   */
  __typeEmits?: TypeEmits;
  /**
   * @private for language-tools use only
   */
  __typeRefs?: TypeRefs;
  /**
   * @private for language-tools use only
   */
  __typeEl?: TypeBlock;
} & ThisType<void>): DefineVaporComponent<RuntimePropsOptions, RuntimePropsKeys, InferredProps, ResolvedEmits, RuntimeEmitsKeys, Slots, Exposed extends VaporRenderResult ? Record<string, any> : Exposed, TypeBlock, TypeRefs, unknown extends TypeProps ? true : false>;
export type VaporComponent = FunctionalVaporComponent<any> | VaporComponentOptions | DefineVaporComponent;
export type FunctionalVaporComponent<Props = {}, Emits extends EmitsOptions = {}, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>> = ((props: Props & EmitsToProps<Emits>, ctx: {
  emit: EmitFn<Emits>;
  slots: Slots;
  attrs: Record<string, any>;
  expose: (exposed?: Exposed) => void;
}) => VaporRenderResult) & Omit<VaporComponentOptions<ComponentPropsOptions<Props>, Emits, string, Slots>, "setup"> & {
  displayName?: string;
} & SharedInternalOptions;
export interface VaporComponentOptions<Props = {}, Emits extends EmitsOptions = {}, RuntimeEmitsKeys extends string = string, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, TypeBlock extends Block = Block, InferredProps = ComponentObjectPropsOptions extends Props ? {} : ExtractPropTypes<Props>> extends ComponentInternalOptions, AsyncComponentInternalOptions<VaporComponentOptions, VaporComponentInstance>, SharedInternalOptions {
  inheritAttrs?: boolean;
  externalClasses?: string[];
  rootElement?: {
    class: Function;
  };
  props?: Props;
  emits?: Emits | RuntimeEmitsKeys[];
  slots?: Slots;
  setup?: (props: Readonly<InferredProps>, ctx: {
    emit: EmitFn<Emits>;
    slots: Slots;
    attrs: Record<string, any>;
    expose: (exposed?: Exposed) => void;
  }) => VaporRenderResult<TypeBlock> | Exposed | Promise<Exposed> | void;
  render?(ctx: Exposed extends VaporRenderResult ? Record<string, any> : ShallowUnwrapRef<Exposed>, props: Readonly<InferredProps>, emit: EmitFn<Emits>, attrs: any, slots: Slots, setup?: Exposed extends VaporRenderResult ? Record<string, any> : ShallowUnwrapRef<Exposed>): VaporRenderResult<TypeBlock> | void;
  name?: string;
  vapor?: boolean;
  components?: Record<string, VaporComponent>;
}
interface SharedInternalOptions {
  __externalClasses?: Set<string>;
  /**
   * Cached normalized props options.
   * In vapor mode there are no mixins so normalized options can be cached
   * directly on the component
   */
  __propsOptions?: NormalizedPropsOptions;
  /**
   * Cached normalized props proxy handlers, and the reader of the attrs as a
   * plain object.
   */
  __propsHandlers?: PropsProxyHandlers;
  /**
   * Cached normalized emits options.
   */
  __emitsOptions?: ObjectEmitsOptions;
}
interface FallthroughOwner {
  type: VaporComponent;
  attrs: Record<string, any>;
  accessedAttrs?: boolean;
  hasFallthrough?: FallthroughKind;
  instance?: GenericComponentInstance | null;
}
export declare function createComponent(component: VaporComponent, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, isSingleRoot?: boolean | VaporSingleRoot, once?: boolean, appContext?: GenericAppContext, managedMount?: boolean, ce?: (instance: VaporComponentInstance) => void): VaporComponentInstance | VaporFragment;
type FallthroughResolver = (root: Element, fixedKeys: RawProps | undefined) => typeof patchDynamicProps | undefined;
export declare function setFallthroughResolver(resolve: FallthroughResolver): void;
export declare class VaporComponentInstance<Props extends Record<string, any> = {}, Emits extends EmitsOptions = {}, Slots extends StaticSlots = StaticSlots, Exposed extends Record<string, any> = Record<string, any>, TypeBlock extends Block = Block, TypeRefs extends Record<string, any> = Record<string, any>> implements GenericComponentInstance {
  vapor: true;
  propsValues: Record<string, any>;
  rawValues: Record<string, any>;
  inputEffect?: RenderEffect;
  vf: number;
  uid: number;
  type: VaporComponent;
  root: GenericComponentInstance | null;
  parent: GenericComponentInstance | null;
  appContext: GenericAppContext;
  get proxy(): Record<string, any>;
  getRootElement(): Node | undefined;
  block: TypeBlock;
  pendingBlock?: Node | Node[];
  scope: EffectScope;
  rawProps: RawProps;
  rawSlots: RawSlots;
  props: Readonly<Props>;
  private _attrs?;
  get attrs(): Record<string, any>;
  propsDefaults: Record<string, any> | null;
  private _slots?;
  get slots(): Slots;
  scopeId?: string | null;
  uniScopeOwner: GenericComponentInstance | null;
  $pageInstance?: GenericComponentInstance;
  page?: unknown;
  rootScopeIds: string[] | null;
  applyCssVars?: (nodes: Block, outlet?: VaporFragment) => void;
  cssVarOutlets?: VaporFragment[];
  interopVNode?: VNode;
  rawSlotsRef?: ShallowRef<any>;
  emit: EmitFn<Emits>;
  emitted: Record<string, boolean> | null;
  expose: (<T extends Record<string, any> = Exposed>(exposed?: T) => void) & string[];
  exposed: Exposed | null;
  exposeProxy: Prettify<ShallowUnwrapRef<Exposed>> | null;
  refs: TypeRefs;
  provides: Record<string, any>;
  ids: [string, number, number];
  slotOwner?: GenericComponentInstance | null;
  suspense: SuspenseBoundary | null;
  suspenseId: number;
  asyncDep: Promise<any> | null;
  asyncResolved: boolean;
  hasFallthrough: FallthroughKind;
  shapeFlag?: number;
  inputScope?: EffectScope;
  unmountScope?: EffectScope;
  $key?: any;
  deferredRootUpdates?: DeferredRootUpdates;
  ce?: ComponentCustomElementInterface;
  isMounted: boolean;
  isUnmounted: boolean;
  isDeactivated: boolean;
  bc?: LifecycleHook;
  c?: LifecycleHook;
  bm?: LifecycleHook;
  m?: LifecycleHook;
  bu?: LifecycleHook;
  u?: LifecycleHook;
  bum?: LifecycleHook;
  um?: LifecycleHook;
  da?: LifecycleHook;
  a?: LifecycleHook;
  bda?: LifecycleHook;
  ba?: LifecycleHook;
  rtg?: LifecycleHook;
  rtc?: LifecycleHook;
  ec?: LifecycleHook;
  sp?: LifecycleHook<() => Promise<unknown>>;
  effectCount: number;
  hydrationStart?: Node | null;
  setupState?: Exposed extends VaporRenderResult ? Record<string, any> : ShallowUnwrapRef<Exposed>;
  devtoolsRawSetupState?: any;
  hmrRerender?: () => void;
  hmrReload?: (newComp: VaporComponent) => void;
  propsOptions?: NormalizedPropsOptions;
  emitsOptions?: ObjectEmitsOptions | null;
  isSingleRoot?: boolean | VaporSingleRoot;
  renderScope?: EffectScope;
  hmrRootHooks?: ((block: Block) => void)[];
  /**
   * dev only flag to track whether $attrs was used during render.
   * If $attrs was used during render then the warning for failed attrs
   * fallthrough can be suppressed.
   */
  accessedAttrs?: boolean;
  /**
   * @deprecated only used for JSX to detect props types.
   */
  $props: Props;
  constructor(comp: VaporComponent, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, appContext?: GenericAppContext, ce?: (instance: VaporComponentInstance) => void);
  rawKeys(): string[];
  rootEls(roots: Element[]): void;
  hydrating(): boolean;
}
export declare function isVaporComponent(value: unknown): value is VaporComponentInstance;
/**
 * Resolve an asset component by name before passing it to the fallback helper;
 * a string passed directly to `createComponentWithFallback` is plain element
 * fallback, not a component name.
 */
export declare function createAssetComponent(name: string, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, isSingleRoot?: boolean | VaporSingleRoot, once?: boolean, maybeSelfReference?: boolean, ns?: Namespace, appContext?: GenericAppContext): Node | VaporComponentInstance | VaporFragment;
/**
 * Used when a component cannot be resolved at compile time
 * and needs rely on runtime resolution - where it might fallback to a plain
 * element if the resolution fails.
 */
export declare function createComponentWithFallback(comp: VaporComponent | typeof NULL_DYNAMIC_COMPONENT | string, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, isSingleRoot?: boolean | VaporSingleRoot, once?: boolean, ns?: Namespace, appContext?: GenericAppContext): Node | VaporComponentInstance | VaporFragment;
export declare function createCustomElement(comp: string, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, isSingleRoot?: boolean | VaporSingleRoot, once?: boolean, ns?: Namespace): Element;
export declare function createPlainElement(comp: string, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, isSingleRoot?: boolean | VaporSingleRoot, once?: boolean, ns?: Namespace): Element;
interface DeferredRootUpdates {
  effects: SchedulerJob[];
  owners: VaporComponentInstance[];
  pendingRoot?: VaporComponentInstance;
  flushJob: SchedulerJob;
}
/**
 * Installs an app-local component type transform for test-utils. The transform
 * applies only in development, to child components created by the Vapor
 * client runtime (not to SSR). It receives the effective scope owner for
 * alias lookup and must return a stable type for each type and owner.
 */
export declare function installVaporComponentTransform(app: App, transform: (type: ConcreteComponent | VaporComponent, owner: GenericComponentInstance | null) => Component | VaporComponent): void;
export declare const createVaporApp: CreateAppFunction<ParentNode, VaporComponent>;
export declare const createVaporSSRApp: CreateAppFunction<ParentNode, VaporComponent>;
export declare function defineVaporAsyncComponent<T extends VaporComponent>(source: AsyncComponentLoader<T> | AsyncComponentOptions<T>): T;
export type VaporDirective<HostElement extends Element = Element, Value = any, Modifiers extends string = string, Arg = any> = (node: HostElement, value?: () => Value, argument?: () => Arg, modifiers?: DirectiveModifiers<Modifiers>) => (() => void) | void;
type AnyVaporDirective = VaporDirective<any>;
type VaporDirectiveArguments = Array<[AnyVaporDirective | undefined] | [AnyVaporDirective | undefined, () => any] | [AnyVaporDirective | undefined, (() => any) | undefined, argument: () => any] | [AnyVaporDirective | undefined, value: (() => any) | undefined, argument: (() => any) | undefined, modifiers: DirectiveModifiers]>;
export declare function withVaporDirectives(node: Element | VaporComponentInstance | VaporFragment, dirs: VaporDirectiveArguments): void;
export declare const VaporStaticTeleport: DefineVaporSetupFnComponent<TeleportProps>;
export declare const VaporTeleport: DefineVaporSetupFnComponent<TeleportProps>;
type CacheKey = any;
export interface VaporKeepAliveCache {
  get(key: CacheKey): object | void;
  set(key: CacheKey, value: object): void;
  delete(key: CacheKey): void;
  forEach(fn: (value: object, key: CacheKey, map: Map<CacheKey, object>) => void, thisArg?: any): void;
  pruneCacheEntry?: (cached: object) => void;
}
interface VaporKeepAliveProps extends KeepAliveProps {
  matchBy?: string;
  cache?: VaporKeepAliveCache;
}
export declare const VaporSimpleKeepAlive: DefineVaporComponent<{}, string, KeepAliveProps>;
export declare const VaporKeepAlive: DefineVaporComponent<{}, string, VaporKeepAliveProps>;
export type VaporElementConstructor<P = {}> = {
  new (initialProps?: Record<string, any>): VaporElement & P;
};
export declare function defineVaporCustomElement<Props, RawBindings = object>(setup: (props: Props, ctx: {
  attrs: Record<string, any>;
  slots: StaticSlots;
  emit: EmitFn;
  expose: (exposed?: Record<string, any>) => void;
}) => RawBindings | VaporRenderResult, options?: Pick<VaporComponentOptions, "name" | "inheritAttrs" | "emits"> & CustomElementOptions & {
  props?: (keyof NoInfer<Props>)[];
}): VaporElementConstructor<Props>;
export declare function defineVaporCustomElement<Props, RawBindings = object>(setup: (props: Props, ctx: {
  attrs: Record<string, any>;
  slots: StaticSlots;
  emit: EmitFn;
  expose: (exposed?: Record<string, any>) => void;
}) => RawBindings | VaporRenderResult, options?: Pick<VaporComponentOptions, "name" | "inheritAttrs" | "emits"> & CustomElementOptions & {
  props?: ComponentObjectPropsOptions<Props>;
}): VaporElementConstructor<Props>;
export declare function defineVaporCustomElement<RuntimePropsOptions extends ComponentObjectPropsOptions = ComponentObjectPropsOptions, RuntimePropsKeys extends string = string, RuntimeEmitsOptions extends EmitsOptions = {}, RuntimeEmitsKeys extends string = string, Slots extends StaticSlots = StaticSlots, InferredProps = string extends RuntimePropsKeys ? ComponentObjectPropsOptions extends RuntimePropsOptions ? {} : ExtractPropTypes<RuntimePropsOptions> : { [key in RuntimePropsKeys]?: any; }, ResolvedProps = InferredProps & EmitsToProps<RuntimeEmitsOptions>>(options: CustomElementOptions & {
  props?: (RuntimePropsOptions & ThisType<void>) | RuntimePropsKeys[];
  emits?: RuntimeEmitsOptions | RuntimeEmitsKeys[];
  slots?: Slots;
  setup?: (props: Readonly<InferredProps>, ctx: {
    attrs: Record<string, any>;
    slots: Slots;
    emit: EmitFn<RuntimeEmitsOptions>;
    expose: (exposed?: Record<string, any>) => void;
  }) => any;
} & ThisType<void>, extraOptions?: CustomElementOptions): VaporElementConstructor<ResolvedProps>;
export declare function defineVaporCustomElement<T extends DefineVaporComponent<any, any, any, any, any, any, any, any, any, any> | DefineVaporSetupFnComponent<any, any, any, any, any>>(options: T, extraOptions?: CustomElementOptions): VaporElementConstructor<T extends DefineVaporComponent<infer RuntimePropsOptions, any, any, any, any, any, any, any, any, any> ? ComponentObjectPropsOptions extends RuntimePropsOptions ? {} : ExtractPropTypes<RuntimePropsOptions> : T extends DefineVaporSetupFnComponent<infer P extends Record<string, any>, any, any, any, any> ? P : unknown>;
export declare const defineVaporSSRCustomElement: typeof defineVaporCustomElement;
type VaporInnerComponentDef = VaporComponent & CustomElementOptions;
export declare class VaporElement extends VueElementBase<ParentNode, VaporComponent, VaporInnerComponentDef> {
  constructor(def: VaporInnerComponentDef, props?: Record<string, any> | undefined, createAppFn?: CreateAppFunction<ParentNode, VaporComponent>);
  protected _needsHydration(): boolean;
  protected _mount(def: VaporInnerComponentDef): void;
  protected _update(): void;
  protected _unmount(): void;
  private _createComponent;
  /**
   * Only called when shadowRoot is false. The light DOM children parsed on
   * connect become static slots, so `<slot/>` outlets render them in place
   * through the normal slot pipeline instead of a native outlet that has to
   * be replaced after mount.
   */
  private _createSlots;
}
type InsertionParent = ParentNode & {
  $llc?: Node | null;
  $lli?: number;
};
export declare let insertionParent: InsertionParent | undefined;
export declare let insertionAnchor: Node | null | undefined;
export declare let insertionIndex: number | undefined;
/**
 * This function is called before a block type that requires insertion
 * (component, slot outlet, if, for) is created.
 *
 * - `anchor` is a Node (or null for a missing located placeholder): insert
 *   before this template `<!>` placeholder during client render; during
 *   hydration the located placeholder unit is the block's hydration target.
 * - `anchor` is a number: append; the value is the hydration start unit index
 *   (the count of preceding logical units), omitted by codegen when 0.
 * - `anchor` absent: append with no preceding units.
 */
export declare function setInsertionState(parent: ParentNode, anchor?: Node | null | number): void;
export declare function resetInsertionState(): void;
export declare function withOnce<T>(fn: () => T, value?: boolean): T;
export declare function enableScopeId(): void;
type SlotText = Text & {
  $uniText?: boolean;
  $txt?: string;
};
export declare function slotTextTemplate(raw: string, flags?: number, ns?: Namespace): (textMode: boolean) => Node;
export declare function setSlotText(node: SlotText, value: string): void;
export declare function createTextNode(value?: string): Text;
export declare function createComment(data: string): Comment;
export declare function txt(node: ParentNode): Node;
export declare function child(node: InsertionParent, isText?: boolean): Node;
export declare function nthChild(node: InsertionParent, i: number, isText?: boolean): Node;
export declare function next(node: Node, isText?: boolean): Node;
type IfBranchMask = number | number[];
export declare function createIf(select: () => any, render: BlockFn, flags?: number, noScopeMask?: IfBranchMask, multiRootMask?: IfBranchMask): Block;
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
export declare function createKeyedFragment(key: () => any, render: BlockFn, trackSlotBoundary?: boolean): Block;
type Source = any[] | Record<any, any> | number | Set<any> | Map<any, any>;
export declare const createFor: (src: () => Source, renderItem: (item: ShallowRef<any>, key: ShallowRef<any>, index: ShallowRef<number | undefined>) => Block, getKey?: (item: any, key: any, index?: number) => any, flags?: number) => ForFragment;
interface ForSelector {
  (key: any, oper: () => void): void;
  /**
   * Bulk-reset the selector's internal state. Hook into a v-for's fast-reset
   * paths via `forFragment.onReset(selector.reset)` so the lazy per-item
   * `onScopeDispose` teardowns short-circuit instead of doing N individual
   * Map.delete() calls.
   */
  reset(): void;
}
/**
 * Builds a key-indexed selector that activates only the opers registered with
 * the key matching the current source value. Compared to letting each item
 * subscribe directly, this keeps re-renders on source change O(2) instead of
 * O(N) (only previous and new active item re-run).
 *
 * Selector cleanup follows the current scope. Per-item teardown is auto-wired
 * via `onScopeDispose` so callers (typically v-for item scopes) don't need
 * explicit deregistration. For bulk-reset hot paths, attach the selector to
 * the v-for via `frag.onReset(selector.reset)` to skip the per-item Map ops.
 */
export declare function createSelector(source: () => any): ForSelector;
export declare function createForSlots(rawSource: () => Source, renderSlot: (item: ShallowRef, key?: ShallowRef, index?: ShallowRef) => VaporSlot, getName: (item: any, key: any, index?: number) => unknown, getKey?: (item: any, key: any, index?: number) => unknown): () => DynamicSlotMap;
export declare function getRestElement(val: any, keys: string[]): any;
export declare function getDefaultValue(val: any, getDefaultVal: () => any): any;
/**
 * Css vars are root-inherited state: the owner writes its root chain before
 * insertion, containers on that chain write the content they produce later
 * (`bm` hooks; `u` for vdom-owned interop content), and teleports are written
 * directly as outlets since their content leaves the chain.
 */
export declare function useVaporCssVars(getter: (ctx: any) => Record<string, unknown>): void;
export declare function setBlockKey(block: Exclude<Block, Block[]> & {
  $key?: any;
}, key: any): void;
export declare function createDynamicComponent(getter: () => any, rawProps?: RawProps | null, rawSlots?: LooseRawSlots | null, flags?: number, key?: () => any): Block;
/**
 * Resolve the name of a static `<component is="name">`. Slot content runs in
 * the component that renders it, so the name is resolved in the slot owner.
 */
export declare function resolveOwnerComponent(name: string): VaporComponent | string;
/**
 * v-show is root-inherited state: it lands on the effective root element of
 * `target`, and any producer on the root chain (dynamic fragment branch,
 * interop subtree, pending async setup) can replace that root later. `apply`
 * resolves the root through the shared chain walker and registers itself on
 * every producer it passes, so a replacement root re-enters `apply` and
 * registers the producers inside it in turn.
 */
export declare function applyVShow(target: Block, source: () => any, display?: string): void;
type VaporModelDirective<T extends HTMLElement = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, Modifiers extends string = string> = (el: T, get: () => any, set: (v: any) => void, modifiers?: { [key in Modifiers]?: true; }) => void;
export declare const applyTextModel: VaporModelDirective<HTMLInputElement | HTMLTextAreaElement, "trim" | "number" | "lazy">;
export declare const applyCheckboxModel: VaporModelDirective<HTMLInputElement>;
export declare const applyRadioModel: VaporModelDirective<HTMLInputElement>;
export declare function applySelectModel(el: HTMLSelectElement, get: () => any, set: (v: any) => void, modifiers?: {
  number?: true;
}, local?: boolean): void;
export declare const applyDynamicModel: VaporModelDirective;
export declare function setTagNs(rawProps: RawProps, ns: Namespace, tag?: string): RawProps;
export declare const VaporStaticTransitionGroup: DefineVaporComponent<{}, string, TransitionGroupProps>;
export declare const VaporTransitionGroup: DefineVaporComponent<{}, string, TransitionGroupProps>;
type ApplyTransitionHooksFn = (block: Block, hooks: VaporTransitionHooks, owner?: VaporFragment) => VaporTransitionHooks;
export declare let applyTransitionHooks: ApplyTransitionHooksFn;
export declare let isTransitionEnabled: boolean;
export { extend, isHydrating as isVaporHydrating };
// fixed by uts：模块内兼容 UTS TypeScript 5.2，不污染全局 NoInfer。
type NoInfer<T> = [T][T extends any ? 0 : never]
