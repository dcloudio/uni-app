import { getGlobal, UTS, UTSJSONObject, UTSValueIterable, UniError, VIRTUAL_HOST_ID, SLOT_DEFAULT_NAME, EventChannel, invokeArrayFns, MINI_PROGRAM_PAGE_RUNTIME_HOOKS, ON_LOAD, ON_SHOW, ON_HIDE, ON_UNLOAD, ON_RESIZE, ON_TAB_ITEM_TAP, ON_REACH_BOTTOM, ON_PULL_DOWN_REFRESH, ON_ADD_TO_FAVORITES, isUniLifecycleHook, ON_READY, ON_LAUNCH, ON_ERROR, ON_THEME_CHANGE, ON_PAGE_NOT_FOUND, ON_UNHANDLE_REJECTION, VIRTUAL_HOST_STYLE, VIRTUAL_HOST_CLASS, VIRTUAL_HOST_HIDDEN, UNI_STATUS_BAR_HEIGHT, UNI_SAFE_AREA_INSET_BOTTOM, customizeEvent, createUniDOMStringMap, addLeadingSlash, stringifyQuery, ON_BACK_PRESS } from '@dcloudio/uni-shared';
export { UTS, UTSJSONObject, UTSValueIterable, UniError } from '@dcloudio/uni-shared';
import { isFunction, isArray, capitalize, hasOwn, extend, isPlainObject, isString, camelize } from '@vue/shared';
import { onUpdated, pruneUniElements, onUnmounted, destroyUniElements, injectHook, ref, findComponentPropsData, toRaw, updateProps, hasQueueJob, invalidateJob, getExposeProxy, EMPTY_OBJ, isRef, setTemplateRef, devtoolsComponentAdded, pruneComponentPropsCache } from 'vue';
import { normalizeLocale, LOCALE_EN } from '@dcloudio/uni-i18n';

function initWindowInfo() {
    const platform = my;
    if (isFunction(platform.getWindowInfo)) {
        return;
    }
    // 钉钉沿用支付宝编译平台，但不一定提供 getWindowInfo。
    platform.getWindowInfo = () => {
        var _a, _b, _c, _d, _e, _f, _g;
        const windowInfo = platform.getSystemInfoSync();
        const { pixelRatio, screenWidth, screenHeight, windowWidth, windowHeight, statusBarHeight, titleBarHeight, } = windowInfo;
        const safeArea = windowInfo.safeArea || {};
        const left = (_a = safeArea.left) !== null && _a !== void 0 ? _a : 0;
        const right = (_b = safeArea.right) !== null && _b !== void 0 ? _b : screenWidth;
        const top = (_c = safeArea.top) !== null && _c !== void 0 ? _c : statusBarHeight;
        // 钉钉未提供底部安全区尺寸，不根据机型推测底部留白。
        const bottom = (_d = safeArea.bottom) !== null && _d !== void 0 ? _d : screenHeight;
        return {
            pixelRatio,
            screenWidth,
            screenHeight,
            windowWidth,
            windowHeight,
            statusBarHeight,
            // 默认原生导航下，通过状态栏和标题栏高度估算窗口上边缘。
            screenTop: (_e = windowInfo.screenTop) !== null && _e !== void 0 ? _e : statusBarHeight + titleBarHeight,
            safeArea: {
                left,
                right,
                top,
                bottom,
                width: (_f = safeArea.width) !== null && _f !== void 0 ? _f : Math.max(0, right - left),
                height: (_g = safeArea.height) !== null && _g !== void 0 ? _g : Math.max(0, bottom - top),
            },
        };
    };
}

initWindowInfo();
const realGlobal = getGlobal();
realGlobal.UTS = UTS;
realGlobal.UTSJSONObject = UTSJSONObject;
realGlobal.UTSValueIterable = UTSValueIterable;
realGlobal.UniError = UniError;

function initVueIds(vueIds, mpInstance) {
    if (!vueIds) {
        return;
    }
    const ids = vueIds.split(',');
    const len = ids.length;
    if (len === 1) {
        mpInstance._$vueId = ids[0];
    }
    else if (len === 2) {
        mpInstance._$vueId = ids[0];
        mpInstance._$vuePid = ids[1];
    }
}
function initWxsCallMethods(methods, wxsCallMethods) {
    if (!isArray(wxsCallMethods)) {
        return;
    }
    wxsCallMethods.forEach((callMethod) => {
        methods[callMethod] = function (args) {
            return this.$vm[callMethod](args);
        };
    });
}
function findVmByVueId(instance, vuePid) {
    // 标准 vue3 中 没有 $children，定制了内核
    const $children = instance.$children;
    // 优先查找直属(反向查找:https://github.com/dcloudio/uni-app/issues/1200)
    for (let i = $children.length - 1; i >= 0; i--) {
        const childVm = $children[i];
        if (childVm.$scope._$vueId === vuePid) {
            return childVm;
        }
    }
    // 反向递归查找
    let parentVm;
    for (let i = $children.length - 1; i >= 0; i--) {
        parentVm = findVmByVueId($children[i], vuePid);
        if (parentVm) {
            return parentVm;
        }
    }
}
function getLocaleLanguage() {
    let localeLanguage = '';
    {
        localeLanguage =
            normalizeLocale(my.getSystemInfoSync().language) || LOCALE_EN;
    }
    return localeLanguage;
}

const MP_METHODS = [
    'createSelectorQuery',
    'createIntersectionObserver',
    'selectAllComponents',
    'selectComponent',
];
function createEmitFn(oldEmit, ctx) {
    return function emit(event, ...args) {
        const scope = ctx.$scope;
        if (scope && event) {
            const detail = { __args__: args };
            {
                scope.triggerEvent(event, detail);
            }
        }
        {
            const props = scope.props;
            if (props && props[`on${capitalize(event)}`]) {
                return;
            }
        }
        return oldEmit.apply(this, [event, ...args]);
    };
}
const textSlot = /*#__PURE__*/ Object.freeze({ returnType: 'string' });
function initBaseInstance(instance, options) {
    const ctx = instance.ctx;
    // mp
    ctx.mpType = options.mpType; // @deprecated
    ctx.$mpType = options.mpType;
    ctx.$mpPlatform = "mp-alipay";
    ctx.$scope = options.mpInstance;
    {
        Object.defineProperties(ctx, {
            $page: {
                get() {
                    var _a;
                    return (_a = instance.root.proxy) === null || _a === void 0 ? void 0 : _a.$scope;
                },
            },
        });
    }
    {
        // mergeVirtualHostAttributes
        Object.defineProperties(ctx, {
            // only id
            [VIRTUAL_HOST_ID]: {
                get() {
                    const id = this.$scope.data[VIRTUAL_HOST_ID];
                    // props in page can be undefined
                    return id === undefined ? '' : id;
                },
            },
        });
    }
    // TODO @deprecated
    ctx.$mp = {};
    if (__VUE_OPTIONS_API__) {
        ctx._self = {};
    }
    // slots
    const slots = (instance.slots = {});
    if (isArray(options.slots) && options.slots.length) {
        options.slots.forEach((slot) => {
            const isText = isArray(slot);
            const name = (isText ? slot[0] : slot);
            // 与 uS observer 一致，初始化时忽略空转发占位，不改变已有的动态同步机制。
            if (name != null) {
                // 动态名称可能重复，同名插槽仅在全部是文本时标记。
                const value = isText && slots[name] !== true ? textSlot : true;
                if (name === '__proto__') {
                    Object.defineProperty(slots, name, {
                        value,
                        enumerable: true,
                        configurable: true,
                        writable: true,
                    });
                }
                else {
                    slots[name] = value;
                }
            }
        });
        if (slots[SLOT_DEFAULT_NAME]) {
            slots.default = slots[SLOT_DEFAULT_NAME];
        }
    }
    ctx.getOpenerEventChannel = function () {
        if (my.canIUse('page.getOpenerEventChannel')) {
            // getOpenerEventChannel 是页面实例方法 https://opendocs.alipay.com/mini/framework/page-detail#getOpenerEventChannel
            return options.mpInstance.getOpenerEventChannel();
        }
        if (!this.__eventChannel__) {
            this.__eventChannel__ = new EventChannel();
        }
        return this.__eventChannel__;
    };
    ctx.$hasHook = hasHook;
    ctx.$callHook = callHook;
    // $emit
    instance.emit = createEmitFn(instance.emit, ctx);
    {
        onUpdated(() => {
            pruneUniElements(instance);
        }, instance);
        onUnmounted(() => {
            destroyUniElements(instance);
        }, instance);
    }
}
function initComponentInstance(instance, options) {
    initBaseInstance(instance, options);
    const ctx = instance.ctx;
    MP_METHODS.forEach((method) => {
        ctx[method] = function (...args) {
            const mpInstance = ctx.$scope;
            if (mpInstance && mpInstance[method]) {
                return mpInstance[method].apply(mpInstance, args);
            }
            {
                return my[method] && my[method].apply(my, args);
            }
        };
    });
}
function initMocks(instance, mpInstance, mocks) {
    const ctx = instance.ctx;
    mocks.forEach((mock) => {
        if (hasOwn(mpInstance, mock)) {
            instance[mock] = ctx[mock] = mpInstance[mock];
        }
    });
}
function hasHook(name) {
    const hooks = this.$[name];
    if (hooks && hooks.length) {
        return true;
    }
    return false;
}
function callHook(name, args) {
    if (name === 'mounted') {
        callHook.call(this, 'bm'); // beforeMount
        this.$.isMounted = true;
        name = 'm';
    }
    {
        if (name === 'onLoad' &&
            args &&
            args.__id__ &&
            isFunction(my.getEventChannel)) {
            this.__eventChannel__ = my.getEventChannel(args.__id__);
            delete args.__id__;
        }
    }
    const hooks = this.$[name];
    return hooks && invokeArrayFns(hooks, args);
}

const PAGE_INIT_HOOKS = [
    ON_LOAD,
    ON_SHOW,
    ON_HIDE,
    ON_UNLOAD,
    ON_RESIZE,
    ON_TAB_ITEM_TAP,
    ON_REACH_BOTTOM,
    ON_PULL_DOWN_REFRESH,
    ON_ADD_TO_FAVORITES,
    // 'onReady', // lifetimes.ready
    // 'onPageScroll', // 影响性能，开发者手动注册
    // 'onShareTimeline', // 右上角菜单，开发者手动注册
    // 'onShareAppMessage' // 右上角菜单，开发者手动注册
];
function findHooks(vueOptions, hooks = new Set()) {
    if (vueOptions) {
        Object.keys(vueOptions).forEach((name) => {
            if (isUniLifecycleHook(name, vueOptions[name])) {
                hooks.add(name);
            }
        });
        if (__VUE_OPTIONS_API__) {
            const { extends: extendsOptions, mixins } = vueOptions;
            if (mixins) {
                mixins.forEach((mixin) => findHooks(mixin, hooks));
            }
            if (extendsOptions) {
                findHooks(extendsOptions, hooks);
            }
        }
    }
    return hooks;
}
function initHook(mpOptions, hook, excludes) {
    if (excludes.indexOf(hook) === -1 && !hasOwn(mpOptions, hook)) {
        mpOptions[hook] = function (args) {
            return this.$vm && this.$vm.$callHook(hook, args);
        };
    }
}
const EXCLUDE_HOOKS = [ON_READY];
function initHooks(mpOptions, hooks, excludes = EXCLUDE_HOOKS) {
    hooks.forEach((hook) => initHook(mpOptions, hook, excludes));
}
function initUnknownHooks(mpOptions, vueOptions, excludes = EXCLUDE_HOOKS) {
    findHooks(vueOptions).forEach((hook) => initHook(mpOptions, hook, excludes));
}
function initRuntimeHooks(mpOptions, runtimeHooks) {
    if (!runtimeHooks) {
        return;
    }
    const hooks = Object.keys(MINI_PROGRAM_PAGE_RUNTIME_HOOKS);
    hooks.forEach((hook) => {
        if (runtimeHooks & MINI_PROGRAM_PAGE_RUNTIME_HOOKS[hook]) {
            initHook(mpOptions, hook, []);
        }
    });
}

let runtimeSubpackageRoot;
const runtimeSubpackages = Object.create(null);
function resolveSubpackageRoot(root) {
    return (normalizeSubpackageRoot(root) ||
        normalizeSubpackageRoot(process.env.UNI_SUBPACKAGE));
}
function setRuntimeSubpackageRoot(root) {
    runtimeSubpackageRoot = normalizeSubpackageRoot(root);
}
function getRuntimeSubpackageRoot() {
    return runtimeSubpackageRoot;
}
function setSubpackageAppVm(root, vm, independent) {
    const subpackageRoot = normalizeSubpackageRoot(root);
    if (!subpackageRoot) {
        return;
    }
    setRuntimeSubpackageRoot(subpackageRoot);
    if (independent) {
        // 独立分包可能先于主包启动，主包 runtime 后续会重建 wx/global，不能把 vm 只挂到全局对象上。
        runtimeSubpackages[subpackageRoot] = {
            $vm: vm,
        };
    }
    else {
        // 普通分包保留旧的全局存储策略，兼容 UNI_SUBPACKAGE 单独编译等历史路径。
        const globalObject = my;
        (globalObject.$subpackages || (globalObject.$subpackages = {}))[subpackageRoot] = {
            $vm: vm,
        };
    }
}
function getSubpackageAppVm() {
    var _a, _b, _c;
    const subpackageRoot = getRuntimeSubpackageRoot();
    if (!subpackageRoot) {
        return;
    }
    // 独立分包优先命中 runtime 内缓存；普通分包继续回退到历史的全局缓存。
    return (((_a = runtimeSubpackages[subpackageRoot]) === null || _a === void 0 ? void 0 : _a.$vm) ||
        ((_c = (_b = my.$subpackages) === null || _b === void 0 ? void 0 : _b[subpackageRoot]) === null || _c === void 0 ? void 0 : _c.$vm));
}
function normalizeSubpackageRoot(root) {
    return typeof root === 'string' ? root.replace(/^\/+|\/+$/g, '') : undefined;
}

const HOOKS = [
    ON_SHOW,
    ON_HIDE,
    ON_ERROR,
    ON_THEME_CHANGE,
    ON_PAGE_NOT_FOUND,
    ON_UNHANDLE_REJECTION,
];
function parseApp(instance, parseAppOptions) {
    const internalInstance = instance.$;
    if (__VUE_PROD_DEVTOOLS__) {
        // 定制 App 的 $children
        Object.defineProperty(internalInstance.ctx, '$children', {
            get() {
                return getCurrentPages().map((page) => page.$vm);
            },
        });
    }
    const appOptions = {
        globalData: (instance.$options && instance.$options.globalData) || {},
        $vm: instance, // mp-alipay 组件 data 初始化比 onLaunch 早，提前挂载
        onLaunch(options) {
            this.$vm = instance; // 飞书小程序可能会把 AppOptions 序列化，导致 $vm 对象部分属性丢失
            {
                this.vm = this.$vm;
            }
            const ctx = internalInstance.ctx;
            if (this.$vm && ctx.$scope && ctx.$callHook) {
                // 已经初始化过了，主要是为了百度，百度 onShow 在 onLaunch 之前
                // $scope值在微信小程序混合分包情况下存在，额外用$callHook兼容判断处理
                return;
            }
            initBaseInstance(internalInstance, {
                mpType: 'app',
                mpInstance: this,
                slots: [],
            });
            ctx.globalData = this.globalData;
            instance.$callHook(ON_LAUNCH, options);
        },
    };
    const onErrorHandlers = my.$onErrorHandlers;
    if (onErrorHandlers) {
        onErrorHandlers.forEach((fn) => {
            injectHook(ON_ERROR, fn, internalInstance);
        });
        onErrorHandlers.length = 0;
    }
    initLocale(instance);
    const vueOptions = instance.$.type;
    initHooks(appOptions, HOOKS);
    initUnknownHooks(appOptions, vueOptions);
    // 支付宝小程序支持在 App 中注册 onShareAppMessage
    {
        initRuntimeHooks(appOptions, vueOptions.__runtimeHooks);
    }
    if (__VUE_OPTIONS_API__) {
        const methods = vueOptions.methods;
        methods && extend(appOptions, methods);
    }
    if (parseAppOptions) {
        parseAppOptions.parse(appOptions);
    }
    return appOptions;
}
function initCreateApp(parseAppOptions) {
    return function createApp(vm) {
        return App(parseApp(vm, parseAppOptions));
    };
}
function initCreateSubpackageApp(parseAppOptions) {
    return function createApp(vm, root) {
        const appOptions = parseApp(vm, parseAppOptions);
        const app = isFunction(getApp) &&
            getApp({
                allowDefault: true,
            });
        if (!app)
            return;
        vm.$.ctx.$scope = app;
        const globalData = app.globalData;
        if (globalData) {
            Object.keys(appOptions.globalData).forEach((name) => {
                if (!hasOwn(globalData, name)) {
                    globalData[name] = appOptions.globalData[name];
                }
            });
        }
        Object.keys(appOptions).forEach((name) => {
            if (!hasOwn(app, name)) {
                app[name] = appOptions[name];
            }
        });
        initAppLifecycle(appOptions, vm);
        setSubpackageAppVm(resolveSubpackageRoot(root), vm);
    };
}
function initCreateIndependentSubpackageApp() {
    return function createApp(vm, root) {
        setSubpackageAppVm(resolveSubpackageRoot(root), vm, true);
    };
}
function initAppLifecycle(appOptions, vm) {
    if (isFunction(appOptions.onLaunch)) {
        const args = my.getLaunchOptionsSync && my.getLaunchOptionsSync();
        appOptions.onLaunch(args);
    }
    if (isFunction(appOptions.onShow) && my.onAppShow) {
        my.onAppShow((args) => {
            vm.$callHook('onShow', args);
        });
    }
    if (isFunction(appOptions.onHide) && my.onAppHide) {
        my.onAppHide((args) => {
            vm.$callHook('onHide', args);
        });
    }
}
function initLocale(appVm) {
    const locale = ref(getLocaleLanguage());
    Object.defineProperty(appVm, '$locale', {
        get() {
            return locale.value;
        },
        set(v) {
            locale.value = v;
        },
    });
}

const builtInProps = [
    // 百度小程序,快手小程序自定义组件不支持绑定动态事件，动态dataset，故通过props传递事件信息
    // event-opts
    'eO',
    // 组件 ref
    'uR',
    // 组件 ref-in-for
    'uRIF',
    // 组件 id
    'uI',
    // 组件类型 m: 小程序组件
    'uT',
    // 组件 props
    'uP',
    // 小程序不能直接定义 $slots 的 props，所以通过 vueSlots 转换到 $slots
    'uS',
];
function initDefaultProps(options, isBehavior = false) {
    const properties = {};
    if (!isBehavior) {
        // 均不指定类型，避免微信小程序 property received type-uncompatible value 警告
        builtInProps.forEach((name) => {
            properties[name] = {
                type: null,
                value: '',
            };
        });
        // 小程序不能直接定义 $slots 的 props，所以通过 vueSlots 转换到 $slots
        function observerSlots(newVal) {
            const $slots = Object.create(null);
            newVal &&
                newVal.forEach((slot) => {
                    const slotName = isArray(slot) ? slot[0] : slot;
                    // 编译器用 null 表示缺失的转发来源；不能将占位值转换成插槽名。
                    if (slotName != null) {
                        $slots[slotName] = true;
                    }
                });
            this.setData({
                $slots,
            });
        }
        properties.uS = {
            type: null,
            value: [],
        };
        {
            properties.uS.observer = observerSlots;
        }
    }
    if (options.behaviors) {
        // wx://form-field
        if (options.behaviors.includes('my' + '://form-field')) {
            if (!options.properties || !options.properties.name) {
                properties.name = {
                    type: null,
                    value: '',
                };
            }
            if (!options.properties || !options.properties.value) {
                properties.value = {
                    type: null,
                    value: '',
                };
            }
        }
    }
    return properties;
}
function initVirtualHostProps(options) {
    const properties = {};
    {
        {
            properties[VIRTUAL_HOST_STYLE] = {
                type: null,
                value: '',
            };
            properties[VIRTUAL_HOST_CLASS] = {
                type: null,
                value: '',
            };
            properties[VIRTUAL_HOST_HIDDEN] = {
                type: null,
                value: '',
            };
            properties[VIRTUAL_HOST_ID] = {
                type: null,
                value: '',
            };
        }
    }
    return properties;
}
/**
 *
 * @param mpComponentOptions
 * @param isBehavior
 */
function initProps(mpComponentOptions) {
    if (!mpComponentOptions.properties) {
        mpComponentOptions.properties = {};
    }
    extend(mpComponentOptions.properties, initDefaultProps(mpComponentOptions), initVirtualHostProps());
}
function findPropsData(properties, isPage) {
    return ((isPage
        ? findPagePropsData(properties)
        : findComponentPropsData(resolvePropValue(properties.uP))) || {});
}
function findPagePropsData(properties) {
    const propsData = {};
    if (isPlainObject(properties)) {
        Object.keys(properties).forEach((name) => {
            if (builtInProps.indexOf(name) === -1) {
                propsData[name] = resolvePropValue(properties[name]);
            }
        });
    }
    return propsData;
}
function resolvePropValue(prop) {
    return prop;
}

function initData(_) {
    return {};
}
function updateMiniProgramComponentProperties(up, mpInstance) {
    const prevProps = mpInstance.props
        ;
    const nextProps = findComponentPropsData(up) || {};
    if (hasPropsChanged(prevProps, nextProps, false)) {
        mpInstance.setData(nextProps);
    }
}
function updateComponentProps(up, instance, extraProps) {
    const prevProps = toRaw(instance.props);
    // 仅支付宝 externalClass 更新时可能没有 uP，此时保留其他现有 props，避免默认值被误判为删除。
    const nextProps = findComponentPropsData(up) ||
        (extraProps ? Object.assign({}, prevProps) : {});
    if (extraProps) {
        Object.assign(nextProps, extraProps);
    }
    if (hasPropsChanged(prevProps, nextProps)) {
        updateProps(instance, nextProps, prevProps, false);
        if (hasQueueJob(instance.update)) {
            invalidateJob(instance.update);
        }
        {
            instance.update();
        }
    }
}
function hasPropsChanged(prevProps, nextProps, checkLen = true) {
    const nextKeys = Object.keys(nextProps);
    if (checkLen && nextKeys.length !== Object.keys(prevProps).length) {
        return true;
    }
    for (let i = 0; i < nextKeys.length; i++) {
        const key = nextKeys[i];
        if (nextProps[key] !== prevProps[key]) {
            return true;
        }
    }
    return false;
}
function initBehaviors(vueOptions) {
    const vueBehaviors = vueOptions.behaviors;
    let vueProps = vueOptions.props;
    if (!vueProps) {
        vueOptions.props = vueProps = [];
    }
    const behaviors = [];
    if (isArray(vueBehaviors)) {
        vueBehaviors.forEach((behavior) => {
            // 这里的 global 应该是个变量
            behaviors.push(behavior.replace('uni://', 'my' + '://'));
            if (behavior === 'uni://form-field') {
                if (isArray(vueProps)) {
                    vueProps.push('name');
                    vueProps.push('modelValue');
                }
                else {
                    vueProps.name = {
                        type: String,
                        default: '',
                    };
                    vueProps.modelValue = {
                        type: [String, Number, Boolean, Array, Object, Date],
                        default: '',
                    };
                }
            }
        });
    }
    return behaviors;
}

let $createComponentFn;
let $destroyComponentFn;
let $createComponentAppVm;
let $destroyComponentAppVm;
const componentAppVmMap = new WeakMap();
function getAppVm() {
    if (process.env.UNI_MP_PLUGIN) {
        return my.$vm;
    }
    const subpackageAppVm = getSubpackageAppVm();
    if (subpackageAppVm) {
        return subpackageAppVm;
    }
    return getApp().$vm;
}
function $createComponent(initialVNode, options) {
    const appVm = getAppVm();
    if (!$createComponentFn || $createComponentAppVm !== appVm) {
        $createComponentAppVm = appVm;
        $createComponentFn = appVm.$createComponent;
    }
    const proxy = $createComponentFn(initialVNode, options);
    const exposeProxy = getComponentExposeProxy(proxy);
    componentAppVmMap.set(proxy, appVm);
    if (exposeProxy && typeof exposeProxy === 'object') {
        componentAppVmMap.set(exposeProxy, appVm);
    }
    return exposeProxy || proxy;
}
function $destroyComponent(instance) {
    const appVm = componentAppVmMap.get(instance) || getAppVm();
    if (!$destroyComponentFn || $destroyComponentAppVm !== appVm) {
        $destroyComponentAppVm = appVm;
        $destroyComponentFn = appVm.$destroyComponent;
    }
    try {
        return $destroyComponentFn(instance);
    }
    finally {
        componentAppVmMap.delete(instance);
    }
}
function getComponentExposeProxy(proxy) {
    return typeof getExposeProxy === 'function'
        ? getExposeProxy(proxy.$)
        : undefined;
}

function initPageInstance(mpPageInstance) {
    {
        Object.assign(mpPageInstance, {
            get width() {
                return my.getWindowInfo().windowWidth;
            },
            get height() {
                const windowInfo = my.getWindowInfo();
                // 某些版本的微信小程序开发工具获取tabBar页面的screenTop不对，其数值包含了tabBar高度及底部安全区，如果有开发者问起让他使用真机测试即可。
                // TODO 抖音小程序没有 getWindowInfo 方法，暂时无法获取 screenTop
                return windowInfo.windowHeight + windowInfo.screenTop;
            },
            get statusBarHeight() {
                return my.getWindowInfo().statusBarHeight;
            },
            get safeAreaInsets() {
                const windowInfo = my.getWindowInfo();
                const screenBottom = windowInfo.screenHeight -
                    windowInfo.screenTop -
                    windowInfo.windowHeight;
                const safeAreaBottom = windowInfo.screenHeight - windowInfo.safeArea.bottom;
                return {
                    top: Math.max(0, windowInfo.statusBarHeight - windowInfo.screenTop),
                    left: 0,
                    right: 0,
                    bottom: Math.max(0, safeAreaBottom - screenBottom), // 无法计算，
                };
            },
            get pageBody() {
                const windowInfo = my.getWindowInfo();
                return {
                    top: windowInfo.screenTop,
                    left: 0,
                    right: windowInfo.windowWidth,
                    bottom: windowInfo.windowHeight + windowInfo.screenTop,
                    width: windowInfo.windowWidth,
                    height: windowInfo.windowHeight,
                };
            },
        });
    }
}
function updateCssVariables() {
    var _a, _b, _c;
    const globalProperties = (_c = (_b = (_a = getAppVm()) === null || _a === void 0 ? void 0 : _a.$) === null || _b === void 0 ? void 0 : _b.appContext) === null || _c === void 0 ? void 0 : _c.config.globalProperties;
    if (!globalProperties) {
        return;
    }
    const windowInfo = my.getWindowInfo();
    // iOS 页面切换期间窗口指标可能短暂不一致，页面底部到屏幕底部的距离不应为负数
    const screenBottom = Math.max(0, windowInfo.screenHeight - windowInfo.screenTop - windowInfo.windowHeight);
    const safeAreaBottom = windowInfo.screenHeight - windowInfo.safeArea.bottom;
    globalProperties[UNI_STATUS_BAR_HEIGHT] = windowInfo.statusBarHeight;
    globalProperties[UNI_SAFE_AREA_INSET_BOTTOM] = Math.max(0, safeAreaBottom - screenBottom);
}

function initCreatePluginApp(parseAppOptions) {
    return function createApp(vm) {
        initAppLifecycle(parseApp(vm, parseAppOptions), vm);
        if (process.env.UNI_MP_PLUGIN) {
            my.$vm = vm;
        }
    };
}

function handleLink$1(event) {
    // detail 是微信,value 是百度(dipatch)
    const detail = (event.detail ||
        event.value);
    const vuePid = detail.vuePid;
    let parentVm;
    if (vuePid) {
        parentVm = findVmByVueId(this.$vm, vuePid);
    }
    if (!parentVm) {
        parentVm = this.$vm;
    }
    detail.parent = parentVm;
}

function findTemplateUniElementRef(instance, key) {
    if (!isString(key)) {
        return;
    }
    const templateRefs = instance.$templateUniElementRefs;
    for (let i = templateRefs.length - 1; i >= 0; i--) {
        const templateRef = templateRefs[i];
        const refKey = isString(templateRef.r) ? templateRef.r : templateRef.k;
        if (refKey === key) {
            return templateRef;
        }
    }
}
function initRefs(instance) {
    const rawRefs = instance.refs === EMPTY_OBJ || !Object.isExtensible(instance.refs)
        ? Object.assign({}, instance.refs)
        : instance.refs;
    instance.refs = new Proxy(rawRefs, {
        get(target, key, receiver) {
            const templateRef = findTemplateUniElementRef(instance, key);
            return templateRef ? templateRef.v : Reflect.get(target, key, receiver);
        },
        has(target, key) {
            return (!!findTemplateUniElementRef(instance, key) || Reflect.has(target, key));
        },
        set(target, key, value) {
            return Reflect.set(target, key, value, target);
        },
        ownKeys(target) {
            const keys = Reflect.ownKeys(target);
            instance.$templateUniElementRefs.forEach((templateRef) => {
                const refKey = isString(templateRef.r) ? templateRef.r : templateRef.k;
                if (refKey && !keys.includes(refKey)) {
                    keys.push(refKey);
                }
            });
            return keys;
        },
        getOwnPropertyDescriptor(target, key) {
            const templateRef = findTemplateUniElementRef(instance, key);
            if (templateRef) {
                return {
                    configurable: true,
                    enumerable: true,
                    value: templateRef.v,
                    writable: true,
                };
            }
            return Reflect.getOwnPropertyDescriptor(target, key);
        },
    });
}

function createVueRuntimeOptions(vueOptions, externalClasses) {
    return (externalClasses === null || externalClasses === void 0 ? void 0 : externalClasses.length)
        ? Object.assign({}, vueOptions, { externalClasses: undefined })
        : vueOptions;
}
function normalizeExternalClass(value, name) {
    if (typeof value !== 'string' || !/(^|\s)-c-/.test(value)) {
        return value;
    }
    let result = '';
    for (const token of value.split(/\s+/)) {
        // 上级声明名只留在原生属性中供支付宝追溯。
        if (!/^-[apc]-/.test(token))
            continue;
        // 只标记一次，避免转发时误用中间组件的同名样式。
        if (token.startsWith('-c-') && !token.startsWith('-c--c-')) {
            result += '-c-';
        }
        result += token + ' ';
    }
    return result + '-c-:' + name;
}
/**
 * 支付宝 externalClass 的真实值由原生 props 提供，不经过 uP props 缓存。
 * Vue prop 使用驼峰命名，因此优先读取 boxClass，同时兼容平台返回 box-class 的情况。
 */
function getExternalClassProps(nativeProps, externalClasses) {
    if (!(externalClasses === null || externalClasses === void 0 ? void 0 : externalClasses.length)) {
        return;
    }
    const props = {};
    externalClasses.forEach((name) => {
        const camelizedName = camelize(name);
        if (hasOwn(nativeProps, camelizedName)) {
            props[camelizedName] = normalizeExternalClass(nativeProps[camelizedName], name);
        }
        else if (hasOwn(nativeProps, name)) {
            props[camelizedName] = normalizeExternalClass(nativeProps[name], name);
        }
    });
    return props;
}

const isComponent2 = my.canIUse('component2');
const mocks = ['$id'];
function initRelation(mpInstance, detail) {
    // onVueInit
    mpInstance.props.onVI(detail);
}
function initSpecialMethods(mpInstance) {
    if (!mpInstance.$vm) {
        return;
    }
    let path = mpInstance.is || mpInstance.route;
    if (!path) {
        return;
    }
    if (path.indexOf('/') === 0) {
        path = path.slice(1);
    }
    const specialMethods = my.specialMethods && my.specialMethods[path];
    if (specialMethods) {
        specialMethods.forEach((method) => {
            if (isFunction(mpInstance.$vm[method])) {
                mpInstance[method] = function (event) {
                    if (hasOwn(event, 'markerId')) {
                        event.detail = typeof event.detail === 'object' ? event.detail : {};
                        event.detail.markerId = event.markerId;
                    }
                    // TODO normalizeEvent
                    mpInstance.$vm[method](event);
                };
            }
        });
    }
}
function initChildVues(mpInstance) {
    // 此时需保证当前 mpInstance 已经存在 $vm
    if (!mpInstance.$vm) {
        return;
    }
    const childVues = mpInstance._$childVues;
    if (childVues) {
        childVues.forEach((relationOptions) => {
            // 父子关系
            handleLink$1.call(mpInstance, {
                detail: relationOptions,
            });
            const { mpInstance: childMPInstance, createComponent } = relationOptions;
            childMPInstance.$vm = createComponent(relationOptions.parent);
            {
                childMPInstance.vm = childMPInstance.$vm;
            }
            initSpecialMethods(childMPInstance);
            if (relationOptions.parent) {
                handleRef.call(relationOptions.parent.$scope, childMPInstance);
            }
            initChildVues(childMPInstance);
            childMPInstance.$vm.$callHook('mounted');
            childMPInstance.$vm.$callHook(ON_READY);
        });
    }
    delete mpInstance._$childVues;
}
function handleRef(ref) {
    if (!ref) {
        return;
    }
    const refName = ref.props.uR; // data-ref
    const refInForName = ref.props.uRIF; // data-ref-in-for
    if (!refName && !refInForName) {
        return;
    }
    const instance = this.$vm.$;
    const refs = instance.refs === EMPTY_OBJ ? (instance.refs = {}) : instance.refs;
    const { setupState } = instance;
    // native alipay components do not create a Vue $vm; expose their instance to template refs.
    const refValue = ref.$vm || (ref.props && ref.props.uT === 'm' ? ref : undefined);
    if (refName) {
        if (isString(refName)) {
            refs[refName] = refValue;
            if (hasOwn(setupState, refName)) {
                setupState[refName] = refValue;
            }
        }
        else {
            setRef(refName, refValue, refs, setupState);
        }
    }
    else if (refInForName) {
        if (isString(refInForName)) {
            (refs[refInForName] || (refs[refInForName] = [])).push(refValue);
        }
        else {
            setRef(refInForName, refValue, refs, setupState, true);
        }
    }
}
function isTemplateRef(opts) {
    return !!(opts && opts.r);
}
function setRef(ref, refValue, refs, setupState, isRefInVFor = false) {
    if (isRef(ref)) {
        ref.value = refValue;
    }
    else if (isFunction(ref)) {
        const templateRef = ref(refValue, refs);
        if (isTemplateRef(templateRef)) {
            setTemplateRef(templateRef, refValue, setupState);
            // 对于 template ref，需要手动同步到 refs，否则 getCurrentInstance().proxy.$refs 获取不到
            if (!templateRef.k && isString(templateRef.r)) {
                if (isRefInVFor) {
                    (refs[templateRef.r] || (refs[templateRef.r] = [])).push(refValue);
                }
                else {
                    refs[templateRef.r] = refValue;
                }
                return;
            }
            if (!templateRef.k || !isRef(templateRef.r)) {
                return;
            }
            if (isRefInVFor) {
                (refs[templateRef.k] || (refs[templateRef.k] = [])).push(refValue);
            }
            else {
                refs[templateRef.k] = refValue;
            }
        }
    }
}
function triggerEvent(type, detail) {
    const handler = this.props[customizeEvent('on-' + type)];
    if (!handler) {
        return;
    }
    const target = {
        dataset: createUniDOMStringMap() ,
    };
    handler({
        type: customizeEvent(type),
        target,
        currentTarget: target,
        detail,
    });
}
// const IGNORES = ['$slots', '$scopedSlots']
function initPropsObserver(componentOptions, externalClasses) {
    const observe = function observe(props) {
        const nextProps = isComponent2 ? props : this.props;
        const up = nextProps.uP;
        const externalClassProps = (externalClasses === null || externalClasses === void 0 ? void 0 : externalClasses.length)
            ? getExternalClassProps(nextProps, externalClasses)
            : undefined;
        if (!up && !externalClassProps) {
            return;
        }
        if (this.$vm) {
            updateComponentProps(up, this.$vm.$, externalClassProps);
        }
        else if (this.props.uT === 'm') {
            // 小程序组件
            updateMiniProgramComponentProperties(up, this);
        }
    };
    if (isComponent2) {
        componentOptions.deriveDataFromProps = observe;
    }
    else {
        componentOptions.didUpdate = observe;
    }
}
const handleLink = (function () {
    if (isComponent2) {
        return function handleLink(detail) {
            return handleLink$1.call(this, {
                detail,
            });
        };
    }
    return function handleLink(detail) {
        if (this.$vm && this.$vm.$.isMounted) {
            // 父已初始化
            return handleLink$1.call(this, {
                detail,
            });
        }
        (this._$childVues || (this._$childVues = [])).unshift(detail);
    };
})();
function createVueComponent(mpType, mpInstance, vueOptions, parent, externalClasses) {
    const props = findPropsData(mpInstance.props, mpType === 'page');
    Object.assign(props, getExternalClassProps(mpInstance.props, externalClasses));
    const vm = $createComponent({
        type: vueOptions,
        props,
    }, {
        mpType,
        mpInstance,
        slots: mpInstance.props.uS || {}, // vueSlots
        parentComponent: parent && parent.$,
        onBeforeSetup(instance, options) {
            {
                initRefs(instance);
            }
            initMocks(instance, mpInstance, mocks);
            initComponentInstance(instance, options);
        },
    });
    return vm;
}

const MPComponent = Component;
Component = function (options) {
    // 小程序组件
    const isVueComponent = options.props && typeof options.props.uP !== 'undefined';
    if (!isVueComponent) {
        initPropsObserver(options);
    }
    return MPComponent(options);
};

function onAliAuthError(method, $event) {
    $event.type = 'getphonenumber';
    $event.detail.errMsg =
        'getPhoneNumber:fail Error: ' + $event.detail.errorMessage;
    method($event);
}
function onAliGetAuthorize(method, $event) {
    my.getPhoneNumber({
        success: (res) => {
            $event.type = 'getphonenumber';
            const response = JSON.parse(res.response);
            $event.detail.errMsg = 'getPhoneNumber:ok';
            $event.detail.encryptedData = response.response;
            $event.detail.sign = response.sign;
            method($event);
        },
        fail: (res) => {
            $event.type = 'getphonenumber';
            $event.detail.errMsg = 'getPhoneNumber:fail Error: ' + JSON.stringify(res);
            method($event);
        },
    });
}
function parse(appOptions) {
    const oldOnLaunch = appOptions.onLaunch;
    appOptions.onLaunch = function onLaunch(options) {
        oldOnLaunch.call(this, options);
        if (!this.$vm) {
            return;
        }
        const globalProperties = this.$vm.$app.config.globalProperties;
        if (!globalProperties.$onAliAuthError) {
            globalProperties.$onAliAuthError = onAliAuthError;
            globalProperties.$onAliGetAuthorize = onAliGetAuthorize;
        }
    };
}

var parseAppOptions = /*#__PURE__*/Object.freeze({
  __proto__: null,
  parse: parse
});

function initCreatePage() {
    return function createPage(vueOptions) {
        vueOptions = vueOptions.default || vueOptions;
        const pageOptions = {
            onLoad(query) {
                {
                    // query并非多层级结构，无需递归处理
                    this.options = new UTSJSONObject(query || {});
                }
                this.$page = {
                    fullPath: addLeadingSlash(this.route + stringifyQuery(query)),
                };
                {
                    updateCssVariables();
                    initPageInstance(this);
                }
                // 初始化 vue 实例
                this.props = query;
                this.$vm = createVueComponent('page', this, vueOptions);
                initSpecialMethods(this);
                this.$vm.$callHook(ON_LOAD, query);
            },
            onShow() {
                if (__VUE_PROD_DEVTOOLS__) {
                    devtoolsComponentAdded(this.$vm.$);
                }
                this.$vm.$callHook(ON_SHOW);
            },
            onReady() {
                initChildVues(this);
                this.$vm.$callHook('mounted');
                this.$vm.$callHook(ON_READY);
            },
            onUnload() {
                if (this.$vm) {
                    this.$vm.$callHook(ON_UNLOAD);
                    $destroyComponent(this.$vm);
                }
            },
            events: {
                // 支付宝小程序有些页面事件只能放在events下
                onBack() {
                    this.$vm.$callHook(ON_BACK_PRESS);
                },
                onKeyboardHeight: ((res) => {
                    my.$emit('uni:keyboardHeightChange', res);
                }),
            },
            __r: handleRef,
            __l: handleLink,
        };
        if (isPlainObject(vueOptions.events)) {
            extend(pageOptions.events, vueOptions.events);
        }
        if (__VUE_OPTIONS_API__) {
            pageOptions.data = initData();
        }
        initHooks(pageOptions, PAGE_INIT_HOOKS);
        initUnknownHooks(pageOptions, vueOptions);
        initRuntimeHooks(pageOptions, vueOptions.__runtimeHooks);
        initWxsCallMethods(pageOptions, vueOptions.wxsCallMethods);
        return Page(pageOptions);
    };
}

// @ts-expect-error
function initComponentProps(_rawProps) {
    const propertiesOptions = {
        properties: {},
    };
    initProps(propertiesOptions);
    const properties = propertiesOptions.properties;
    const props = {
        // onVueInit
        onVI: function () { },
    };
    Object.keys(properties).forEach((key) => {
        // vueSlots
        if (key !== 'uS') {
            props[key] = properties[key].value;
        }
    });
    return props;
}
function initVm(mpInstance, createComponent) {
    if (mpInstance.$vm) {
        return;
    }
    const properties = mpInstance.props;
    initVueIds(properties.uI, mpInstance);
    const relationOptions = {
        vuePid: mpInstance._$vuePid,
        mpInstance,
        createComponent,
    };
    if (isComponent2) {
        // 处理父子关系
        initRelation(mpInstance, relationOptions);
        // 初始化 vue 实例
        mpInstance.$vm = createComponent(relationOptions.parent);
        {
            mpInstance.vm = mpInstance.$vm;
        }
        initPageInstance(mpInstance);
    }
    else {
        // 处理父子关系
        initRelation(mpInstance, relationOptions);
        if (relationOptions.parent) {
            // 父组件已经初始化，直接初始化子，否则放到父组件的 didMount 中处理
            // 初始化 vue 实例
            mpInstance.$vm = createComponent(relationOptions.parent);
            {
                mpInstance.vm = mpInstance.$vm;
            }
            initPageInstance(mpInstance);
            handleRef.call(relationOptions.parent.$scope, mpInstance);
            initChildVues(mpInstance);
            mpInstance.$vm.$callHook('mounted');
        }
    }
}
function initCreateComponent() {
    return function createComponent(vueOptions) {
        var _a, _b, _c;
        vueOptions = vueOptions.default || vueOptions;
        // __X_STYLE_ISOLATION__ 仅在 DOM2 样式隔离构建中注入。
        const externalClasses = __X_STYLE_ISOLATION__ ? vueOptions.externalClasses : undefined;
        // 支付宝由原生 Component 承载 externalClass；Vue 内部只需接收真实 class 字符串，
        // 不能继续启用微信/App 的 externalClass 归一化，否则值会被替换为属性名。
        const vueRuntimeOptions = createVueRuntimeOptions(vueOptions, externalClasses);
        const mpComponentOptions = {
            props: initComponentProps(vueOptions.props),
            didMount() {
                const createComponent = (parent) => {
                    return createVueComponent('component', this, vueRuntimeOptions, parent, externalClasses);
                };
                if (my.dd) {
                    // 钉钉小程序底层基础库有 bug,组件嵌套使用时,在 didMount 中无法及时调用 props 中的方法
                    setTimeout(() => {
                        initVm(this, createComponent);
                    }, 4);
                }
                else {
                    initVm(this, createComponent);
                }
                initSpecialMethods(this);
                if (isComponent2) {
                    this.$vm.$callHook('mounted');
                }
            },
            didUnmount() {
                if (this.$vm) {
                    pruneComponentPropsCache(this.$vm.$.uid);
                    $destroyComponent(this.$vm);
                }
            },
            methods: {
                __r: handleRef,
                __l: handleLink,
                triggerEvent,
            },
        };
        // vueOptions.options
        if (vueOptions.options) {
            mpComponentOptions.options = vueOptions.options;
        }
        // __X_STYLE_ISOLATION__ 仅在 DOM2 样式隔离构建中注入。
        if (__X_STYLE_ISOLATION__) {
            mpComponentOptions.options = (_a = mpComponentOptions.options) !== null && _a !== void 0 ? _a : {};
            // 支付宝原生不支持 uni-app x 的 isolated/app/app-and-page 抽象值。
            // 原生层统一开放必要的样式可见性，最终是否命中仍由编译期生成的来源 class 控制。
            mpComponentOptions.options.styleIsolation = 'apply-shared';
            mpComponentOptions.options.externalClasses =
                (_c = (_b = vueOptions.options) === null || _b === void 0 ? void 0 : _b.externalClasses) !== null && _c !== void 0 ? _c : true;
            if (externalClasses) {
                mpComponentOptions.externalClasses = externalClasses;
            }
        }
        if (__VUE_OPTIONS_API__) {
            mpComponentOptions.data = initData();
            mpComponentOptions.mixins = initBehaviors(vueOptions);
        }
        if (isComponent2) {
            mpComponentOptions.onInit = function onInit() {
                initVm(this, (parent) => {
                    return createVueComponent('component', this, vueRuntimeOptions, parent, externalClasses);
                });
            };
        }
        initPropsObserver(mpComponentOptions, externalClasses);
        initWxsCallMethods(mpComponentOptions.methods, vueOptions.wxsCallMethods);
        return Component(mpComponentOptions);
    };
}

const createApp = initCreateApp(parseAppOptions);
const createPage = initCreatePage();
const createComponent = initCreateComponent();
const createPluginApp = initCreatePluginApp(parseAppOptions);
const createSubpackageApp = initCreateSubpackageApp(parseAppOptions);
const createIndependentSubpackageApp = initCreateIndependentSubpackageApp();
const isIndependentRuntime = typeof __UNI_MP_INDEPENDENT_RUNTIME__ !== 'undefined' &&
    __UNI_MP_INDEPENDENT_RUNTIME__ === true;
if (!isIndependentRuntime) {
    my.EventChannel = EventChannel;
    my.createApp = createApp;
    my.createPage = createPage;
    my.createComponent = createComponent;
    my.createPluginApp = createPluginApp;
    my.createSubpackageApp = createSubpackageApp;
    my.createIndependentSubpackageApp = createIndependentSubpackageApp;
}

export { createApp, createComponent, createIndependentSubpackageApp, createPage, createPluginApp, createSubpackageApp };
