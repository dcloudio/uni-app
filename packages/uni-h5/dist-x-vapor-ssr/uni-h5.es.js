import { getGlobal, UTS as UTS$1, UTSJSONObject, UTSValueIterable, UniError as UniError$1, getUniElementPage, once, getEnvLocale, I18N_JSON_DELIMITERS, Emitter, normalizeStyles, addLeadingSlash, ON_BACK_PRESS, invokeArrayFnsWithResults, invokeArrayFns, normalizeTarget, passive, LINEFEED, parseQuery, NAVBAR_HEIGHT, ON_THEME_CHANGE, normalizeTitleColor, removeLeadingSlash, ON_REACH_BOTTOM_DISTANCE, SCHEME_RE, DATA_RE, addFont, ON_NAVIGATION_BAR_CHANGE, createUniAppMethodWarningProxy, decodedQuery, UNI_SSR_TITLE, ON_NAVIGATION_BAR_BUTTON_TAP, ON_NAVIGATION_BAR_SEARCH_INPUT_CLICKED, ON_NAVIGATION_BAR_SEARCH_INPUT_FOCUS_CHANGED, ON_NAVIGATION_BAR_SEARCH_INPUT_CHANGED, ON_NAVIGATION_BAR_SEARCH_INPUT_CONFIRMED, PRIMARY_COLOR, debounce, ON_LOAD, ON_READY, ON_UNLOAD, ON_RESIZE, ON_WEB_INVOKE_APP_SERVICE, callOptions, ON_ERROR, UniLifecycleHooks, invokeCreateErrorHandler, invokeCreateVueAppHook } from "@dcloudio/uni-shared";
import { UTS as UTS2, UTSJSONObject as UTSJSONObject2, UTSValueIterable as UTSValueIterable2, UniError as UniError2 } from "@dcloudio/uni-shared";
import { defineVaporComponent, createPlainElement, openBlock, createBlock, setAttr, template, getCurrentInstance, ref, watch, reactive, onMounted, onBeforeUnmount, computed, inject, onBeforeMount, nextTick, isVNode, createElementBlock, Fragment, createElementVNode, Comment, Text, cloneVNode, renderList, createVNode, defineComponent as defineComponent$2, withModifiers, mergeProps, onActivated, h, shallowRef, watchEffect, provide, isReactive, onBeforeDeactivate, createFor, createCommentVNode, withDirectives, vShow, unref, useSSRContext, ssrContextKey, initUniElement, toRaw, createKeyedFragment, renderEffect, setText, remove, setDynamicProps, effectScope, insert, setValue, onDeactivated, useAttrs as useAttrs$1, useSlots, onUnmounted, withCtx, renderSlot, isInSSRComponentSetup, injectHook, toDisplayString, queuePostFlushCb, logError } from "vue";
import { capitalize, camelize, isArray, isString, extend, isFunction, hyphenate, hasOwn, normalizeStyle, isPlainObject, isObject, toRawType, makeMap as makeMap$1, isPromise, EMPTY_OBJ, Namespaces } from "@vue/shared";
import { useRoute, RouterView, useRouter, createRouter, createMemoryHistory } from "vue-router";
import { ssrRenderAttrs, ssrInterpolate, ssrRenderComponent, ssrRenderStyle, ssrRenderAttr, ssrRenderClass, ssrRenderSlot, ssrRenderList } from "vue/server-renderer";
import safeAreaInsets from "safe-area-insets";
import { initVueI18n, isI18nStr, LOCALE_EN, LOCALE_ES, LOCALE_FR, LOCALE_ZH_HANS, LOCALE_ZH_HANT } from "@dcloudio/uni-i18n";
const realGlobal = getGlobal();
realGlobal.UTS = UTS$1;
realGlobal.UTSJSONObject = UTSJSONObject;
realGlobal.UTSValueIterable = UTSValueIterable;
realGlobal.UniError = UniError$1;
function defineComponent$1(options) {
  const setup = options.setup;
  if (setup) {
    options.setup = (props2, context) => {
      const result = setup(props2, context);
      return typeof result === "function" ? result() : result;
    };
  }
  return defineVaporComponent(options);
}
function createUnsupportedRender$1(name) {
  const element = createPlainElement(
    "div",
    null,
    null,
    1
    /* SINGLE_ROOT */
  );
  element.setAttribute("uni-" + name, "");
  element.setAttribute("uni-view", "");
  element.textContent = name + " is unsupported";
  return element;
}
const defineRuntimeComponent = defineComponent$1;
const createUnsupportedRender = createUnsupportedRender$1;
const defineBuiltInComponent = (options) => {
  options.__reserved = true;
  return defineSystemComponent(options);
};
const defineSystemComponent = (options) => {
  options.__reserved = true;
  options.compatConfig = {
    MODE: 3
    // 标记为vue3
  };
  return defineRuntimeComponent(options);
};
const defineUnsupportedComponent = (name) => {
  return defineBuiltInComponent({
    name: capitalize(camelize(name)),
    setup() {
      return createUnsupportedRender(name);
    }
  });
};
let UniElement$1 = class UniElement extends Object {
  getPage() {
    return getUniElementPage(this);
  }
  get uniPage() {
    return this.getPage();
  }
  getBoundingClientRectAsync(callback) {
    var _a, _b;
    if (callback) {
      const domRect = this.getBoundingClientRect();
      try {
        (_a = callback.success) == null ? void 0 : _a.call(callback, domRect);
      } catch (error) {
        console.error(error);
      }
      try {
        (_b = callback.complete) == null ? void 0 : _b.call(callback, domRect);
      } catch (error) {
        console.error(error);
      }
      return;
    }
    return new Promise((resolve, reject) => {
      const domRect = this.getBoundingClientRect();
      resolve(domRect);
    });
  }
};
const UniElement2 = UniElement$1;
class UniCanvasElement extends UniElement2 {
  static [Symbol.hasInstance](value) {
    const el = value;
    return this === UniCanvasElement && (el == null ? void 0 : el.nodeType) === 1 && el.localName === "canvas" && el.hasAttribute("uni-canvas") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const canvasProps = {
  disableScroll: {
    type: [Boolean, String],
    default: false
  }
};
const _hoisted_1$5 = {
  "uni-canvas": "",
  class: "uni-canvas-canvas"
};
const indexVapor$8 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Canvas",
  props: canvasProps,
  rootElement: {
    name: "uni-canvas",
    class: UniCanvasElement
  },
  setup() {
    const root = (openBlock(), createBlock("canvas", _hoisted_1$5));
    return root;
  }
});
const nativeHasInstance = Function.prototype[Symbol.hasInstance];
function isUniNativeElement(value, tag, marker) {
  const el = value;
  return (el == null ? void 0 : el.nodeType) === 1 && el.localName === tag && el.hasAttribute(marker);
}
const NativeUniElement = UniElement2;
class UniViewElement extends NativeUniElement {
  static [Symbol.hasInstance](value) {
    return this === UniViewElement && (isUniNativeElement(value, "div", "uni-view") || isUniNativeElement(value, "input", "uni-view") && value.hasAttribute("uni-input") || isUniNativeElement(value, "textarea", "uni-view") && value.hasAttribute("uni-textarea")) || nativeHasInstance.call(this, value);
  }
}
class UniTextElement extends NativeUniElement {
  // Web 直接读取 DOM 文字，不缓存、不触发布局；不提供会删除 Vue 子节点的 setter。
  // 类上保留 getter，供 Button 等复合 Element 的 super.value 复用。
  get value() {
    return this.textContent ?? "";
  }
  static [Symbol.hasInstance](value) {
    return this === UniTextElement && isUniNativeElement(value, "span", "uni-text") || nativeHasInstance.call(this, value);
  }
}
class UniImageElement extends NativeUniElement {
  static [Symbol.hasInstance](value) {
    return this === UniImageElement && isUniNativeElement(value, "img", "uni-image") || nativeHasInstance.call(this, value);
  }
}
class UniInputElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    const el = value;
    return this === UniInputElement && (el == null ? void 0 : el.nodeType) === 1 && el.hasAttribute("uni-input") && (el.localName === "input" || value instanceof UniViewElement) || Function.prototype[Symbol.hasInstance].call(this, value);
  }
  focus(options) {
    var _a;
    (_a = this.querySelector("input")) == null ? void 0 : _a.focus(options);
  }
  get value() {
    return this.querySelector("input").value;
  }
  set value(value) {
    this.querySelector("input").value = value;
  }
}
const isEnableLocale = /* @__PURE__ */ once(
  () => typeof __uniConfig !== "undefined" && __uniConfig.locales && !!Object.keys(__uniConfig.locales).length
);
let i18n;
function getLocaleMessage() {
  const locale = uni.getLocale();
  const locales = __uniConfig.locales;
  return locales[locale] || locales[__uniConfig.fallbackLocale] || locales.en || {};
}
function formatI18n(message) {
  if (isI18nStr(message, I18N_JSON_DELIMITERS)) {
    return useI18n().f(message, getLocaleMessage(), I18N_JSON_DELIMITERS);
  }
  return message;
}
function resolveJsonObj(jsonObj, names) {
  if (names.length === 1) {
    if (jsonObj) {
      const _isI18nStr = (value2) => isString(value2) && isI18nStr(value2, I18N_JSON_DELIMITERS);
      const _name = names[0];
      let filterJsonObj = [];
      if (isArray(jsonObj) && (filterJsonObj = jsonObj.filter((item) => _isI18nStr(item[_name]))).length) {
        return filterJsonObj;
      }
      const value = jsonObj[names[0]];
      if (_isI18nStr(value)) {
        return jsonObj;
      }
    }
    return;
  }
  const name = names.shift();
  return resolveJsonObj(jsonObj && jsonObj[name], names);
}
function defineI18nProperties(obj, names) {
  return names.map((name) => defineI18nProperty(obj, name));
}
function defineI18nProperty(obj, names) {
  const jsonObj = resolveJsonObj(obj, names);
  if (!jsonObj) {
    return false;
  }
  const prop = names[names.length - 1];
  if (isArray(jsonObj)) {
    jsonObj.forEach((item) => defineI18nProperty(item, [prop]));
  } else {
    let value = jsonObj[prop];
    Object.defineProperty(jsonObj, prop, {
      get() {
        return formatI18n(value);
      },
      set(v) {
        value = v;
      }
    });
  }
  return true;
}
function useI18n() {
  if (!i18n) {
    let locale;
    {
      {
        locale = getEnvLocale();
      }
    }
    i18n = initVueI18n(locale);
    if (isEnableLocale()) {
      const localeKeys = Object.keys(__uniConfig.locales || {});
      if (localeKeys.length) {
        localeKeys.forEach(
          (locale2) => i18n.add(locale2, __uniConfig.locales[locale2])
        );
      }
      i18n.setLocale(locale);
    }
  }
  return i18n;
}
function normalizeMessages(module, keys, values) {
  return keys.reduce((res, name, index2) => {
    res[module + name] = values[index2];
    return res;
  }, {});
}
const initI18nAsyncMsgsOnce = /* @__PURE__ */ once(() => {
  const name = "uni.async.";
  const keys = ["error"];
  if (__UNI_FEATURE_I18N_EN__) {
    useI18n().add(
      LOCALE_EN,
      normalizeMessages(name, keys, [
        "The connection timed out, click the screen to try again."
      ]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ES__) {
    useI18n().add(
      LOCALE_ES,
      normalizeMessages(name, keys, [
        "Se agotó el tiempo de conexión, haga clic en la pantalla para volver a intentarlo."
      ]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_FR__) {
    useI18n().add(
      LOCALE_FR,
      normalizeMessages(name, keys, [
        "La connexion a expiré, cliquez sur l'écran pour réessayer."
      ]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANS__) {
    useI18n().add(
      LOCALE_ZH_HANS,
      normalizeMessages(name, keys, ["连接服务器超时，点击屏幕重试"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANT__) {
    useI18n().add(
      LOCALE_ZH_HANT,
      normalizeMessages(name, keys, ["連接服務器超時，點擊屏幕重試"]),
      false
    );
  }
});
const initI18nVideoMsgsOnce = /* @__PURE__ */ once(() => {
  const name = "uni.video.";
  const keys = ["danmu", "volume"];
  if (__UNI_FEATURE_I18N_EN__) {
    useI18n().add(
      LOCALE_EN,
      normalizeMessages(name, keys, ["Danmu", "Volume"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ES__) {
    useI18n().add(
      LOCALE_ES,
      normalizeMessages(name, keys, ["Danmu", "Volumen"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_FR__) {
    useI18n().add(
      LOCALE_FR,
      normalizeMessages(name, keys, ["Danmu", "Le Volume"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANS__) {
    useI18n().add(
      LOCALE_ZH_HANS,
      normalizeMessages(name, keys, ["弹幕", "音量"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANT__) {
    useI18n().add(
      LOCALE_ZH_HANT,
      normalizeMessages(name, keys, ["彈幕", "音量"]),
      false
    );
  }
});
function initNavigationBarI18n(navigationBar) {
  if (isEnableLocale()) {
    return defineI18nProperties(navigationBar, [
      ["titleText"],
      ["searchInput", "placeholder"],
      ["buttons", "text"]
    ]);
  }
}
function initTabBarI18n(tabBar) {
  if (isEnableLocale() && tabBar.list) {
    tabBar.list.forEach((item) => {
      defineI18nProperty(item, ["text"]);
    });
  }
  if (isEnableLocale() && tabBar.midButton) {
    defineI18nProperty(tabBar.midButton, ["text"]);
  }
  return tabBar;
}
function initBridge(subscribeNamespace) {
  const emitter = new Emitter();
  return {
    on(event, callback) {
      return emitter.on(event, callback);
    },
    once(event, callback) {
      return emitter.once(event, callback);
    },
    off(event, callback) {
      return emitter.off(event, callback);
    },
    emit(event, ...args) {
      return emitter.emit(event, ...args);
    },
    subscribe(event, callback, once2 = false) {
      emitter[once2 ? "once" : "on"](`${subscribeNamespace}.${event}`, callback);
    },
    unsubscribe(event, callback) {
      emitter.off(`${subscribeNamespace}.${event}`, callback);
    },
    subscribeHandler(event, args, pageId) {
      emitter.emit(`${subscribeNamespace}.${event}`, args, pageId);
    }
  };
}
const INVOKE_VIEW_API = "invokeViewApi";
const INVOKE_SERVICE_API = "invokeServiceApi";
let invokeServiceMethodId = 1;
const invokeServiceMethod = (name, args, callback) => {
  const { subscribe, publishHandler } = UniViewJSBridge;
  const id = callback ? invokeServiceMethodId++ : 0;
  callback && subscribe(INVOKE_SERVICE_API + "." + id, callback, true);
  publishHandler(INVOKE_SERVICE_API, { id, name, args });
};
const viewMethods = /* @__PURE__ */ Object.create(null);
function normalizeViewMethodName(pageId, name) {
  return pageId + "." + name;
}
function registerViewMethod(pageId, name, fn) {
  name = normalizeViewMethodName(pageId, name);
  if (!viewMethods[name]) {
    viewMethods[name] = fn;
  }
}
function unregisterViewMethod(pageId, name) {
  name = normalizeViewMethodName(pageId, name);
  delete viewMethods[name];
}
const ViewJSBridge = /* @__PURE__ */ extend(
  /* @__PURE__ */ initBridge("service"),
  {
    invokeServiceMethod
  }
);
function updateCssVar(cssVars) {
  const style = document.documentElement.style;
  Object.keys(cssVars).forEach((name) => {
    style.setProperty(name, cssVars[name]);
  });
}
function updatePageCssVar(cssVars) {
  return updateCssVar(cssVars);
}
const sheetsMap = /* @__PURE__ */ new Map();
function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (style && !(style instanceof HTMLStyleElement)) {
    removeStyle(id);
    style = void 0;
  }
  if (!style) {
    style = document.createElement("style");
    style.setAttribute("type", "text/css");
    style.innerHTML = content;
    document.head.appendChild(style);
  } else {
    style.innerHTML = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  let style = sheetsMap.get(id);
  if (style) {
    if (style instanceof CSSStyleSheet) {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (s) => s !== style
      );
    } else {
      document.head.removeChild(style);
    }
    sheetsMap.delete(id);
  }
}
function PolySymbol(name) {
  return Symbol(process.env.NODE_ENV !== "production" ? "[uni-app]: " + name : name);
}
function rpx2px(str, replace = false) {
  if (replace) {
    return rpx2pxWithReplace(str);
  }
  {
    return parseInt(str + "");
  }
}
function rpx2pxWithReplace(str) {
  {
    return str;
  }
}
function get$pageByPage(page) {
  return page.vm.$basePage;
}
let svgIcon = () => {
  svgIcon = template('<svg viewBox="0 0 32 32"><path></path></svg>', 0, 1);
  return svgIcon();
};
function createSvgIcon(path, color = "#000", size = 27, stroke = false) {
  const svg = svgIcon();
  setAttr(svg, "width", size, true);
  setAttr(svg, "height", size, true);
  setAttr(svg.firstChild, "d", path, true);
  setAttr(svg.firstChild, "fill", stroke ? "none" : color, true);
  if (stroke) {
    setAttr(svg.firstChild, "stroke", color, true);
    setAttr(svg.firstChild, "stroke-width", 2, true);
    setAttr(svg.firstChild, "stroke-linecap", "round", true);
  }
  return svg;
}
const createSvgIconVNode = createSvgIcon;
const ICON_PATH_CANCEL = "M20.928 10.176l-4.928 4.928-4.928-4.928-0.896 0.896 4.928 4.928-4.928 4.928 0.896 0.896 4.928-4.928 4.928 4.928 0.896-0.896-4.928-4.928 4.928-4.928-0.896-0.896zM16 2.080q-3.776 0-7.040 1.888-3.136 1.856-4.992 4.992-1.888 3.264-1.888 7.040t1.888 7.040q1.856 3.136 4.992 4.992 3.264 1.888 7.040 1.888t7.040-1.888q3.136-1.856 4.992-4.992 1.888-3.264 1.888-7.040t-1.888-7.040q-1.856-3.136-4.992-4.992-3.264-1.888-7.040-1.888zM16 28.64q-3.424 0-6.4-1.728-2.848-1.664-4.512-4.512-1.728-2.976-1.728-6.4t1.728-6.4q1.664-2.848 4.512-4.512 2.976-1.728 6.4-1.728t6.4 1.728q2.848 1.664 4.512 4.512 1.728 2.976 1.728 6.4t-1.728 6.4q-1.664 2.848-4.512 4.512-2.976 1.728-6.4 1.728z";
const ICON_PATH_CLEAR = "M16 0q-4.352 0-8.064 2.176-3.616 2.144-5.76 5.76-2.176 3.712-2.176 8.064t2.176 8.064q2.144 3.616 5.76 5.76 3.712 2.176 8.064 2.176t8.064-2.176q3.616-2.144 5.76-5.76 2.176-3.712 2.176-8.064t-2.176-8.064q-2.144-3.616-5.76-5.76-3.712-2.176-8.064-2.176zM22.688 21.408q0.32 0.32 0.304 0.752t-0.336 0.736-0.752 0.304-0.752-0.32l-5.184-5.376-5.376 5.184q-0.32 0.32-0.752 0.304t-0.736-0.336-0.304-0.752 0.32-0.752l5.376-5.184-5.184-5.376q-0.32-0.32-0.304-0.752t0.336-0.752 0.752-0.304 0.752 0.336l5.184 5.376 5.376-5.184q0.32-0.32 0.752-0.304t0.752 0.336 0.304 0.752-0.336 0.752l-5.376 5.184 5.184 5.376z";
const ICON_PATH_DOWNLOAD = "M15.808 1.696q-3.776 0-7.072 1.984-3.2 1.888-5.088 5.152-1.952 3.392-1.952 7.36 0 3.776 1.952 7.072 1.888 3.2 5.088 5.088 3.296 1.952 7.072 1.952 3.968 0 7.36-1.952 3.264-1.888 5.152-5.088 1.984-3.296 1.984-7.072 0-4-1.984-7.36-1.888-3.264-5.152-5.152-3.36-1.984-7.36-1.984zM20.864 18.592l-3.776 4.928q-0.448 0.576-1.088 0.576t-1.088-0.576l-3.776-4.928q-0.448-0.576-0.24-0.992t0.944-0.416h2.976v-8.928q0-0.256 0.176-0.432t0.4-0.176h1.216q0.224 0 0.4 0.176t0.176 0.432v8.928h2.976q0.736 0 0.944 0.416t-0.24 0.992z";
const ICON_PATH_SUCCESS = "M15.808 0.16q-4.224 0-7.872 2.176-3.552 2.112-5.632 5.728-2.144 3.744-2.144 8.128 0 4.192 2.144 7.872 2.112 3.52 5.632 5.632 3.68 2.144 7.872 2.144 4.384 0 8.128-2.144 3.616-2.080 5.728-5.632 2.176-3.648 2.176-7.872 0-4.384-2.176-8.128-2.112-3.616-5.728-5.728-3.744-2.176-8.128-2.176zM24.832 11.328l-11.264 11.104q-0.032 0.032-0.112 0.032t-0.112-0.032l-5.216-5.376q-0.096-0.128 0-0.288l0.704-0.96q0.032-0.064 0.112-0.064t0.112 0.032l4.256 3.264q0.064 0.032 0.144 0.032t0.112-0.032l10.336-8.608q0.064-0.064 0.144-0.064t0.112 0.064l0.672 0.672q0.128 0.128 0 0.224z";
const ICON_PATH_WAITING = "M15.84 0.096q-4.224 0-7.872 2.176-3.552 2.112-5.632 5.728-2.144 3.744-2.144 8.128 0 4.192 2.144 7.872 2.112 3.52 5.632 5.632 3.68 2.144 7.872 2.144 4.384 0 8.128-2.144 3.616-2.080 5.728-5.632 2.176-3.648 2.176-7.872 0-4.384-2.176-8.128-2.112-3.616-5.728-5.728-3.744-2.176-8.128-2.176zM23.008 21.92l-0.512 0.896q-0.096 0.128-0.224 0.064l-8-3.808q-0.096-0.064-0.16-0.128-0.128-0.096-0.128-0.288l0.512-12.096q0-0.064 0.048-0.112t0.112-0.048h1.376q0.064 0 0.112 0.048t0.048 0.112l0.448 10.848 6.304 4.256q0.064 0.064 0.080 0.128t-0.016 0.128z";
const ICON_PATH_BACK = "M20 25L11 16L20 7";
const ICON_FONT_BACK = "";
const ICON_FONT_CLOSE = "";
const ICON_FONT_INFO = "";
const ICON_FONT_SUCCESS_NO_CIRCLE = "";
const ICON_FONT_WARN = "";
const ICON_FONT_SEARCH = "";
function useCurrentPageId() {
  {
    const { $pageInstance } = getCurrentInstance();
    return $pageInstance && getPageProxyId($pageInstance.proxy);
  }
}
function getCurrentPage() {
  const pages = getCurrentPages();
  const len = pages.length;
  if (len) {
    return pages[len - 1];
  }
}
function getCurrentPageMeta() {
  var _a, _b;
  const $page = (_b = (_a = getCurrentPage()) == null ? void 0 : _a.vm) == null ? void 0 : _b.$basePage;
  if ($page) {
    return $page.meta;
  }
}
function getCurrentPageId() {
  const meta = getCurrentPageMeta();
  if (meta) {
    return meta.id;
  }
  return -1;
}
function getCurrentPageVm() {
  var _a;
  const page = (_a = getCurrentPage()) == null ? void 0 : _a.vm;
  if (page) {
    return page.$vm;
  }
}
const PAGE_META_KEYS = ["navigationBar", "pullToRefresh"];
function initGlobalStyle() {
  return JSON.parse(JSON.stringify(__uniConfig.globalStyle || {}));
}
function initRouteMeta(pageMeta, id) {
  const globalStyle = initGlobalStyle();
  const res = extend({ id }, globalStyle, pageMeta);
  PAGE_META_KEYS.forEach((name) => {
    res[name] = extend({}, globalStyle[name], pageMeta[name]);
  });
  const { navigationBar } = res;
  navigationBar.titleText && navigationBar.titleImage && (navigationBar.titleText = "");
  return res;
}
function normalizePullToRefreshRpx(pullToRefresh) {
  if (pullToRefresh.offset) {
    pullToRefresh.offset = rpx2px(pullToRefresh.offset);
  }
  if (pullToRefresh.height) {
    pullToRefresh.height = rpx2px(pullToRefresh.height);
  }
  if (pullToRefresh.range) {
    pullToRefresh.range = rpx2px(pullToRefresh.range);
  }
  return pullToRefresh;
}
function initPageInternalInstance(openType, url, pageQuery, meta, eventChannel, themeMode) {
  const { id, route } = meta;
  const titleColor = normalizeStyles(
    meta.navigationBar,
    __uniConfig.themeConfig,
    themeMode
  ).titleColor;
  return {
    id,
    path: addLeadingSlash(route),
    route,
    fullPath: url,
    options: pageQuery,
    meta,
    openType,
    eventChannel,
    statusBarStyle: titleColor === "#ffffff" ? "light" : "dark"
  };
}
function getPageProxyId(proxy) {
  var _a, _b;
  return ((_a = proxy.$page) == null ? void 0 : _a.id) || ((_b = proxy.$basePage) == null ? void 0 : _b.id);
}
function invokeHook(vm, name, args) {
  if (isString(vm)) {
    args = name;
    name = vm;
    vm = getCurrentPageVm();
  } else if (typeof vm === "number") {
    const page = getCurrentPages().find(
      (page2) => get$pageByPage(page2).id === vm
    );
    if (page) {
      vm = page.$vm;
    } else {
      vm = getCurrentPageVm();
    }
  }
  if (!vm) {
    return;
  }
  const hooks = vm.$[name];
  if (name === ON_BACK_PRESS) {
    return hooks && invokeArrayFnsWithResults(hooks, args).some((ret) => ret === true);
  }
  return hooks && invokeArrayFns(hooks, args);
}
function getRealRoute(fromRoute, toRoute) {
  if (toRoute.indexOf("/") === 0) {
    return toRoute;
  }
  if (toRoute.indexOf("./") === 0) {
    return getRealRoute(fromRoute, toRoute.slice(2));
  }
  const toRouteArray = toRoute.split("/");
  const toRouteLength = toRouteArray.length;
  let i = 0;
  for (; i < toRouteLength && toRouteArray[i] === ".."; i++) {
  }
  toRouteArray.splice(0, i);
  toRoute = toRouteArray.join("/");
  const fromRouteArray = fromRoute.length > 0 ? fromRoute.split("/") : [];
  fromRouteArray.splice(fromRouteArray.length - i - 1, i + 1);
  return addLeadingSlash(fromRouteArray.concat(toRouteArray).join("/"));
}
function getRouteOptions(path, alias = false) {
  if (alias) {
    return __uniRoutes.find(
      (route) => route.path === path || route.alias === path
    );
  }
  return __uniRoutes.find((route) => route.path === path);
}
function getPageInstanceByChild(child) {
  var _a;
  let pageInstance = child;
  while (pageInstance && ((_a = pageInstance.type) == null ? void 0 : _a.name) !== "Page") {
    pageInstance = pageInstance.parent;
  }
  return pageInstance;
}
const DIALOG_TAG = "dialog";
const SYSTEM_DIALOG_TAG = "systemDialog";
function isDialogPageInstance(vm) {
  if (!vm)
    return false;
  return isNormalDialogPageInstance(vm) || isSystemDialogPageInstance(vm);
}
function isNormalDialogPageInstance(vm) {
  return vm.attrs["data-type"] === DIALOG_TAG;
}
function isSystemDialogPageInstance(vm) {
  return vm.attrs["data-type"] === SYSTEM_DIALOG_TAG;
}
const invokeOnCallback = (name, res) => UniServiceJSBridge.emit("api." + name, res);
let invokeViewMethodId = 1;
function publishViewMethodName(pageId) {
  return (pageId || getCurrentPageId()) + "." + INVOKE_VIEW_API;
}
const invokeViewMethod = (name, args, pageId, callback) => {
  const { subscribe, publishHandler } = UniServiceJSBridge;
  const id = callback ? invokeViewMethodId++ : 0;
  callback && subscribe(INVOKE_VIEW_API + "." + id, callback, true);
  publishHandler(publishViewMethodName(pageId), { id, name, args }, pageId);
};
const invokeViewMethodKeepAlive = (name, args, callback, pageId) => {
  const { subscribe, unsubscribe, publishHandler } = UniServiceJSBridge;
  const id = invokeViewMethodId++;
  const subscribeName = INVOKE_VIEW_API + "." + id;
  subscribe(subscribeName, callback);
  publishHandler(publishViewMethodName(pageId), { id, name, args }, pageId);
  return () => {
    unsubscribe(subscribeName);
  };
};
const ServiceJSBridge = /* @__PURE__ */ extend(
  /* @__PURE__ */ initBridge(
    "view"
    /* view 指的是 service 层订阅的是 view 层事件 */
  ),
  {
    invokeOnCallback,
    invokeViewMethod,
    invokeViewMethodKeepAlive
  }
);
function initAppVm(appVm2) {
  appVm2.$vm = appVm2;
  appVm2.$mpType = "app";
  const locale = ref(useI18n().getLocale());
  Object.defineProperty(appVm2, "$watchLocale", {
    configurable: true,
    value(callback) {
      const scope = appVm2.$.scope;
      return scope.run(
        () => (
          // 先更新翻译器语言，再让读取 $locale 的组件刷新，避免显示上一种语言。
          watch(locale, callback, { flush: "sync" })
        )
      );
    }
  });
  Object.defineProperty(appVm2, "$locale", {
    get() {
      return locale.value;
    },
    set(v) {
      locale.value = v;
    }
  });
}
function initPageVm(pageVm, page) {
  pageVm.route = page.route;
  pageVm.$vm = pageVm;
  {
    pageVm.$basePage = page;
  }
  pageVm.$mpType = "page";
  pageVm.$fontFamilySet = /* @__PURE__ */ new Set();
  if (page.meta.isTabBar) {
    pageVm.$.__isTabBar = true;
    pageVm.$.__isActive = true;
  }
}
function defineGlobalData(app, defaultGlobalData) {
  const options = app.$options || {};
  options.globalData = extend(options.globalData || {}, defaultGlobalData);
  Object.defineProperty(app, "globalData", {
    get() {
      return options.globalData;
    },
    set(newGlobalData) {
      options.globalData = newGlobalData;
    }
  });
}
function throttle(fn, wait) {
  let last = 0;
  let timeout;
  let waitCallback;
  const newFn = function(...arg) {
    const now = Date.now();
    clearTimeout(timeout);
    waitCallback = () => {
      waitCallback = null;
      last = now;
      fn.apply(this, arg);
    };
    if (now - last < wait) {
      timeout = setTimeout(waitCallback, wait - (now - last));
      return;
    }
    waitCallback();
  };
  newFn.cancel = function() {
    clearTimeout(timeout);
    waitCallback = null;
  };
  newFn.flush = function() {
    clearTimeout(timeout);
    waitCallback && waitCallback();
  };
  return newFn;
}
function useCustomEvent(ref2, emit2) {
  return (name, evt, detail) => {
    if (ref2.value) {
      emit2(name, normalizeCustomEvent(name, evt, ref2.value, detail || {}));
    }
  };
}
function normalizeCustomEvent(name, domEvt, el, detail) {
  const target = normalizeTarget(el);
  return {
    type: domEvt.__evName || detail.type || name,
    timeStamp: domEvt.timeStamp || 0,
    target,
    currentTarget: target,
    detail
  };
}
const passiveOptions$1 = /* @__PURE__ */ passive(true);
const states = [];
let userInteract = 0;
let inited = false;
const setUserAction = (userAction) => states.forEach((vm) => vm.userAction = userAction);
function addInteractListener(vm = { userAction: false }) {
  if (!inited) {
    const eventNames = [
      "touchstart",
      "touchmove",
      "touchend",
      "mousedown",
      "mouseup"
    ];
    eventNames.forEach((eventName) => {
      document.addEventListener(
        eventName,
        function() {
          !userInteract && setUserAction(true);
          userInteract++;
          setTimeout(() => {
            !--userInteract && setUserAction(false);
          }, 0);
        },
        passiveOptions$1
      );
    });
    inited = true;
  }
  states.push(vm);
}
function removeInteractListener(vm) {
  const index2 = states.indexOf(vm);
  if (index2 >= 0) {
    states.splice(index2, 1);
  }
}
function useUserAction() {
  const state = reactive({
    /**
     * 是否用户激活
     */
    userAction: false
  });
  onMounted(() => {
    addInteractListener(state);
  });
  onBeforeUnmount(() => {
    removeInteractListener(state);
  });
  return {
    state
  };
}
let resetTimer;
function iosHideKeyboard() {
}
const props$a = {
  cursorSpacing: {
    type: [Number, String],
    default: 0
  },
  showConfirmBar: {
    type: [Boolean, String],
    default: "auto"
  },
  adjustPosition: {
    type: [Boolean, String],
    default: true
  },
  autoBlur: {
    type: [Boolean, String],
    default: false
  }
};
const emit$1 = ["keyboardheightchange"];
function useKeyboard(props2, elRef, trigger) {
  function initKeyboard(el) {
    const isApple2 = computed(
      () => String(navigator.vendor).indexOf("Apple") === 0
    );
    el.addEventListener("focus", () => {
      clearTimeout(resetTimer);
      document.addEventListener("click", iosHideKeyboard, false);
    });
    const onKeyboardHide = () => {
      document.removeEventListener("click", iosHideKeyboard, false);
      if (isApple2.value) {
        document.documentElement.scrollTo(
          document.documentElement.scrollLeft,
          document.documentElement.scrollTop
        );
      }
    };
    el.addEventListener("blur", () => {
      if (isApple2.value) {
        el.blur();
      }
      onKeyboardHide();
    });
  }
  watch(
    () => elRef.value,
    (el) => el && initKeyboard(el)
  );
}
function useVaporFormField(props2, state) {
  const form = inject("UNI_FORM_CTX", null);
  if (!form)
    return;
  const initialValue = state.value;
  const getValue = () => state.value;
  const reset = () => {
    state.value = initialValue;
  };
  watch(
    () => props2.name,
    (name, oldName) => {
      if (oldName)
        form.unregisterField(oldName);
      if (name)
        form.registerField({ name, getValue, reset });
    },
    { immediate: true, flush: "sync" }
  );
  onBeforeUnmount(() => {
    if (props2.name)
      form.unregisterField(props2.name);
  });
}
function getSelectedTextRange(_, resolve) {
  const activeElement = document.activeElement;
  if (!activeElement) {
    return resolve({});
  }
  const data = {};
  if (["input", "textarea"].includes(activeElement.tagName.toLowerCase())) {
    data.start = activeElement.selectionStart;
    data.end = activeElement.selectionEnd;
  }
  resolve(data);
}
const UniViewJSBridgeSubscribe = function() {
  registerViewMethod(
    getCurrentPageId(),
    "getSelectedTextRange",
    getSelectedTextRange
  );
};
function getValueString(value, type, maxlength) {
  if (type === "number" && isNaN(Number(value))) {
    value = "";
  }
  const valueStr = value === null || value === void 0 ? "" : String(value);
  if (maxlength == void 0 || maxlength < 0) {
    return valueStr;
  }
  return valueStr.slice(0, maxlength);
}
const INPUT_MODES = [
  "none",
  "text",
  "decimal",
  "numeric",
  "tel",
  "search",
  "email",
  "url"
];
const props$9 = /* @__PURE__ */ extend(
  {},
  {
    name: {
      type: String,
      default: ""
    },
    modelValue: {
      type: [String, Number]
    },
    modelModifiers: {
      type: Object
    },
    value: {
      type: [String, Number]
    },
    disabled: {
      type: [Boolean, String],
      default: false
    },
    /**
     * 已废弃属性，用于历史兼容
     */
    autoFocus: {
      type: [Boolean, String],
      default: false
    },
    focus: {
      type: [Boolean, String],
      default: false
    },
    cursor: {
      type: [Number, String],
      default: -1
    },
    selectionStart: {
      type: [Number, String],
      default: -1
    },
    selectionEnd: {
      type: [Number, String],
      default: -1
    },
    type: {
      type: String,
      default: "text"
    },
    password: {
      type: [Boolean, String],
      default: false
    },
    placeholder: {
      type: String,
      default: ""
    },
    placeholderStyle: {
      type: String,
      default: ""
    },
    placeholderClass: {
      type: String,
      default: ""
    },
    maxlength: {
      type: [Number, String],
      default: Infinity
    },
    confirmType: {
      type: String,
      default: "done"
    },
    confirmHold: {
      type: Boolean,
      default: false
    },
    ignoreCompositionEvent: {
      type: Boolean,
      default: true
    },
    step: {
      type: String,
      default: "0.000000000000000001"
    },
    inputmode: {
      type: String,
      default: void 0,
      validator: (value) => !!~INPUT_MODES.indexOf(value)
    },
    cursorColor: {
      type: String,
      default: ""
    }
  },
  props$a
);
const emit = [
  "input",
  "focus",
  "blur",
  "update:value",
  "update:modelValue",
  "update:focus",
  "compositionstart",
  "compositionupdate",
  "compositionend",
  ...emit$1
];
function useBase(props2, rootRef, emit2) {
  const fieldRef = ref(null);
  const trigger = useCustomEvent(rootRef, emit2);
  const selectionStart = computed(() => {
    const selectionStart2 = Number(props2.selectionStart);
    return isNaN(selectionStart2) ? -1 : selectionStart2;
  });
  const selectionEnd = computed(() => {
    const selectionEnd2 = Number(props2.selectionEnd);
    return isNaN(selectionEnd2) ? -1 : selectionEnd2;
  });
  const cursor = computed(() => {
    const cursor2 = Number(props2.cursor);
    return isNaN(cursor2) ? -1 : cursor2;
  });
  const maxlength = computed(() => {
    var maxlength2 = Number(props2.maxlength);
    {
      return isNaN(maxlength2) || maxlength2 < 0 ? Infinity : Math.floor(maxlength2);
    }
  });
  let value = "";
  {
    const modelValueString = getValueString(
      props2.modelValue,
      props2.type,
      maxlength.value
    );
    const valueString = getValueString(props2.value, props2.type, maxlength.value);
    value = props2.modelValue !== void 0 ? modelValueString !== null && modelValueString !== void 0 ? modelValueString : valueString : valueString;
  }
  const state = reactive({
    value,
    valueOrigin: value,
    maxlength,
    focus: props2.focus,
    composing: false,
    selectionStart,
    selectionEnd,
    cursor
  });
  watch(
    () => state.focus,
    (val) => emit2("update:focus", val)
  );
  watch(
    () => state.maxlength,
    (val) => {
      if (val >= 0) {
        state.value = state.value.slice(0, val);
      }
    },
    {
      immediate: true
    }
  );
  return {
    fieldRef,
    state,
    trigger
  };
}
function useValueSync(props2, state, emit2, trigger, fieldRef) {
  let valueChangeFn = null;
  {
    valueChangeFn = throttle((val) => {
      state.value = getValueString(val, props2.type, state.maxlength);
    }, 100);
  }
  watch(() => props2.modelValue, valueChangeFn);
  watch(() => props2.value, valueChangeFn);
  const isLazyModel = () => {
    var _a;
    return ((_a = props2.modelModifiers) == null ? void 0 : _a.lazy) === true;
  };
  const triggerInputFn = throttle((event, detail) => {
    valueChangeFn.cancel();
    if (!isLazyModel()) {
      emit2("update:modelValue", detail.value);
    }
    emit2("update:value", detail.value);
    trigger("input", event, detail);
  }, 100);
  const triggerInput = (event, detail, force) => {
    valueChangeFn.cancel();
    detail.value;
    triggerInputFn(event, detail);
    if (force) {
      triggerInputFn.flush();
    }
  };
  const commitModelValue = () => {
    if (state.composing || !isLazyModel())
      return;
    const field = fieldRef.value;
    if (!field)
      return;
    triggerInputFn.flush();
    const value = getValueString(field.value, props2.type, state.maxlength);
    state.value = value;
    emit2("update:modelValue", value);
  };
  onBeforeMount(() => {
    valueChangeFn.cancel();
    triggerInputFn.cancel();
  });
  return { triggerInput, commitModelValue };
}
function useAutoFocus(props2, fieldRef) {
  useUserAction();
  const needFocus = computed(() => props2.autoFocus || props2.focus);
  function focus() {
    if (!needFocus.value) {
      return;
    }
    const field = fieldRef.value;
    if (!field || false) {
      setTimeout(focus, 100);
      return;
    }
    {
      field.focus();
    }
  }
  function blur() {
    const field = fieldRef.value;
    if (field) {
      field.blur();
    }
  }
  watch(
    () => props2.focus,
    (value) => {
      if (value) {
        focus();
      } else {
        blur();
      }
    }
  );
  onMounted(() => {
    if (needFocus.value) {
      nextTick(focus);
    }
  });
}
function useEvent(fieldRef, state, props2, trigger, { triggerInput, commitModelValue }, beforeInput) {
  function checkSelection() {
    const field = fieldRef.value;
    if (field && state.focus && state.selectionStart > -1 && state.selectionEnd > -1 && typeof field.selectionStart === "number") {
      field.selectionStart = state.selectionStart;
      field.selectionEnd = state.selectionEnd;
    }
  }
  function checkCursor() {
    const field = fieldRef.value;
    if (field && state.focus && state.selectionStart < 0 && state.selectionEnd < 0 && state.cursor > -1 && typeof field.selectionStart === "number") {
      field.selectionEnd = field.selectionStart = state.cursor;
    }
  }
  function getFieldSelectionEnd(field) {
    if (field.type === "number") {
      return null;
    } else {
      return field.selectionEnd;
    }
  }
  function initField() {
    const field = fieldRef.value;
    if (!field)
      return;
    const onFocus = function(event) {
      state.focus = true;
      trigger("focus", event, {
        value: state.value
      });
      checkSelection();
      checkCursor();
    };
    const onInput = function(event, force) {
      event.stopPropagation();
      if (isFunction(beforeInput) && beforeInput(event, state) === false) {
        return;
      }
      state.value = field.value;
      if (!state.composing || !props2.ignoreCompositionEvent) {
        triggerInput(
          event,
          {
            value: field.value,
            cursor: getFieldSelectionEnd(field)
          },
          force
        );
      }
    };
    const onBlur = function(event) {
      if (state.composing) {
        state.composing = false;
        onInput(event, true);
      }
      state.focus = false;
      trigger("blur", event, {
        value: state.value,
        cursor: getFieldSelectionEnd(event.target)
      });
    };
    field.addEventListener("change", commitModelValue, true);
    field.addEventListener("change", (event) => event.stopPropagation());
    field.addEventListener("focus", onFocus);
    field.addEventListener("blur", onBlur);
    field.addEventListener("input", onInput);
    field.addEventListener("compositionstart", (event) => {
      event.stopPropagation();
      state.composing = true;
      _onComposition(event);
    });
    field.addEventListener("compositionend", (event) => {
      event.stopPropagation();
      if (state.composing) {
        state.composing = false;
        onInput(event);
      }
      _onComposition(event);
    });
    field.addEventListener("compositionupdate", _onComposition);
    function _onComposition(event) {
      if (!props2.ignoreCompositionEvent) {
        trigger(event.type, event, {
          value: event.data
        });
      }
    }
  }
  watch([() => state.selectionStart, () => state.selectionEnd], checkSelection);
  watch(() => state.cursor, checkCursor);
  watch(() => fieldRef.value, initField);
}
function useField(props2, rootRef, emit2, beforeInput) {
  UniViewJSBridgeSubscribe();
  const { fieldRef, state, trigger } = useBase(props2, rootRef, emit2);
  const valueSync = useValueSync(props2, state, emit2, trigger, fieldRef);
  useAutoFocus(props2, fieldRef);
  useKeyboard(props2, fieldRef);
  useVaporFormField(props2, state);
  useEvent(fieldRef, state, props2, trigger, valueSync, beforeInput);
  const fixDisabledColor = false;
  return {
    fieldRef,
    state,
    fixDisabledColor,
    trigger
  };
}
once(() => {
});
const props$8 = /* @__PURE__ */ extend({}, props$9, {
  placeholderClass: {
    type: String,
    default: "input-placeholder"
  },
  textContentType: {
    type: String,
    default: ""
  }
});
function isPaste(event) {
  return event.inputType === "insertFromPaste";
}
function useCache(props2, type) {
  if (type.value === "number") {
    const value = typeof props2.modelValue === "undefined" ? props2.value : props2.modelValue;
    const cache = ref(
      typeof value !== "undefined" && value !== null ? value.toLocaleString() : ""
    );
    watch(
      () => props2.modelValue,
      (value2) => {
        cache.value = typeof value2 !== "undefined" && value2 !== null ? value2.toLocaleString() : "";
      }
    );
    watch(
      () => props2.value,
      (value2) => {
        cache.value = typeof value2 !== "undefined" && value2 !== null ? value2.toLocaleString() : "";
      }
    );
    return cache;
  } else {
    return ref("");
  }
}
const emits$2 = ["confirm", ...emit];
function useInput(props2, { emit: emit2, expose }) {
  const INPUT_TYPES = [
    "text",
    "number",
    "idcard",
    "digit",
    "password",
    "tel",
    "search",
    "email"
  ];
  const AUTOCOMPLETES = ["off", "one-time-code"];
  const type = computed(() => {
    let type2 = "";
    switch (props2.type) {
      case "text":
        type2 = "text";
        if (props2.confirmType === "search") {
          type2 = "search";
        }
        break;
      case "idcard":
        type2 = "text";
        break;
      case "digit":
        type2 = "number";
        break;
      case "none":
        type2 = "text";
        break;
      default:
        type2 = INPUT_TYPES.includes(props2.type) ? props2.type : "text";
        break;
    }
    return props2.password ? "password" : type2;
  });
  const autocomplete = computed(() => {
    const camelizeIndex = AUTOCOMPLETES.indexOf(props2.textContentType);
    const kebabCaseIndex = AUTOCOMPLETES.indexOf(
      hyphenate(props2.textContentType)
    );
    const index2 = camelizeIndex !== -1 ? camelizeIndex : kebabCaseIndex !== -1 ? kebabCaseIndex : 0;
    return AUTOCOMPLETES[index2];
  });
  const inputmode = computed(() => {
    if (props2.inputmode !== void 0) {
      return props2.inputmode;
    }
    if (INPUT_MODES.includes(props2.type)) {
      return props2.type;
    }
    let inputmodeMap = {};
    {
      inputmodeMap = {
        number: "numeric",
        digit: "decimal",
        idcard: "text"
      };
    }
    return inputmodeMap[props2.type];
  });
  let cache = useCache(props2, type);
  const rootRef = ref(null);
  const { fieldRef, state, fixDisabledColor, trigger } = useField(
    props2,
    rootRef,
    emit2,
    (event, state2) => {
      {
        return;
      }
    }
  );
  watch(
    () => state.value,
    (value) => {
      if (props2.type === "number" && !(cache.value === "-" && value === "")) {
        cache.value = value.toString();
      }
    }
  );
  watch(
    () => props2.maxlength,
    (length) => {
      length = parseInt(length, 10);
      if (!(length >= 0)) {
        return;
      }
      const realValue = state.value.slice(0, length);
      realValue !== state.value && (state.value = realValue);
    }
  );
  const NUMBER_TYPES = ["number", "digit"];
  const step = computed(
    () => NUMBER_TYPES.includes(props2.type) ? props2.step : ""
  );
  function onKeyUpEnter(event) {
    if (event.key !== "Enter") {
      return;
    }
    const input = event.target;
    event.stopPropagation();
    trigger("confirm", event, {
      value: input.value
    });
    !props2.confirmHold && input.blur();
  }
  expose({
    $triggerInput: (detail) => {
      emit2("update:modelValue", detail.value);
      emit2("update:value", detail.value);
      state.value = detail.value;
    }
  });
  function onInput(event) {
    const value = event.target.value.toString();
    if (type.value === "number" && state.maxlength > 0 && value.length > state.maxlength) {
      if (isPaste(event)) {
        state.value = value.slice(0, state.maxlength);
      }
      return;
    }
    if (value.length === 0 && event.inputType === "insertText" && event.data === ".") {
      return;
    }
    state.value = value;
  }
  return {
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
    onInput
  };
}
const cacheMap = /* @__PURE__ */ new WeakMap();
function createVNodeCache(key) {
  const i = getCurrentInstance();
  if (i) {
    if (!cacheMap.has(i))
      cacheMap.set(i, {});
    const caches = cacheMap.get(i);
    return caches[key] || (caches[key] = []);
  } else {
    return [];
  }
}
function normalizeVNode(value, flag = 1) {
  let create = createVNode;
  let isBlock = false;
  if (typeof value === "function") {
    isBlock = true;
    openBlock();
    create = createBlock;
    value = value();
  }
  return isVNode(value) ? isBlock ? createBlock(cloneIfMounted(value)) : cloneIfMounted(value) : Array.isArray(value) ? isBlock ? createElementBlock(
    Fragment,
    null,
    value.map((n) => normalizeVNode(() => n)),
    -2
  ) : createElementVNode(Fragment, null, value.slice()) : value == null || typeof value === "boolean" ? create(Comment) : create(Text, null, String(value), flag);
}
function cloneIfMounted(child) {
  return child.el === null && child.patchFlag !== -1 || // @ts-ignore
  child.memo ? child : cloneVNode(child);
}
const defineComponent = defineComponent$2;
defineComponent(
  (props2, {
    slots
  }) => {
    const defaultSlot = slots.default;
    return () => (openBlock(true), createElementBlock(
      Fragment,
      null,
      renderList(props2.in, (item, key, index2) => {
        const result = defaultSlot(item, key, index2);
        return Array.isArray(result) ? result.length === 1 ? result[0] : normalizeVNode(result) : result;
      }),
      128
    ));
  },
  { props: ["in"] }
);
const vaporProps$1 = /* @__PURE__ */ extend({}, props$8, {
  placeholderClass: String,
  placeholderStyle: String
});
const Input = /* @__PURE__ */ defineBuiltInComponent({
  name: "Input",
  props: vaporProps$1,
  externalClasses: ["placeholder-class"],
  inheritAttrs: false,
  // 原生 change 由 useField 拦截，避免在原生根节点上额外调用组件监听器。
  emits: ["change", ...emits$2],
  rootElement: {
    name: "uni-input",
    class: UniInputElement
  },
  setup(props2, context) {
    const { rootRef, fieldRef, state, fixDisabledColor, type, autocomplete, inputmode, cache, step, onKeyUpEnter, onInput } = useInput(props2, context);
    const wrapped = !!(props2.placeholderClass || props2.placeholderStyle);
    const showPlaceholder = computed(() => !!props2.placeholder && !state.value.length && cache.value !== "-" && !cache.value.includes("."));
    const readonly = computed(() => !!props2.disabled && fixDisabledColor);
    const isSearch = computed(() => props2.confirmType === "search");
    withModifiers(onInput, ["stop"]);
    if (fixDisabledColor) {
      watch(readonly, (disabled) => {
        var _a;
        if (disabled)
          (_a = fieldRef.value) == null ? void 0 : _a.blur();
      }, { flush: "post" });
    }
    const nativeAttrs = computed(() => {
      const attrs = extend({}, context.attrs);
      const protectedAttrs = {
        disabled: !!props2.disabled,
        form: isSearch.value,
        readonly: readonly.value,
        tabindex: readonly.value
      };
      for (const [key, value] of Object.entries(attrs)) {
        const name = key.replace(/^[.^]/, "").toLowerCase();
        if (!hasOwn(protectedAttrs, name))
          continue;
        delete attrs[key];
        if (!protectedAttrs[name] && !(name === "form" && key.startsWith("."))) {
          attrs[name] = value;
        }
      }
      if (props2.cursorColor) {
        const style = normalizeStyle([attrs.style]);
        delete style["caret-color"];
        style.caretColor = props2.cursorColor;
        attrs.style = style;
      }
      return attrs;
    });
    const serverValue = { value: state.value };
    function renderField() {
      const field = (openBlock(), createBlock("input", mergeProps({
        "uni-input": wrapped ? void 0 : "",
        "uni-view": wrapped ? void 0 : "",
        "uni-disabled": !wrapped && props2.disabled ? "" : void 0,
        ref: fieldRef
      }, serverValue, {
        class: "uni-input-input",
        style: wrapped && props2.cursorColor ? { caretColor: props2.cursorColor } : void 0,
        placeholder: wrapped ? void 0 : props2.placeholder,
        form: isSearch.value ? "" : void 0,
        disabled: !!props2.disabled && !readonly.value,
        readonly: readonly.value,
        tabindex: readonly.value ? -1 : void 0,
        type: type.value,
        maxlength: state.maxlength,
        step: step.value,
        enterkeyhint: readonly.value ? void 0 : props2.confirmType,
        pattern: !readonly.value && props2.type === "number" ? "[0-9]*" : void 0,
        autocomplete: readonly.value ? void 0 : autocomplete.value,
        inputmode: inputmode.value
      }, wrapped ? {} : nativeAttrs.value), null, 16));
      return field;
    }
    function renderPlaceholder() {
      return openBlock(), createBlock("div", {
        style: props2.placeholderStyle,
        class: ["uni-input-placeholder", props2.placeholderClass]
      }, [normalizeVNode(() => props2.placeholder)]);
    }
    function renderWrapper() {
      const placeholder = showPlaceholder.value ? renderPlaceholder() : null;
      return openBlock(), createBlock("div", mergeProps({
        "uni-input": "",
        "uni-view": "",
        "uni-disabled": props2.disabled ? "" : void 0
      }, context.attrs), [normalizeVNode(() => renderField()), normalizeVNode(() => placeholder)], 16);
    }
    const root = wrapped ? renderWrapper() : renderField();
    return root;
  }
});
const resizeSensorProps = {
  initial: {
    type: Boolean,
    default: false
  }
};
function useResizeSensor(props2, emit2) {
  const rootRef = ref(null);
  const reset = useResizeSensorReset(rootRef);
  const update = useResizeSensorUpdate(rootRef, emit2, reset);
  useResizeSensorLifecycle(rootRef, props2, update, reset);
  return { rootRef, update };
}
function useResizeSensorUpdate(rootRef, emit2, reset) {
  const size = reactive({ width: -1, height: -1 });
  watch(
    () => extend({}, size),
    (value) => emit2("resize", value)
  );
  return () => {
    const rootEl = rootRef.value;
    if (!rootEl)
      return;
    const rect = rootEl.getBoundingClientRect();
    size.width = rect.width;
    size.height = rect.height;
    reset();
  };
}
function useResizeSensorReset(rootRef) {
  return () => {
    const { firstElementChild, lastElementChild } = rootRef.value;
    firstElementChild.scrollLeft = 1e5;
    firstElementChild.scrollTop = 1e5;
    lastElementChild.scrollLeft = 1e5;
    lastElementChild.scrollTop = 1e5;
  };
}
function useResizeSensorLifecycle(rootRef, props2, update, reset) {
  onActivated(reset);
  onMounted(() => {
    if (props2.initial) {
      nextTick(update);
    }
    const rootEl = rootRef.value;
    if (rootEl.offsetParent !== rootEl.parentElement) {
      rootEl.parentElement.style.position = "relative";
    }
    if (!("AnimationEvent" in window)) {
      reset();
    }
  });
}
const ResizeSensor = /* @__PURE__ */ defineBuiltInComponent({
  name: "ResizeSensor",
  props: resizeSensorProps,
  emits: ["resize"],
  render() {
    return this.root;
  },
  setup(props2, { emit: emit2 }) {
    const { rootRef, update } = useResizeSensor(props2, emit2);
    const root = (() => {
      const _cache = createVNodeCache("d8f4f8be");
      return openBlock(), createBlock("div", {
        "uni-resize-sensor": "",
        ref: rootRef
      }, [..._cache[0] || (_cache[0] = [createVNode("div", null, [createVNode("div")], -1), createVNode("div", null, [createVNode("div")], -1)])], 512);
    })();
    return { root };
  }
});
class UniTextareaElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    const el = value;
    return this === UniTextareaElement && (el == null ? void 0 : el.nodeType) === 1 && el.hasAttribute("uni-textarea") && (el.localName === "textarea" || value instanceof UniViewElement) || Function.prototype[Symbol.hasInstance].call(this, value);
  }
  focus(options) {
    var _a;
    (_a = this.querySelector("textarea")) == null ? void 0 : _a.focus(options);
  }
}
const props$7 = /* @__PURE__ */ extend({}, props$9, {
  placeholderClass: {
    type: String,
    default: "input-placeholder"
  },
  autoHeight: {
    type: [Boolean, String],
    default: false
  },
  confirmType: {
    type: String,
    default: "return",
    validator(val) {
      return ConfirmTypes.concat("return").includes(val);
    }
  }
});
let fixMargin = false;
const ConfirmTypes = ["done", "go", "next", "search", "send"];
function setFixMargin() {
  fixMargin = false;
}
const emits$1 = ["confirm", "change", "linechange", ...emit];
function useTextarea(props2, { emit: emit2, expose }) {
  const rootRef = ref(null);
  const wrapperRef = ref(null);
  const { fieldRef, state, fixDisabledColor, trigger } = useField(
    props2,
    rootRef,
    emit2
  );
  const valueCompute = computed(() => state.value.split(LINEFEED));
  const isDone = computed(() => ConfirmTypes.includes(props2.confirmType));
  const heightRef = ref(0);
  const lineRef = ref(null);
  watch(
    () => heightRef.value,
    (height) => {
      const el = rootRef.value;
      const lineEl = lineRef.value;
      const wrapper = wrapperRef.value;
      if (!height || !el || !lineEl || !wrapper)
        return;
      let lineHeight = parseFloat(getComputedStyle(el).lineHeight);
      if (isNaN(lineHeight)) {
        lineHeight = lineEl.offsetHeight;
      }
      var lineCount = Math.round(height / lineHeight);
      trigger("linechange", {}, {
        height,
        heightRpx: 750 / window.innerWidth * height,
        lineCount
      });
      if (props2.autoHeight) {
        wrapper.style.height = height + "px";
      }
    }
  );
  watch(
    () => props2.autoHeight,
    (autoHeight) => {
      const wrapper = wrapperRef.value;
      if (!wrapper)
        return;
      if (autoHeight) {
        wrapper.style.height = heightRef.value + "px";
      } else {
        wrapper.style.height = "";
      }
    }
  );
  function onResize2({ height }) {
    heightRef.value = height;
  }
  function onChange(event) {
    {
      trigger("change", event, {
        value: state.value
      });
    }
  }
  function confirm(event) {
    trigger("confirm", event, {
      value: state.value
    });
  }
  function onKeyDownEnter(event) {
    if (event.key !== "Enter") {
      return;
    }
    if (isDone.value) {
      event.preventDefault();
    }
  }
  function onKeyUpEnter(event) {
    if (event.key !== "Enter") {
      return;
    }
    if (isDone.value) {
      confirm(event);
      const textarea = event.target;
      !props2.confirmHold && textarea.blur();
    }
  }
  {
    onMounted(setFixMargin);
  }
  expose({
    $triggerInput: (detail) => {
      emit2("update:modelValue", detail.value);
      emit2("update:value", detail.value);
      state.value = detail.value;
    }
  });
  return {
    rootRef,
    wrapperRef,
    fieldRef,
    state,
    fixDisabledColor,
    valueCompute,
    lineRef,
    onResize: onResize2,
    onChange,
    onKeyDownEnter,
    onKeyUpEnter
  };
}
const linechangeListener = Function;
const vaporProps = /* @__PURE__ */ extend({}, props$7, {
  placeholderClass: String,
  placeholderStyle: String,
  // 监听器同时作为 prop 读取，按需保留行数测量层。
  onLinechange: linechangeListener,
  onLinechangeOnce: linechangeListener
});
const indexVapor$7 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Textarea",
  props: vaporProps,
  emits: emits$1,
  externalClasses: ["placeholder-class"],
  inheritAttrs: false,
  rootElement: {
    name: "uni-textarea",
    class: UniTextareaElement
  },
  render() {
    return this.renderRoot();
  },
  setup(props2, context) {
    const { rootRef, wrapperRef: heightTargetRef, fieldRef, state, fixDisabledColor, valueCompute, lineRef, onResize: onResize2, onChange, onKeyDownEnter, onKeyUpEnter } = useTextarea(props2, context);
    const customPlaceholder = !!(props2.placeholderClass || props2.placeholderStyle);
    const measure = !!(props2.autoHeight || props2.onLinechange || props2.onLinechangeOnce);
    const wrapped = customPlaceholder || measure;
    const showPlaceholder = computed(() => !!props2.placeholder && !state.value.length);
    const readonly = computed(() => !!props2.disabled && fixDisabledColor);
    const isSearch = computed(() => props2.confirmType === "search");
    if (fixDisabledColor) {
      watch(readonly, (disabled) => {
        var _a;
        if (disabled)
          (_a = fieldRef.value) == null ? void 0 : _a.blur();
      }, { flush: "post" });
    }
    const nativeAttrs = computed(() => {
      const attrs = extend({}, context.attrs);
      const protectedAttrs = {
        disabled: !!props2.disabled,
        form: isSearch.value,
        readonly: readonly.value,
        tabindex: readonly.value
      };
      for (const [key, value] of Object.entries(attrs)) {
        const name = key.replace(/^[.^]/, "").toLowerCase();
        if (!hasOwn(protectedAttrs, name))
          continue;
        delete attrs[key];
        if (!protectedAttrs[name] && !(name === "form" && key.startsWith("."))) {
          attrs[name] = value;
        }
      }
      if (props2.cursorColor) {
        const style = normalizeStyle([attrs.style]);
        delete style["caret-color"];
        style.caretColor = props2.cursorColor;
        attrs.style = style;
      }
      return attrs;
    });
    function renderField() {
      const field = (openBlock(), createBlock("textarea", mergeProps({
        "uni-textarea": wrapped ? void 0 : "",
        "uni-view": wrapped ? void 0 : "",
        "uni-disabled": !wrapped && props2.disabled ? "" : void 0,
        ref: fieldRef,
        class: {
          "uni-textarea-textarea": true,
          "uni-textarea-textarea-fix-margin": fixMargin
        },
        style: wrapped ? {
          overflowY: measure && props2.autoHeight ? "hidden" : "auto",
          caretColor: props2.cursorColor || void 0
        } : void 0,
        placeholder: customPlaceholder ? void 0 : props2.placeholder,
        form: isSearch.value ? "" : void 0,
        disabled: !!props2.disabled && !readonly.value,
        readonly: readonly.value,
        tabindex: readonly.value ? -1 : void 0,
        maxlength: state.maxlength,
        enterkeyhint: readonly.value ? void 0 : props2.confirmType,
        inputmode: props2.inputmode
      }, wrapped ? {} : nativeAttrs.value), [normalizeVNode(() => state.value)], 16));
      return field;
    }
    function renderPlaceholder() {
      return openBlock(), createBlock("div", {
        style: props2.placeholderStyle,
        class: ["uni-textarea-placeholder", props2.placeholderClass]
      }, [normalizeVNode(() => props2.placeholder)]);
    }
    function renderLine() {
      return openBlock(), createBlock("div", {
        ref: lineRef,
        class: "uni-textarea-line"
      }, " ", 512);
    }
    function measureLine(value) {
      return value.trim() ? value : ".";
    }
    function renderCompute() {
      const compute = (openBlock(), createBlock("div", { class: {
        "uni-textarea-compute": true,
        "uni-textarea-compute-auto-height": props2.autoHeight
      } }, [normalizeVNode(() => valueCompute.value.map((item) => (openBlock(), createBlock("div", null, [normalizeVNode(() => measureLine(item))])))), normalizeVNode(() => (openBlock(), createBlock(ResizeSensor, { initial: true })))]));
      return compute;
    }
    function renderWrapper() {
      const attrs = () => extend({
        "uni-textarea": "",
        "uni-view": "",
        "uni-disabled": props2.disabled ? "" : void 0,
        "auto-height": measure ? props2.autoHeight : void 0
      }, context.attrs);
      const children = [renderField()];
      if (measure)
        children.push(renderLine(), renderCompute());
      if (customPlaceholder) {
        children.push(showPlaceholder.value ? renderPlaceholder() : null);
      }
      return h("div", attrs(), children);
    }
    return { renderRoot: () => wrapped ? renderWrapper() : renderField() };
  }
});
function normalizeEvent(vm, id) {
  if (!id) {
    id = vm.id;
  }
  if (!id) {
    return;
  }
  return vm.$options.name.toLowerCase() + "." + id;
}
function addSubscribe(name, callback, pageId) {
  if (!name) {
    return;
  }
  registerViewMethod(
    pageId || getCurrentPageId(),
    name,
    ({ type, data }, resolve) => {
      callback(type, data, resolve);
    }
  );
}
function removeSubscribe(name, pageId) {
  if (!name) {
    return;
  }
  unregisterViewMethod(pageId || getCurrentPageId(), name);
}
function useSubscribe(callback, name, multiple, pageId) {
  const instance = getCurrentInstance();
  const vm = instance.proxy;
  pageId = pageId == null ? useCurrentPageId() : pageId;
  onMounted(() => {
    addSubscribe(name || normalizeEvent(vm), callback, pageId);
    {
      watch(
        () => vm.id,
        (value, oldValue) => {
          addSubscribe(normalizeEvent(vm, value), callback, pageId);
          removeSubscribe(oldValue && normalizeEvent(vm, oldValue));
        }
      );
    }
  });
  onBeforeUnmount(() => {
    removeSubscribe(name || normalizeEvent(vm), pageId);
  });
}
function useOn(name, callback) {
  onMounted(() => UniViewJSBridge.on(name, callback));
  onBeforeUnmount(() => UniViewJSBridge.off(name));
}
let index$6 = 0;
function useContextInfo(_id) {
  const page = useCurrentPageId();
  const instance = getCurrentInstance();
  const vm = instance.proxy;
  const type = vm.$options.name.toLowerCase();
  const id = vm.id || `context${index$6++}`;
  onMounted(() => {
    const el = vm.$el;
    el.__uniContextInfo = {
      id,
      type,
      page
    };
  });
  return `${type}.${id}`;
}
const registrations = /* @__PURE__ */ new WeakMap();
const controllers = /* @__PURE__ */ new WeakMap();
function registerScrollViewContext(root, controller) {
  var _a;
  const previous = (_a = registrations.get(root)) == null ? void 0 : _a.context;
  if (previous)
    controllers.delete(previous);
  const registration = { controller };
  registrations.set(root, registration);
  return () => {
    if (registration.context)
      controllers.delete(registration.context);
    if (registrations.get(root) === registration)
      registrations.delete(root);
  };
}
function entries(obj) {
  return Object.keys(obj).map((key) => [key, obj[key]]);
}
const DEFAULT_EXCLUDE_KEYS = ["class", "style"];
const LISTENER_PREFIX = /^on[A-Z]+/;
const useAttrs = (params = {}) => {
  const { excludeListeners = false, excludeKeys = [] } = params;
  const instance = getCurrentInstance();
  const attrs = shallowRef({});
  const listeners = shallowRef({});
  const excludeAttrs = shallowRef({});
  const allExcludeKeys = excludeKeys.concat(DEFAULT_EXCLUDE_KEYS);
  if (!instance.vapor) {
    instance.attrs = reactive(instance.attrs);
  }
  watchEffect(() => {
    const res = entries(instance.attrs).reduce(
      (acc, [key, val]) => {
        if (allExcludeKeys.includes(key)) {
          acc.exclude[key] = val;
        } else if (LISTENER_PREFIX.test(key)) {
          if (!excludeListeners) {
            acc.attrs[key] = val;
          }
          acc.listeners[key] = val;
        } else {
          acc.attrs[key] = val;
        }
        return acc;
      },
      {
        exclude: {},
        attrs: {},
        listeners: {}
      }
    );
    attrs.value = res.attrs;
    listeners.value = res.listeners;
    excludeAttrs.value = res.exclude;
  });
  return { $attrs: attrs, $listeners: listeners, $excludeAttrs: excludeAttrs };
};
let UniCustomEvent$1 = class UniCustomEvent extends CustomEvent {
};
const pageMetaKey = PolySymbol(process.env.NODE_ENV !== "production" ? "UniPageMeta" : "upm");
function usePageMeta() {
  return inject(pageMetaKey);
}
function providePageMeta(id) {
  const pageMeta = initPageMeta(id);
  provide(pageMetaKey, pageMeta);
  return pageMeta;
}
function usePageRoute() {
  if (__UNI_FEATURE_PAGES__) {
    return useRoute();
  }
  const url = location.href;
  const searchPos = url.indexOf("?");
  const hashPos = url.indexOf("#", searchPos > -1 ? searchPos : 0);
  let query = {};
  if (searchPos > -1) {
    query = parseQuery(
      url.slice(searchPos + 1, hashPos > -1 ? hashPos : url.length)
    );
  }
  const { meta } = __uniRoutes[0];
  const path = addLeadingSlash(meta.route);
  return {
    meta,
    query,
    path,
    matched: [{ path }]
  };
}
function initPageMeta(id) {
  if (__UNI_FEATURE_PAGES__) {
    return reactive(
      normalizePageMeta(
        JSON.parse(
          JSON.stringify(
            initRouteMeta(
              useRoute().meta,
              id
            )
          )
        )
      )
    );
  }
  return reactive(
    normalizePageMeta(
      JSON.parse(JSON.stringify(initRouteMeta(__uniRoutes[0].meta, id)))
    )
  );
}
function normalizePageMeta(pageMeta) {
  if (__UNI_FEATURE_PULL_DOWN_REFRESH__) {
    const { enablePullDownRefresh, navigationBar } = pageMeta;
    {
      const pullToRefresh = normalizePullToRefreshRpx(
        extend(
          {
            support: true,
            color: "#2BD009",
            style: "circle",
            height: 70,
            range: 150,
            offset: 0
          },
          pageMeta.pullToRefresh
        )
      );
      const { type, style } = navigationBar;
      if (style !== "custom" && type !== "transparent") {
        pullToRefresh.offset += NAVBAR_HEIGHT + 0;
      }
      pageMeta.pullToRefresh = pullToRefresh;
    }
  }
  if (__UNI_FEATURE_NAVIGATIONBAR__ || __UNI_FEATURE_I18N_LOCALE__) {
    const { navigationBar } = pageMeta;
    const { titleSize, titleColor, backgroundColor } = navigationBar;
    navigationBar.titleText = navigationBar.titleText || "";
    navigationBar.type = navigationBar.type || "default";
    navigationBar.titleSize = titleSize || "16px";
    navigationBar.titleColor = titleColor || "#000000";
    navigationBar.backgroundColor = backgroundColor || "#F8F8F8";
    __UNI_FEATURE_I18N_LOCALE__ && initNavigationBarI18n(navigationBar);
  }
  return pageMeta;
}
function getStateId() {
  {
    return 1;
  }
}
const HTTP_METHODS = [
  "GET",
  "OPTIONS",
  "HEAD",
  "POST",
  "PUT",
  "DELETE",
  "TRACE",
  "CONNECT",
  "PATCH"
];
function elemInArray(str, arr) {
  if (!str || arr.indexOf(str) === -1) {
    return arr[0];
  }
  return str;
}
function validateProtocolFail(name, msg) {
  console.warn(`${name}: ${msg}`);
}
function validateProtocol(name, data, protocol, onFail) {
  if (!onFail) {
    onFail = validateProtocolFail;
  }
  for (const key in protocol) {
    const errMsg = validateProp(
      key,
      data[key],
      protocol[key],
      !hasOwn(data, key)
    );
    if (isString(errMsg)) {
      onFail(name, errMsg);
    }
  }
}
function validateProtocols(name, args, protocol, onFail) {
  if (!protocol) {
    return;
  }
  if (!isArray(protocol)) {
    return validateProtocol(
      name,
      args[0] || /* @__PURE__ */ Object.create(null),
      protocol,
      onFail
    );
  }
  const len = protocol.length;
  const argsLen = args.length;
  for (let i = 0; i < len; i++) {
    const opts = protocol[i];
    const data = /* @__PURE__ */ Object.create(null);
    if (argsLen > i) {
      data[opts.name] = args[i];
    }
    validateProtocol(name, data, { [opts.name]: opts }, onFail);
  }
}
function validateProp(name, value, prop, isAbsent) {
  if (!isPlainObject(prop)) {
    prop = { type: prop };
  }
  const { type, required, validator } = prop;
  if (required && isAbsent) {
    return 'Missing required args: "' + name + '"';
  }
  if (value == null && !required) {
    return;
  }
  if (type != null) {
    let isValid = false;
    const types = isArray(type) ? type : [type];
    const expectedTypes = [];
    for (let i = 0; i < types.length && !isValid; i++) {
      const { valid, expectedType } = assertType(value, types[i]);
      expectedTypes.push(expectedType || "");
      isValid = valid;
    }
    if (!isValid) {
      return getInvalidTypeMessage(name, value, expectedTypes);
    }
  }
  if (validator) {
    return validator(value);
  }
}
const isSimpleType = /* @__PURE__ */ makeMap$1(
  "String,Number,Boolean,Function,Symbol"
);
function assertType(value, type) {
  let valid;
  const expectedType = getType(type);
  if (isSimpleType(expectedType)) {
    const t = typeof value;
    valid = t === expectedType.toLowerCase();
    if (!valid && t === "object") {
      valid = value instanceof type;
    }
  } else if (expectedType === "Object") {
    valid = isObject(value);
  } else if (expectedType === "Array") {
    valid = isArray(value);
  } else {
    {
      valid = value instanceof type;
    }
  }
  return {
    valid,
    expectedType
  };
}
function getInvalidTypeMessage(name, value, expectedTypes) {
  let message = `Invalid args: type check failed for args "${name}". Expected ${expectedTypes.map(capitalize).join(", ")}`;
  const expectedType = expectedTypes[0];
  const receivedType = toRawType(value);
  const expectedValue = styleValue(value, expectedType);
  const receivedValue = styleValue(value, receivedType);
  if (expectedTypes.length === 1 && isExplicable(expectedType) && !isBoolean(expectedType, receivedType)) {
    message += ` with value ${expectedValue}`;
  }
  message += `, got ${receivedType} `;
  if (isExplicable(receivedType)) {
    message += `with value ${receivedValue}.`;
  }
  return message;
}
function getType(ctor) {
  const match = ctor && ctor.toString().match(/^\s*function (\w+)/);
  return match ? match[1] : "";
}
function styleValue(value, type) {
  if (type === "String") {
    return `"${value}"`;
  } else if (type === "Number") {
    return `${Number(value)}`;
  } else {
    return `${value}`;
  }
}
function isExplicable(type) {
  const explicitTypes = ["string", "number", "boolean"];
  return explicitTypes.some((elem) => type.toLowerCase() === elem);
}
function isBoolean(...args) {
  return args.some((elem) => elem.toLowerCase() === "boolean");
}
function tryCatch(fn) {
  return function() {
    try {
      return fn.apply(fn, arguments);
    } catch (e) {
      console.error(e);
    }
  };
}
let invokeCallbackId = 1;
const invokeCallbacks = {};
function addInvokeCallback(id, name, callback, keepAlive = false) {
  invokeCallbacks[id] = {
    name,
    keepAlive,
    callback
  };
  return id;
}
function invokeCallback(id, res, extras) {
  if (typeof id === "number") {
    const opts = invokeCallbacks[id];
    if (opts) {
      if (!opts.keepAlive) {
        delete invokeCallbacks[id];
      }
      return opts.callback(res, extras);
    }
  }
  return res;
}
const API_SUCCESS = "success";
const API_FAIL = "fail";
const API_COMPLETE = "complete";
function getApiCallbacks(args) {
  const apiCallbacks = {};
  for (const name in args) {
    const fn = args[name];
    if (isFunction(fn)) {
      apiCallbacks[name] = tryCatch(fn);
      delete args[name];
    }
  }
  return apiCallbacks;
}
function normalizeErrMsg(errMsg, name) {
  if (!errMsg || errMsg.indexOf(":fail") === -1) {
    return name + ":ok";
  }
  return name + errMsg.substring(errMsg.indexOf(":fail"));
}
function createAsyncApiCallback(name, args = {}, { beforeAll, beforeSuccess } = {}) {
  if (!isPlainObject(args)) {
    args = {};
  }
  const { success, fail, complete } = getApiCallbacks(args);
  const hasSuccess = isFunction(success);
  const hasFail = isFunction(fail);
  const hasComplete = isFunction(complete);
  const callbackId = invokeCallbackId++;
  addInvokeCallback(callbackId, name, (res) => {
    res = res || {};
    res.errMsg = normalizeErrMsg(res.errMsg, name);
    isFunction(beforeAll) && beforeAll(res);
    if (res.errMsg === name + ":ok") {
      isFunction(beforeSuccess) && beforeSuccess(res, args);
      hasSuccess && success(res);
    } else {
      hasFail && fail(res);
    }
    hasComplete && complete(res);
  });
  return callbackId;
}
const HOOK_SUCCESS = "success";
const HOOK_FAIL = "fail";
const HOOK_COMPLETE = "complete";
const globalInterceptors = {};
const scopedInterceptors = {};
function wrapperHook(hook, params) {
  return function(data) {
    return hook(data, params) || data;
  };
}
function queue(hooks, data, params) {
  let promise = false;
  for (let i = 0; i < hooks.length; i++) {
    const hook = hooks[i];
    if (promise) {
      promise = Promise.resolve(wrapperHook(hook, params));
    } else {
      const res = hook(data, params);
      if (isPromise(res)) {
        promise = Promise.resolve(res);
      }
      if (res === false) {
        return {
          then() {
          },
          catch() {
          }
        };
      }
    }
  }
  return promise || {
    then(callback) {
      return callback(data);
    },
    catch() {
    }
  };
}
function wrapperOptions(interceptors, options = {}) {
  [HOOK_SUCCESS, HOOK_FAIL, HOOK_COMPLETE].forEach((name) => {
    const hooks = interceptors[name];
    if (!isArray(hooks)) {
      return;
    }
    const oldCallback = options[name];
    options[name] = function callbackInterceptor(res) {
      queue(hooks, res, options).then((res2) => {
        return isFunction(oldCallback) && oldCallback(res2) || res2;
      });
    };
  });
  return options;
}
function wrapperReturnValue(method, returnValue) {
  const returnValueHooks = [];
  if (isArray(globalInterceptors.returnValue)) {
    returnValueHooks.push(...globalInterceptors.returnValue);
  }
  const interceptor = scopedInterceptors[method];
  if (interceptor && isArray(interceptor.returnValue)) {
    returnValueHooks.push(...interceptor.returnValue);
  }
  returnValueHooks.forEach((hook) => {
    returnValue = hook(returnValue) || returnValue;
  });
  return returnValue;
}
function getApiInterceptorHooks(method) {
  const interceptor = /* @__PURE__ */ Object.create(null);
  Object.keys(globalInterceptors).forEach((hook) => {
    if (hook !== "returnValue") {
      interceptor[hook] = globalInterceptors[hook].slice();
    }
  });
  const scopedInterceptor = scopedInterceptors[method];
  if (scopedInterceptor) {
    Object.keys(scopedInterceptor).forEach((hook) => {
      if (hook !== "returnValue") {
        interceptor[hook] = (interceptor[hook] || []).concat(
          scopedInterceptor[hook]
        );
      }
    });
  }
  return interceptor;
}
function invokeApi(method, api2, options, params) {
  const interceptor = getApiInterceptorHooks(method);
  if (interceptor && Object.keys(interceptor).length) {
    if (isArray(interceptor.invoke)) {
      const res = queue(interceptor.invoke, options);
      return res.then((options2) => {
        return api2(
          wrapperOptions(getApiInterceptorHooks(method), options2),
          ...params
        );
      });
    } else {
      return api2(wrapperOptions(interceptor, options), ...params);
    }
  }
  return api2(options, ...params);
}
function hasCallback(args) {
  if (isPlainObject(args) && [API_SUCCESS, API_FAIL, API_COMPLETE].find(
    (cb) => isFunction(args[cb])
  )) {
    return true;
  }
  return false;
}
function handlePromise(promise) {
  return promise;
}
function promisify(name, fn) {
  return (args = {}, ...rest) => {
    if (hasCallback(args)) {
      return wrapperReturnValue(
        name,
        invokeApi(name, fn, extend({}, args), rest)
      );
    }
    return wrapperReturnValue(
      name,
      handlePromise(
        new Promise((resolve, reject) => {
          invokeApi(
            name,
            fn,
            extend({}, args, { success: resolve, fail: reject }),
            rest
          );
        })
      )
    );
  };
}
function normalizeFormatApiParams(args) {
  const params = args[0];
  if (isPlainObject(params)) {
    return params;
  }
  const normalizedParams = {};
  args[0] = normalizedParams;
  return normalizedParams;
}
function formatApiArgs(args, options) {
  const rawParams = args[0];
  if (!options || !options.formatArgs || !isPlainObject(options.formatArgs) && isPlainObject(rawParams)) {
    return;
  }
  const params = normalizeFormatApiParams(args);
  const formatArgs = options.formatArgs;
  const keys = Object.keys(formatArgs);
  for (let i = 0; i < keys.length; i++) {
    const name = keys[i];
    const formatterOrDefaultValue = formatArgs[name];
    if (isFunction(formatterOrDefaultValue)) {
      const errMsg = formatterOrDefaultValue(params[name], params);
      if (isString(errMsg)) {
        return errMsg;
      }
    } else {
      if (!hasOwn(params, name)) {
        params[name] = formatterOrDefaultValue;
      }
    }
  }
}
function invokeSuccess(id, name, res) {
  const result = {
    errMsg: name + ":ok"
  };
  {
    result.errSubject = name;
  }
  return invokeCallback(id, extend(res || {}, result));
}
function invokeFail(id, name, errMsg, errRes = {}) {
  const errMsgPrefix = name + ":fail";
  let apiErrMsg = "";
  if (!errMsg) {
    apiErrMsg = errMsgPrefix;
  } else if (errMsg.indexOf(errMsgPrefix) === 0) {
    apiErrMsg = errMsg;
  } else {
    apiErrMsg = errMsgPrefix + " " + errMsg;
  }
  let res = extend({ errMsg: apiErrMsg }, errRes);
  {
    if (typeof UniError !== "undefined") {
      const errOptions = extend({}, errRes);
      if (typeof errOptions.errSubject === "undefined") {
        errOptions.errSubject = name;
      }
      res = new UniError(apiErrMsg, errOptions);
    }
  }
  return invokeCallback(id, res);
}
function beforeInvokeApi(name, args, protocol, options) {
  if (process.env.NODE_ENV !== "production") {
    validateProtocols(name, args, protocol);
  }
  if (options && options.beforeInvoke) {
    const errMsg2 = options.beforeInvoke(args);
    if (isString(errMsg2)) {
      return errMsg2;
    }
  }
  const errMsg = formatApiArgs(args, options);
  if (errMsg) {
    return errMsg;
  }
}
function parseErrMsg(errMsg) {
  if (!errMsg || isString(errMsg)) {
    return errMsg;
  }
  if (errMsg.stack) {
    return errMsg.message;
  }
  return errMsg;
}
function wrapperTaskApi(name, fn, protocol, options) {
  return (args) => {
    const id = createAsyncApiCallback(name, args, options);
    const errMsg = beforeInvokeApi(name, [args], protocol, options);
    if (errMsg) {
      return invokeFail(id, name, errMsg);
    }
    return fn(args, {
      resolve: (res) => invokeSuccess(id, name, res),
      reject: (errMsg2, errRes) => invokeFail(id, name, parseErrMsg(errMsg2), errRes)
    });
  };
}
function wrapperSyncApi(name, fn, protocol, options) {
  return (...args) => {
    const errMsg = beforeInvokeApi(name, args, protocol, options);
    if (errMsg) {
      throw new Error(errMsg);
    }
    return fn.apply(null, args);
  };
}
function wrapperAsyncApi(name, fn, protocol, options) {
  return wrapperTaskApi(name, fn, protocol, options);
}
function defineTaskApi(name, fn, protocol, options) {
  return promisify(
    name,
    wrapperTaskApi(name, fn, process.env.NODE_ENV !== "production" ? protocol : void 0, options)
  );
}
function defineSyncApi(name, fn, protocol, options) {
  return wrapperSyncApi(
    name,
    fn,
    process.env.NODE_ENV !== "production" ? protocol : void 0,
    options
  );
}
function defineAsyncApi(name, fn, protocol, options) {
  return promisify(
    name,
    wrapperAsyncApi(name, fn, process.env.NODE_ENV !== "production" ? protocol : void 0, options)
  );
}
const API_ON_TAB_BAR_MID_BUTTON_TAP = "onTabBarMidButtonTap";
const API_GET_LOCALE = "getLocale";
const getLocale = /* @__PURE__ */ defineSyncApi(
  API_GET_LOCALE,
  () => {
    const app = getApp({ allowDefault: true });
    if (app && app.$vm) {
      return app.$vm.$locale;
    }
    return useI18n().getLocale();
  }
);
const API_GET_STORAGE = "getStorage";
const GetStorageProtocol = {
  key: {
    type: String,
    required: true
  }
};
const API_GET_STORAGE_SYNC = "getStorageSync";
const GetStorageSyncProtocol = [
  {
    name: "key",
    type: String,
    required: true
  }
];
const API_SET_STORAGE = "setStorage";
const SetStorageProtocol = {
  key: {
    type: String,
    required: true
  },
  data: {
    required: true
  }
};
const API_SET_STORAGE_SYNC = "setStorageSync";
const SetStorageSyncProtocol = [
  {
    name: "key",
    type: String,
    required: true
  },
  {
    name: "data",
    required: true
  }
];
const API_REMOVE_STORAGE = "removeStorage";
const RemoveStorageProtocol = GetStorageProtocol;
const RemoveStorageSyncProtocol = GetStorageSyncProtocol;
const API_REQUEST = "request";
const dataType = {
  JSON: "json"
};
const RESPONSE_TYPE = ["text", "arraybuffer"];
const DEFAULT_RESPONSE_TYPE = "text";
const encode = encodeURIComponent;
function stringifyQuery(url, data) {
  let str = url.split("#");
  const hash = str[1] || "";
  str = str[0].split("?");
  let query = str[1] || "";
  url = str[0];
  const search = query.split("&").filter((item) => item);
  const params = {};
  search.forEach((item) => {
    const part = item.split("=");
    params[part[0]] = part[1];
  });
  for (const key in data) {
    if (hasOwn(data, key)) {
      let v = data[key];
      if (typeof v === "undefined" || v === null) {
        v = "";
      } else if (isPlainObject(v)) {
        v = JSON.stringify(v);
      }
      params[encode(key)] = encode(v);
    }
  }
  query = Object.keys(params).map((item) => `${item}=${params[item]}`).join("&");
  return url + (query ? "?" + query : "") + (hash ? "#" + hash : "");
}
const RequestProtocol = {
  method: String,
  data: [Object, String, Array, ArrayBuffer],
  url: {
    type: String,
    required: true
  },
  header: Object,
  dataType: String,
  responseType: String,
  withCredentials: Boolean
};
const RequestOptions = {
  formatArgs: {
    method(value, params) {
      params.method = elemInArray(
        (value || "").toUpperCase(),
        HTTP_METHODS
      );
    },
    data(value, params) {
      params.data = value || "";
    },
    url(value, params) {
      if (params.method === HTTP_METHODS[0] && isPlainObject(params.data) && Object.keys(params.data).length) {
        params.url = stringifyQuery(value, params.data);
      }
    },
    header(value, params) {
      const header = params.header = value || {};
      if (params.method !== HTTP_METHODS[0]) {
        if (!Object.keys(header).find(
          (key) => key.toLowerCase() === "content-type"
        )) {
          header["Content-Type"] = "application/json";
        }
      }
    },
    dataType(value, params) {
      params.dataType = (value || dataType.JSON).toLowerCase();
    },
    responseType(value, params) {
      params.responseType = (value || "").toLowerCase();
      if (RESPONSE_TYPE.indexOf(params.responseType) === -1) {
        params.responseType = DEFAULT_RESPONSE_TYPE;
      }
    }
  }
};
const API_LOAD_FONT_FACE = "loadFontFace";
const LoadFontFaceProtocol = {
  family: {
    type: String,
    required: true
  },
  source: {
    type: String,
    required: true
  },
  desc: Object
};
const API_SET_NAVIGATION_BAR_COLOR = "setNavigationBarColor";
const API_SET_NAVIGATION_BAR_TITLE = "setNavigationBarTitle";
const SetNavigationBarTitleProtocol = {
  title: {
    type: String,
    required: true
  }
};
const API_SHOW_NAVIGATION_BAR_LOADING = "showNavigationBarLoading";
const API_HIDE_NAVIGATION_BAR_LOADING = "hideNavigationBarLoading";
function handleBeforeEntryPageRoutes() {
  if (entryPageState.handledBeforeEntryPageRoutes) {
    return;
  }
  entryPageState.handledBeforeEntryPageRoutes = true;
  for (const queue2 of [
    navigateToPagesBeforeEntryPages,
    switchTabPagesBeforeEntryPages,
    redirectToPagesBeforeEntryPages,
    reLaunchPagesBeforeEntryPages
  ]) {
    const pending = [...queue2];
    queue2.length = 0;
    pending.forEach((execute) => execute());
  }
}
function getTheme() {
  if (__uniConfig.darkmode == null || __uniConfig.darkmode === false)
    return void 0;
  if (__uniConfig.darkmode !== true)
    return isString(__uniConfig.darkmode) ? __uniConfig.darkmode : "light";
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch (error) {
    return "light";
  }
}
function onThemeChange(callback) {
  if (__uniConfig.darkmode) {
    UniServiceJSBridge.on(ON_THEME_CHANGE, callback);
  }
}
const NAVIGATION_BAR_TITLE_COLOR_DARK_WHITE = "#e5e5e5";
function getNavigationBar(style) {
  const meta = style;
  return meta.navigationBar || style;
}
function parseTheme(pageStyle) {
  var _a;
  if (!__uniConfig.darkmode)
    return pageStyle;
  const mode = getTheme() || "light";
  const styles = normalizeStyles(pageStyle, __uniConfig.themeConfig, mode);
  const { titleColor } = getNavigationBar(pageStyle);
  if (styles !== pageStyle && typeof titleColor === "string") {
    const color = titleColor.startsWith("@") ? (_a = __uniConfig.themeConfig[mode]) == null ? void 0 : _a[titleColor.slice(1)] : titleColor;
    const navigationBar = getNavigationBar(styles);
    if (color === "white" && mode === "dark") {
      navigationBar.titleColor = NAVIGATION_BAR_TITLE_COLOR_DARK_WHITE;
    } else if (color === "black" || color === "white") {
      navigationBar.titleColor = normalizeTitleColor(color);
    } else if (typeof color === "string" && !color.startsWith("@")) {
      navigationBar.titleColor = color;
    }
  }
  return styles;
}
function useTheme(pageStyle, onThemeChangeCallback) {
  const isReactivity = isReactive(pageStyle);
  const reactivePageStyle = isReactivity ? reactive(parseTheme(pageStyle)) : parseTheme(pageStyle);
  if (__uniConfig.darkmode && isReactivity) {
    watch(pageStyle, (value) => {
      const _pageStyle = parseTheme(value);
      for (const key in _pageStyle) {
        reactivePageStyle[key] = _pageStyle[key];
      }
    });
  }
  onThemeChangeCallback && onThemeChange(onThemeChangeCallback);
  return reactivePageStyle;
}
let _tabBar;
let _tabBarStyle;
function updateTabBarStyle() {
  const tabBar = _tabBarStyle;
  const tabBarConfig = _tabBar;
  if (!tabBar || !tabBarConfig) {
    return;
  }
  const tabBarStyle = parseTheme(tabBarConfig);
  tabBar.backgroundColor = tabBarStyle.backgroundColor;
  tabBar.borderStyle = tabBarStyle.borderStyle;
  tabBar.color = tabBarStyle.color;
  tabBar.selectedColor = tabBarStyle.selectedColor;
  tabBar.blurEffect = tabBarStyle.blurEffect;
  tabBar.midButton = tabBarStyle.midButton;
  if (tabBarStyle.list && tabBarStyle.list.length) {
    tabBarStyle.list.forEach((item, index2) => {
      tabBar.list[index2].iconPath = item.iconPath;
      tabBar.list[index2].selectedIconPath = item.selectedIconPath;
    });
  }
}
function useTabBar() {
  if (!_tabBarStyle) {
    const tabBar = __uniConfig.tabBar;
    if (!tabBar) {
      return;
    }
    _tabBar = reactive(initTabBarI18n(tabBar));
    _tabBarStyle = useTheme(_tabBar, updateTabBarStyle);
  }
  return _tabBarStyle;
}
const envMethod = /* @__PURE__ */ (() => "env")();
function normalizeWindowBottom(windowBottom) {
  return envMethod ? `calc(${windowBottom}px + ${envMethod}(safe-area-inset-bottom))` : `${windowBottom}px`;
}
function getPageBody(instance) {
  var _a;
  return (_a = getPageInstanceByChild(instance)) == null ? void 0 : _a.__pageBodyEl;
}
function usePageBodyScrollPosition(instance) {
  let position;
  onBeforeDeactivate(() => {
    const body = getPageBody(instance);
    if (body) {
      position = { left: body.scrollLeft, top: body.scrollTop };
    }
  });
  onActivated(() => {
    const body = getPageBody(instance);
    if (body && position) {
      body.scrollLeft = position.left;
      body.scrollTop = position.top;
    }
  });
}
const homeDialogPages = [];
const homeSystemDialogPages = [];
function getPageElement(page) {
  {
    throw new Error("Not support get page element in non-browser environment");
  }
}
function getPageBodyElement(page) {
  const pageElement = getPageElement();
  return pageElement;
}
class UniPageImpl {
  constructor({
    route,
    options,
    vm
  }) {
    this.getParentPage = () => null;
    this.route = (vm == null ? void 0 : vm.route) || route;
    this.options = options;
    this.vm = vm;
    this.$vm = vm;
  }
  get statusBarHeight() {
    return safeAreaInsets.top;
  }
  get width() {
    return this.pageBody.width;
  }
  get height() {
    var _a, _b, _c;
    const pageHead = (_c = (_b = (_a = this.vm) == null ? void 0 : _a.$pageLayoutInstance) == null ? void 0 : _b.refs.pageHead) == null ? void 0 : _c.$el;
    return this.pageBody.height + (pageHead ? pageHead.clientHeight : 0);
  }
  get pageBody() {
    const pageBody = getPageBodyElement();
    const pageWrapperInfo = getPageWrapperInfo(pageBody);
    return {
      top: pageWrapperInfo.top,
      left: pageWrapperInfo.left,
      right: pageWrapperInfo.left + pageWrapperInfo.width,
      bottom: pageWrapperInfo.top + pageWrapperInfo.height,
      width: pageWrapperInfo.width,
      height: pageWrapperInfo.height
    };
  }
  get safeAreaInsets() {
    const pageBody = getPageBodyElement();
    return getSafeAreaInsets(pageBody);
  }
  getPageStyle() {
    var _a, _b, _c, _d;
    const meta = (_a = this.vm) == null ? void 0 : _a.$basePage.meta;
    const pageMeta = meta && parseTheme(meta);
    const scriptLang = (_d = (_c = (_b = this.vm) == null ? void 0 : _b.$) == null ? void 0 : _c.type) == null ? void 0 : _d.__scriptLang;
    const pageStyle = pageMeta ? {
      navigationBarBackgroundColor: pageMeta.navigationBar.backgroundColor,
      navigationBarTextStyle: pageMeta.navigationBar.titleColor,
      navigationBarTitleText: pageMeta.navigationBar.titleText,
      titleImage: pageMeta.navigationBar.titleImage || "",
      navigationStyle: pageMeta.navigationBar.style || "default",
      disableScroll: pageMeta.disableScroll || false,
      enablePullDownRefresh: pageMeta.enablePullDownRefresh || false,
      onReachBottomDistance: pageMeta.onReachBottomDistance || ON_REACH_BOTTOM_DISTANCE,
      backgroundColorContent: pageMeta.backgroundColorContent
    } : {};
    if (!scriptLang || scriptLang === "uts") {
      return new UTSJSONObject(pageStyle);
    }
    return pageStyle;
  }
  $getPageStyle() {
    return this.getPageStyle();
  }
  setPageStyle(style) {
    var _a;
    const pageMeta = (_a = this.vm) == null ? void 0 : _a.$basePage.meta;
    if (!pageMeta)
      return;
    for (const key in style) {
      switch (key) {
        case "navigationBarBackgroundColor":
          pageMeta.navigationBar.backgroundColor = style[key];
          break;
        case "navigationBarTextStyle":
          const textStyle = style[key];
          if (textStyle == null)
            continue;
          const isTextStyle = textStyle === "black" || textStyle === "white";
          if (!isTextStyle)
            continue;
          if (__uniConfig.darkmode === true) {
            pageMeta.navigationBar.titleColor = textStyle;
            break;
          }
          pageMeta.navigationBar.titleColor = isTextStyle ? normalizeTitleColor(textStyle) : textStyle;
          break;
        case "navigationBarTitleText":
          pageMeta.navigationBar.titleText = style[key];
          break;
        case "titleImage":
          pageMeta.navigationBar.titleImage = style[key];
          break;
        case "navigationStyle":
          pageMeta.navigationBar.style = style[key];
          break;
        default:
          pageMeta[key] = style[key];
          break;
      }
    }
  }
  $setPageStyle(style) {
    this.setPageStyle(style);
  }
  getElementById(id) {
    {
      return null;
    }
  }
  querySelector(selector) {
    {
      return null;
    }
  }
  querySelectorAll(selector) {
    const res = [];
    {
      return res;
    }
  }
  getAndroidView() {
    return null;
  }
  getIOSView() {
    return null;
  }
  getHTMLElement() {
    {
      return null;
    }
  }
  getDialogPages() {
    return [];
  }
  $getSystemDialogPages() {
    var _a, _b, _c;
    return ((_c = (_b = (_a = this.vm) == null ? void 0 : _a.$pageLayoutInstance) == null ? void 0 : _b.$systemDialogPages) == null ? void 0 : _c.value) || [];
  }
  __$$getSystemDialogPages() {
    return [];
  }
  getAndroidActivity() {
    return null;
  }
  exitFullscreen() {
  }
  createElement() {
    return null;
  }
  onLayoutChange() {
    return -1;
  }
  offLayoutChange() {
  }
  onRenderChange() {
    return -1;
  }
  offRenderChange() {
  }
  onTouchStart() {
    return -1;
  }
  offTouchStart() {
  }
  onTouchEnd() {
    return -1;
  }
  offTouchEnd() {
  }
  takeSnapshot() {
  }
}
class UniNormalPageImpl extends UniPageImpl {
  getDialogPages() {
    var _a, _b;
    return ((_b = (_a = this.vm) == null ? void 0 : _a.$pageLayoutInstance) == null ? void 0 : _b.$dialogPages.value) || [];
  }
  constructor({
    route,
    options,
    vm
  }) {
    super({ route, options, vm });
  }
}
function initXPage(vm, route, page) {
  var _a, _b;
  initPageVm(vm, page);
  if (!("$pageLayoutInstance" in vm)) {
    Object.defineProperty(vm, "$pageLayoutInstance", {
      get() {
        var _a2, _b2;
        let res = (_a2 = vm.$) == null ? void 0 : _a2.parent;
        while (res && ((_b2 = res.type) == null ? void 0 : _b2.name) !== "Page") {
          res = res.parent;
        }
        return res;
      }
    });
  }
  vm.$.$waitNativeRender = (callback) => {
    vm.$nextTick(() => {
      callback && callback();
    });
  };
  const pageInstance = vm.$pageLayoutInstance;
  if (!isDialogPageInstance(pageInstance)) {
    const scriptLang = vm.$.type.__scriptLang;
    const isUTS = !scriptLang || scriptLang === "uts";
    const uniPage = new UniNormalPageImpl({
      route: (route == null ? void 0 : route.path) ? removeLeadingSlash(route == null ? void 0 : route.path) : "",
      // 忽略类型，不同环境UTSJSONObject表示不同类型
      options: isUTS ? new UTSJSONObject((route == null ? void 0 : route.query) || {}) : (route == null ? void 0 : route.query) || {},
      vm
    });
    vm.$.page = uniPage;
    vm.$dialogPage = (_a = vm.$pageLayoutInstance) == null ? void 0 : _a.$dialogPage;
    currentPagesMap.set(normalizeRouteKey(page.path, page.id), vm);
    if (currentPagesMap.size === 1) {
      setTimeout(() => {
        handleBeforeEntryPageRoutes();
      }, 0);
      if (homeDialogPages.length) {
        homeDialogPages.forEach((dialogPage) => {
          dialogPage.getParentPage = () => vm.$page;
          pageInstance.$dialogPages.value.push(dialogPage);
        });
        homeDialogPages.length = 0;
      }
      if (homeSystemDialogPages.length) {
        homeSystemDialogPages.forEach((dialogPage) => {
          dialogPage.getParentPage = () => vm.$page;
          pageInstance.$systemDialogPages.value.push(dialogPage);
        });
        homeSystemDialogPages.length = 0;
      }
    }
  } else {
    vm.$.page = (_b = vm.$pageLayoutInstance) == null ? void 0 : _b.$dialogPage;
    pageInstance.$dialogPage.vm = vm;
    pageInstance.$dialogPage.$vm = vm;
    vm.$basePage.fullPath = vm.$basePage.path;
  }
}
const SEP = "$$";
const currentPagesMap = /* @__PURE__ */ new Map();
function getPage$BasePage(page) {
  return page.$basePage;
}
const entryPageState = {
  handledBeforeEntryPageRoutes: false
};
const navigateToPagesBeforeEntryPages = [];
const switchTabPagesBeforeEntryPages = [];
const redirectToPagesBeforeEntryPages = [];
const reLaunchPagesBeforeEntryPages = [];
function pruneCurrentPages() {
  currentPagesMap.forEach((page, id2) => {
    if (page.$.isUnmounted) {
      currentPagesMap.delete(id2);
    }
  });
}
function getCurrentPages$1() {
  const curPages = getCurrentBasePages();
  {
    return curPages.map((page) => page.$page);
  }
}
function getCurrentBasePages() {
  const curPages = [];
  const pages = currentPagesMap.values();
  for (const page of pages) {
    if (page.$.__isTabBar) {
      if (page.$.__isActive) {
        curPages.push(page);
      }
    } else {
      curPages.push(page);
    }
  }
  return curPages;
}
let dialogPageId = Number.MIN_SAFE_INTEGER;
function createDialogPageId() {
  return ++dialogPageId;
}
function initPublicPage(route) {
  const meta = usePageMeta();
  if (!__UNI_FEATURE_PAGES__) {
    return initPageInternalInstance("navigateTo", __uniRoutes[0].path, {}, meta);
  }
  let fullPath = route.fullPath;
  if (route.meta.isEntry && fullPath.indexOf(route.meta.route) === -1) {
    fullPath = "/" + route.meta.route + fullPath.replace("/", "");
  }
  return initPageInternalInstance("navigateTo", fullPath, {}, meta);
}
function initPage(vm) {
  let route;
  route = usePageRoute();
  const page = initPublicPage(route);
  const routeMeta = route.meta;
  Object.defineProperty(page, "eventChannel", {
    configurable: true,
    enumerable: true,
    get: () => routeMeta.eventChannel,
    set: (eventChannel) => routeMeta.eventChannel = eventChannel
  });
  initPageVm(vm, page);
  {
    initXPage(vm, route, page);
  }
}
function normalizeRouteKey(path, id2) {
  return path + SEP + id2;
}
function useKeepAliveRoute() {
  const route = useRoute();
  const routeKey = computed(
    () => normalizeRouteKey("/" + route.meta.route, getStateId())
  );
  const isTabBar = computed(() => route.meta.isTabBar);
  return {
    routeKey,
    isTabBar,
    routeCache
  };
}
const pageCacheMap = /* @__PURE__ */ new Map();
const routeCache = {
  get(key) {
    return pageCacheMap.get(key);
  },
  set(key, value) {
    pruneRouteCache(key);
    pageCacheMap.set(key, value);
  },
  delete(key) {
    const vnode = pageCacheMap.get(key);
    if (!vnode) {
      return;
    }
    pageCacheMap.delete(key);
  },
  forEach(fn) {
    pageCacheMap.forEach(fn);
  }
};
function isTabBarCacheEntry(cacheEntry) {
  var _a;
  return ((_a = cacheEntry.attrs || cacheEntry.props) == null ? void 0 : _a.type) === "tabBar";
}
function pruneRouteCache(key) {
  const pageId = parseInt(key.split(SEP)[1]);
  if (!pageId) {
    return;
  }
  routeCache.forEach((cacheEntry, key2) => {
    const cPageId = parseInt(key2.split(SEP)[1]);
    if (cPageId && cPageId > pageId) {
      if (__UNI_FEATURE_TABBAR__ && isTabBarCacheEntry(cacheEntry)) {
        return;
      }
      routeCache.delete(key2);
      routeCache.pruneCacheEntry(cacheEntry);
      nextTick(() => pruneCurrentPages());
    }
  });
}
function addBase(filePath) {
  const { base: baseUrl } = __uniConfig.router;
  if (addLeadingSlash(filePath).indexOf(baseUrl) === 0) {
    return addLeadingSlash(filePath);
  }
  return baseUrl + filePath;
}
function getRealPath(filePath) {
  const { base, assets } = __uniConfig.router;
  if (base === "./") {
    if (filePath.indexOf("./") === 0 && (filePath.includes("/static/") || filePath.indexOf("./" + (assets || "assets") + "/") === 0)) {
      filePath = filePath.slice(1);
    }
  }
  if (filePath.indexOf("/") === 0) {
    if (filePath.indexOf("//") === 0) {
      filePath = "https:" + filePath;
    } else {
      return addBase(filePath.slice(1));
    }
  }
  if (SCHEME_RE.test(filePath) || DATA_RE.test(filePath) || filePath.indexOf("blob:") === 0) {
    return filePath;
  }
  {
    if (process.env.NODE_ENV !== "production") {
      if (!filePath.includes("/static/")) {
        return filePath;
      }
    }
  }
  const pages = getCurrentBasePages();
  if (pages.length) {
    return addBase(
      getRealRoute(
        getPage$BasePage(pages[pages.length - 1]).route,
        filePath
      ).slice(1)
    );
  }
  return filePath;
}
const ua = navigator.userAgent;
const isIOS = /* @__PURE__ */ /iphone|ipad|ipod/i.test(ua);
function getScreenFix() {
  return /^Apple/.test(navigator.vendor) && typeof window.orientation === "number";
}
function isLandscape(screenFix) {
  return screenFix && Math.abs(window.orientation) === 90;
}
function getScreenWidth(screenFix, landscape) {
  return screenFix ? Math[landscape ? "max" : "min"](screen.width, screen.height) : screen.width;
}
function getWindowWidth() {
  const screenFix = getScreenFix();
  if (screenFix) {
    const screenWidth = getScreenWidth(screenFix, isLandscape(screenFix));
    return Math.min(
      window.innerWidth,
      document.documentElement.clientWidth,
      screenWidth
    ) || screenWidth;
  } else {
    return Math.min(window.innerWidth, document.documentElement.clientWidth);
  }
}
function getBaseSystemInfo() {
  const windowWidth = getWindowWidth();
  return {
    platform: isIOS ? "ios" : "other",
    pixelRatio: window.devicePixelRatio,
    windowWidth
  };
}
const loadFontFace = /* @__PURE__ */ defineAsyncApi(
  API_LOAD_FONT_FACE,
  ({ family, source, desc }, { resolve, reject }) => {
    if (source.startsWith(`url("`) || source.startsWith(`url('`)) {
      source = `url('${getRealPath(source.substring(5, source.length - 2))}')`;
    } else if (source.startsWith("url(")) {
      source = `url('${getRealPath(source.substring(4, source.length - 1))}')`;
    } else {
      source = getRealPath(source);
    }
    addFont(family, source, desc).then(() => {
      resolve();
    }).catch((err) => {
      reject(`loadFontFace:fail ${err}`);
    });
  },
  LoadFontFaceProtocol
);
const UNI_TABBAR_ICON_FONT = "UniTabbarIconFont";
const _middleButton = {
  width: "50px",
  height: "50px",
  iconWidth: "24px"
};
const DEFAULT_BG_COLOR = "#f7f7fa";
const BLUR_EFFECT_COLOR_DARK = "rgb(0, 0, 0, 0.8)";
const BLUR_EFFECT_COLOR_LIGHT = "rgb(250, 250, 250, 0.8)";
const BLUR_EFFECT_COLORS = {
  dark: BLUR_EFFECT_COLOR_DARK,
  light: BLUR_EFFECT_COLOR_LIGHT,
  extralight: BLUR_EFFECT_COLOR_LIGHT
};
const BORDER_COLORS = {
  white: "rgba(255, 255, 255, 0.33)",
  black: "rgba(0, 0, 0, 0.33)"
};
const TabBar = /* @__PURE__ */ defineSystemComponent({
  name: "TabBar",
  setup() {
    const visibleList = ref([]);
    const tabBar = useTabBar();
    useVisibleList(tabBar, visibleList);
    useTabBarCssVar(tabBar);
    useSwitchTab(useRoute(), tabBar, visibleList);
    const { style, borderStyle, placeholderStyle } = useTabBarStyle(tabBar);
    onMounted(() => {
      if (tabBar.iconfontSrc) {
        loadFontFace({
          family: UNI_TABBAR_ICON_FONT,
          source: `url("${tabBar.iconfontSrc}")`
        });
      }
    });
    function isSelected(index2) {
      return tabBar.selectedIndex === index2;
    }
    function getTextColor(index2) {
      return isSelected(index2) ? tabBar.selectedColor : tabBar.color;
    }
    function getIconPath(item, index2) {
      return (isSelected(index2) ? item.selectedIconPath || item.iconPath : item.iconPath) || "";
    }
    function getIconfontText(item, index2) {
      if (!item.iconfont) {
        return;
      }
      return isSelected(index2) ? item.iconfont.selectedText || item.iconfont.text : item.iconfont.text;
    }
    function getIconfontColor(item, index2) {
      if (!item.iconfont) {
        return;
      }
      return isSelected(index2) ? item.iconfont.selectedColor || item.iconfont.color : item.iconfont.color;
    }
    function getIconStyle() {
      return {
        width: tabBar.iconWidth,
        height: tabBar.iconWidth
      };
    }
    function getIconfontStyle(item, index2) {
      var _a;
      return {
        fontSize: ((_a = item.iconfont) == null ? void 0 : _a.fontSize) || tabBar.iconWidth,
        color: getIconfontColor(item, index2) || BLUR_EFFECT_COLOR_DARK
      };
    }
    function getLabelStyle(item, index2) {
      return {
        color: getTextColor(index2),
        fontSize: tabBar.fontSize,
        lineHeight: "normal",
        marginTop: !item.iconPath ? "inherit" : tabBar.spacing
      };
    }
    return () => (openBlock(), createBlock("uni-tabbar", { class: "uni-tabbar-" + tabBar.position }, [createVNode("div", {
      class: "uni-tabbar",
      style: style.value
    }, [createVNode("div", {
      class: "uni-tabbar-border",
      style: borderStyle.value
    }), normalizeVNode(() => createFor(() => visibleList.value, (item, index2) => (openBlock(), createBlock("div", {
      class: "uni-tabbar__item",
      style: getItemStyle(item.value)
    }, [normalizeVNode(() => __UNI_FEATURE_TABBAR_MIDBUTTON__ && (isMidButton(item.value) ? (openBlock(), createBlock("div", {
      key: 0,
      class: "uni-tabbar__mid",
      style: getMidButtonStyle(item.value)
    }, [getIconPath(item.value, index2.value) ? (openBlock(), createBlock("img", {
      key: 0,
      style: {
        width: getMidButton(item.value).iconWidth,
        height: getMidButton(item.value).iconWidth
      },
      src: getRealPath(getIconPath(item.value, index2.value))
    })) : normalizeVNode(() => null)])) : createCommentVNode("", true))), createVNode("div", {
      class: "uni-tabbar__bd",
      style: { height: tabBar.height }
    }, [
      getIconfontText(item.value, index2.value) ? (openBlock(), createBlock("div", {
        key: 0,
        class: getIconClass(item.value),
        style: getIconStyle()
      }, [item.value.type !== "midButton" ? (openBlock(), createBlock("div", {
        key: 0,
        class: "uni-tabbar__iconfont",
        style: getIconfontStyle(item.value, index2.value)
      }, [normalizeVNode(() => getIconfontText(item.value, index2.value))])) : normalizeVNode(() => null)])) : (openBlock(), createBlock(Fragment, { key: 1 }, [getIconPath(item.value, index2.value) ? (openBlock(), createBlock("div", {
        key: 0,
        class: getIconClass(item.value),
        style: getIconStyle()
      }, [item.value.type !== "midButton" ? (openBlock(), createBlock("img", {
        key: 0,
        src: getRealPath(getIconPath(item.value, index2.value))
      })) : normalizeVNode(() => null)])) : normalizeVNode(() => null)], 64)),
      item.value.text ? (openBlock(), createBlock("div", {
        key: 2,
        class: "uni-tabbar__label",
        style: getLabelStyle(item.value, index2.value)
      }, [normalizeVNode(() => item.value.text)])) : normalizeVNode(() => null),
      item.value.redDot ? (openBlock(), createBlock("div", {
        key: 4,
        class: ["uni-tabbar__reddot", item.value.badge ? "uni-tabbar__badge" : ""]
      }, [normalizeVNode(() => item.value.badge)])) : normalizeVNode(() => null)
    ])])), (item, index2) => isRenderedMidButton(item) ? "midButton" : index2, 8))]), createVNode("div", {
      class: "uni-placeholder",
      style: placeholderStyle.value
    })]));
  }
});
function useTabBarCssVar(tabBar) {
  watch(() => tabBar.shown, (value) => {
    updatePageCssVar({ "--window-bottom": normalizeWindowBottom(value ? parseInt(tabBar.height) : 0) });
  });
}
function useVisibleList(tabBar, visibleList) {
  const internalMidButton = __UNI_FEATURE_TABBAR_MIDBUTTON__ ? ref(extend({ type: "midButton" }, tabBar.midButton)) : void 0;
  function setVisibleList() {
    let tempList = [];
    tempList = tabBar.list.filter((item) => item.visible !== false);
    if (__UNI_FEATURE_TABBAR_MIDBUTTON__ && tabBar.midButton) {
      internalMidButton.value = extend({}, _middleButton, internalMidButton.value, tabBar.midButton);
      tempList = tempList.filter((item) => !isMidButton(item));
      if (tempList.length % 2 === 0) {
        tempList.splice(Math.floor(tempList.length / 2), 0, internalMidButton.value);
      }
    }
    visibleList.value = tempList;
  }
  watchEffect(setVisibleList);
}
function useSwitchTab(route, tabBar, visibleList) {
  watchEffect(() => {
    const meta = route.meta;
    if (meta.isTabBar) {
      const pagePath = meta.route;
      const index2 = visibleList.value.findIndex((item) => item.pagePath === pagePath);
      tabBar.selectedIndex = index2;
    }
  });
  return (tabBarItem, index2) => {
    const { type } = tabBarItem;
    if (__UNI_FEATURE_TABBAR_MIDBUTTON__ && type === "midButton") {
      return UniServiceJSBridge.invokeOnCallback(API_ON_TAB_BAR_MID_BUTTON_TAP);
    }
    const { pagePath, text: text2 } = tabBarItem;
    let url = addLeadingSlash(pagePath);
    if (url === __uniRoutes[0].alias) {
      url = "/";
    }
    if (route.path !== url) {
      uni.switchTab({
        from: "tabBar",
        url,
        tabBarText: text2
      });
    } else {
      invokeHook("onTabItemTap", {
        index: index2,
        text: text2,
        pagePath
      });
    }
  };
}
function useTabBarStyle(tabBar) {
  const style = computed(() => {
    let backgroundColor = tabBar.backgroundColor;
    const blurEffect = tabBar.blurEffect;
    if (!backgroundColor) {
      if (blurEffect && blurEffect !== "none") {
        backgroundColor = BLUR_EFFECT_COLORS[blurEffect];
      }
    }
    return {
      backgroundColor: backgroundColor || DEFAULT_BG_COLOR,
      backdropFilter: blurEffect !== "none" ? "blur(10px)" : blurEffect
    };
  });
  const borderStyle = computed(() => {
    const { borderStyle: borderStyle2, borderColor } = tabBar;
    if (borderColor && isString(borderColor)) {
      return { backgroundColor: borderColor };
    }
    return {
      // 主题解析后的 rgba 可直接使用，未解析的变量仍按原有规则回退。
      backgroundColor: BORDER_COLORS[borderStyle2] || (isString(borderStyle2) && borderStyle2.startsWith("rgba(") ? borderStyle2 : BORDER_COLORS["black"])
    };
  });
  const placeholderStyle = computed(() => {
    return { height: tabBar.height };
  });
  return {
    style,
    borderStyle,
    placeholderStyle
  };
}
function isMidButton(item) {
  return item.type === "midButton";
}
function isRenderedMidButton(item) {
  return __UNI_FEATURE_TABBAR_MIDBUTTON__ && isMidButton(item);
}
function getMidButton(item) {
  return item;
}
function getItemStyle(item) {
  if (!isRenderedMidButton(item)) {
    return;
  }
  return {
    flex: "0 0 " + item.width,
    position: "relative"
  };
}
function getMidButtonStyle(item) {
  const { width, height, backgroundImage } = getMidButton(item);
  return {
    width,
    height,
    backgroundImage: backgroundImage ? "url('" + getRealPath(backgroundImage) + "')" : "none"
  };
}
function getIconClass(item) {
  return "uni-tabbar__icon" + (item.text ? " uni-tabbar__icon__diff" : "");
}
const _hoisted_1$4 = { class: "uni-left-window" };
const _hoisted_2$2 = { class: "uni-right-window" };
const _hoisted_3$2 = { key: 5 };
const LayoutComponent = /* @__PURE__ */ defineSystemComponent({
  name: "Layout",
  setup() {
    const rootRef = ref(null);
    const FirstPageComponent = !__UNI_FEATURE_PAGES__ && __uniRoutes[0].component;
    const keepAliveRoute = __UNI_FEATURE_PAGES__ ? useKeepAliveRoute() : void 0;
    keepAliveRoute == null ? void 0 : keepAliveRoute.routeKey;
    const isTabBar = keepAliveRoute == null ? void 0 : keepAliveRoute.isTabBar;
    keepAliveRoute == null ? void 0 : keepAliveRoute.routeCache;
    const route = __UNI_FEATURE_PAGES__ ? useRoute() : void 0;
    const { layoutState, windowState } = useState();
    useMaxWidth(layoutState, rootRef);
    const topWindow = __UNI_FEATURE_TOPWINDOW__ && useTopWindow(layoutState);
    const leftWindow = __UNI_FEATURE_LEFTWINDOW__ && useLeftWindow(layoutState);
    const rightWindow = __UNI_FEATURE_RIGHTWINDOW__ && useRightWindow(layoutState);
    const TopWindow = topWindow && topWindow.component;
    const LeftWindow = leftWindow && leftWindow.component;
    const RightWindow = rightWindow && rightWindow.component;
    const topWindowRef = topWindow && topWindow.windowRef;
    const leftWindowRef = leftWindow && leftWindow.windowRef;
    const rightWindowRef = rightWindow && rightWindow.windowRef;
    const showTabBar = __UNI_FEATURE_TABBAR__ && useShowTabBar();
    const clazz = useAppClass(showTabBar);
    function renderPage() {
      if (__UNI_FEATURE_PAGES__) {
        {
          return (route == null ? void 0 : route.meta.route) ? h(RouterView, { type: unref(isTabBar) ? "tabBar" : "" }, { default: ({ Component }) => h(Fragment, [Component]) }) : null;
        }
      }
      return openBlock(), createBlock(FirstPageComponent);
    }
    function renderTabBar() {
      if (__UNI_FEATURE_TABBAR__) {
        return withDirectives((openBlock(), createBlock(TabBar, { key: 1 })), [[vShow, unref(showTabBar)]]);
      }
    }
    function renderLayout() {
      if (__UNI_FEATURE_RESPONSIVE__) {
        return openBlock(), createBlock(Fragment, { key: 2 }, [normalizeVNode(() => __UNI_FEATURE_TOPWINDOW__ && TopWindow && withDirectives((openBlock(), createBlock("uni-top-window", _hoisted_3$2, [createVNode("div", {
          class: "uni-top-window",
          style: layoutState.topWindowStyle
        }, [createVNode(TopWindow, mergeProps({
          ref: topWindowRef,
          "navigation-bar-title-text": layoutState.navigationBarTitleText
        }, windowState.value), null, 16)]), createVNode("div", {
          class: "uni-top-window--placeholder",
          style: { height: layoutState.topWindowHeight + "px" }
        })])), [[vShow, layoutState.showTopWindow || layoutState.apiShowTopWindow]])), createVNode("uni-content", null, [
          createVNode("uni-main", null, [normalizeVNode(() => renderPage()), normalizeVNode(() => renderTabBar())]),
          normalizeVNode(() => __UNI_FEATURE_LEFTWINDOW__ && LeftWindow && withDirectives((openBlock(), createBlock("uni-left-window", {
            key: 3,
            "data-show": layoutState.apiShowLeftWindow || void 0,
            style: layoutState.leftWindowStyle
          }, [layoutState.apiShowLeftWindow ? (openBlock(), createBlock("div", {
            key: 0,
            class: "uni-mask"
          })) : normalizeVNode(() => null), createVNode("div", _hoisted_1$4, [createVNode(LeftWindow, mergeProps({ ref: leftWindowRef }, windowState.value), null, 16)])])), [[vShow, layoutState.showLeftWindow || layoutState.apiShowLeftWindow]])),
          normalizeVNode(() => __UNI_FEATURE_RIGHTWINDOW__ && RightWindow && withDirectives((openBlock(), createBlock("uni-right-window", {
            key: 4,
            "data-show": layoutState.apiShowRightWindow || void 0,
            style: layoutState.rightWindowStyle
          }, [layoutState.apiShowRightWindow ? (openBlock(), createBlock("div", {
            key: 0,
            class: "uni-mask"
          })) : normalizeVNode(() => null), createVNode("div", _hoisted_2$2, [createVNode(RightWindow, mergeProps({ ref: rightWindowRef }, windowState.value), null, 16)])])), [[vShow, layoutState.showRightWindow || layoutState.apiShowRightWindow]]))
        ])], 64);
      }
      return openBlock(), createBlock(Fragment, null, [normalizeVNode(() => renderPage()), normalizeVNode(() => renderTabBar())], 64);
    }
    return () => (openBlock(), createBlock("uni-app", {
      ref: rootRef,
      class: clazz.value
    }, [normalizeVNode(() => renderLayout())], 512));
  }
});
function useAppClass(showTabBar) {
  const showMaxWidth = ref(false);
  return computed(() => {
    return {
      "uni-app--showtabbar": showTabBar && showTabBar.value,
      "uni-app--tabbar-top": __UNI_FEATURE_TABBAR__ && useTabBar().position === "top",
      "uni-app--maxwidth": showMaxWidth.value
    };
  });
}
function initMediaQuery(minWidth, callback) {
  {
    return false;
  }
}
function useMaxWidth(layoutState, rootRef) {
  const route = usePageRoute();
  function checkMaxWidth() {
    const windowWidth = document.body.clientWidth;
    const pages = getCurrentBasePages();
    let meta = {};
    if (pages.length > 0) {
      const curPage = pages[pages.length - 1];
      meta = getPage$BasePage(curPage).meta;
    } else {
      const routeOptions = getRouteOptions(route.path, true);
      if (routeOptions) {
        meta = routeOptions.meta;
      }
    }
    const maxWidth = parseInt(String((hasOwn(meta, "maxWidth") ? meta.maxWidth : __uniConfig.globalStyle.maxWidth) || Number.MAX_SAFE_INTEGER));
    let showMaxWidth = false;
    if (windowWidth > maxWidth) {
      showMaxWidth = true;
    } else {
      showMaxWidth = false;
    }
    if (showMaxWidth && maxWidth) {
      layoutState.marginWidth = (windowWidth - maxWidth) / 2;
      nextTick(() => {
        const rootEl = rootRef.value;
        if (rootEl) {
          rootEl.setAttribute("style", "max-width:" + maxWidth + "px;margin:0 auto;");
        }
      });
    } else {
      layoutState.marginWidth = 0;
      nextTick(() => {
        const rootEl = rootRef.value;
        if (rootEl) {
          rootEl.removeAttribute("style");
        }
      });
    }
  }
  watch([() => route.path], checkMaxWidth);
  onMounted(() => {
    checkMaxWidth();
    window.addEventListener("resize", checkMaxWidth);
  });
}
function useState() {
  const route = usePageRoute();
  if (!__UNI_FEATURE_RESPONSIVE__) {
    const layoutState2 = reactive({
      marginWidth: 0,
      leftWindowWidth: 0,
      rightWindowWidth: 0
    });
    watch(() => layoutState2.marginWidth, (value) => updateCssVar({ "--window-margin": value + "px" }));
    watch(() => layoutState2.leftWindowWidth + layoutState2.marginWidth, (value) => {
      updateCssVar({ "--window-left": value + "px" });
    });
    watch(() => layoutState2.rightWindowWidth + layoutState2.marginWidth, (value) => {
      updateCssVar({ "--window-right": value + "px" });
    });
    return {
      layoutState: layoutState2,
      windowState: computed(() => ({}))
    };
  }
  const topWindowMediaQuery = ref(false);
  const leftWindowMediaQuery = ref(false);
  const rightWindowMediaQuery = ref(false);
  const showTopWindow = computed(() => __UNI_FEATURE_TOPWINDOW__ && route.meta.topWindow !== false && topWindowMediaQuery.value);
  const showLeftWindow = computed(() => __UNI_FEATURE_LEFTWINDOW__ && route.meta.leftWindow !== false && leftWindowMediaQuery.value);
  const showRightWindow = computed(() => __UNI_FEATURE_RIGHTWINDOW__ && route.meta.rightWindow !== false && rightWindowMediaQuery.value);
  const layoutState = reactive({
    topWindowMediaQuery,
    showTopWindow,
    apiShowTopWindow: false,
    leftWindowMediaQuery,
    showLeftWindow,
    apiShowLeftWindow: false,
    rightWindowMediaQuery,
    showRightWindow,
    apiShowRightWindow: false,
    topWindowHeight: 0,
    marginWidth: 0,
    leftWindowWidth: 0,
    rightWindowWidth: 0,
    navigationBarTitleText: "",
    topWindowStyle: {},
    leftWindowStyle: {},
    rightWindowStyle: {}
  });
  const props2 = [
    "topWindow",
    "leftWindow",
    "rightWindow"
  ];
  props2.forEach((prop) => {
    var _a;
    const matchMedia = (_a = __uniConfig[prop]) == null ? void 0 : _a.matchMedia;
    if (matchMedia && hasOwn(matchMedia, "minWidth")) {
      matchMedia.minWidth;
    }
    const matches = initMediaQuery();
    layoutState[`${prop}MediaQuery`] = matches;
  });
  watch(() => layoutState.topWindowHeight, (value) => updateCssVar({ "--top-window-height": value + "px" }));
  watch(() => layoutState.marginWidth, (value) => updateCssVar({ "--window-margin": value + "px" }));
  watch(() => (layoutState.showLeftWindow && !layoutState.apiShowLeftWindow ? layoutState.leftWindowWidth : 0) + layoutState.marginWidth, (value) => {
    updateCssVar({ "--window-left": value + "px" });
  });
  watch(() => (layoutState.showRightWindow && !layoutState.apiShowRightWindow ? layoutState.rightWindowWidth : 0) + layoutState.marginWidth, (value) => {
    updateCssVar({ "--window-right": value + "px" });
  });
  UniServiceJSBridge.on(ON_NAVIGATION_BAR_CHANGE, (navigationBar) => {
    layoutState.navigationBarTitleText = navigationBar.titleText;
  });
  const windowState = computed(() => ({
    matchTopWindow: layoutState.topWindowMediaQuery,
    showTopWindow: layoutState.showTopWindow || layoutState.apiShowTopWindow,
    matchLeftWindow: layoutState.leftWindowMediaQuery,
    showLeftWindow: layoutState.showLeftWindow || layoutState.apiShowLeftWindow,
    matchRightWindow: layoutState.rightWindowMediaQuery,
    showRightWindow: layoutState.showRightWindow || layoutState.apiShowRightWindow
  }));
  return {
    layoutState,
    windowState
  };
}
function useShowTabBar() {
  const route = usePageRoute();
  const tabBar = useTabBar();
  const showTabBar = computed(() => route.meta.isTabBar && tabBar.shown);
  return showTabBar;
}
function useTopWindow(layoutState) {
  const { component, style } = __uniConfig.topWindow;
  const windowRef = ref(null);
  function updateWindow() {
    const instance = windowRef.value;
    if (!instance) {
      return;
    }
    const el = instance.$el;
    if (!el) {
      return;
    }
    const uniTopWindowStyleEl = el.parentElement;
    if (!uniTopWindowStyleEl) {
      return;
    }
    const height = uniTopWindowStyleEl.getBoundingClientRect().height;
    layoutState.topWindowHeight = height;
  }
  watch(() => windowRef.value, () => {
    updateWindow();
  });
  watch(() => layoutState.showTopWindow || layoutState.apiShowTopWindow, () => nextTick(updateWindow));
  watch(() => layoutState.topWindowStyle, () => nextTick(updateWindow));
  layoutState.topWindowStyle = style;
  return {
    component,
    windowRef
  };
}
function useLeftWindow(layoutState) {
  const { component, style } = __uniConfig.leftWindow;
  const windowRef = ref(null);
  function updateWindow() {
    const instance = windowRef.value;
    if (!instance) {
      return;
    }
    const el = instance.$el;
    if (!el) {
      return;
    }
    const uniLeftWindowStyleEl = el.parentElement && el.parentElement.parentElement;
    if (!uniLeftWindowStyleEl) {
      return;
    }
    const width = uniLeftWindowStyleEl.getBoundingClientRect().width;
    layoutState.leftWindowWidth = width;
  }
  watch(() => windowRef.value, () => {
    updateWindow();
  });
  watch(() => layoutState.showLeftWindow || layoutState.apiShowLeftWindow, () => nextTick(updateWindow));
  watch(() => layoutState.leftWindowStyle, () => nextTick(updateWindow));
  layoutState.leftWindowStyle = style;
  return {
    component,
    windowRef
  };
}
function useRightWindow(layoutState) {
  const { component, style } = __uniConfig.rightWindow;
  const windowRef = ref(null);
  function updateWindow() {
    const instance = windowRef.value;
    if (!instance) {
      return;
    }
    const el = instance.$el;
    if (!el) {
      return;
    }
    const uniRightWindowStyleEl = el.parentElement && el.parentElement.parentElement;
    if (!uniRightWindowStyleEl) {
      return;
    }
    const width = uniRightWindowStyleEl.getBoundingClientRect().width;
    layoutState.rightWindowWidth = width;
  }
  watch(() => windowRef.value, () => {
    updateWindow();
  });
  watch(() => layoutState.showRightWindow || layoutState.apiShowRightWindow, () => nextTick(updateWindow));
  watch(() => layoutState.rightWindowStyle, () => nextTick(updateWindow));
  layoutState.rightWindowStyle = style;
  return {
    component,
    windowRef
  };
}
const _sfc_main$u = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "AsyncLoading",
    __reserved: true,
    compatConfig: { MODE: 3 }
  },
  __name: "asyncLoading",
  __ssrInlineRender: true,
  __vapor: true,
  setup(__props) {
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "uni-async-loading" }, _attrs))}><i class="uni-loading"></i></div>`);
    };
  }
});
const _sfc_setup$u = _sfc_main$u.setup;
_sfc_main$u.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("src/framework/components/async-loading/asyncLoading.vue");
  return _sfc_setup$u ? _sfc_setup$u(props2, ctx) : void 0;
};
const _sfc_main$t = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "AsyncError",
    __reserved: true,
    compatConfig: { MODE: 3 }
  },
  __name: "asyncError",
  __ssrInlineRender: true,
  props: ["error"],
  __vapor: true,
  setup(__props) {
    initI18nAsyncMsgsOnce();
    const { t } = useI18n();
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ class: "uni-async-error" }, _attrs))}>${ssrInterpolate(unref(t)("uni.async.error"))}</div>`);
    };
  }
});
const _sfc_setup$t = _sfc_main$t.setup;
_sfc_main$t.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("src/framework/components/async-error/asyncError.vue");
  return _sfc_setup$t ? _sfc_setup$t(props2, ctx) : void 0;
};
let appVm;
let $uniApp;
{
  class UniAppImpl {
    get vm() {
      return appVm;
    }
    get $vm() {
      return appVm;
    }
    get globalData() {
      return (appVm == null ? void 0 : appVm.globalData) || {};
    }
    getAndroidApplication() {
      return null;
    }
    getHarmonyAbility() {
      return null;
    }
  }
  const uniApp = new UniAppImpl();
  $uniApp = process.env.NODE_ENV !== "production" ? createUniAppMethodWarningProxy(uniApp) : uniApp;
}
function getApp$1() {
  {
    return $uniApp;
  }
}
function initApp$1(vm) {
  appVm = vm;
  Object.defineProperty(appVm.$.ctx, "$children", {
    get() {
      return getCurrentBasePages().map((page) => page.$vm);
    }
  });
  const app = appVm.$.appContext.app;
  if (!app.component(_sfc_main$u.name)) {
    app.component(_sfc_main$u.name, _sfc_main$u);
  }
  if (!app.component(_sfc_main$t.name)) {
    app.component(_sfc_main$t.name, _sfc_main$t);
  }
  initAppVm(appVm);
  defineGlobalData(appVm);
}
function wrapperComponentSetup(comp, { type, clone, init, setup, before, options }) {
  if (clone) {
    comp = extend({}, comp);
  }
  before && before(comp);
  const oldSetup = comp.setup;
  comp.setup = (props2, ctx) => {
    const instance = getCurrentInstance();
    init(instance.proxy);
    setup(instance);
    if (oldSetup) {
      return oldSetup(props2, ctx);
    }
  };
  if (type === "page" || type === "window") {
    const styleIsolation = comp.styleIsolation || (__uniConfig.styleIsolation || {})[comp.__filename];
    if (styleIsolation !== "isolated") {
      comp.styleIsolation = "app";
    }
  }
  return comp;
}
function setupComponent(comp, options) {
  if (comp && (comp.__esModule || comp[Symbol.toStringTag] === "Module")) {
    return wrapperComponentSetup(comp.default, options);
  }
  return wrapperComponentSetup(comp, options);
}
function setupWindow(comp, id) {
  return setupComponent(comp, {
    type: "window",
    init: (vm) => {
      {
        vm.$basePage = {
          id
        };
      }
    },
    setup(instance) {
      instance.$pageInstance = instance;
    }
  });
}
function setupPage(comp, path) {
  if (process.env.NODE_ENV !== "production") {
    comp.__mpType = "page";
  }
  if (path) {
    comp.__filename = path;
  }
  return setupComponent(comp, {
    type: "page",
    clone: true,
    // 页面组件可能会被其他地方手动引用，比如 windows 等，需要 clone 一份新的作为页面组件
    before(comp2) {
      comp2.inheritAttrs = false;
    },
    init: initPage,
    setup(instance) {
      instance.$pageInstance = instance;
      const route = usePageRoute();
      __UNI_FEATURE_PAGES__ ? useRouter() : void 0;
      const query = decodedQuery(route.query);
      instance.__pageQuery = query;
      {
        const pageInstance = getPageInstanceByChild(instance);
        if (isDialogPageInstance(pageInstance)) {
          const dialogQuery = decodedQuery(
            parseQuery(
              (pageInstance == null ? void 0 : pageInstance.attrs.route).split("?")[1] || ""
            )
          );
          instance.__pageQuery = dialogQuery;
        }
      }
      getPage$BasePage(instance.proxy).options = query;
      instance.proxy.options = query;
      {
        return query;
      }
    }
  });
}
function setupApp(comp) {
  if (process.env.NODE_ENV !== "production") {
    comp.__mpType = "app";
  }
  return setupComponent(comp, {
    init: initApp$1,
    setup(instance) {
      const route = usePageRoute();
      {
        return route.query;
      }
    },
    before(comp2) {
      comp2.mpType = "app";
      const { setup } = comp2;
      comp2.setup = (props2, ctx) => {
        const res = setup && setup(props2, ctx);
        if (isPromise(res)) {
          return res.then(
            (value) => isFunction(value) ? EMPTY_OBJ : value || EMPTY_OBJ
          );
        }
        return isFunction(res) ? EMPTY_OBJ : res;
      };
      comp2.ssrRender = (_ctx, push, parent) => {
        push(ssrRenderComponent(LayoutComponent, null, null, parent));
      };
    }
  });
}
function updateDocumentTitle(title) {
  {
    const ssrContext = getApp$1().$vm.$.appContext.provides[ssrContextKey];
    if (ssrContext) {
      ssrContext[UNI_SSR_TITLE] = title;
    }
  }
  UniServiceJSBridge.emit(ON_NAVIGATION_BAR_CHANGE, { titleText: title });
}
function useDocumentTitle(pageMeta) {
  function update() {
    updateDocumentTitle(pageMeta.navigationBar.titleText);
  }
  watchEffect(update);
  onActivated(update);
}
const dialogPageRenderer = /* @__PURE__ */ shallowRef();
function hexToRgba(hex) {
  if (!hex) {
    return {
      r: 0,
      g: 0,
      b: 0,
      a: 0
    };
  }
  let tmpHex = hex.slice(1);
  const tmpHexLen = tmpHex.length;
  if (![3, 4, 6, 8].includes(tmpHexLen)) {
    return {
      r: 0,
      g: 0,
      b: 0,
      a: 0
    };
  }
  if (tmpHexLen === 3 || tmpHexLen === 4) {
    tmpHex = tmpHex.replace(/(\w{1})/g, "$1$1");
  }
  let [sr, sg, sb, sa] = tmpHex.match(/(\w{2})/g);
  const r = parseInt(sr, 16), g = parseInt(sg, 16), b = parseInt(sb, 16);
  if (!sa) {
    return { r, g, b, a: 1 };
  }
  return {
    r,
    g,
    b,
    a: (`0x100${sa}` - 65536) / 255
  };
}
function usePageHeadTransparentBackgroundColor(backgroundColor) {
  const { r, g, b } = hexToRgba(backgroundColor);
  return `rgba(${r},${g},${b},0)`;
}
function usePageHeadTransparent(headRef, {
  id,
  navigationBar: { titleColor, coverage, backgroundColor }
}) {
  let A = 0;
  const rgb = computed(() => hexToRgba(backgroundColor));
  const offset = parseInt(coverage);
  let titleElem;
  let transparentElemStyle;
  const iconElemsPaths = [];
  const borderRadiusElemsStyles = [];
  const oldColors = [];
  onMounted(() => {
    const $el = headRef.value;
    transparentElemStyle = $el.style;
    titleElem = $el.querySelector(".uni-page-head__title");
    const borderRadiusElems = $el.querySelectorAll(
      ".uni-page-head-btn"
    );
    const iconSvgElems = $el.querySelectorAll(
      "svg path"
    );
    for (let i = 0; i < iconSvgElems.length; i++) {
      iconElemsPaths.push(iconSvgElems[i]);
    }
    for (let i = 0; i < borderRadiusElems.length; i++) {
      const borderRadiusElem = borderRadiusElems[i];
      oldColors.push(getComputedStyle(borderRadiusElem).backgroundColor);
      borderRadiusElemsStyles.push(borderRadiusElem.style);
    }
  });
  useOn(id + ".onPageScroll", ({ scrollTop }) => {
    const alpha = Math.min(scrollTop / offset, 1);
    if (alpha === 1 && A === 1) {
      return;
    }
    if (alpha > 0.5 && A <= 0.5) {
      iconElemsPaths.forEach(function(iconElemPath) {
        iconElemPath.setAttribute(
          iconElemPath.getAttribute("fill") === "none" ? "stroke" : "fill",
          titleColor
        );
      });
    } else if (alpha <= 0.5 && A > 0.5) {
      iconElemsPaths.forEach(function(iconElemPath) {
        iconElemPath.setAttribute(
          iconElemPath.getAttribute("fill") === "none" ? "stroke" : "fill",
          "#fff"
        );
      });
    }
    A = alpha;
    if (titleElem) {
      titleElem.style.opacity = alpha;
    }
    const bg = rgb.value;
    transparentElemStyle.backgroundColor = `rgba(${bg.r},${bg.g},${bg.b},${alpha})`;
    borderRadiusElemsStyles.forEach(function(borderRadiusElemStyle, index2) {
      const oldColor = oldColors[index2];
      const rgba = oldColor.match(/[\d+\.]+/g);
      rgba[3] = (1 - alpha) * (rgba.length === 4 ? rgba[3] : 1);
      borderRadiusElemStyle.backgroundColor = `rgba(${rgba})`;
    });
  });
}
let NavigationBarLoading;
const _hoisted_1$3 = { class: "uni-page-head-bd" };
const _hoisted_2$1 = { class: "uni-page-head-search-icon" };
const _hoisted_3$1 = { class: "uni-page-head-btn" };
const _hoisted_4$1 = {
  width: "26",
  height: "26",
  viewBox: "0 0 32 32"
};
const _hoisted_5$1 = { class: "uni-page-head-hd" };
const _hoisted_6$1 = { class: "uni-page-head-ft" };
const ICON_PATHS = {
  none: "",
  forward: "M11 7.844q-0.25-0.219-0.25-0.578t0.25-0.578q0.219-0.25 0.563-0.25t0.563 0.25l9.656 9.125q0.125 0.125 0.188 0.297t0.063 0.328q0 0.188-0.063 0.359t-0.188 0.297l-9.656 9.125q-0.219 0.25-0.563 0.25t-0.563-0.25q-0.25-0.219-0.25-0.578t0.25-0.609l9.063-8.594-9.063-8.594z",
  back: "",
  select: "",
  search: "",
  share: "M26.563 24.844q0 0.125-0.109 0.234t-0.234 0.109h-17.938q-0.125 0-0.219-0.109t-0.094-0.234v-13.25q0-0.156 0.094-0.25t0.219-0.094h5.5v-1.531h-6q-0.531 0-0.906 0.391t-0.375 0.922v14.375q0 0.531 0.375 0.922t0.906 0.391h18.969q0.531 0 0.891-0.391t0.359-0.953v-5.156h-1.438v4.625zM29.813 10.969l-5.125-5.375-1.031 1.094 3.438 3.594-3.719 0.031q-2.313 0.188-4.344 1.125t-3.578 2.422-2.5 3.453-1.109 4.188l-0.031 0.25h1.469v-0.219q0.156-1.875 1-3.594t2.25-3.063 3.234-2.125 3.828-0.906l0.188-0.031 3.313-0.031-3.438 3.625 1.031 1.063 5.125-5.375-0.031-0.063 0.031-0.063z",
  favorite: "M27.594 13.375q-0.063-0.188-0.219-0.313t-0.344-0.156l-7.094-0.969-3.219-6.406q-0.094-0.188-0.25-0.281t-0.375-0.094q-0.188 0-0.344 0.094t-0.25 0.281l-3.125 6.438-7.094 1.094q-0.188 0.031-0.344 0.156t-0.219 0.313q-0.031 0.188 0.016 0.375t0.172 0.313l5.156 4.969-1.156 7.063q-0.031 0.188 0.047 0.375t0.234 0.313q0.094 0.063 0.188 0.094t0.219 0.031q0.063 0 0.141-0.031t0.172-0.063l6.313-3.375 6.375 3.313q0.063 0.031 0.141 0.047t0.172 0.016q0.188 0 0.344-0.094t0.25-0.281q0.063-0.094 0.078-0.234t-0.016-0.234q0-0.031 0-0.063l-1.25-6.938 5.094-5.031q0.156-0.156 0.203-0.344t-0.016-0.375zM11.469 19.063q0.031-0.188-0.016-0.344t-0.172-0.281l-4.406-4.25 6.063-0.906q0.156-0.031 0.297-0.125t0.203-0.25l2.688-5.531 2.75 5.5q0.063 0.156 0.203 0.25t0.297 0.125l6.094 0.844-4.375 4.281q-0.125 0.125-0.172 0.297t-0.016 0.328l1.063 6.031-5.438-2.813q-0.156-0.094-0.328-0.078t-0.297 0.078l-5.438 2.875 1-6.031z",
  home: "M23.719 16.5q-0.313 0-0.531 0.219t-0.219 0.5v7.063q0 0.219-0.172 0.391t-0.391 0.172h-12.344q-0.25 0-0.422-0.172t-0.172-0.391v-7.063q0-0.281-0.219-0.5t-0.531-0.219q-0.281 0-0.516 0.219t-0.234 0.5v7.063q0.031 0.844 0.625 1.453t1.438 0.609h12.375q0.844 0 1.453-0.609t0.609-1.453v-7.063q0-0.125-0.063-0.266t-0.156-0.234q-0.094-0.125-0.234-0.172t-0.297-0.047zM26.5 14.875l-8.813-8.813q-0.313-0.313-0.688-0.453t-0.781-0.141-0.781 0.141-0.656 0.422l-8.813 8.844q-0.188 0.219-0.188 0.516t0.219 0.484q0.094 0.125 0.234 0.172t0.297 0.047q0.125 0 0.25-0.047t0.25-0.141l8.781-8.781q0.156-0.156 0.406-0.156t0.406 0.156l8.813 8.781q0.219 0.188 0.516 0.188t0.516-0.219q0.188-0.188 0.203-0.484t-0.172-0.516z",
  menu: "M8.938 18.313q0.875 0 1.484-0.609t0.609-1.453-0.609-1.453-1.484-0.609q-0.844 0-1.453 0.609t-0.609 1.453 0.609 1.453 1.453 0.609zM16.188 18.313q0.875 0 1.484-0.609t0.609-1.453-0.609-1.453-1.484-0.609q-0.844 0-1.453 0.609t-0.609 1.453 0.609 1.453 1.453 0.609zM23.469 18.313q0.844 0 1.453-0.609t0.609-1.453-0.609-1.453-1.453-0.609q-0.875 0-1.484 0.609t-0.609 1.453 0.609 1.453 1.484 0.609z",
  close: ""
};
const ICON_FONTS = {
  back: ICON_FONT_BACK,
  select: ICON_FONT_BACK,
  close: ICON_FONT_CLOSE,
  search: ICON_FONT_SEARCH
};
function createPageHeadIconTsx(type, color, size) {
  const font2 = ICON_FONTS[type];
  return font2 ? (openBlock(), createBlock("i", {
    key: 1,
    class: "uni-icon-font",
    style: {
      color,
      fontSize: typeof size === "number" ? size + "px" : size
    }
  }, [normalizeVNode(() => font2)])) : null;
}
const PageHead = /* @__PURE__ */ defineSystemComponent({
  name: "PageHead",
  setup() {
    const headRef = ref(null);
    const pageMeta = usePageMeta();
    const navigationBar = useTheme(pageMeta.navigationBar, () => {
      const _navigationBar = parseTheme(pageMeta.navigationBar);
      navigationBar.backgroundColor = _navigationBar.backgroundColor;
      navigationBar.titleColor = _navigationBar.titleColor;
    });
    const { clazz, style } = usePageHead(navigationBar);
    const buttons = __UNI_FEATURE_NAVIGATIONBAR_BUTTONS__ && usePageHeadButtons(pageMeta);
    const searchInput = __UNI_FEATURE_NAVIGATIONBAR_SEARCHINPUT__ && navigationBar.searchInput && usePageHeadSearchInput(pageMeta);
    const searchFocus = searchInput && searchInput.focus;
    const searchText = searchInput && searchInput.text;
    const searchComposing = searchInput && searchInput.composing;
    searchInput && searchInput.onClick;
    searchInput && searchInput.onFocus;
    searchInput && searchInput.onBlur;
    searchInput && searchInput.onInput;
    searchInput && searchInput.onConfirm;
    __UNI_FEATURE_NAVIGATIONBAR_TRANSPARENT__ && navigationBar.type === "transparent" && usePageHeadTransparent(headRef, pageMeta);
    function renderTitle() {
      return openBlock(), createBlock("div", _hoisted_1$3, [createVNode("div", {
        class: "uni-page-head__title",
        style: {
          fontSize: navigationBar.titleSize,
          opacity: navigationBar.type === "transparent" ? 0 : 1
        }
      }, [navigationBar.loading ? (openBlock(), createBlock(NavigationBarLoading, {
        key: 0,
        style: "display: inline-block; width: 20px; height: 20px; margin-top: 7px;"
      })) : (openBlock(), createBlock(Fragment, { key: 1 }, [navigationBar.titleImage ? (openBlock(), createBlock("img", {
        key: 0,
        src: navigationBar.titleImage,
        class: "uni-page-head__title_image"
      })) : (openBlock(), createBlock(Fragment, { key: 1 }, [normalizeVNode(() => navigationBar.titleText)], 64))], 64))])]);
    }
    function renderTitleOrSearch() {
      if (__UNI_FEATURE_NAVIGATIONBAR_SEARCHINPUT__) {
        return navigationBar.searchInput ? (openBlock(), createBlock("div", {
          key: 2,
          class: "uni-page-head-search",
          style: {
            borderRadius: navigationBar.searchInput.borderRadius,
            backgroundColor: navigationBar.searchInput.backgroundColor
          }
        }, [createVNode("div", {
          style: { color: navigationBar.searchInput.placeholderColor },
          class: ["uni-page-head-search-placeholder", `uni-page-head-search-placeholder-${unref(searchFocus) || unref(searchText) ? "left" : navigationBar.searchInput.align}`]
        }, [createVNode("div", _hoisted_2$1, [normalizeVNode(() => createPageHeadIconTsx("search", navigationBar.searchInput.placeholderColor, 20))]), normalizeVNode(() => !(unref(searchText) || unref(searchComposing)) && (openBlock(), createBlock(Fragment, { key: 3 }, [normalizeVNode(() => navigationBar.searchInput.placeholder)], 64)))]), navigationBar.searchInput.disabled ? (openBlock(), createBlock(Input, {
          key: 0,
          disabled: true,
          style: { color: navigationBar.searchInput.color },
          "placeholder-style": "color: " + navigationBar.searchInput.placeholderColor,
          class: "uni-page-head-search-input",
          "confirm-type": "search"
        })) : (openBlock(), createBlock(Input, {
          key: 1,
          focus: navigationBar.searchInput.autoFocus,
          style: { color: navigationBar.searchInput.color },
          "placeholder-style": "color: " + navigationBar.searchInput.placeholderColor,
          class: "uni-page-head-search-input",
          "confirm-type": "search"
        }))])) : renderTitle();
      }
      return renderTitle();
    }
    return () => (openBlock(), createBlock("uni-page-head", { "uni-page-head-type": navigationBar.type || "default" }, [createVNode("div", {
      ref: headRef,
      class: clazz.value,
      style: style.value
    }, [
      createVNode("div", _hoisted_5$1, [normalizeVNode(() => __UNI_FEATURE_PAGES__ && !pageMeta.isQuit && (openBlock(), createBlock("div", _hoisted_3$1, [(openBlock(), createBlock("svg", _hoisted_4$1, [createVNode("path", {
        d: ICON_PATH_BACK,
        fill: "none",
        stroke: navigationBar.type === "transparent" ? "#fff" : navigationBar.titleColor,
        "stroke-width": "2",
        "stroke-linecap": "round"
      })]))]))), normalizeVNode(() => __UNI_FEATURE_NAVIGATIONBAR_BUTTONS__ && buttons && (openBlock(), createBlock(Fragment, null, [normalizeVNode(() => createFor(() => buttons.left, (button) => (openBlock(), createBlock("div", {
        class: button.value.btnClass,
        style: button.value.btnStyle,
        "badge-text": button.value.badgeText
      }, [button.value.btnIconPath ? (openBlock(), createBlock("svg", {
        key: 0,
        width: getSvgSize(button.value.iconStyle.fontSize),
        height: getSvgSize(button.value.iconStyle.fontSize),
        viewBox: "0 0 32 32"
      }, [createVNode("path", {
        d: button.value.btnIconPath,
        fill: getSvgColor(button.value.iconStyle.color)
      })])) : (openBlock(), createBlock(Fragment, { key: 1 }, [button.value.btnIconType && ICON_FONTS[button.value.btnIconType] ? (openBlock(), createBlock(Fragment, { key: 0 }, [normalizeVNode(() => createPageHeadIconTsx(button.value.btnIconType, button.value.iconStyle.color || "currentColor", button.value.iconStyle.fontSize || 27))], 64)) : (openBlock(), createBlock(Fragment, { key: 1 }, [button.value.btnSelect ? (openBlock(), createBlock("span", {
        key: 0,
        style: button.value.iconStyle
      }, [createVNode("i", {
        class: "uni-btn-icon",
        innerHTML: button.value.btnText
      }), normalizeVNode(() => createPageHeadIconTsx("select", "currentColor", 14))])) : (openBlock(), createBlock("i", {
        key: 1,
        class: "uni-btn-icon",
        style: button.value.iconStyle,
        innerHTML: button.value.btnText
      }))], 64))], 64))])), (button, index2) => index2, 8))], 64)))]),
      normalizeVNode(() => renderTitleOrSearch()),
      createVNode("div", _hoisted_6$1, [normalizeVNode(() => __UNI_FEATURE_NAVIGATIONBAR_BUTTONS__ && buttons && (openBlock(), createBlock(Fragment, null, [normalizeVNode(() => createFor(() => buttons.right, (button) => (openBlock(), createBlock("div", {
        class: button.value.btnClass,
        style: button.value.btnStyle,
        "badge-text": button.value.badgeText
      }, [button.value.btnIconPath ? (openBlock(), createBlock("svg", {
        key: 0,
        width: getSvgSize(button.value.iconStyle.fontSize),
        height: getSvgSize(button.value.iconStyle.fontSize),
        viewBox: "0 0 32 32"
      }, [createVNode("path", {
        d: button.value.btnIconPath,
        fill: getSvgColor(button.value.iconStyle.color)
      })])) : (openBlock(), createBlock(Fragment, { key: 1 }, [button.value.btnIconType && ICON_FONTS[button.value.btnIconType] ? (openBlock(), createBlock(Fragment, { key: 0 }, [normalizeVNode(() => createPageHeadIconTsx(button.value.btnIconType, button.value.iconStyle.color || "currentColor", button.value.iconStyle.fontSize || 27))], 64)) : (openBlock(), createBlock(Fragment, { key: 1 }, [button.value.btnSelect ? (openBlock(), createBlock("span", {
        key: 0,
        style: button.value.iconStyle
      }, [createVNode("i", {
        class: "uni-btn-icon",
        innerHTML: button.value.btnText
      }), normalizeVNode(() => createPageHeadIconTsx("select", "currentColor", 14))])) : (openBlock(), createBlock("i", {
        key: 1,
        class: "uni-btn-icon",
        style: button.value.iconStyle,
        innerHTML: button.value.btnText
      }))], 64))], 64))])), (button, index2) => index2, 8))], 64)))])
    ], 512), normalizeVNode(() => navigationBar.type !== "transparent" && navigationBar.type !== "float" && (openBlock(), createBlock("div", { class: {
      "uni-placeholder": true,
      "uni-placeholder-titlePenetrate": navigationBar.titlePenetrate
    } })))]));
  }
});
function getSvgSize(size) {
  return size == null ? 27 : size;
}
function getSvgColor(color) {
  return color == null ? "#000" : color;
}
function usePageHead(navigationBar) {
  const clazz = computed(() => {
    const { type, titlePenetrate, shadowColorType } = navigationBar;
    const clazz2 = {
      "uni-page-head": true,
      "uni-page-head-transparent": type === "transparent",
      "uni-page-head-titlePenetrate": titlePenetrate === "YES",
      "uni-page-head-shadow": !!shadowColorType
    };
    if (shadowColorType) {
      clazz2[`uni-page-head-shadow-${shadowColorType}`] = true;
    }
    return clazz2;
  });
  const style = computed(() => {
    const backgroundColor = __UNI_FEATURE_NAVIGATIONBAR_TRANSPARENT__ && navigationBar.type === "transparent" ? usePageHeadTransparentBackgroundColor(navigationBar.backgroundColor) : navigationBar.backgroundColor;
    return {
      backgroundColor,
      color: navigationBar.titleColor,
      transitionDuration: navigationBar.duration,
      transitionTimingFunction: navigationBar.timingFunc
    };
  });
  return {
    clazz,
    style
  };
}
function usePageHeadButtons({ id, navigationBar }) {
  const left = [];
  const right = [];
  const { buttons } = navigationBar;
  if (isArray(buttons)) {
    const { type } = navigationBar;
    const isTransparent = type === "transparent";
    const fonts = /* @__PURE__ */ Object.create(null);
    buttons.forEach((btn, index2) => {
      if (btn.fontSrc && !btn.fontFamily) {
        const fontSrc = getRealPath(btn.fontSrc);
        let fontFamily = fonts[fontSrc];
        if (!fontFamily) {
          fontFamily = `font${Date.now()}`;
          fonts[fontSrc] = fontFamily;
          onBeforeMount(() => updateStyle("uni-btn-" + fontFamily, `@font-face{font-family: "${fontFamily}";src: url("${fontSrc}") format("truetype")}`));
        }
        btn.fontFamily = fontFamily;
      }
      const pageHeadBtn = usePageHeadButton(id, index2, btn, isTransparent);
      if (btn.float === "left") {
        left.push(pageHeadBtn);
      } else {
        right.push(pageHeadBtn);
      }
    });
  }
  return {
    left,
    right
  };
}
function usePageHeadButton(pageId, index2, btn, isTransparent) {
  const iconStyle = {
    color: btn.color,
    fontSize: btn.fontSize,
    fontWeight: btn.fontWeight
  };
  if (btn.fontFamily) {
    iconStyle.fontFamily = btn.fontFamily;
  }
  return new Proxy({
    btnClass: {
      "uni-page-head-btn": true,
      "uni-page-head-btn-red-dot": !!(btn.redDot || btn.badgeText),
      "uni-page-head-btn-select": !!btn.select
    },
    btnStyle: {
      backgroundColor: isTransparent ? btn.background : "transparent",
      width: btn.width
    },
    btnText: "",
    btnIconPath: ICON_PATHS[btn.type],
    btnIconType: btn.type,
    badgeText: btn.badgeText,
    iconStyle,
    onClick() {
      invokeHook(pageId, ON_NAVIGATION_BAR_BUTTON_TAP, extend({ index: index2 }, btn));
    },
    btnSelect: btn.select
  }, { get(target, key, receiver) {
    if (["btnText"].includes(key)) {
      return btn.fontSrc && btn.fontFamily ? btn.text.replace("\\u", "&#x") : btn.text;
    } else {
      return Reflect.get(target, key, receiver);
    }
  } });
}
function usePageHeadSearchInput({ id, navigationBar: { searchInput } }) {
  const focus = ref(false);
  const text2 = ref("");
  const composing = ref(false);
  const { disabled } = searchInput;
  if (disabled) {
    const onClick = () => {
      invokeHook(id, ON_NAVIGATION_BAR_SEARCH_INPUT_CLICKED);
    };
    return {
      focus,
      text: text2,
      composing,
      onClick
    };
  }
  const onFocus = () => {
    focus.value = true;
    invokeHook(id, ON_NAVIGATION_BAR_SEARCH_INPUT_FOCUS_CHANGED, { focus: true });
  };
  const onBlur = () => {
    focus.value = false;
    invokeHook(id, ON_NAVIGATION_BAR_SEARCH_INPUT_FOCUS_CHANGED, { focus: false });
  };
  const onInput = (evt) => {
    text2.value = evt.detail.value;
    invokeHook(id, ON_NAVIGATION_BAR_SEARCH_INPUT_CHANGED, { text: text2.value });
  };
  const onConfirm = (evt) => {
    invokeHook(id, ON_NAVIGATION_BAR_SEARCH_INPUT_CONFIRMED, { text: text2.value });
  };
  return {
    focus,
    text: text2,
    composing,
    onFocus,
    onBlur,
    onInput,
    onConfirm
  };
}
function ssrRegisterHelper(comp, filename) {
  if (typeof comp === "function") {
    comp.__setup = () => {
      const ssrContext = useSSRContext();
      (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add(filename);
    };
  } else {
    const setup = comp.setup;
    comp.setup = (props2, ctx) => {
      const ssrContext = useSSRContext();
      (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add(filename);
      if (setup) {
        return setup(props2, ctx);
      }
    };
  }
}
const _sfc_main$s = /* @__PURE__ */ defineComponent$2({
  ...{ name: "PageRefresh" },
  __name: "component",
  __ssrInlineRender: true,
  __vapor: true,
  setup(__props) {
    const { pullToRefresh } = usePageMeta();
    const offset = pullToRefresh.offset;
    const color = pullToRefresh.color;
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<uni-page-refresh${ssrRenderAttrs(_attrs, "uni-page-refresh")}><div style="${ssrRenderStyle({ "margin-top": unref(offset) + "px" })}" class="uni-page-refresh"><div class="uni-page-refresh-inner"><svg${ssrRenderAttr("fill", unref(color))} class="uni-page-refresh__icon" width="24" height="24" viewBox="0 0 24 24"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"></path><path d="M0 0h24v24H0z" fill="none"></path></svg><svg class="uni-page-refresh__spinner" width="24" height="24" viewBox="25 25 50 50"><circle${ssrRenderAttr("stroke", unref(color))} class="uni-page-refresh__path" cx="50" cy="50" r="20" fill="none" stroke-width="4" stroke-miterlimit="10"></circle></svg></div></div></uni-page-refresh>`);
    };
  }
});
const _sfc_setup$s = _sfc_main$s.setup;
_sfc_main$s.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("src/framework/components/page/page-refresh/component.vue");
  return _sfc_setup$s ? _sfc_setup$s(props2, ctx) : void 0;
};
function useBackgroundColorContent(pageMeta, pageBody) {
  function update() {
    {
      return;
    }
  }
  onThemeChange(update);
  watchEffect(update);
  onActivated(update);
}
const __moduleId$1 = "packages/uni-h5/src/framework/components/page/pageBody-vapor.tsx";
function usePageBody(meta, renderPage, options = {}) {
  const pageMeta = __UNI_FEATURE_PULL_DOWN_REFRESH__ ? meta : null;
  const refreshRef = ref(null);
  ref(null);
  useBackgroundColorContent();
  function setBodyRef(element) {
    {
      return;
    }
  }
  onBeforeUnmount(() => {
  });
  const _pageRefresh = null;
  const pageRefresh = ref(null);
  watch(() => pageMeta == null ? void 0 : pageMeta.enablePullDownRefresh, () => {
    pageRefresh.value = (pageMeta == null ? void 0 : pageMeta.enablePullDownRefresh) ? _pageRefresh : null;
  }, { immediate: true });
  return () => {
    var _a;
    return openBlock(), createBlock(Fragment, null, [normalizeVNode(() => {
      var _a2, _b;
      return __UNI_FEATURE_PULL_DOWN_REFRESH__ && !!pageMeta && !!pageMeta.enablePullDownRefresh && (openBlock(), createBlock(_sfc_main$s, {
        ref: refreshRef,
        "data-type": (_a2 = options.attrs) == null ? void 0 : _a2["data-type"],
        style: ((_b = options.attrs) == null ? void 0 : _b["data-type"]) ? options.attrs.style : void 0
      }, null, 512));
    }), createVNode("uni-page-body", mergeProps(options.attrs, {
      "data-page": meta.route,
      "data-page-id": meta.id,
      style: [
        (_a = options.attrs) == null ? void 0 : _a.style,
        options.style,
        { overflowY: meta.disableScroll ? "hidden" : void 0 }
      ],
      ref: setBodyRef
    }, pageRefresh.value), [normalizeVNode(() => renderPage())], 16)], 64);
  };
}
ssrRegisterHelper(usePageBody, __moduleId$1);
const PageComponent = /* @__PURE__ */ defineSystemComponent({
  name: "Page",
  inheritAttrs: false,
  setup() {
    var _a;
    const pageStyle = {};
    let pageMeta = providePageMeta(getStateId());
    const navigationBar = pageMeta.navigationBar;
    const currentInstance = getCurrentInstance();
    const pageBody = shallowRef(null);
    Object.defineProperty(currentInstance, "__pageBodyEl", {
      configurable: true,
      get: () => pageBody.value
    });
    usePageBodyScrollPosition(currentInstance);
    const attrs = currentInstance.attrs;
    const routeComponent = currentInstance.type;
    const PageComponent2 = routeComponent.__uniPageComponent;
    const pageProps = usePageRoute().query;
    useDocumentTitle(pageMeta);
    currentInstance.$dialogPages = ref([]);
    currentInstance.$systemDialogPages = ref([]);
    if (isDialogPageInstance(currentInstance)) {
      pageMeta.route = attrs.route;
      const routePageMeta = (_a = __uniRoutes.find((route) => route.path === pageMeta.route.split("?")[0])) == null ? void 0 : _a.meta;
      if (routePageMeta) {
        routePageMeta.navigationBar = Object.assign(navigationBar, routePageMeta.navigationBar);
        pageMeta = Object.assign(pageMeta, routePageMeta);
      }
      pageMeta.id = createDialogPageId();
      if (!(routePageMeta == null ? void 0 : routePageMeta.backgroundColorContent)) {
        pageMeta.backgroundColorContent = "transparent";
      }
      if (!(routePageMeta == null ? void 0 : routePageMeta.navigationBar.style)) {
        pageMeta.navigationBar.style = "custom";
      }
      if (attrs["data-type"] === SYSTEM_DIALOG_TAG) {
        pageMeta.navigationBar.titleText = "";
      }
      const parentInstance = inject("parentInstance");
      if (currentInstance && parentInstance) {
        currentInstance.$parentInstance = parentInstance;
        assignDialogPage(currentInstance, parentInstance, currentInstance);
      }
    } else {
      provide("parentInstance", currentInstance);
    }
    function assignDialogPage(ctx, parentInstance, currentInstance2) {
      let parentDialogPages = [];
      if (isNormalDialogPageInstance(ctx)) {
        parentDialogPages = parentInstance.$dialogPages.value;
      }
      if (isSystemDialogPageInstance(ctx)) {
        parentDialogPages = parentInstance.$systemDialogPages.value;
      }
      if (!parentDialogPages.length)
        return;
      for (let i = 0; i < parentDialogPages.length; i++) {
        const dialogPage = parentDialogPages[i];
        if (!dialogPage.$assigned) {
          dialogPage.$assigned = true;
          currentInstance2.$dialogPage = dialogPage;
          break;
        }
      }
    }
    const renderPageBody = usePageBody(pageMeta, () => (openBlock(), createBlock(PageComponent2, mergeProps(pageProps, { ref: "page" }), null, 16)), {
      attrs,
      style: pageStyle,
      onElement(element) {
        pageBody.value = element;
      }
    });
    return () => (openBlock(), createBlock(Fragment, null, [
      normalizeVNode(() => __UNI_FEATURE_NAVIGATIONBAR__ && (!isDialogPageInstance(currentInstance) && navigationBar.style !== "custom" ? (openBlock(), createBlock(PageHead, {
        key: 0,
        ref: "pageHead"
      }, null, 512)) : createCommentVNode("", true))),
      normalizeVNode(() => renderPageBody()),
      normalizeVNode(() => {
        var _a2;
        return (_a2 = dialogPageRenderer.value) == null ? void 0 : _a2.call(dialogPageRenderer, currentInstance);
      })
    ], 64));
  }
});
function createVaporPageRouteComponent(pageComponent) {
  return Object.assign({}, PageComponent, {
    __uniPageComponent: pageComponent
  });
}
const systemRoutes = [];
function registerSystemRoute(route, page, meta = {}) {
  if (systemRoutes.includes(route)) {
    return;
  }
  systemRoutes.push(route);
  if (isArray(page.styles) && page.styles.length > 0) {
    page.styles.forEach((style, index2) => {
      updateStyle(`${route}-style-${index2}`, style);
    });
  }
  const __uniPage = setupPage(page);
  let routeComponent;
  routeComponent = createVaporPageRouteComponent(__uniPage);
  routeComponent.mpType = "page";
  __uniRoutes.push({
    path: route,
    component: routeComponent,
    meta: extend(
      {
        isQuit: false,
        isEntry: false,
        navigationBar: {},
        route
      },
      meta
    )
  });
}
var startTag = /^<([-A-Za-z0-9_]+)((?:\s+[a-zA-Z_:][-a-zA-Z0-9_:.]*(?:\s*=\s*(?:(?:"[^"]*")|(?:'[^']*')|[^>\s]+))?)*)\s*(\/?)>/;
var endTag = /^<\/([-A-Za-z0-9_]+)[^>]*>/;
var attr = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:(?:"((?:\\.|[^"])*)")|(?:'((?:\\.|[^'])*)')|([^>\s]+)))?/g;
var empty = /* @__PURE__ */ makeMap(
  "area,base,basefont,br,col,frame,hr,img,input,link,meta,param,embed,command,keygen,source,track,wbr"
);
var block = /* @__PURE__ */ makeMap(
  "a,address,article,applet,aside,audio,blockquote,button,canvas,center,dd,del,dir,div,dl,dt,fieldset,figcaption,figure,footer,form,frameset,h1,h2,h3,h4,h5,h6,header,hgroup,hr,iframe,isindex,li,map,menu,noframes,noscript,object,ol,output,p,pre,section,script,table,tbody,td,tfoot,th,thead,tr,ul,video"
);
var inline = /* @__PURE__ */ makeMap(
  "abbr,acronym,applet,b,basefont,bdo,big,br,button,cite,code,del,dfn,em,font,i,iframe,img,input,ins,kbd,label,map,object,q,s,samp,script,select,small,span,strike,strong,sub,sup,textarea,tt,u,var"
);
var closeSelf = /* @__PURE__ */ makeMap(
  "colgroup,dd,dt,li,options,p,td,tfoot,th,thead,tr"
);
var fillAttrs = /* @__PURE__ */ makeMap(
  "checked,compact,declare,defer,disabled,ismap,multiple,nohref,noresize,noshade,nowrap,readonly,selected"
);
var special = /* @__PURE__ */ makeMap("script,style");
function HTMLParser(html, handler) {
  var index2;
  var chars;
  var match;
  var stack = [];
  var last = html;
  stack.last = function() {
    return this[this.length - 1];
  };
  while (html) {
    chars = true;
    if (!stack.last() || !special[stack.last()]) {
      if (html.indexOf("<!--") == 0) {
        index2 = html.indexOf("-->");
        if (index2 >= 0) {
          if (handler.comment) {
            handler.comment(html.substring(4, index2));
          }
          html = html.substring(index2 + 3);
          chars = false;
        }
      } else if (html.indexOf("</") == 0) {
        match = html.match(endTag);
        if (match) {
          html = html.substring(match[0].length);
          match[0].replace(endTag, parseEndTag);
          chars = false;
        }
      } else if (html.indexOf("<") == 0) {
        match = html.match(startTag);
        if (match) {
          html = html.substring(match[0].length);
          match[0].replace(startTag, parseStartTag);
          chars = false;
        }
      }
      if (chars) {
        index2 = html.indexOf("<");
        var text2 = index2 < 0 ? html : html.substring(0, index2);
        html = index2 < 0 ? "" : html.substring(index2);
        if (handler.chars) {
          handler.chars(text2);
        }
      }
    } else {
      html = html.replace(
        new RegExp("([\\s\\S]*?)</" + stack.last() + "[^>]*>"),
        function(all, text3) {
          text3 = text3.replace(
            /<!--([\s\S]*?)-->|<!\[CDATA\[([\s\S]*?)]]>/g,
            "$1$2"
          );
          if (handler.chars) {
            handler.chars(text3);
          }
          return "";
        }
      );
      parseEndTag("", stack.last());
    }
    if (html == last) {
      throw "Parse Error: " + html;
    }
    last = html;
  }
  parseEndTag();
  function parseStartTag(tag, tagName, rest, unary) {
    tagName = tagName.toLowerCase();
    if (block[tagName]) {
      while (stack.last() && inline[stack.last()]) {
        parseEndTag("", stack.last());
      }
    }
    if (closeSelf[tagName] && stack.last() == tagName) {
      parseEndTag("", tagName);
    }
    unary = empty[tagName] || !!unary;
    if (!unary) {
      stack.push(tagName);
    }
    if (handler.start) {
      var attrs = [];
      rest.replace(attr, function(match2, name) {
        var value = arguments[2] ? arguments[2] : arguments[3] ? arguments[3] : arguments[4] ? arguments[4] : fillAttrs[name] ? name : "";
        attrs.push({
          name,
          value,
          escaped: value.replace(/(^|[^\\])"/g, '$1\\"')
          // "
        });
      });
      if (handler.start) {
        handler.start(tagName, attrs, unary);
      }
    }
  }
  function parseEndTag(tag, tagName) {
    if (!tagName) {
      var pos = 0;
    } else {
      for (var pos = stack.length - 1; pos >= 0; pos--) {
        if (stack[pos] == tagName) {
          break;
        }
      }
    }
    if (pos >= 0) {
      for (var i = stack.length - 1; i >= pos; i--) {
        if (handler.end) {
          handler.end(stack[i]);
        }
      }
      stack.length = pos;
    }
  }
}
function makeMap(str) {
  var obj = {};
  var items = str.split(",");
  for (var i = 0; i < items.length; i++) {
    obj[items[i]] = true;
  }
  return obj;
}
const scripts = {};
function loadScript(globalName, src, callback) {
  const globalObject = isString(globalName) ? window[globalName] : globalName;
  if (globalObject) {
    callback();
    return;
  }
  let callbacks = scripts[src];
  if (!callbacks) {
    callbacks = scripts[src] = [];
    const script = document.createElement("script");
    script.src = src;
    document.body.appendChild(script);
    script.onload = function() {
      callbacks.forEach((callback2) => callback2());
      delete scripts[src];
    };
  }
  callbacks.push(callback);
}
function divider(Quill) {
  const BlockEmbed = Quill.import("blots/block/embed");
  class Divider extends BlockEmbed {
  }
  Divider.blotName = "divider";
  Divider.tagName = "HR";
  return {
    "formats/divider": Divider
  };
}
function ins(Quill) {
  const Inline = Quill.import("blots/inline");
  class Ins extends Inline {
  }
  Ins.blotName = "ins";
  Ins.tagName = "INS";
  return {
    "formats/ins": Ins
  };
}
function align(Quill) {
  const { Scope, Attributor } = Quill.import("parchment");
  const config = {
    scope: Scope.BLOCK,
    whitelist: ["left", "right", "center", "justify"]
  };
  const AlignStyle = new Attributor.Style("align", "text-align", config);
  return {
    "formats/align": AlignStyle
  };
}
function direction(Quill) {
  const { Scope, Attributor } = Quill.import("parchment");
  const config = {
    scope: Scope.BLOCK,
    whitelist: ["rtl"]
  };
  const DirectionStyle = new Attributor.Style("direction", "direction", config);
  return {
    "formats/direction": DirectionStyle
  };
}
function list(Quill) {
  const Parchment = Quill.import("parchment");
  const Container = Quill.import("blots/container");
  const ListItem = Quill.import("formats/list/item");
  class List extends Container {
    static create(value) {
      const tagName = value === "ordered" ? "OL" : "UL";
      const node = super.create(tagName);
      if (value === "checked" || value === "unchecked") {
        node.setAttribute("data-checked", value === "checked");
      }
      return node;
    }
    static formats(domNode) {
      if (domNode.tagName === "OL")
        return "ordered";
      if (domNode.tagName === "UL") {
        if (domNode.hasAttribute("data-checked")) {
          return domNode.getAttribute("data-checked") === "true" ? "checked" : "unchecked";
        } else {
          return "bullet";
        }
      }
      return void 0;
    }
    constructor(domNode) {
      super(domNode);
      const listEventHandler = (e) => {
        if (e.target.parentNode !== domNode)
          return;
        const format = this.statics.formats(domNode);
        const blot = Parchment.find(e.target);
        if (format === "checked") {
          blot.format("list", "unchecked");
        } else if (format === "unchecked") {
          blot.format("list", "checked");
        }
      };
      domNode.addEventListener("click", listEventHandler);
    }
    format(name, value) {
      if (this.children.length > 0) {
        this.children.tail.format(name, value);
      }
    }
    formats() {
      return { [this.statics.blotName]: this.statics.formats(this.domNode) };
    }
    insertBefore(blot, ref2) {
      if (blot instanceof ListItem) {
        super.insertBefore(blot, ref2);
      } else {
        const index2 = ref2 == null ? this.length() : ref2.offset(this);
        const after = this.split(index2);
        after.parent.insertBefore(blot, after);
      }
    }
    optimize(context) {
      super.optimize(context);
      const next = this.next;
      if (next != null && next.prev === this && next.statics.blotName === this.statics.blotName && next.domNode.tagName === this.domNode.tagName && next.domNode.getAttribute("data-checked") === this.domNode.getAttribute("data-checked")) {
        next.moveChildren(this);
        next.remove();
      }
    }
    replace(target) {
      if (target.statics.blotName !== this.statics.blotName) {
        const item = Parchment.create(this.statics.defaultChild);
        target.moveChildren(item);
        this.appendChild(item);
      }
      super.replace(target);
    }
  }
  List.blotName = "list";
  List.scope = Parchment.Scope.BLOCK_BLOT;
  List.tagName = ["OL", "UL"];
  List.defaultChild = "list-item";
  List.allowedChildren = [ListItem];
  return {
    "formats/list": List
  };
}
function background(Quill) {
  const { Scope } = Quill.import("parchment");
  const BackgroundStyle = Quill.import("formats/background");
  const BackgroundColorStyle = new BackgroundStyle.constructor(
    "backgroundColor",
    "background-color",
    {
      scope: Scope.INLINE
    }
  );
  return {
    "formats/backgroundColor": BackgroundColorStyle
  };
}
function box(Quill) {
  const { Scope, Attributor } = Quill.import("parchment");
  const config = {
    scope: Scope.BLOCK
  };
  const margin = [
    "margin",
    "marginTop",
    "marginBottom",
    "marginLeft",
    "marginRight"
  ];
  const padding = [
    "padding",
    "paddingTop",
    "paddingBottom",
    "paddingLeft",
    "paddingRight"
  ];
  const result = {};
  margin.concat(padding).forEach((name) => {
    result[`formats/${name}`] = new Attributor.Style(
      name,
      hyphenate(name),
      config
    );
  });
  return result;
}
function font(Quill) {
  const { Scope, Attributor } = Quill.import("parchment");
  const config = {
    scope: Scope.INLINE
  };
  const font2 = [
    "font",
    "fontSize",
    "fontStyle",
    "fontVariant",
    "fontWeight",
    "fontFamily"
  ];
  const result = {};
  font2.forEach((name) => {
    result[`formats/${name}`] = new Attributor.Style(
      name,
      hyphenate(name),
      config
    );
  });
  return result;
}
function text(Quill) {
  const { Scope, Attributor } = Quill.import("parchment");
  const text2 = [
    {
      name: "lineHeight",
      scope: Scope.BLOCK
    },
    {
      name: "letterSpacing",
      scope: Scope.INLINE
    },
    {
      name: "textDecoration",
      scope: Scope.INLINE
    },
    {
      name: "textIndent",
      scope: Scope.BLOCK
    }
  ];
  const result = {};
  text2.forEach(({ name, scope }) => {
    result[`formats/${name}`] = new Attributor.Style(name, hyphenate(name), {
      scope
    });
  });
  return result;
}
function image(Quill) {
  const Image2 = Quill.import("formats/image");
  const ATTRIBUTES = [
    "alt",
    "height",
    "width",
    "data-custom",
    "class",
    "data-local"
  ];
  Image2.sanitize = (url) => url ? getRealPath(url) : url;
  Image2.formats = function formats(domNode) {
    return ATTRIBUTES.reduce(
      function(formats2, attribute) {
        if (domNode.hasAttribute(attribute)) {
          formats2[attribute] = domNode.getAttribute(attribute);
        }
        return formats2;
      },
      {}
    );
  };
  const format = Image2.prototype.format;
  Image2.prototype.format = function(name, value) {
    if (ATTRIBUTES.indexOf(name) > -1) {
      if (value) {
        this.domNode.setAttribute(name, value);
      } else {
        this.domNode.removeAttribute(name);
      }
    } else {
      format.call(this, name, value);
    }
  };
}
function link(Quill) {
  const Link = Quill.import("formats/link");
  Link.sanitize = (url) => {
    const anchor = document.createElement("a");
    anchor.href = url;
    const protocol = anchor.href.slice(0, anchor.href.indexOf(":"));
    return Link.PROTOCOL_WHITELIST.concat("file").indexOf(protocol) > -1 ? url : Link.SANITIZED_URL;
  };
}
const SupportStyleList = ["color", "background", "padding", "radius"];
const MentionStyleMap = {
  color: "color",
  background: "background",
  padding: "padding",
  radius: "border-radius"
};
function getMentionStyleValue(node, styleKey) {
  const cssName = MentionStyleMap[styleKey];
  if (!cssName) {
    return "";
  }
  return node.style.getPropertyValue(cssName).trim();
}
const isApple = /^Apple/.test(navigator.vendor);
function mention(Quill) {
  const Embed = Quill.import("blots/embed");
  class MentionBlot extends Embed {
    static create(data) {
      const node = super.create();
      const id = data.id == null ? "" : data.id;
      const name = data.name == null ? "" : data.name;
      if (!isApple) {
        node.setAttribute("contenteditable", "false");
      }
      node.setAttribute("data-id", id);
      node.setAttribute("data-name", name);
      let style = "";
      if (isApple) {
        style += "-webkit-user-select: none;";
      }
      SupportStyleList.forEach((item) => {
        const styleName = MentionStyleMap[item] || item;
        if (data[item]) {
          style += `${hyphenate(styleName)}: ${data[item]};`;
        }
      });
      if (style) {
        node.setAttribute("style", style);
      }
      node.innerText = `@${name}`;
      return node;
    }
    static value(node) {
      const value = {
        id: node.dataset.id == null ? "" : node.dataset.id,
        name: node.dataset.name == null ? "" : node.dataset.name
      };
      SupportStyleList.forEach((item) => {
        const styleValue2 = getMentionStyleValue(node, item);
        if (styleValue2) {
          value[item] = styleValue2;
        }
      });
      return value;
    }
  }
  MentionBlot.blotName = "mention";
  MentionBlot.tagName = "span";
  MentionBlot.className = "mention";
  return {
    "formats/mention": MentionBlot
  };
}
function register(Quill) {
  const formats = {
    divider,
    ins,
    align,
    direction,
    list,
    background,
    box,
    font,
    text,
    image,
    link,
    mention
  };
  const options = {};
  Object.values(formats).forEach((value) => extend(options, value(Quill)));
  Quill.register(options, true);
}
const STATUS_KEY_MAP = { "code-block": "codeBlock" };
function useQuill(props2, rootRef, trigger) {
  let quillReady;
  let skipMatcher;
  let quill;
  watch(
    () => props2.readOnly,
    (value) => {
      if (quillReady) {
        quill.enable(!value);
        if (value) {
          quill.blur();
        }
      }
    }
  );
  watch(
    () => props2.placeholder,
    (value) => {
      if (quillReady) {
        setPlaceHolder(value);
      }
    }
  );
  watch(
    () => props2.type,
    (value) => {
      if (quillReady) {
        setInputMode(value);
      }
    }
  );
  function html2delta(html) {
    const tags = [
      "span",
      "strong",
      "b",
      "ins",
      "em",
      "i",
      "u",
      "a",
      "del",
      "s",
      "sub",
      "sup",
      "img",
      "div",
      "p",
      "h1",
      "h2",
      "h3",
      "h4",
      "h5",
      "h6",
      "hr",
      "ol",
      "ul",
      "li",
      "br",
      "blockquote",
      "pre",
      "code"
    ];
    let content = "";
    let disable;
    HTMLParser(html, {
      start: function(tag, attrs, unary) {
        if (!tags.includes(tag)) {
          disable = !unary;
          return;
        }
        disable = false;
        const arrts = attrs.map(({ name, value }) => `${name}="${value}"`).join(" ");
        const start = `<${tag} ${arrts} ${unary ? "/" : ""}>`;
        content += start;
      },
      end: function(tag) {
        if (!disable) {
          content += `</${tag}>`;
        }
      },
      chars: function(text2) {
        if (!disable) {
          content += text2;
        }
      }
    });
    skipMatcher = true;
    const delta = quill.clipboard.convert(content);
    skipMatcher = false;
    return delta;
  }
  function getContents() {
    const html = quill.root.innerHTML;
    const text2 = quill.getText();
    const delta = quill.getContents();
    return {
      html,
      text: text2,
      delta
    };
  }
  function setPlaceHolder(placeholder) {
    const placeHolderAttrName = "data-placeholder";
    const QuillRoot = quill.root;
    QuillRoot.getAttribute(placeHolderAttrName) !== placeholder && QuillRoot.setAttribute(placeHolderAttrName, placeholder);
  }
  function setInputMode(type) {
    const QuillRoot = quill.root;
    if (type === "none") {
      QuillRoot.setAttribute("inputmode", "none");
    } else {
      QuillRoot.removeAttribute("inputmode");
    }
  }
  let oldStatus = {};
  function updateStatus(range) {
    const status = range ? quill.getFormat(range) : {};
    const keys = Object.keys(status);
    if (keys.length !== Object.keys(oldStatus).length || keys.find((key) => status[key] !== oldStatus[key])) {
      oldStatus = status;
      const normalizedStatus = {};
      Object.keys(status).forEach((k) => {
        normalizedStatus[STATUS_KEY_MAP[k] || k] = status[k];
      });
      trigger("statuschange", {}, normalizedStatus);
    }
  }
  function fixCursor() {
    var _a;
    const range = quill.getSelection();
    if (!range)
      return;
    const [leaf] = quill.getLeaf(range.index - 1);
    if (((_a = leaf == null ? void 0 : leaf.statics) == null ? void 0 : _a.blotName) === "mention") {
      quill.setSelection(range.index, 0, "silent");
    }
  }
  function textChangeHandler() {
    fixCursor();
    trigger("input", {}, getContents());
  }
  function initQuill(imageResizeModules) {
    const Quill = window.Quill;
    register(Quill);
    const options = {
      toolbar: false,
      readOnly: props2.readOnly,
      placeholder: props2.placeholder
    };
    if (imageResizeModules.length) {
      Quill.register(
        "modules/ImageResize",
        window.ImageResize.default
      );
      options.modules = {
        syntax: true,
        ImageResize: {
          modules: imageResizeModules
        }
      };
    }
    const rootEl = rootRef.value;
    quill = new Quill(rootEl, options);
    setInputMode(props2.type);
    const $el = quill.root;
    const events = ["focus", "blur", "input"];
    events.forEach((name) => {
      $el.addEventListener(name, ($event) => {
        const contents = getContents();
        if (name === "input") {
          if (getBaseSystemInfo().platform === "ios") {
            const regExpContent = (contents.html.match(
              /<span [\s\S]*>([\s\S]*)<\/span>/
            ) || [])[1];
            const placeholder = regExpContent && regExpContent.replace(/\s/g, "") ? "" : props2.placeholder;
            setPlaceHolder(placeholder);
          }
          $event.stopPropagation();
        } else {
          trigger(name, $event, contents);
        }
      });
    });
    quill.on("text-change", textChangeHandler);
    quill.on("selection-change", updateStatus);
    quill.on("scroll-optimize", () => {
      const range = quill.selection.getRange()[0];
      updateStatus(range);
    });
    quill.clipboard.addMatcher(Node.ELEMENT_NODE, (node, delta) => {
      if (skipMatcher) {
        return delta;
      }
      if (delta.ops) {
        delta.ops = delta.ops.filter(({ insert: insert2 }) => isString(insert2)).map(({ insert: insert2 }) => ({ insert: insert2 }));
      }
      return delta;
    });
    quillReady = true;
    trigger("ready", {}, {});
  }
  const id = useContextInfo();
  useSubscribe(
    (type, data, resolve) => {
      const { options, callbackId } = data;
      let res;
      let range;
      let errMsg;
      if (quillReady) {
        const Quill = window.Quill;
        switch (type) {
          case "format":
            {
              let { name = "", value = false } = options;
              range = quill.getSelection(true);
              if (!name) {
                break;
              }
              let format = quill.getFormat(range)[name] || false;
              if (["bold", "italic", "underline", "strike", "ins"].includes(name)) {
                value = !format;
              } else if (name === "direction") {
                value = value === "rtl" && format ? false : value;
                const align2 = quill.getFormat(range).align;
                if (value === "rtl" && !align2) {
                  quill.format("align", "right", "user");
                } else if (!value && align2 === "right") {
                  quill.format("align", false, "user");
                }
              } else if (name === "indent") {
                const rtl = quill.getFormat(range).direction === "rtl";
                value = value === "+1";
                if (rtl) {
                  value = !value;
                }
                value = value ? "+1" : "-1";
              } else {
                if (name === "list") {
                  value = value === "check" ? "unchecked" : value;
                  format = format === "checked" ? "unchecked" : format;
                }
                value = format && format !== (value || false) || !format && value ? value : !format;
              }
              quill.format(name, value, "user");
            }
            break;
          case "insertDivider":
            range = quill.getSelection(true);
            quill.insertText(range.index, LINEFEED, "user");
            quill.insertEmbed(range.index + 1, "divider", true, "user");
            quill.setSelection(range.index + 2, 0, "silent");
            break;
          case "insertMention":
            {
              range = quill.getSelection(true);
              const mentionData = extend({ id: "", name: "" }, options);
              quill.insertEmbed(range.index, "mention", mentionData, "user");
              quill.setSelection(range.index + 1, 0);
            }
            break;
          case "insertImage":
            {
              range = quill.getSelection(true);
              const {
                src = "",
                alt = "",
                width = "",
                height = "",
                extClass = "",
                data: data2 = {}
              } = options;
              const path = getRealPath(src);
              quill.insertEmbed(range.index, "image", path, "silent");
              const local = /^(file|blob):/.test(path) ? path : false;
              quill.formatText(range.index, 1, "data-local", local, "silent");
              quill.formatText(range.index, 1, "alt", alt, "silent");
              quill.formatText(range.index, 1, "width", width, "silent");
              quill.formatText(range.index, 1, "height", height, "silent");
              quill.formatText(range.index, 1, "class", extClass, "silent");
              quill.formatText(
                range.index,
                1,
                "data-custom",
                Object.keys(data2).map((key) => `${key}=${data2[key]}`).join("&"),
                "silent"
              );
              quill.setSelection(range.index + 1, 0, "silent");
              quill.scrollIntoView();
              setTimeout(() => {
                textChangeHandler();
              }, 1e3);
            }
            break;
          case "insertText":
            {
              range = quill.getSelection(true);
              const { text: text2 = "" } = options;
              quill.insertText(range.index, text2, "user");
              quill.setSelection(range.index + text2.length, 0, "silent");
            }
            break;
          case "insertLink":
            {
              range = quill.getSelection(true);
              const { text: text2 = "", href = "" } = options;
              if (!href)
                break;
              if (range.length > 0) {
                quill.format("link", href, "user");
              } else {
                const linkText = text2 || href;
                quill.insertText(range.index, linkText, "link", href, "user");
                quill.setSelection(range.index + linkText.length, 0, "silent");
              }
            }
            break;
          case "setContents":
            {
              const { delta, html } = options;
              if (typeof delta === "object") {
                quill.setContents(delta, "silent");
              } else if (isString(html)) {
                quill.setContents(html2delta(html), "silent");
              } else {
                errMsg = "contents is missing";
              }
            }
            break;
          case "getContents":
            res = getContents();
            break;
          case "clear":
            quill.setText("");
            break;
          case "removeFormat":
            {
              range = quill.getSelection(true);
              const parchment = Quill.import("parchment");
              if (range.length) {
                quill.removeFormat(range.index, range.length, "user");
              } else {
                Object.keys(quill.getFormat(range)).forEach((key) => {
                  if (parchment.query(key, parchment.Scope.INLINE)) {
                    quill.format(key, false);
                  }
                });
              }
            }
            break;
          case "undo":
            quill.history.undo();
            break;
          case "redo":
            quill.history.redo();
            break;
          case "blur":
            quill.blur();
            break;
          case "getSelectionText":
            range = quill.selection.savedRange;
            res = { text: "" };
            if (range && range.length !== 0) {
              res.text = quill.getText(range.index, range.length);
            }
            break;
          case "scrollIntoView":
            quill.scrollIntoView();
            break;
        }
        updateStatus(range);
      } else {
        errMsg = "not ready";
      }
      if (callbackId) {
        resolve({
          callbackId,
          data: extend({}, res, {
            errMsg: `${type}:${errMsg ? "fail " + errMsg : "ok"}`
          })
        });
      }
    },
    id
  );
  onMounted(() => {
    const imageResizeModules = [];
    if (props2.showImgSize) {
      imageResizeModules.push("DisplaySize");
    }
    if (props2.showImgToolbar) {
      imageResizeModules.push("Toolbar");
    }
    if (props2.showImgResize) {
      imageResizeModules.push("Resize");
    }
    const quillSrc = "https://unpkg.com/quill@1.3.7/dist/quill.min.js";
    const quillHighlightSrc = "https://unpkg.com/@highlightjs/cdn-assets@11.11.1/highlight.min.js";
    loadScript("hljs", quillHighlightSrc, () => {
      loadScript(window.Quill, quillSrc, () => {
        if (imageResizeModules.length) {
          const imageResizeSrc = "https://unpkg.com/quill-image-resize-mp@3.0.1/image-resize.min.js";
          loadScript(window.ImageResize, imageResizeSrc, () => {
            initQuill(imageResizeModules);
          });
        } else {
          initQuill(imageResizeModules);
        }
      });
    });
  });
}
const editorProps = /* @__PURE__ */ extend({}, props$a, {
  id: {
    type: String,
    default: ""
  },
  readOnly: {
    type: [Boolean, String],
    default: false
  },
  type: {
    type: String,
    default: ""
  },
  placeholder: {
    type: String,
    default: ""
  },
  showImgSize: {
    type: [Boolean, String],
    default: false
  },
  showImgToolbar: {
    type: [Boolean, String],
    default: false
  },
  showImgResize: {
    type: [Boolean, String],
    default: false
  }
});
const editorEmit = [
  "ready",
  "focus",
  "blur",
  "input",
  "statuschange",
  ...emit$1
];
function useEditor(props2, emit2) {
  const rootRef = ref(null);
  const trigger = useCustomEvent(rootRef, emit2);
  useQuill(props2, rootRef, trigger);
  useKeyboard(props2, rootRef);
  return rootRef;
}
class UniEditorElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniEditorElement && value instanceof UniViewElement && value.hasAttribute("uni-editor") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$6 = { value: "EDITOR" };
const indexVapor$6 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Editor",
  props: editorProps,
  emits: editorEmit,
  rootElement: {
    name: "uni-editor",
    class: UniEditorElement
  },
  setup(props2, { emit: emit2 }) {
    const rootRef = useEditor(props2, emit2);
    const root = (openBlock(), createBlock("div", {
      "uni-editor": "",
      "uni-view": "",
      ref: rootRef,
      id: props2.id,
      class: "ql-container"
    }, null, 512));
    initUniElement(root, uniTagName$6);
    return root;
  }
});
const INFO_COLOR = "#10aeff";
const WARN_COLOR = "#f76260";
const GREY_COLOR = "#b2b2b2";
const CANCEL_COLOR = "#f43530";
const ICONS = {
  success: {
    d: ICON_PATH_SUCCESS,
    c: PRIMARY_COLOR
  },
  success_no_circle: {
    f: ICON_FONT_SUCCESS_NO_CIRCLE,
    c: PRIMARY_COLOR
  },
  info: {
    f: ICON_FONT_INFO,
    c: INFO_COLOR
  },
  warn: {
    f: ICON_FONT_WARN,
    c: WARN_COLOR
  },
  waiting: {
    d: ICON_PATH_WAITING,
    c: INFO_COLOR
  },
  cancel: {
    d: ICON_PATH_CANCEL,
    c: CANCEL_COLOR
  },
  download: {
    d: ICON_PATH_DOWNLOAD,
    c: PRIMARY_COLOR
  },
  search: {
    f: ICON_FONT_SEARCH,
    c: GREY_COLOR
  },
  clear: {
    d: ICON_PATH_CLEAR,
    c: GREY_COLOR
  }
};
const iconProps = {
  type: {
    type: String,
    required: true,
    default: ""
  },
  size: {
    type: [String, Number],
    default: 23
  },
  color: {
    type: String,
    default: ""
  }
};
function useIcon(props2) {
  return computed(
    () => ICONS[props2.type]
  );
}
class UniIconElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniIconElement && value instanceof UniViewElement && value.hasAttribute("uni-icon") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$5 = { value: "ICON" };
const indexVapor$5 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Icon",
  props: iconProps,
  rootElement: {
    name: "uni-icon",
    class: UniIconElement
  },
  setup(props2) {
    var _a, _b;
    const path = useIcon(props2);
    const root = (openBlock(), createBlock("div", {
      "uni-icon": "",
      "uni-view": "",
      class: `uni-icon-${props2.type}`,
      style: props2.color ? { color: props2.color } : void 0
    }, [((_a = path.value) == null ? void 0 : _a.f) ? (openBlock(), createBlock("i", {
      key: 0,
      class: "uni-icon-font",
      style: { fontSize: rpx2px(props2.size) + "px" }
    }, [normalizeVNode(() => path.value.f)])) : (openBlock(), createBlock(Fragment, { key: 1 }, [((_b = path.value) == null ? void 0 : _b.d) ? (openBlock(), createBlock(Fragment, { key: 0 }, [normalizeVNode(() => createSvgIconVNode(path.value.d, props2.color || path.value.c, rpx2px(props2.size)))], 64)) : normalizeVNode(() => null)], 64))]));
    initUniElement(root, uniTagName$5);
    return root;
  }
});
function removeDOCTYPE(html) {
  return html.replace(/<\?xml.*\?>\n/, "").replace(/<!doctype.*>\n/, "").replace(/<!DOCTYPE.*>\n/, "");
}
function parseAttrs(attrs) {
  return attrs.reduce(function(pre, attr2) {
    let value = attr2.value;
    const name = attr2.name;
    if (value.match(/ /) && ["style", "src"].indexOf(name) === -1) {
      value = value.split(" ");
    }
    if (pre[name]) {
      if (Array.isArray(pre[name])) {
        pre[name].push(value);
      } else {
        pre[name] = [pre[name], value];
      }
    } else {
      pre[name] = value;
    }
    return pre;
  }, {});
}
function parseHtml(html) {
  html = removeDOCTYPE(html);
  const stacks = [];
  const results = {
    node: "root",
    children: []
  };
  HTMLParser(html, {
    start: function(tag, attrs, unary) {
      const node = {
        name: tag
      };
      if (attrs.length !== 0) {
        node.attrs = parseAttrs(attrs);
      }
      if (unary) {
        const parent = stacks[0] || results;
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
      } else {
        stacks.unshift(node);
      }
    },
    end: function(tag) {
      const node = stacks.shift();
      if (node.name !== tag)
        console.error("invalid state: mismatch end tag");
      if (stacks.length === 0) {
        results.children.push(node);
      } else {
        const parent = stacks[0];
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
      }
    },
    chars: function(text2) {
      const node = {
        type: "text",
        text: text2
      };
      if (stacks.length === 0) {
        results.children.push(node);
      } else {
        const parent = stacks[0];
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
      }
    },
    comment: function(text2) {
      const node = {
        node: "comment",
        text: text2
      };
      const parent = stacks[0];
      if (parent) {
        if (!parent.children) {
          parent.children = [];
        }
        parent.children.push(node);
      }
    }
  });
  return results.children;
}
const props$6 = {
  nodes: {
    type: [Array, String],
    default: function() {
      return [];
    }
  },
  /** @deprecated 请使用 user-select */
  selectable: {
    type: [Boolean, String],
    default: false
  },
  userSelect: {
    type: [Boolean, String],
    default: false
  }
};
const CHARS = {
  amp: "&",
  gt: ">",
  lt: "<",
  nbsp: " ",
  quot: '"',
  apos: "'",
  ldquo: "“",
  rdquo: "”",
  yen: "￥",
  radic: "√",
  lceil: "⌈",
  rceil: "⌉",
  lfloor: "⌊",
  rfloor: "⌋",
  hellip: "…"
};
function decodeEntities(htmlString) {
  return htmlString.replace(
    /&(([a-zA-Z]+)|(#x{0,1}[\da-zA-Z]+));/gi,
    function(match, stage) {
      if (hasOwn(CHARS, stage) && CHARS[stage]) {
        return CHARS[stage];
      }
      if (/^#[0-9]{1,4}$/.test(stage)) {
        return String.fromCharCode(stage.slice(1));
      }
      if (/^#x[0-9a-f]{1,4}$/i.test(stage)) {
        return String.fromCharCode(Number("0" + stage.slice(1)));
      }
      return match;
    }
  );
}
function processClickEvent(node, triggerItemClick) {
  if (node.name && ["a", "img"].includes(node.name) && triggerItemClick) {
    return {
      onClickCapture: (e) => {
        if (node.name === "a") {
          triggerItemClick(e, { href: (node.attrs || {}).href });
        } else {
          triggerItemClick(e, { src: (node.attrs || {}).src });
        }
        e.stopPropagation();
        e.preventDefault();
        e.returnValue = false;
      }
    };
  }
}
function normalizeValue(tagName, name, value) {
  if (tagName === "img" && name === "src" && isString(value)) {
    return getRealPath(value);
  }
  return value;
}
function normalizeAttrs(tagName, attrs) {
  if (!isPlainObject(attrs))
    return;
  const normalizedAttrs = {};
  Object.keys(attrs).forEach((name) => {
    normalizedAttrs[name] = normalizeValue(tagName, name, attrs[name]);
  });
  return normalizedAttrs;
}
const createText = /* @__PURE__ */ template(" ");
function nodeType(node) {
  if (!isPlainObject(node))
    return "";
  if ((!hasOwn(node, "type") || node.type === "text") && isString(node.text) && node.text !== "") {
    return "#text";
  }
  return (!hasOwn(node, "type") || node.type === "node") && isString(node.name) && node.name ? node.name : "";
}
function hasContent(attrs) {
  return attrs && (attrs.innerHTML != null || attrs.textContent != null || attrs[".innerHTML"] != null || attrs[".textContent"] != null);
}
function nodeKey(node) {
  if (!isPlainObject(node == null ? void 0 : node.attrs))
    return;
  const key = node.attrs.key;
  if (key == null || node.type === "text")
    return;
  if (!hasOwn(node, "type") && isString(node.text) && node.text !== "")
    return;
  return key;
}
function nodeList2Block(source, scopeId, triggerItemClick, namespace = () => Namespaces.HTML) {
  let previous = [];
  let hadUnkeyed = false;
  let renderedTypes;
  const unkeyedTypes = /* @__PURE__ */ new WeakMap();
  function unkeyedType(node) {
    if (!isPlainObject(node))
      return "";
    let type = unkeyedTypes.get(node);
    if (!type)
      unkeyedTypes.set(node, type = computed(() => nodeType(node)));
    return type.value;
  }
  const keyedSource = computed(() => {
    var _a;
    const nodes = source() || [];
    if (!nodes.length) {
      previous = [];
      hadUnkeyed = false;
      renderedTypes = void 0;
      return { nodes, keys: [] };
    }
    let hasUnkeyed = false;
    const next = Array.from(nodes, (node) => {
      const key = nodeKey(node);
      if (key == null)
        hasUnkeyed = true;
      return {
        key,
        // 显式 key 的标签更新由节点分支处理，不订阅整个列表。
        type: key != null ? hadUnkeyed ? nodeType(toRaw(node)) : "" : unkeyedType(node),
        id: key
      };
    });
    const same = (old, entry) => old.key === entry.key && ((renderedTypes == null ? void 0 : renderedTypes.get(old.id)) ?? old.type) === entry.type;
    let start = 0;
    let oldEnd = previous.length - 1;
    let newEnd = next.length - 1;
    while (start <= oldEnd && start <= newEnd && same(previous[start], next[start])) {
      next[start].id = previous[start].id;
      start++;
    }
    while (start <= oldEnd && start <= newEnd && same(previous[oldEnd], next[newEnd])) {
      next[newEnd--].id = previous[oldEnd--].id;
    }
    let unkeyed;
    for (let i = oldEnd; i >= start; i--) {
      const entry = previous[i];
      if (entry.key != null)
        continue;
      const pool = unkeyed || (unkeyed = /* @__PURE__ */ new Map());
      let ids = pool.get(entry.type);
      if (!ids)
        pool.set(entry.type, ids = []);
      ids.push(entry.id);
    }
    for (let i = start; i <= newEnd; i++) {
      const entry = next[i];
      if (entry.key == null)
        entry.id = ((_a = unkeyed == null ? void 0 : unkeyed.get(entry.type)) == null ? void 0 : _a.pop()) ?? Symbol();
    }
    const keys = [];
    let nextRenderedTypes;
    for (const entry of next) {
      keys.push(entry.id);
      if (entry.key != null) {
        const types = nextRenderedTypes || (nextRenderedTypes = /* @__PURE__ */ new Map());
        types.set(entry.id, (renderedTypes == null ? void 0 : renderedTypes.get(entry.id)) ?? entry.type);
      }
    }
    renderedTypes = nextRenderedTypes;
    previous = next;
    hadUnkeyed = hasUnkeyed;
    return { nodes, keys };
  });
  return createFor(
    () => keyedSource.value.nodes,
    (item) => createKeyedFragment(
      () => {
        const type = nodeType(item.value);
        const key = nodeKey(item.value);
        if (key != null)
          renderedTypes.set(key, type);
        return type + ":" + namespace();
      },
      () => {
        const name = nodeType(item.value);
        if (!name)
          return [];
        if (name === "#text") {
          const text2 = createText();
          renderEffect(() => setText(text2, decodeEntities(item.value.text)));
          return text2;
        }
        const ns = name === "svg" ? Namespaces.SVG : name === "math" ? Namespaces.MATH_ML : namespace();
        const element = createPlainElement(name, null, null, 0, false, ns);
        let childScope;
        let children;
        renderEffect(() => {
          var _a;
          const node = item.value;
          const attrs = normalizeAttrs(name.toLowerCase(), node.attrs);
          const content = hasContent(attrs);
          if (content && childScope) {
            childScope.stop();
            remove(children, element);
            children = void 0;
            childScope = void 0;
          }
          setDynamicProps(
            element,
            [
              extend(
                scopeId ? { [scopeId]: "" } : {},
                processClickEvent(node, triggerItemClick),
                attrs
              )
            ],
            void 0,
            ns === Namespaces.SVG
          );
          if (!content && !childScope && ((_a = node.children) == null ? void 0 : _a.length)) {
            childScope = effectScope();
            children = childScope.run(
              () => nodeList2Block(
                () => item.value.children || [],
                scopeId,
                triggerItemClick,
                () => {
                  var _a2, _b;
                  return ns === Namespaces.SVG && name === "foreignObject" || ns === Namespaces.MATH_ML && name === "annotation-xml" && ((_b = (_a2 = item.value.attrs) == null ? void 0 : _a2.encoding) == null ? void 0 : _b.includes("html")) ? Namespaces.HTML : ns;
                }
              )
            );
            insert(children, element);
          }
        });
        if (element.tagName === "SELECT" && "_value" in element) {
          setValue(element, element._value);
        }
        return element;
      }
    ),
    (_node, index2) => keyedSource.value.keys[index2]
  );
}
function renderRichText(props2, rootRef, triggerItemClick) {
  const vm = getCurrentInstance();
  const nodes = computed(
    () => isString(props2.nodes) ? parseHtml(props2.nodes) : props2.nodes
  );
  const root = createPlainElement(
    "div",
    () => ({
      selectable: props2.userSelect || props2.selectable ? true : null
    }),
    {
      default: () => createPlainElement("div", null, {
        default: () => (
          // 与 VDOM vnode.scopeId 对应，保留调用方的作用域样式。
          nodeList2Block(
            () => nodes.value,
            vm.scopeId || "",
            triggerItemClick
          )
        )
      })
    },
    1
    /* SINGLE_ROOT */
  );
  root.setAttribute("uni-rich-text", "");
  root.setAttribute("uni-view", "");
  rootRef.value = root;
  return root;
}
class UniRichTextElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniRichTextElement && value instanceof UniViewElement && value.hasAttribute("uni-rich-text") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$4 = { value: "RICH-TEXT" };
const indexVapor$4 = /* @__PURE__ */ defineBuiltInComponent({
  name: "RichText",
  compatConfig: { MODE: 3 },
  props: props$6,
  emits: ["itemclick"],
  rootElement: {
    name: "uni-rich-text",
    class: UniRichTextElement
  },
  setup(props2, { emit: emit2 }) {
    const rootRef = ref(null);
    const trigger = useCustomEvent(rootRef, emit2);
    function triggerItemClick(e, detail = {}) {
      trigger("itemclick", e, detail);
    }
    const result = renderRichText(props2, rootRef, triggerItemClick);
    initUniElement(result, uniTagName$4);
    return result;
  }
});
class UniScrollViewElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniScrollViewElement && value instanceof UniViewElement && value.hasAttribute("uni-scroll-view") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const SCROLL_END_DELAY = 100;
const passiveOptions = { passive: true };
function onScrollend(element, listener) {
  if ("onscrollend" in element) {
    element.addEventListener("scrollend", listener, passiveOptions);
    return () => {
      element.removeEventListener("scrollend", listener);
    };
  }
  const activeTouches = /* @__PURE__ */ new Set();
  let lastScrollEvent = null;
  let waitingForTouchEnd = false;
  const schedule = debounce(
    () => {
      if (activeTouches.size > 0) {
        waitingForTouchEnd = true;
      } else if (lastScrollEvent !== null) {
        const event = lastScrollEvent;
        lastScrollEvent = null;
        listener(event);
      }
    },
    SCROLL_END_DELAY,
    { setTimeout, clearTimeout }
  );
  const onScroll = (event) => {
    waitingForTouchEnd = false;
    lastScrollEvent = event;
    schedule();
  };
  const onTouchStart = (event) => {
    for (let i = 0; i < event.changedTouches.length; i++) {
      activeTouches.add(event.changedTouches[i].identifier);
    }
  };
  const onTouchEnd = (event) => {
    for (let i = 0; i < event.changedTouches.length; i++) {
      activeTouches.delete(event.changedTouches[i].identifier);
    }
    if (activeTouches.size === 0 && waitingForTouchEnd) {
      waitingForTouchEnd = false;
      schedule();
    }
  };
  element.addEventListener("touchstart", onTouchStart, passiveOptions);
  element.addEventListener("touchend", onTouchEnd, passiveOptions);
  element.addEventListener("touchcancel", onTouchEnd, passiveOptions);
  element.addEventListener("scroll", onScroll, passiveOptions);
  return () => {
    element.removeEventListener("touchstart", onTouchStart);
    element.removeEventListener("touchend", onTouchEnd);
    element.removeEventListener("touchcancel", onTouchEnd);
    element.removeEventListener("scroll", onScroll);
    schedule.cancel();
    activeTouches.clear();
    lastScrollEvent = null;
    waitingForTouchEnd = false;
  };
}
const props$5 = {
  direction: { type: String, default: "vertical" },
  showScrollbar: { type: [Boolean, String], default: true },
  upperThreshold: { type: [Number, String], default: 50 },
  lowerThreshold: { type: [Number, String], default: 50 },
  scrollTop: { type: [Number, String], default: 0 },
  scrollLeft: { type: [Number, String], default: 0 },
  scrollIntoView: { type: String, default: "" },
  scrollWithAnimation: { type: [Boolean, String], default: false }
};
const emits = ["scroll", "scrollend", "scrolltoupper", "scrolltolower"];
function threshold(value) {
  const number = Number(value);
  return isNaN(number) ? 50 : number;
}
function isScrollReversed(style, horizontal) {
  const flexReversed = ((style == null ? void 0 : style.display) === "flex" || (style == null ? void 0 : style.display) === "inline-flex") && // 主轴由 flex-direction 反转，交叉轴由 wrap-reverse 反转。
  (style.flexDirection === (horizontal ? "row-reverse" : "column-reverse") || style.flexWrap === "wrap-reverse" && style.flexDirection.startsWith(horizontal ? "column" : "row"));
  return horizontal ? (style == null ? void 0 : style.direction) === "rtl" !== flexReversed : flexReversed;
}
function canScroll(element, horizontal, delta, reverse) {
  const size = horizontal ? element.clientWidth : element.clientHeight;
  const total = horizontal ? element.scrollWidth : element.scrollHeight;
  const extent = Math.max(0, total - size);
  const current = horizontal ? element.scrollLeft : element.scrollTop;
  return delta < 0 ? current > (reverse ? -extent : 0) : delta > 0 && current < (reverse ? 0 : extent);
}
function useScrollView(props2, { emit: emit2, expose }) {
  const rootRef = ref(null);
  const trigger = useCustomEvent(rootRef, emit2);
  const controller = reactive({
    scrollEnabled: true,
    showScrollbar: props2.showScrollbar !== false,
    pagingEnabled: false,
    scrollTo: contextScrollTo,
    scrollIntoView: scrollIntoViewSelector
  });
  const scrollX = computed(
    () => props2.direction === "horizontal" || props2.direction === "all"
  );
  const scrollY = computed(
    () => props2.direction === "vertical" || props2.direction === "all"
  );
  const rootStyle = computed(
    () => `overflow-x:${controller.scrollEnabled && scrollX.value ? "auto" : "hidden"};overflow-y:${controller.scrollEnabled && scrollY.value ? "auto" : "hidden"};scroll-behavior:${props2.scrollWithAnimation ? "smooth" : "auto"};`
  );
  const scrollBarClassName = computed(
    () => controller.showScrollbar ? "" : "uni-scroll-view-scrollbar-hidden"
  );
  let lastScrollTop = 0;
  let lastScrollLeft = 0;
  let restoreScrollTop = 0;
  let restoreScrollLeft = 0;
  let lastUpperTime = 0;
  let lastLowerTime = 0;
  let pagingUserScroll = false;
  let initialPositionPending = true;
  let deactivated = false;
  let pagingInput;
  let pagingInputTimer;
  function clearPagingInput() {
    pagingInput = void 0;
    if (pagingInputTimer !== void 0)
      clearTimeout(pagingInputTimer);
    pagingInputTimer = void 0;
  }
  function resetPaging() {
    clearPagingInput();
    pagingUserScroll = false;
  }
  function initialPosition() {
    const position = {};
    if (scrollX.value)
      position.left = Number(props2.scrollLeft) || 0;
    if (scrollY.value)
      position.top = Number(props2.scrollTop) || 0;
    return position;
  }
  function cacheScrollPosition(root) {
    if (deactivated)
      return;
    restoreScrollTop = root.scrollTop;
    restoreScrollLeft = root.scrollLeft;
  }
  function scrollTo(options) {
    const root = rootRef.value;
    if (!root)
      return;
    resetPaging();
    root.scrollTo(options);
    cacheScrollPosition(root);
  }
  function contextScrollTo(options) {
    const position = {
      behavior: options.animated ? "smooth" : "instant"
    };
    if (scrollX.value && Number.isFinite(options.left))
      position.left = options.left;
    if (scrollY.value && Number.isFinite(options.top))
      position.top = options.top;
    if (position.left === void 0 && position.top === void 0)
      return;
    const target = initialPositionPending ? Object.assign(initialPosition(), position) : position;
    initialPositionPending = false;
    scrollTo(target);
  }
  function scrollToElement(element) {
    const root = rootRef.value;
    const rootRect = root.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const options = {};
    if (scrollX.value) {
      options.left = root.scrollLeft + rect.left - rootRect.left - root.clientLeft;
    }
    if (scrollY.value) {
      options.top = root.scrollTop + rect.top - rootRect.top - root.clientTop;
    }
    if (options.left !== void 0 || options.top !== void 0)
      scrollTo(options);
  }
  function scrollIntoViewSelector(selector) {
    const root = rootRef.value;
    if (!root || !selector)
      return;
    let element;
    try {
      element = root.querySelector(selector);
    } catch {
      return;
    }
    if (element) {
      initialPositionPending = false;
      scrollToElement(element);
    }
  }
  function scrollIntoView(id) {
    const root = rootRef.value;
    if (!root || !id)
      return;
    if (!/^[_a-zA-Z][-_a-zA-Z0-9:]*$/.test(id)) {
      console.error(`id error: scroll-into-view=${id}`);
      return;
    }
    const element = root.querySelector(`[id="${id}"]`);
    if (!element)
      return;
    scrollToElement(element);
  }
  function detail(root) {
    return {
      scrollLeft: root.scrollLeft,
      scrollTop: root.scrollTop,
      scrollHeight: root.scrollHeight,
      scrollWidth: root.scrollWidth,
      deltaX: lastScrollLeft - root.scrollLeft,
      deltaY: lastScrollTop - root.scrollTop
    };
  }
  function checkBoundary(event, position, previous, size, total, upper, lower) {
    if (position <= threshold(props2.upperThreshold) && position < previous && event.timeStamp - lastUpperTime > 200) {
      trigger("scrolltoupper", event, { direction: upper });
      lastUpperTime = event.timeStamp;
    }
    if (position + size + threshold(props2.lowerThreshold) >= total && position > previous && event.timeStamp - lastLowerTime > 200) {
      trigger("scrolltolower", event, { direction: lower });
      lastLowerTime = event.timeStamp;
    }
  }
  function handleScroll(event) {
    const root = rootRef.value;
    if (event.target !== root || deactivated)
      return;
    event.stopPropagation();
    if (pagingInput == null ? void 0 : pagingInput.event.defaultPrevented)
      clearPagingInput();
    if ((pagingInput == null ? void 0 : pagingInput.x) && root.scrollLeft !== lastScrollLeft || (pagingInput == null ? void 0 : pagingInput.y) && root.scrollTop !== lastScrollTop) {
      pagingUserScroll = true;
      clearPagingInput();
    }
    trigger("scroll", event, detail(root));
    if (scrollY.value) {
      checkBoundary(
        event,
        root.scrollTop,
        lastScrollTop,
        root.clientHeight,
        root.scrollHeight,
        "top",
        "bottom"
      );
    }
    if (scrollX.value) {
      checkBoundary(
        event,
        root.scrollLeft,
        lastScrollLeft,
        root.clientWidth,
        root.scrollWidth,
        "left",
        "right"
      );
    }
    lastScrollTop = root.scrollTop;
    lastScrollLeft = root.scrollLeft;
    restoreScrollTop = lastScrollTop;
    restoreScrollLeft = lastScrollLeft;
  }
  function handleScrollEnd(event) {
    var _a;
    const root = rootRef.value;
    if (event.target !== root || deactivated)
      return;
    clearPagingInput();
    if (pagingUserScroll && controller.pagingEnabled && controller.scrollEnabled) {
      pagingUserScroll = false;
      const position = { behavior: "smooth" };
      const style = (_a = root.ownerDocument.defaultView) == null ? void 0 : _a.getComputedStyle(root);
      if (scrollX.value) {
        const left = pagePosition(
          root.scrollLeft,
          root.clientWidth,
          root.scrollWidth,
          isScrollReversed(style, true)
        );
        if (Math.abs(left - root.scrollLeft) > 0.5)
          position.left = left;
      }
      if (scrollY.value) {
        const top = pagePosition(
          root.scrollTop,
          root.clientHeight,
          root.scrollHeight,
          isScrollReversed(style, false)
        );
        if (Math.abs(top - root.scrollTop) > 0.5)
          position.top = top;
      }
      if (position.left !== void 0 || position.top !== void 0) {
        root.scrollTo(position);
        return;
      }
    }
    trigger("scrollend", event, detail(root));
  }
  function pagePosition(position, size, total, reverse = false) {
    if (size <= 0)
      return position;
    const sign = reverse ? -1 : 1;
    const max = Math.max(0, total - size);
    const current = Math.max(0, Math.min(sign * position, max));
    const page = Math.min(max, Math.round(current / size) * size);
    return sign * (max - current < Math.abs(page - current) ? max : page);
  }
  function beginUserScroll(deltaX, deltaY, event) {
    if (!controller.pagingEnabled || !controller.scrollEnabled || deactivated || event.defaultPrevented)
      return;
    const x = scrollX.value && Number.isFinite(deltaX) && deltaX !== 0;
    const y = scrollY.value && Number.isFinite(deltaY) && deltaY !== 0;
    if (!x && !y)
      return;
    clearPagingInput();
    pagingInput = { x, y, event };
    pagingInputTimer = setTimeout(clearPagingInput, 150);
  }
  function handleWheel(event) {
    beginUserScroll(event.deltaX, event.deltaY, event);
  }
  function handleKeyDown(event) {
    if (!controller.pagingEnabled || !controller.scrollEnabled || deactivated)
      return;
    const target = event.target;
    if (!event.defaultPrevented && !/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) && !target.isContentEditable && !(event.key === " " && target.closest("button, summary")) && /^(ArrowUp|ArrowDown|ArrowLeft|ArrowRight|PageUp|PageDown|Home|End| )$/.test(
      event.key
    )) {
      const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight" || !scrollY.value && scrollX.value;
      beginUserScroll(horizontal ? 1 : 0, horizontal ? 0 : 1, event);
    }
  }
  let touchStart = null;
  function handleTouchStart(event) {
    const touch = event.touches.length === 1 ? event.touches[0] : null;
    touchStart = touch ? {
      x: touch.pageX,
      y: touch.pageY,
      lastX: touch.pageX,
      lastY: touch.pageY
    } : null;
  }
  function handleTouchMove(event) {
    var _a;
    if (!controller.scrollEnabled || !touchStart || event.touches.length !== 1)
      return;
    const root = rootRef.value;
    const touch = event.touches[0];
    const distanceX = touch.pageX - touchStart.x;
    const distanceY = touch.pageY - touchStart.y;
    const dx = touch.pageX - touchStart.lastX;
    const dy = touch.pageY - touchStart.lastY;
    touchStart.lastX = touch.pageX;
    touchStart.lastY = touch.pageY;
    const horizontal = Math.abs(distanceX) > Math.abs(distanceY);
    if (horizontal ? !scrollX.value : !scrollY.value)
      return;
    if (!touchStart.reverse) {
      const style = (_a = root.ownerDocument.defaultView) == null ? void 0 : _a.getComputedStyle(root);
      touchStart.reverse = {
        x: isScrollReversed(style, true),
        y: isScrollReversed(style, false)
      };
    }
    const reverse = horizontal ? touchStart.reverse.x : touchStart.reverse.y;
    if (controller.pagingEnabled) {
      beginUserScroll(horizontal ? -dx : 0, horizontal ? 0 : -dy, event);
    }
    const delta = horizontal ? dx : dy;
    const boundaryDelta = delta || (horizontal ? distanceX : distanceY);
    if (canScroll(root, horizontal, -boundaryDelta, reverse)) {
      event.stopPropagation();
    }
  }
  function handleTouchEnd() {
    touchStart = null;
  }
  let removeListeners;
  onMounted(() => {
    const root = rootRef.value;
    const unregisterContext = registerScrollViewContext(root, controller);
    const passive2 = { passive: true };
    root.addEventListener("scroll", handleScroll, passive2);
    root.addEventListener("touchstart", handleTouchStart, passive2);
    root.addEventListener("touchmove", handleTouchMove, passive2);
    root.addEventListener("touchend", handleTouchEnd, passive2);
    root.addEventListener("touchcancel", handleTouchEnd, passive2);
    root.addEventListener("wheel", handleWheel, passive2);
    root.addEventListener("keydown", handleKeyDown);
    const removeScrollend = onScrollend(root, handleScrollEnd);
    removeListeners = () => {
      root.removeEventListener("scroll", handleScroll);
      root.removeEventListener("touchstart", handleTouchStart);
      root.removeEventListener("touchmove", handleTouchMove);
      root.removeEventListener("touchend", handleTouchEnd);
      root.removeEventListener("touchcancel", handleTouchEnd);
      root.removeEventListener("wheel", handleWheel);
      root.removeEventListener("keydown", handleKeyDown);
      removeScrollend();
      unregisterContext();
      resetPaging();
    };
    nextTick(() => {
      if (!rootRef.value || !initialPositionPending)
        return;
      initialPositionPending = false;
      const options = initialPosition();
      if (options.left !== void 0 || options.top !== void 0)
        scrollTo(options);
      scrollIntoView(props2.scrollIntoView);
    });
  });
  onBeforeUnmount(() => removeListeners == null ? void 0 : removeListeners());
  onDeactivated(() => {
    resetPaging();
    touchStart = null;
    deactivated = true;
  });
  onActivated(() => {
    if (!deactivated)
      return;
    deactivated = false;
    const options = { behavior: "instant" };
    if (scrollX.value)
      options.left = restoreScrollLeft;
    if (scrollY.value)
      options.top = restoreScrollTop;
    scrollTo(options);
  });
  watch(
    () => [props2.scrollTop, props2.scrollLeft],
    ([top, left], [previousTop, previousLeft]) => {
      const options = {};
      if (scrollY.value && top !== previousTop)
        options.top = Number(top) || 0;
      if (scrollX.value && left !== previousLeft)
        options.left = Number(left) || 0;
      if (options.left !== void 0 || options.top !== void 0)
        scrollTo(options);
    },
    { flush: "post" }
  );
  watch(() => props2.scrollIntoView, scrollIntoView, { flush: "post" });
  watch(
    () => props2.showScrollbar,
    (value) => {
      controller.showScrollbar = value !== false;
    }
  );
  watch(
    () => [controller.scrollEnabled, controller.pagingEnabled, props2.direction],
    () => {
      resetPaging();
    },
    { flush: "sync" }
  );
  expose({ $getMain: () => rootRef.value });
  return { rootRef, rootStyle, scrollBarClassName };
}
const __syscom_0 = /* @__PURE__ */ defineBuiltInComponent({
  name: "ScrollView",
  props: props$5,
  emits,
  rootElement: {
    name: "uni-scroll-view",
    class: UniScrollViewElement
  },
  setup(props2, context) {
    const { rootRef, rootStyle, scrollBarClassName } = useScrollView(props2, context);
    const { slots } = context;
    const root = (openBlock(), createBlock("div", {
      "uni-scroll-view": "",
      "uni-view": "",
      ref: rootRef,
      style: rootStyle.value,
      class: scrollBarClassName.value
    }, [normalizeVNode(() => slots.default && slots.default())], 512));
    return root;
  }
});
const FORM_KEY = "UNI_FORM_CTX";
const LABEL_KEY = "UNI_LABEL_CTX";
const RADIO_GROUP_KEY = "UNI_RADIO_GROUP_CTX";
const CHECKBOX_GROUP_KEY = "UNI_CHECKBOX_GROUP_CTX";
const PICKER_VIEW_KEY = "UNI_PICKER_VIEW_CTX";
const labelTargets = /* @__PURE__ */ new Map();
function registerLabelTarget(id, target) {
  if (id.length === 0) {
    return () => {
    };
  }
  let targets = labelTargets.get(id);
  if (targets == null) {
    targets = [];
    labelTargets.set(id, targets);
  }
  targets.push(target);
  notifyLabelTargetsChanged();
  return () => {
    const current = labelTargets.get(id);
    if (current == null)
      return;
    const index2 = current.indexOf(target);
    if (index2 !== -1)
      current.splice(index2, 1);
    if (current.length === 0)
      labelTargets.delete(id);
    notifyLabelTargetsChanged();
  };
}
function findLabelTarget(id) {
  if (id.length === 0)
    return null;
  const targets = labelTargets.get(id);
  if (targets == null || targets.length === 0)
    return null;
  return targets[targets.length - 1];
}
function buildPointerEvent(event) {
  return new MouseEvent("click", {
    bubbles: true,
    cancelable: true,
    clientX: event.clientX,
    clientY: event.clientY,
    screenX: event.screenX,
    screenY: event.screenY
  });
}
function dispatchLabelClick(element, event) {
  element.dispatchEvent(buildPointerEvent(event));
}
function sameArrayValues(a, b) {
  return a.length === b.length && a.every((value, index2) => value === b[index2]);
}
function toStringOrEmpty(val) {
  if (val == null) {
    return "";
  }
  return val + "";
}
function classes(...classList) {
  return classList.map((className) => {
    if (Array.isArray(className)) {
      const classNames = className;
      const condition = classNames[0];
      const truthy = classNames[1];
      const falsy = classNames.length > 2 ? classNames[2] : "";
      return (condition ? truthy : falsy) ?? "";
    }
    return className ?? "";
  });
}
const labelTargetListeners = /* @__PURE__ */ new Set();
function notifyLabelTargetsChanged() {
  labelTargetListeners.forEach((listener) => listener());
}
function subscribeLabelTargets(listener) {
  labelTargetListeners.add(listener);
  return () => {
    labelTargetListeners.delete(listener);
  };
}
function createLabelHoverState() {
  const sources = /* @__PURE__ */ new Set();
  const isLabelHovered = ref(false);
  function setLabelHovered(source, hovered) {
    if (hovered)
      sources.add(source);
    else
      sources.delete(source);
    isLabelHovered.value = sources.size > 0;
  }
  return { isLabelHovered, setLabelHovered };
}
class UniButtonElement extends UniTextElement {
  constructor() {
    super(...arguments);
    this.tagName = "BUTTON";
    this.nodeName = "BUTTON";
    this._value = "";
  }
  get value() {
    var _a, _b;
    if ((_a = this.vm) == null ? void 0 : _a.isLoading()) {
      return ((_b = this.vm) == null ? void 0 : _b.getValue()) ?? this._value;
    }
    return super.value ?? this._value;
  }
}
const DEFAULT_BUTTON_HOVER_CLASS_NAME = "button-hover";
const _sfc_main$r = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "button",
    // @ts-ignore
    rootElement: {
      class: UniButtonElement
    },
    externalClasses: ["hover-class", "loading-class", "loading-text-class"]
  },
  __name: "button",
  __ssrInlineRender: true,
  props: {
    disabled: { type: Boolean, default: false },
    type: { type: String },
    size: { default: "default", type: String },
    plain: { type: Boolean, default: false },
    loadingClass: { type: null },
    loadingTextClass: { type: null },
    hoverClass: { type: null },
    hoverStartTime: { default: 20, type: Number },
    hoverStayTime: { default: 70, type: Number },
    hoverStopPropagation: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    formType: { type: String },
    openType: { default: "", type: String },
    iosLoadingSnow: { type: Boolean, default: false }
  },
  emits: ["click"],
  __vapor: true,
  setup(__props, { expose: __expose, emit: __emit }) {
    const props2 = __props;
    const mouseHoverEnabled = computed(() => {
      const hoverClass = props2.hoverClass == null ? DEFAULT_BUTTON_HOVER_CLASS_NAME : `${props2.hoverClass}`.replace(/^\^+/, "");
      return !props2.disabled && !props2.loading && hoverClass === DEFAULT_BUTTON_HOVER_CLASS_NAME;
    });
    const pressedKeys = reactive(/* @__PURE__ */ new Set());
    const keyboardHoverClass = computed(
      () => pressedKeys.size > 0 && !props2.disabled && hoverClasses.value !== "none" ? hoverClasses.value : ""
    );
    function handleBlur() {
      pressedKeys.clear();
    }
    watch(() => pressedKeys.size > 0, (pressed, _, onCleanup) => {
      if (!pressed)
        return;
      const onVisibilityChange = () => {
        if (document.visibilityState === "hidden")
          handleBlur();
      };
      window.addEventListener("blur", handleBlur);
      document.addEventListener("visibilitychange", onVisibilityChange);
      onCleanup(() => {
        window.removeEventListener("blur", handleBlur);
        document.removeEventListener("visibilitychange", onVisibilityChange);
      });
    }, { flush: "sync" });
    watch(() => props2.disabled, (disabled) => {
      if (disabled)
        handleBlur();
    });
    const loadingRootRef = ref(null);
    watch(() => props2.loading && !props2.disabled, (_loading, wasLoading) => {
      const element = wasLoading ? loadingRootRef.value : textRef.value;
      if (element == null || document.activeElement !== element) {
        return;
      }
      handleBlur();
      nextTick(() => {
        if (!props2.disabled && document.activeElement === document.body) {
          const element2 = props2.loading && !props2.disabled ? loadingRootRef.value : textRef.value;
          if (element2 instanceof Object) {
            element2.focus();
          }
        }
      });
    });
    const textRef = ref(null);
    const buttonType = computed(() => {
      return props2.type == null ? "default" : props2.type;
    });
    const loadingTextStyle = computed(() => {
      let style = "font-size:inherit;line-height:inherit;font-weight:inherit;text-align:inherit;";
      if (props2.loadingTextClass == null) {
        style += "color:inherit;";
      }
      return style;
    });
    inject(FORM_KEY, null);
    const enableTransition = ref(false);
    onMounted(() => {
      enableTransition.value = true;
    });
    const hoverClasses = computed(() => {
      let isDefaultHoverClass = false;
      if (props2.hoverClass != null) {
        const hoverClass = `${props2.hoverClass}`.replace(/^\^+/, "");
        if (hoverClass == "" || hoverClass == "none") {
          return "none";
        }
        if (hoverClass != DEFAULT_BUTTON_HOVER_CLASS_NAME) {
          return `${props2.hoverClass}`;
        }
        isDefaultHoverClass = true;
      }
      const classes2 = [];
      if (!props2.plain) {
        switch (buttonType.value) {
          case "default":
            classes2.push("uni-button-view_default_hover");
            break;
          case "primary":
            classes2.push("uni-button-view_primary_hover");
            break;
          case "warn":
            classes2.push("uni-button-view_warn_hover");
            break;
        }
      } else {
        switch (buttonType.value) {
          case "default":
            classes2.push("uni-button-view_plain_default_hover");
            break;
          case "primary":
            classes2.push("uni-button-view_plain_primary_hover");
            break;
          case "warn":
            classes2.push("uni-button-view_plain_warn_hover");
            break;
        }
      }
      if (isDefaultHoverClass) {
        classes2.push(`${props2.hoverClass}`);
      }
      return classes2.join(" ");
    });
    __expose({
      getValue() {
        if (textRef.value == null) {
          return "";
        }
        return textRef.value.value;
      },
      isLoading() {
        return props2.loading && !props2.disabled;
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      if (__props.loading && !__props.disabled) {
        _push(`<div${ssrRenderAttrs(mergeProps({
          "uni-view": "",
          class: ["uni-button", unref(classes)(
            [unref(buttonType) == "default", "uni-button-type-default_view"],
            [unref(buttonType) == "primary", "uni-button-type-primary_view"],
            [unref(buttonType) == "warn", "uni-button-type-warn_view"],
            [__props.disabled, "uni-button-disabled"],
            [__props.size == "mini", "uni-button-size-mini"],
            [unref(enableTransition), "transition-enabled"],
            [unref(buttonType) == "default", "uni-button-type-default_text"],
            [unref(buttonType) == "primary", "uni-button-type-primary_text"],
            [unref(buttonType) == "warn", "uni-button-type-warn_text"],
            [__props.plain && __props.loading, "uni-button-text-plain"],
            [__props.plain, "uni-button-view-plain"],
            [__props.size == "mini", "uni-button-text-size-mini"],
            [__props.size == "default", "uni-button-text-size-default"],
            unref(keyboardHoverClass)
          )],
          style: { "display": "flex", "justify-content": "center", "flex-direction": "row", "align-items": "center" },
          "hover-class": __props.disabled ? "none" : unref(hoverClasses),
          "hover-start-time": __props.hoverStartTime,
          "hover-stay-time": __props.hoverStayTime,
          "hover-stop-propagation": __props.hoverStopPropagation,
          ref_key: "loadingRootRef",
          ref: loadingRootRef,
          tabindex: __props.disabled ? -1 : 0,
          role: "button",
          "aria-disabled": __props.disabled,
          "data-mouse-hover": unref(mouseHoverEnabled)
        }, _attrs))}>`);
        _push(ssrRenderComponent(unref(__props["loading"]), {
          class: ["uni-button-loading-icon", unref(classes)(
            [unref(buttonType) == "default", "uni-loading-default"],
            [__props.plain && unref(buttonType) == "primary", "uni-loading-plain-primary"],
            [__props.plain && unref(buttonType) == "warn", "uni-loading-plain-warn"],
            __props.loadingClass || "uni-button-loading-color-inherit"
          )]
        }, null, _parent));
        _push(`<span uni-text style="${ssrRenderStyle(unref(loadingTextStyle))}" class="${ssrRenderClass([__props.loadingTextClass || "", "uni-button-loading-text"])}">`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, null, true);
        _push(`</span></div>`);
      } else {
        _push(`<span${ssrRenderAttrs(mergeProps({
          "uni-text": "",
          ref_key: "textRef",
          ref: textRef,
          class: ["uni-button uni-button-text", unref(classes)(
            [unref(buttonType) == "default", "uni-button-type-default_view"],
            [unref(buttonType) == "primary", "uni-button-type-primary_view"],
            [unref(buttonType) == "warn", "uni-button-type-warn_view"],
            [__props.disabled, "uni-button-disabled"],
            [__props.size == "mini", "uni-button-size-mini"],
            [unref(enableTransition), "transition-enabled"],
            [unref(buttonType) == "default", "uni-button-type-default_text"],
            [unref(buttonType) == "primary", "uni-button-type-primary_text"],
            [unref(buttonType) == "warn", "uni-button-type-warn_text"],
            [__props.plain && __props.loading, "uni-button-text-plain"],
            [__props.plain, "uni-button-view-plain"],
            [__props.size == "mini", "uni-button-text-size-mini"],
            [__props.size == "default", "uni-button-text-size-default"],
            unref(keyboardHoverClass)
          )],
          "hover-class": __props.disabled ? "none" : unref(hoverClasses),
          "hover-start-time": __props.hoverStartTime,
          "hover-stay-time": __props.hoverStayTime,
          "hover-stop-propagation": __props.hoverStopPropagation,
          tabindex: __props.disabled ? -1 : 0,
          role: "button",
          "aria-disabled": __props.disabled,
          "data-mouse-hover": unref(mouseHoverEnabled)
        }, _attrs))}>`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, null, true);
        _push(`</span>`);
      }
    };
  }
});
const _sfc_setup$r = _sfc_main$r.setup;
_sfc_main$r.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/button/button.vue");
  return _sfc_setup$r ? _sfc_setup$r(props2, ctx) : void 0;
};
class UniCheckboxElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "CHECKBOX";
    this.nodeName = "CHECKBOX";
    this._checked = false;
  }
  get checked() {
    var _a;
    return ((_a = this.vm) == null ? void 0 : _a.getCheckboxChecked()) ?? this._checked;
  }
  set checked(val) {
    var _a;
    if (this._checked == val) {
      return;
    }
    this._checked = val;
    (_a = this.vm) == null ? void 0 : _a.setCheckboxChecked(val);
  }
}
const fontUnicode$1 = "";
const _sfc_main$q = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "checkbox",
    // @ts-ignore
    rootElement: {
      class: UniCheckboxElement
    },
    externalClasses: ["icon-class", "checkbox-class", "checkbox-active-class"]
  },
  __name: "checkbox",
  __ssrInlineRender: true,
  props: {
    color: { default: "", type: String },
    disabled: { type: Boolean, default: false },
    checked: { type: Boolean, default: false },
    value: { default: "", type: String },
    iconClass: { default: "", type: null },
    checkboxClass: { default: "", type: null },
    checkboxActiveClass: { default: "", type: null }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    var _a, _b;
    const props2 = __props;
    const { isLabelHovered, setLabelHovered } = createLabelHoverState();
    let unregisterLabelChild = null;
    const attrs = useAttrs$1();
    const id = attrs.id;
    const slots = useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) == "string";
    const hasDefaultSlot = slots["default"] != null;
    const proxy = (_b = getCurrentInstance()) == null ? void 0 : _b.proxy;
    const group = inject(CHECKBOX_GROUP_KEY, null);
    const localChecked = ref(props2.checked);
    const isChecked = computed(() => (group == null ? void 0 : group.modelChecked(toStringOrEmpty(props2.value))) ?? localChecked.value);
    const activeStyle = computed(() => {
      if (isChecked.value && !props2.disabled && props2.color) {
        return { color: props2.color };
      }
      return {};
    });
    const labelCtx = inject(LABEL_KEY, null);
    let unregisterLabelTarget = null;
    const setChecked = (checked, syncGroup) => {
      if (isChecked.value == checked) {
        return;
      }
      localChecked.value = checked;
      if (group != null) {
        group.toggle(toStringOrEmpty(props2.value), checked, false);
      }
    };
    watch(() => props2.checked, (value) => {
      if ((group == null ? void 0 : group.modelChecked(toStringOrEmpty(props2.value))) === void 0)
        setChecked(value);
    });
    onMounted(() => {
      if (group != null) {
        const value = toStringOrEmpty(props2.value);
        const current = group.isChecked(value);
        const initial = current ? true : props2.checked;
        localChecked.value = initial;
        const setLocalChecked = (checked) => {
          localChecked.value = checked;
        };
        group.register(value, initial, setLocalChecked);
        watch(() => props2.value, (next, previous) => {
          group.register(toStringOrEmpty(next), localChecked.value, setLocalChecked, toStringOrEmpty(previous));
        });
      }
      const target = {
        id: id || toStringOrEmpty(props2.value),
        activate: (event) => {
          const element = proxy == null ? void 0 : proxy.$el;
          if (element != null) {
            dispatchLabelClick(element, event);
          }
        },
        getElement: () => proxy == null ? void 0 : proxy.$el,
        canShowPointer: () => !props2.disabled,
        setLabelHovered,
        getDisabled: () => props2.disabled
      };
      if (labelCtx != null) {
        unregisterLabelChild = labelCtx.register(target);
      }
      if (id != null && id.length > 0) {
        unregisterLabelTarget = registerLabelTarget(id, target);
      }
    });
    onUnmounted(() => {
      if (group != null) {
        group.unregister(toStringOrEmpty(props2.value));
      }
      unregisterLabelChild == null ? void 0 : unregisterLabelChild();
      unregisterLabelChild = null;
      unregisterLabelTarget == null ? void 0 : unregisterLabelTarget();
      unregisterLabelTarget = null;
    });
    __expose({
      getCheckboxChecked: () => {
        return isChecked.value;
      },
      setCheckboxChecked: (checked) => {
        setChecked(checked);
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      if (!hasDefaultSlot) {
        _push(`<span${ssrRenderAttrs(mergeProps({
          "uni-text": "",
          class: ["uni-checkbox-view uni-checkbox-icon", unref(classes)(
            [unref(isChecked), "uni-checkbox-active"],
            [__props.disabled, "uni-checkbox-disabled"],
            [unref(isLabelHovered), "uni-checkbox-hover"],
            [!__props.disabled && unref(isChecked), __props.checkboxActiveClass],
            [!__props.disabled && !unref(isChecked), __props.checkboxClass],
            [!__props.disabled, __props.iconClass]
          )],
          style: unref(activeStyle),
          tabindex: __props.disabled ? -1 : 0,
          role: "checkbox",
          "aria-checked": unref(isChecked),
          "aria-disabled": __props.disabled
        }, _attrs))}>${ssrInterpolate(unref(isChecked) ? fontUnicode$1 : "", true)}</span>`);
      } else {
        _push(`<div${ssrRenderAttrs(mergeProps({
          "uni-view": "",
          class: "uni-checkbox",
          tabindex: __props.disabled ? -1 : 0,
          role: "checkbox",
          "aria-checked": unref(isChecked),
          "aria-disabled": __props.disabled
        }, _attrs))}><span uni-text class="${ssrRenderClass([unref(classes)(
          [unref(isChecked), "uni-checkbox-active"],
          [__props.disabled, "uni-checkbox-disabled"],
          [unref(isLabelHovered), "uni-checkbox-hover"],
          [!__props.disabled && unref(isChecked), __props.checkboxActiveClass],
          [!__props.disabled && !unref(isChecked), __props.checkboxClass],
          [!__props.disabled, __props.iconClass]
        ), "uni-checkbox-view uni-checkbox-icon"])}" style="${ssrRenderStyle(unref(activeStyle))}">${ssrInterpolate(unref(isChecked) ? fontUnicode$1 : "", true)}</span>`);
        if (isStringSlot) {
          _push(`<!--[0--><span uni-text>`);
          ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, null, true);
          _push(`</span><!--]-->`);
        } else {
          _push(`<!--[1-->`);
          ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
          _push(`<!--]-->`);
        }
        _push(`</div>`);
      }
    };
  }
});
const _sfc_setup$q = _sfc_main$q.setup;
_sfc_main$q.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/checkbox/checkbox.vue");
  return _sfc_setup$q ? _sfc_setup$q(props2, ctx) : void 0;
};
class UniCheckboxGroupElement extends UniViewElement {
}
const _sfc_main$p = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "checkbox-group",
    // @ts-ignore
    rootElement: {
      class: UniCheckboxGroupElement
    }
  },
  __name: "checkbox-group",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Array },
    name: { default: "", type: String }
  },
  emits: ["update:modelValue", "change"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    class UniCheckboxGroupChangeEvent extends UniCustomEvent$1 {
      constructor(value) {
        super("change", {
          detail: { value }
        });
      }
    }
    const emit2 = __emit;
    const selectedValues = ref([]);
    const values = computed(() => props2.modelValue ?? selectedValues.value);
    const initialSelected = ref([]);
    const childSetters = /* @__PURE__ */ new Map();
    let elementOrderCounter = 0;
    const elementOrderMap = /* @__PURE__ */ new Map();
    const ensureIncluded = (value) => {
      if (selectedValues.value.indexOf(value) == -1) {
        selectedValues.value.push(value);
      }
    };
    const ensureExcluded = (value) => {
      const i = selectedValues.value.indexOf(value);
      if (i != -1) {
        selectedValues.value.splice(i, 1);
      }
    };
    const updateSelection = (value, checked) => {
      if (checked) {
        ensureIncluded(value);
      } else {
        ensureExcluded(value);
      }
    };
    const sortedValues = () => {
      return selectedValues.value.slice().sort((a, b) => {
        const orderA = elementOrderMap.get(a) ?? elementOrderCounter;
        const orderB = elementOrderMap.get(b) ?? elementOrderCounter;
        return orderA - orderB;
      });
    };
    watch(() => props2.modelValue, (next, previous) => {
      if (next !== void 0 || previous === void 0)
        return;
      const retained = new Set(previous.filter((value) => childSetters.has(value)));
      selectedValues.value = Array.from(retained);
      childSetters.forEach((setChecked, value) => setChecked(retained.has(value)));
    });
    const ctx = {
      modelChecked: (value) => {
        var _a;
        return (_a = props2.modelValue) == null ? void 0 : _a.includes(value);
      },
      register: (value, checked, setChecked, previous) => {
        const order = previous === void 0 ? void 0 : elementOrderMap.get(previous);
        if (previous !== void 0)
          ctx.unregister(previous);
        childSetters.set(value, setChecked);
        elementOrderMap.set(value, order ?? elementOrderCounter++);
        const initial = initialSelected.value;
        if (props2.modelValue === void 0) {
          updateSelection(value, checked);
          if (previous === void 0 && checked && !initial.includes(value))
            initial.push(value);
        }
        if (previous !== void 0 && previous !== value) {
          const index2 = initial.indexOf(previous);
          if (index2 < 0)
            return;
          if (initial.includes(value))
            initial.splice(index2, 1);
          else
            initial[index2] = value;
        }
      },
      unregister: (value) => {
        ensureExcluded(value);
        childSetters.delete(value);
        elementOrderMap.delete(value);
      },
      toggle: (value, checked, emitChange) => {
        const changed = values.value.includes(value) !== checked;
        if (props2.modelValue !== void 0)
          selectedValues.value = props2.modelValue.slice();
        updateSelection(value, checked);
        if (emitChange || props2.modelValue !== void 0) {
          const next = sortedValues();
          if (changed)
            emit2("update:modelValue", next);
          if (emitChange)
            emit2("change", new UniCheckboxGroupChangeEvent(next));
        }
      },
      isChecked: (value) => {
        return selectedValues.value.indexOf(value) != -1;
      },
      name: props2.name
    };
    provide(CHECKBOX_GROUP_KEY, ctx);
    const formCtx = inject(FORM_KEY, null);
    onMounted(() => {
      if (formCtx && props2.name) {
        initialSelected.value = values.value.slice();
        formCtx.registerField({
          name: props2.name,
          getValue: () => values.value.slice(),
          reset: () => {
            const changed = !sameArrayValues(values.value, initialSelected.value);
            const initial = new Set(initialSelected.value);
            selectedValues.value = initialSelected.value.slice();
            childSetters.forEach((setChecked, val) => {
              setChecked(initial.has(val));
            });
            if (changed)
              emit2("update:modelValue", initialSelected.value.slice());
            emit2("change", new UniCheckboxGroupChangeEvent(sortedValues()));
          }
        });
      }
    });
    onUnmounted(() => {
      if (formCtx && props2.name) {
        formCtx.unregisterField(props2.name);
      }
      elementOrderMap.clear();
      elementOrderCounter = 0;
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "uni-form-checkbox-group"
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$p = _sfc_main$p.setup;
_sfc_main$p.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/checkbox-group/checkbox-group.vue");
  return _sfc_setup$p ? _sfc_setup$p(props2, ctx) : void 0;
};
class UniFlowItemElement extends UniViewElement {
}
class UniWaterflowElement extends UniScrollViewElement {
}
const _sfc_main$o = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "flow-item",
    rootElement: {
      class: UniFlowItemElement
    }
  },
  __name: "flow-item",
  __ssrInlineRender: true,
  props: {
    itemKey: { type: [String, Number], required: true },
    itemHeight: { type: Number, default: 0 }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const waterflow = inject("__uni_recycle_waterflow");
    const element = ref(null);
    const itemKeyRef = computed(() => String(props2.itemKey));
    let registeredKey;
    let recycled = false;
    let destroyed = false;
    const item = {
      size: -1,
      updateItemOffset(x, y) {
        var _a;
        const style = (_a = element.value) == null ? void 0 : _a.style;
        if (!style)
          return;
        if (typeof style.translate === "string") {
          style.translate = `${x}px ${y}px`;
        } else {
          style.transform = `translate(${x}px, ${y}px)`;
        }
      },
      updateItemCrossAxisSize(width) {
        if (element.value)
          element.value.style.width = `${width}px`;
      }
    };
    const recycleHooks = /* @__PURE__ */ new Map([
      ["brc", [recycle]],
      ["ru", [reuse]]
    ]);
    provide("__uni_recycle_state_key_ref", itemKeyRef);
    provide("__uni_recycle_hooks", recycleHooks);
    const observer = new UniResizeObserver(() => measure());
    function unregister() {
      if (registeredKey !== void 0 && waterflow.itemInstanceMap.get(registeredKey) === item) {
        waterflow.itemInstanceMap.delete(registeredKey);
      }
      registeredKey = void 0;
    }
    function measure() {
      if (destroyed || recycled || !element.value || !element.value.isConnected)
        return;
      const key = String(props2.itemKey);
      if (registeredKey !== key) {
        unregister();
        registeredKey = key;
        waterflow.itemInstanceMap.set(key, item);
      }
      item.updateItemCrossAxisSize(waterflow.getItemCrossAxisSize());
      item.updateItemOffset(...waterflow.getItemOffset(key));
      const rect = element.value.getBoundingClientRect();
      if (rect.width > 0) {
        item.size = rect.height;
        waterflow.updateItemSize(key, item.size);
      }
    }
    function recycle() {
      recycled = true;
      observer.disconnect();
      unregister();
    }
    function reuse() {
      recycled = false;
      nextTick(() => {
        if (destroyed || recycled || !element.value)
          return;
        observer.observe(element.value);
        measure();
      });
    }
    onMounted(reuse);
    watch(
      () => props2.itemKey,
      () => measure(),
      { flush: "post" }
    );
    onBeforeUnmount(() => {
      destroyed = true;
      observer.disconnect();
      unregister();
    });
    __expose({ recycleHooks });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "element",
        ref: element,
        class: "uni-flow-item",
        style: { "position": "absolute", "top": "0", "left": "0", "width": "0px" }
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$o = _sfc_main$o.setup;
_sfc_main$o.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-waterflow/components/flow-item/flow-item.vue");
  return _sfc_setup$o ? _sfc_setup$o(props2, ctx) : void 0;
};
class UniFormElement extends UniViewElement {
}
const _sfc_main$n = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "form",
    // @ts-ignore
    rootElement: {
      class: UniFormElement
    }
  },
  __name: "form",
  __ssrInlineRender: true,
  props: {
    disabled: { type: Boolean, default: false }
  },
  emits: ["submit", "reset"],
  __vapor: true,
  setup(__props, { expose: __expose, emit: __emit }) {
    const props2 = __props;
    class UniFormSubmitEvent extends UniCustomEvent$1 {
      constructor(value) {
        super("submit", {
          detail: { value }
        });
      }
    }
    class UniFormResetEvent extends UniCustomEvent$1 {
      constructor() {
        super("reset", {
          detail: {}
        });
      }
    }
    const emit2 = __emit;
    const fields = /* @__PURE__ */ new Map();
    function registerField(field) {
      if (!field.name) {
        return;
      }
      fields.set(field.name, field);
    }
    function unregisterField(name) {
      if (!name) {
        return;
      }
      fields.delete(name);
    }
    function submit(event) {
      if (props2.disabled) {
        return;
      }
      const data = {};
      fields.forEach((field, name) => {
        data[name] = field.getValue();
      });
      emit2("submit", new UniFormSubmitEvent(data));
    }
    function reset(event) {
      if (props2.disabled) {
        return;
      }
      fields.forEach((field) => {
        field.reset && field.reset();
      });
      emit2("reset", new UniFormResetEvent());
    }
    const ctx = { registerField, unregisterField, submit, reset };
    provide(FORM_KEY, ctx);
    __expose({ submit, reset });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "uni-form"
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$n = _sfc_main$n.setup;
_sfc_main$n.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/form/form.vue");
  return _sfc_setup$n ? _sfc_setup$n(props2, ctx) : void 0;
};
class UniLabelElement extends UniViewElement {
}
const _sfc_main$m = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "label",
    // @ts-ignore
    rootElement: {
      class: UniLabelElement
    }
  },
  __name: "label",
  __ssrInlineRender: true,
  props: {
    disabled: { type: Boolean, default: false },
    for: { default: "", type: String }
  },
  __vapor: true,
  setup(__props) {
    const props2 = __props;
    const children = [];
    function register2(child) {
      const index2 = child.id ? children.findIndex((c) => c.id === child.id) : -1;
      if (index2 !== -1)
        children[index2] = child;
      else
        children.push(child);
      syncLabelHover();
      return () => {
        const index22 = children.indexOf(child);
        if (index22 !== -1)
          children.splice(index22, 1);
        syncLabelHover();
      };
    }
    function unregister(id) {
      if (!id)
        return;
      const idx = children.findIndex((c) => c.id === id);
      if (idx !== -1) {
        children.splice(idx, 1);
        syncLabelHover();
      }
    }
    const ctx = { register: register2, unregister };
    provide(LABEL_KEY, ctx);
    function findTarget() {
      if (props2.for && props2.for.length > 0) {
        const byId = children.find((c) => c.id === props2.for);
        if (byId)
          return byId;
        const byScopeId = findLabelTarget(props2.for);
        if (byScopeId)
          return byScopeId;
      }
      if (children.length === 0)
        return null;
      return children[0];
    }
    const hoverSource = {};
    let mouseInside = false;
    const hoverTarget = shallowRef(null);
    const cursorClass = computed(() => {
      var _a, _b;
      const target = hoverTarget.value;
      if (props2.disabled || ((_a = target == null ? void 0 : target.getDisabled) == null ? void 0 : _a.call(target)))
        return "uni-label-disabled";
      return ((_b = target == null ? void 0 : target.canShowPointer) == null ? void 0 : _b.call(target)) ? "uni-label-pointer" : "";
    });
    function syncLabelHover() {
      var _a, _b, _c;
      const next = mouseInside && !props2.disabled ? findTarget() : null;
      if (next === hoverTarget.value)
        return;
      (_b = (_a = hoverTarget.value) == null ? void 0 : _a.setLabelHovered) == null ? void 0 : _b.call(_a, hoverSource, false);
      hoverTarget.value = next;
      (_c = next == null ? void 0 : next.setLabelHovered) == null ? void 0 : _c.call(next, hoverSource, true);
    }
    function handleMouseleave() {
      mouseInside = false;
      syncLabelHover();
    }
    watch(() => [props2.for, props2.disabled], syncLabelHover);
    const unsubscribeLabelTargets = subscribeLabelTargets(syncLabelHover);
    onBeforeUnmount(() => {
      unsubscribeLabelTargets();
      handleMouseleave();
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: ["uni-label-root", unref(cursorClass)],
        "aria-disabled": __props.disabled
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$m = _sfc_main$m.setup;
_sfc_main$m.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/label/label.vue");
  return _sfc_setup$m ? _sfc_setup$m(props2, ctx) : void 0;
};
class UniListItemElement extends UniViewElement {
}
class UniStickySectionElement extends UniViewElement {
}
class UniStickyHeaderElement extends UniViewElement {
}
class UniListViewElement extends UniScrollViewElement {
}
const _sfc_main$l = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "list-item",
    rootElement: {
      class: UniListItemElement
    }
  },
  __name: "list-item",
  __ssrInlineRender: true,
  props: {
    itemKey: { type: [String, Number], required: true }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const container = inject("__uni_recycle_container");
    const sectionId = inject("__uni_recycle_section_id", 0);
    const element = ref(null);
    const itemKeyRef = computed(() => `${sectionId}:${props2.itemKey}`);
    let registeredKey;
    let recycled = false;
    let destroyed = false;
    const item = {
      size: -1,
      updateItemOffset(offset) {
        var _a;
        const style = (_a = element.value) == null ? void 0 : _a.style;
        if (!style)
          return;
        if (typeof style.translate === "string") {
          style.translate = `0 ${offset}px`;
        } else {
          style.transform = `translateY(${offset}px)`;
        }
      }
    };
    const recycleHooks = /* @__PURE__ */ new Map([
      ["brc", [recycle]],
      ["ru", [reuse]]
    ]);
    provide("__uni_recycle_state_key_ref", itemKeyRef);
    provide("__uni_recycle_hooks", recycleHooks);
    const observer = new ResizeObserver(() => measure());
    function unregister() {
      if (registeredKey !== void 0 && container.store.itemInstanceMap.get(registeredKey) === item) {
        container.store.itemInstanceMap.delete(registeredKey);
      }
      registeredKey = void 0;
    }
    function measure() {
      if (destroyed || recycled || !element.value || !element.value.isConnected)
        return;
      const key = String(props2.itemKey);
      if (registeredKey !== key) {
        unregister();
        registeredKey = key;
        container.store.itemInstanceMap.set(key, item);
      }
      item.updateItemOffset(container.getItemOffset(key));
      item.size = element.value.getBoundingClientRect().height;
      container.updateItemSize(key, item.size);
    }
    function recycle() {
      recycled = true;
      observer.disconnect();
      unregister();
    }
    function reuse() {
      recycled = false;
      nextTick(() => {
        if (destroyed || recycled || !element.value)
          return;
        observer.observe(element.value);
        measure();
      });
    }
    onMounted(reuse);
    watch(
      () => props2.itemKey,
      () => measure(),
      { flush: "post" }
    );
    onBeforeUnmount(() => {
      destroyed = true;
      observer.disconnect();
      unregister();
    });
    __expose({ recycleHooks });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "element",
        ref: element,
        class: "uni-list-item",
        style: { "position": "absolute", "top": "0", "left": "0", "width": "100%" }
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$l = _sfc_main$l.setup;
_sfc_main$l.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-list-view/components/list-item/list-item.vue");
  return _sfc_setup$l ? _sfc_setup$l(props2, ctx) : void 0;
};
class RecycleListItemDataStore {
  constructor() {
    this.list = [];
    this.keyItemMap = /* @__PURE__ */ new Map();
    this.itemInstanceMap = /* @__PURE__ */ new Map();
    this.defaultItemSize = 100;
  }
  realItemSize(item) {
    return item.size < 0 ? this.defaultItemSize : item.size;
  }
  get contentSize() {
    const last = this.list[this.list.length - 1];
    return last ? last.offset + this.realItemSize(last) : 0;
  }
  updateKeyList(keys) {
    const oldItems = this.keyItemMap;
    this.keyItemMap = /* @__PURE__ */ new Map();
    this.list = keys.map((key, index2) => {
      const instance = this.itemInstanceMap.get(key);
      const item = oldItems.get(key) || {
        key,
        index: index2,
        size: instance ? instance.size : -1,
        offset: 0
      };
      item.index = index2;
      this.keyItemMap.set(key, item);
      return item;
    });
    this.rebuildItemOffsetsFrom(0);
  }
  rebuildItemOffsetsFrom(start) {
    for (let i = start; i < this.list.length; i++) {
      const previous = this.list[i - 1];
      this.list[i].offset = previous ? previous.offset + this.realItemSize(previous) : 0;
    }
  }
  updateItemOffset(baseOffset) {
    this.itemInstanceMap.forEach((instance, key) => {
      const item = this.keyItemMap.get(key);
      if (item)
        instance.updateItemOffset(item.offset + baseOffset);
    });
  }
  firstItemIndexAt(offset, includeEnd) {
    let low = 0;
    let high = this.list.length;
    while (low < high) {
      const mid = low + high >>> 1;
      const item = this.list[mid];
      const end = item.offset + this.realItemSize(item);
      if (includeEnd ? end < offset : end <= offset)
        low = mid + 1;
      else
        high = mid;
    }
    return low;
  }
  getRenderRange(min, max) {
    const start = this.firstItemIndexAt(min, true);
    let low = start;
    let high = this.list.length;
    while (low < high) {
      const mid = low + high >>> 1;
      if (this.list[mid].offset <= max)
        low = mid + 1;
      else
        high = mid;
    }
    return [start, low - start];
  }
}
function getObservedBorderBoxHeight(entry) {
  var _a, _b;
  const blockSize = (_b = (_a = entry.borderBoxSize) == null ? void 0 : _a[0]) == null ? void 0 : _b.blockSize;
  if (blockSize !== void 0)
    return blockSize;
  const { height } = entry.contentRect;
  if (height === 0 && entry.target.getClientRects().length === 0)
    return 0;
  const style = getComputedStyle(entry.target);
  return height + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom) + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
}
const cachedSizeMultiplier = 4;
const _sfc_main$k = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "list-view",
    rootElement: {
      class: UniListViewElement
    }
  },
  __name: "list-view",
  __ssrInlineRender: true,
  props: {
    scrollIntoView: { type: String, default: "" },
    scrollAnchoring: { type: [Boolean, String], default: false },
    initialScrollBottom: { type: [Boolean, String], default: false }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const scrollElement = ref(null);
    const headerElement = ref(null);
    const bodyElement = ref(null);
    const placeholderElement = ref(null);
    const renderRange = ref([0, 0]);
    const store = new RecycleListItemDataStore();
    const sectionMap = /* @__PURE__ */ new Map();
    const idKeyMap = /* @__PURE__ */ new Map();
    let keys = [];
    let listIds = [];
    let size = 0;
    let headerSize = 0;
    let realScrollOffset = 0;
    let scrollOffset = 0;
    let fastScrollOffset = 0;
    let lastScrollTimestamp = 0;
    let lastScrollOffset = 0;
    let maxItemSize = store.defaultItemSize;
    let cachedSize = maxItemSize * cachedSizeMultiplier;
    let scrolling = false;
    let scrollEndTimer;
    let queued = false;
    let destroyed = false;
    let listDataStatus = 0;
    let maintainInitialScrollBottom = true;
    let scrollAnchor;
    let internalScrollTop;
    let scrollTarget;
    let pendingScrollId = props2.scrollIntoView;
    let targetOffset = -1;
    let itemSizeChangedCompensation = 0;
    let sizeChangeAnchor;
    provide("__uni_recycle_view_instance", getCurrentInstance());
    provide("__uni_recycle_state_map", /* @__PURE__ */ new Map());
    provide("__uni_recycle_list", {
      sectionMap,
      queueLayout,
      syncDefaultItemSize
    });
    provide("__uni_recycle_container", {
      store,
      updateItemSize,
      getItemOffset
    });
    function updateIdKeyMap() {
      if (listIds.length !== keys.length)
        return;
      idKeyMap.clear();
      listIds.forEach((id, index2) => {
        if (id && keys[index2])
          idKeyMap.set(id, keys[index2]);
      });
    }
    function updateList(newList) {
      const previousViewport = scrollOffset;
      const pendingBottom = (scrollAnchor == null ? void 0 : scrollAnchor.edge) === "bottom";
      if (listDataStatus === 1) {
        maintainInitialScrollBottom = false;
        if (pendingBottom && props2.scrollAnchoring)
          scrollAnchor = void 0;
      }
      resetItemSizeChangeCompensation();
      captureScrollAnchor(pendingBottom ? previousViewport : realScrollOffset);
      if (listDataStatus === 0 && newList.length)
        listDataStatus = 1;
      else if (listDataStatus === 1)
        listDataStatus = 2;
      keys = newList;
      store.updateKeyList(newList);
      updateIdKeyMap();
      if (scrollElement.value)
        updateRenderList();
    }
    function updateListIds(ids) {
      listIds = ids;
      updateIdKeyMap();
      queueLayout();
    }
    function updateRenderInfo(start, length) {
      if (renderRange.value[0] !== start || renderRange.value[1] !== length) {
        renderRange.value = [start, length];
      }
    }
    function itemBaseOffset() {
      const translation = scrollAnchor ? realScrollOffset - scrollOffset : 0;
      return fastScrollOffset - itemSizeChangedCompensation + translation;
    }
    function getItemOffset(key) {
      const item = store.keyItemMap.get(key);
      return item ? item.offset + itemBaseOffset() : -1;
    }
    function updateItemSize(key, height) {
      const item = store.keyItemMap.get(key);
      if (!item || item.size === height)
        return;
      captureScrollAnchor(realScrollOffset);
      if (height > maxItemSize) {
        maxItemSize = height;
        cachedSize = maxItemSize * cachedSizeMultiplier;
      }
      item.size = height;
      store.rebuildItemOffsetsFrom(item.index + 1);
      if (sizeChangeAnchor && !scrollTarget && scrolling) {
        const anchor = store.keyItemMap.get(sizeChangeAnchor.key);
        if (anchor)
          itemSizeChangedCompensation = anchor.offset - sizeChangeAnchor.offset;
      }
      queueLayout();
    }
    function syncDefaultItemSize(height) {
      if (height > 0)
        sectionMap.forEach((section) => section.applyDefaultItemSize(height));
    }
    function shouldAnchorToBottom() {
      return props2.initialScrollBottom && maintainInitialScrollBottom && listDataStatus === 1 && !sectionMap.size && !scrolling && !scrollTarget;
    }
    function viewportStartItem(top) {
      if (top < headerSize)
        return store.list[0];
      const offset = Math.max(0, top - headerSize - fastScrollOffset);
      return store.list[store.firstItemIndexAt(offset, false)];
    }
    function captureScrollAnchor(top) {
      if (scrollAnchor || !props2.scrollAnchoring || !scrollElement.value || top <= 0 || scrolling || scrollTarget || sectionMap.size || shouldAnchorToBottom())
        return;
      const item = viewportStartItem(top);
      if (item)
        scrollAnchor = { key: item.key, edge: "top", viewportOffset: headerSize + item.offset - top };
    }
    function resetItemSizeChangeCompensation() {
      sizeChangeAnchor = void 0;
      itemSizeChangedCompensation = 0;
      if (scrollElement.value)
        realScrollOffset = scrollOffset = Math.max(0, scrollElement.value.scrollTop);
      fastScrollOffset = 0;
    }
    function queueLayout() {
      if (queued || destroyed)
        return;
      queued = true;
      nextTick(() => {
        queued = false;
        if (!destroyed && scrollElement.value)
          updateRenderList();
      });
    }
    function linkSection() {
      const sections = Array.from(sectionMap.values()).filter(
        (section) => section.element && section.element.isConnected
      );
      sections.sort(
        (a, b) => a.element.compareDocumentPosition(b.element) & 4 ? -1 : 1
      );
      let offsetTop = 0;
      sections.forEach((section) => {
        section.offsetTop = offsetTop;
        offsetTop += section.placeholderSize;
      });
      return sections;
    }
    function resolveScrollTarget(sections) {
      if (!pendingScrollId)
        return;
      const key = idKeyMap.get(pendingScrollId);
      if (key !== void 0)
        scrollTarget = { key };
      else {
        for (const section of sections) {
          const sectionKey = section.resolveKeyById(pendingScrollId);
          if (sectionKey !== void 0) {
            scrollTarget = { key: sectionKey, section };
            break;
          }
          if (section.element.id === pendingScrollId || section.headerElement && section.headerElement.id === pendingScrollId) {
            scrollTarget = { key: "", section };
            break;
          }
        }
      }
      if (scrollTarget) {
        scrollAnchor = void 0;
        resetItemSizeChangeCompensation();
        pendingScrollId = "";
        maintainInitialScrollBottom = false;
        targetOffset = -1;
      }
    }
    function scrollToOffset(offset, followScrollBehavior = false) {
      const element = scrollElement.value;
      element.scrollTo(
        followScrollBehavior ? { top: offset } : { top: offset, behavior: "instant" }
      );
      realScrollOffset = element.scrollTop;
      scrollOffset = realScrollOffset;
      fastScrollOffset = 0;
      internalScrollTop = followScrollBehavior ? void 0 : realScrollOffset;
    }
    function updateRenderList() {
      const element = scrollElement.value;
      const sections = linkSection();
      resolveScrollTarget(sections);
      const anchorToBottom = shouldAnchorToBottom();
      if (sectionMap.size && scrollAnchor) {
        scrollAnchor = void 0;
        scrollOffset = realScrollOffset;
      }
      if (anchorToBottom && size > 0 && store.list.length && (scrollAnchor == null ? void 0 : scrollAnchor.edge) !== "bottom") {
        scrollAnchor = { key: store.list[store.list.length - 1].key, edge: "bottom", viewportOffset: size };
      }
      const anchorItem = scrollAnchor && store.keyItemMap.get(scrollAnchor.key);
      if (scrollAnchor) {
        if (anchorItem) {
          const edge = anchorItem.offset + (scrollAnchor.edge === "bottom" ? store.realItemSize(anchorItem) : 0);
          const maxTop = Math.max(0, headerSize + store.contentSize - size);
          scrollOffset = Math.max(0, Math.min(maxTop, headerSize + edge - scrollAnchor.viewportOffset));
        } else {
          scrollAnchor = void 0;
          scrollOffset = realScrollOffset;
        }
      }
      const placeholderSize = sections.length ? 0 : store.contentSize - itemSizeChangedCompensation;
      if (placeholderElement.value)
        placeholderElement.value.style.height = `${placeholderSize}px`;
      const baseOffset = itemBaseOffset();
      store.updateItemOffset(baseOffset);
      if (scrollTarget) {
        const { key, section } = scrollTarget;
        const item = store.keyItemMap.get(key);
        const offset = section ? section.offsetTop + (key ? section.getItemOffset(key) : 0) : item ? item.offset : -1;
        if (offset >= 0 && targetOffset !== offset + headerSize) {
          targetOffset = offset + headerSize;
          const before = element.scrollTop;
          scrollToOffset(targetOffset, true);
          const reachable = Math.min(targetOffset, Math.max(0, element.scrollHeight - element.clientHeight));
          if (!scrolling && realScrollOffset === before && Math.abs(realScrollOffset - reachable) <= 1) {
            scrollTarget = void 0;
          }
        }
      }
      const min = Math.max(
        0,
        scrollOffset - headerSize - cachedSize + itemSizeChangedCompensation + 0.2
      );
      const max = scrollOffset - headerSize + size + cachedSize + itemSizeChangedCompensation - 0.2;
      updateRenderInfo(...store.getRenderRange(min, max));
      for (const section of sections) {
        section.onScrollContextUpdate({
          containerSize: size,
          headerSize,
          renderStartOffset: min + headerSize,
          renderEndOffset: max + headerSize
        });
      }
      if (anchorItem)
        commitScrollAnchor(anchorItem.index, baseOffset);
    }
    function commitScrollAnchor(anchorIndex, previousBaseOffset) {
      if (!scrollAnchor)
        return;
      if (scrollAnchor.edge === "top" && scrollAnchor.viewportOffset > 0) {
        const [start, length] = renderRange.value;
        for (let i = start; i < Math.min(anchorIndex, start + length); i++) {
          if (store.list[i].size < 0)
            return;
        }
      }
      const element = scrollElement.value;
      const measuredMax = Math.max(0, element.scrollHeight - element.clientHeight);
      if (scrollOffset > measuredMax + 1)
        return;
      const target = shouldAnchorToBottom() ? measuredMax : Math.min(scrollOffset, measuredMax);
      const actual = Math.max(0, element.scrollTop);
      if (Math.abs(target - actual) > 0.2) {
        scrollToOffset(target);
      } else {
        if (actual !== realScrollOffset)
          internalScrollTop = actual;
        realScrollOffset = scrollOffset = actual;
      }
      scrollAnchor = void 0;
      const baseOffset = itemBaseOffset();
      if (baseOffset !== previousBaseOffset)
        store.updateItemOffset(baseOffset);
    }
    function updateHeaderSize(height) {
      const element = scrollElement.value;
      if (!element || height === headerSize)
        return false;
      const top = Math.max(0, element.scrollTop);
      const clamped = height < headerSize && top < realScrollOffset && Math.abs(top - Math.max(0, element.scrollHeight - element.clientHeight)) <= 1;
      captureScrollAnchor(clamped && top > 0 ? realScrollOffset : top);
      headerSize = height;
      if (clamped && !scrolling && !scrollTarget) {
        realScrollOffset = scrollOffset = top;
        internalScrollTop = top;
      }
      return clamped;
    }
    function onScroll() {
      const element = scrollElement.value;
      let offset = Math.max(0, element.scrollTop);
      if (!scrolling && !scrollTarget && offset < realScrollOffset && headerElement.value && Math.abs(offset - Math.max(0, element.scrollHeight - element.clientHeight)) <= 1) {
        if (updateHeaderSize(headerElement.value.getBoundingClientRect().height)) {
          updateRenderList();
          return;
        }
      }
      if (internalScrollTop !== void 0 && offset === internalScrollTop) {
        internalScrollTop = void 0;
        return;
      }
      internalScrollTop = void 0;
      if (offset < element.scrollHeight - size - 1)
        maintainInitialScrollBottom = false;
      scrollAnchor = void 0;
      scrolling = true;
      if (offset > 0 && !scrollTarget && !sizeChangeAnchor && itemSizeChangedCompensation === 0) {
        const item = viewportStartItem(offset);
        if (item)
          sizeChangeAnchor = { key: item.key, offset: item.offset };
      }
      if (offset > 0 && offset + itemSizeChangedCompensation < 0) {
        scrollToOffset(0);
        offset = 0;
      }
      if (offset === 0) {
        sizeChangeAnchor = void 0;
        itemSizeChangedCompensation = 0;
      }
      const timestamp = Date.now();
      const elapsed = timestamp - lastScrollTimestamp;
      const delta = offset - lastScrollOffset;
      realScrollOffset = offset;
      const fast = sectionMap.size === 0 && !scrollTarget && lastScrollTimestamp > 0 && elapsed > 0 && Math.abs(delta / elapsed) > 15 && offset > 1 && offset < element.scrollHeight - size - 1;
      if (fast) {
        scrollOffset += Math.sign(delta) * Math.min(Math.abs(delta), 120);
        fastScrollOffset = offset - scrollOffset;
      } else {
        scrollOffset = offset;
        fastScrollOffset = 0;
      }
      lastScrollOffset = offset;
      lastScrollTimestamp = timestamp;
      updateRenderList();
      clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(onScrollEnd, 150);
    }
    function onScrollEnd() {
      clearTimeout(scrollEndTimer);
      if (!scrolling)
        return;
      scrolling = false;
      scrollOffset = realScrollOffset;
      fastScrollOffset = 0;
      lastScrollTimestamp = 0;
      const compensation = itemSizeChangedCompensation;
      sizeChangeAnchor = void 0;
      itemSizeChangedCompensation = 0;
      if (compensation !== 0) {
        const top = Math.max(0, realScrollOffset + compensation);
        updateRenderList();
        scrollToOffset(top);
      }
      scrollTarget = void 0;
      updateRenderList();
    }
    const resizeObserver = new ResizeObserver((entries2) => {
      for (const entry of entries2) {
        if (entry.target === scrollElement.value) {
          const height = entry.target.clientHeight;
          if (size > 0 && height !== size) {
            maintainInitialScrollBottom = false;
            if ((scrollAnchor == null ? void 0 : scrollAnchor.edge) === "bottom")
              scrollAnchor = void 0;
            resetItemSizeChangeCompensation();
          }
          size = height;
        } else if (entry.target === headerElement.value) {
          updateHeaderSize(getObservedBorderBoxHeight(entry));
        }
      }
      if (!destroyed && scrollElement.value)
        updateRenderList();
    });
    const sectionObserver = new MutationObserver(queueLayout);
    onMounted(() => {
      const element = scrollElement.value;
      size = element.clientHeight;
      realScrollOffset = scrollOffset = element.scrollTop;
      headerSize = headerElement.value.getBoundingClientRect().height;
      resizeObserver.observe(element);
      resizeObserver.observe(headerElement.value);
      sectionObserver.observe(bodyElement.value, { childList: true });
      queueLayout();
    });
    watch(
      () => props2.scrollIntoView,
      (id) => {
        pendingScrollId = id;
        scrollTarget = void 0;
        queueLayout();
      }
    );
    watch(() => props2.scrollAnchoring, (enabled) => {
      if (!enabled && (scrollAnchor == null ? void 0 : scrollAnchor.edge) === "top") {
        scrollAnchor = void 0;
        scrollOffset = realScrollOffset;
        queueLayout();
      }
    });
    watch(() => props2.initialScrollBottom, (enabled) => {
      if (!enabled && (scrollAnchor == null ? void 0 : scrollAnchor.edge) === "bottom") {
        scrollAnchor = void 0;
        scrollOffset = realScrollOffset;
      }
      queueLayout();
    });
    onBeforeUnmount(() => {
      destroyed = true;
      clearTimeout(scrollEndTimer);
      resizeObserver.disconnect();
      sectionObserver.disconnect();
      store.itemInstanceMap.clear();
      sectionMap.clear();
    });
    __expose({ renderRange, updateList, updateListIds, updateRenderInfo });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_scroll_view = __syscom_0;
      _push(ssrRenderComponent(_component_scroll_view, mergeProps({
        ref_key: "scrollElement",
        ref: scrollElement,
        onScroll
      }, _attrs), {
        refresher: withCtx((_, _push2, _parent2, _scopeId, _slotAttrs, _uniTextMode) => {
          if (_push2) {
            ssrRenderSlot(_ctx.$slots, "refresher", {}, null, _push2, _parent2, _scopeId, _uniTextMode);
          } else {
            return [
              renderSlot(_ctx.$slots, "refresher")
            ];
          }
        }),
        default: withCtx((_, _push2, _parent2, _scopeId, _slotAttrs) => {
          if (_push2) {
            _push2(`<div uni-view style="overflow-anchor:none;"${_scopeId}>`);
            ssrRenderSlot(_ctx.$slots, "header", {}, null, _push2, _parent2, _scopeId);
            _push2(`</div><div uni-view style="position:relative;overflow:visible;overflow-anchor:none;"${_scopeId}><div uni-view style="width:1px;flex-shrink:0;"${_scopeId}></div>`);
            ssrRenderSlot(_ctx.$slots, "default", {}, null, _push2, _parent2, _scopeId);
            _push2(`</div><div uni-view style="overflow-anchor:none;"${_scopeId}>`);
            ssrRenderSlot(_ctx.$slots, "footer", {}, null, _push2, _parent2, _scopeId);
            _push2(`</div>`);
          } else {
            return [
              createVNode("div", {
                "uni-view": "",
                ref_key: "headerElement",
                ref: headerElement,
                style: { "overflow-anchor": "none" }
              }, [
                renderSlot(_ctx.$slots, "header")
              ], 512),
              createVNode("div", {
                "uni-view": "",
                ref_key: "bodyElement",
                ref: bodyElement,
                style: { "position": "relative", "overflow": "visible", "overflow-anchor": "none" }
              }, [
                createVNode("div", {
                  "uni-view": "",
                  ref_key: "placeholderElement",
                  ref: placeholderElement,
                  style: { "width": "1px", "flex-shrink": "0" }
                }, null, 512),
                renderSlot(_ctx.$slots, "default")
              ], 512),
              createVNode("div", {
                "uni-view": "",
                style: { "overflow-anchor": "none" }
              }, [
                renderSlot(_ctx.$slots, "footer")
              ])
            ];
          }
        }),
        _: 3
      }, _parent));
    };
  }
});
const _sfc_setup$k = _sfc_main$k.setup;
_sfc_main$k.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-list-view/components/list-view/list-view.vue");
  return _sfc_setup$k ? _sfc_setup$k(props2, ctx) : void 0;
};
class UniLoadingElement extends UniViewElement {
}
function useLoadingStyle(targetElement, bold) {
  const loadingSize = ref("16px");
  const loadingBorderWidth = ref("1px");
  const loadingBorderRadius = ref("8px");
  let observer = null;
  const calculateLoadingWidth = (element, bold2) => {
    const { width, height } = element.getBoundingClientRect();
    const coefficient = bold2 ? 2 : 1;
    const minSide = Math.min(width, height);
    const calculatedWidth = minSide / 16 * coefficient;
    loadingSize.value = `${minSide}px`;
    loadingBorderWidth.value = `${calculatedWidth}px`;
    loadingBorderRadius.value = `${minSide / 2}px`;
  };
  const setupObserver = (cb) => {
    const el = targetElement.value;
    if (!el)
      return;
    observer = new ResizeObserver((entries2) => {
      cb(el);
    });
    observer.observe(el);
  };
  onMounted(() => {
    setupObserver((el) => {
      calculateLoadingWidth(el, bold.value);
    });
    watchEffect(() => {
      const _bold = bold.value;
      const el = targetElement.value;
      if (el !== null) {
        calculateLoadingWidth(el, _bold);
      }
    });
  });
  onUnmounted(() => {
    if (observer) {
      observer.disconnect();
    }
  });
  return {
    width: loadingSize,
    height: loadingSize,
    borderWidth: loadingBorderWidth
    // borderRadius: loadingBorderRadius,
  };
}
const _sfc_main$j = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "loading",
    styleIsolation: "app-and-page",
    // @ts-ignore
    rootElement: {
      class: UniLoadingElement
    }
  },
  __name: "loading",
  __ssrInlineRender: true,
  props: {
    paused: { type: Boolean, default: false },
    bold: { type: Boolean, default: false },
    iosSpinner: { type: Boolean, default: false }
  },
  __vapor: true,
  setup(__props) {
    const props2 = __props;
    const LoadingRef = ref(null);
    const loadingStyle = reactive(useLoadingStyle(LoadingRef, computed(() => props2.bold)));
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "default __uni_loading_container__",
        ref_key: "LoadingRef",
        ref: LoadingRef,
        style: { "display": "flex" }
      }, _attrs))}><div uni-view class="${ssrRenderClass([{ "__uni-loading__paused": props2.paused }, "__uni-loading__ __loading-4-3__"])}" style="${ssrRenderStyle(loadingStyle)}"></div></div>`);
    };
  }
});
const _sfc_setup$j = _sfc_main$j.setup;
_sfc_main$j.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-loading/components/loading/loading.vue");
  return _sfc_setup$j ? _sfc_setup$j(props2, ctx) : void 0;
};
class UniMatchMediaElement extends UniViewElement {
}
const createLifeCycleHook = (lifecycle, flag = 0) => (hook, target = getCurrentInstance()) => {
  if (isInSSRComponentSetup)
    return;
  injectHook(lifecycle, hook, target);
};
const onLoad = /* @__PURE__ */ createLifeCycleHook(
  ON_LOAD,
  2
  /* HookFlags.PAGE */
);
const onReady = /* @__PURE__ */ createLifeCycleHook(
  ON_READY,
  2
  /* HookFlags.PAGE */
);
const onUnload = /* @__PURE__ */ createLifeCycleHook(
  ON_UNLOAD,
  2
  /* HookFlags.PAGE */
);
const onResize = /* @__PURE__ */ createLifeCycleHook(
  ON_RESIZE,
  2
  /* HookFlags.PAGE */
);
const onBackPress = /* @__PURE__ */ createLifeCycleHook(
  ON_BACK_PRESS,
  2
  /* HookFlags.PAGE */
);
const _sfc_main$i = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "match-media",
    // @ts-ignore
    rootElement: {
      class: UniMatchMediaElement
    }
  },
  __name: "match-media",
  __ssrInlineRender: true,
  props: {
    orientation: { type: String },
    width: { default: "", type: [String, Number] },
    minWidth: { default: "", type: [String, Number] },
    maxWidth: { default: "", type: [String, Number] },
    height: { default: "", type: [String, Number] },
    minHeight: { default: "", type: [String, Number] },
    maxHeight: { default: "", type: [String, Number] }
  },
  __vapor: true,
  setup(__props) {
    const RE_MQ_FEATURE = /^(min|max)?([A-Z]?[a-z]+)(?:([A-Z])([a-z]+))?$/;
    const props2 = __props;
    const show = ref(false);
    show.value = isValid(getExpressions(), {
      width: uni.getWindowInfo().windowWidth,
      height: uni.getWindowInfo().windowHeight,
      orientation: uni.getDeviceInfo().deviceOrientation
    });
    onResize((res) => {
      const expressions = getExpressions();
      show.value = isValid(expressions, {
        width: res.size.windowWidth,
        height: res.size.windowHeight,
        orientation: res.deviceOrientation
      });
    });
    watch(props2, () => {
      const expressions = getExpressions();
      const { windowWidth, windowHeight } = uni.getWindowInfo();
      show.value = isValid(expressions, {
        width: windowWidth,
        height: windowHeight,
        orientation: uni.getDeviceInfo().deviceOrientation
      });
    });
    function getExpressions() {
      const expressions = [];
      Object.keys(props2).forEach((key) => {
        const value = props2[key];
        const feature = key.match(RE_MQ_FEATURE);
        if (value != null && feature != null && feature.length > 0) {
          expressions.push({
            modifier: feature[1] != null ? feature[1] : "",
            feature: feature[2] != null ? feature[2].toLowerCase() : "",
            value
          });
        }
      });
      return expressions;
    }
    function isValid(expressions, values) {
      return expressions.every((expression) => {
        switch (expression.feature) {
          case "orientation":
            return props2.orientation != null ? values.orientation === props2.orientation : true;
        }
        if (expression.value === "") {
          return true;
        }
        const expressionValue = values[expression.feature];
        switch (expression.modifier) {
          case "min":
            return parseFloat(expression.value) <= expressionValue;
          case "max":
            return parseFloat(expression.value) >= expressionValue;
          default:
            return parseFloat(expression.value) === expressionValue;
        }
      });
    }
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({ "uni-view": "" }, _attrs, {
        style: unref(show) ? null : { display: "none" }
      }))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$i = _sfc_main$i.setup;
_sfc_main$i.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-match-media/components/match-media/match-media.vue");
  return _sfc_setup$i ? _sfc_setup$i(props2, ctx) : void 0;
};
const MOVABLE_AREA_KEY = "UNI_MOVABLE_AREA";
class UniMovableAreaElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "MOVABLE-AREA";
    this.nodeName = "MOVABLE-AREA";
  }
}
const _sfc_main$h = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "movable-area",
    rootElement: {
      name: "uni-movable-area-element",
      class: UniMovableAreaElement
    }
  },
  __name: "movable-area",
  __ssrInlineRender: true,
  props: {
    scaleArea: { type: Boolean, default: false }
  },
  __vapor: true,
  setup(__props) {
    const props2 = __props;
    const rootRef = ref(null);
    const children = /* @__PURE__ */ new Map();
    let measuredThisBatch = false;
    let width = 0;
    let height = 0;
    const scalingChildren = /* @__PURE__ */ new Set();
    let disposed = false;
    let observer = null;
    function resize() {
      const element = rootRef.value;
      if (element == null || disposed)
        return;
      const nextWidth = element.offsetWidth;
      const nextHeight = element.offsetHeight;
      if (width == nextWidth && height == nextHeight)
        return;
      width = nextWidth;
      height = nextHeight;
      for (const child of children.values())
        child.resize();
    }
    function register2(child) {
      const element = child.element;
      if (disposed || element == null || children.has(element))
        return;
      if (!measuredThisBatch) {
        measuredThisBatch = true;
        nextTick(() => {
          measuredThisBatch = false;
        });
        resize();
      }
      children.set(element, child);
      child.resize();
    }
    function unregister(child) {
      const element = child.element;
      if (element != null && children.get(element) == child)
        children.delete(element);
      if (scalingChildren.delete(child) && scalingChildren.size == 0)
        endScale();
    }
    function endScale() {
      for (const child of scalingChildren)
        child.endScale();
      scalingChildren.clear();
    }
    const context = {
      element: () => rootRef.value,
      size: () => ({ width, height }),
      register: register2,
      unregister
    };
    provide(MOVABLE_AREA_KEY, context);
    watch(() => props2.scaleArea, () => {
      endScale();
    });
    onMounted(() => {
      observer = new ResizeObserver(() => {
        resize();
      });
      observer.observe(rootRef.value);
    });
    onBeforeUnmount(() => {
      disposed = true;
      endScale();
      observer == null ? void 0 : observer.disconnect();
      observer = null;
      children.clear();
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "rootRef",
        ref: rootRef,
        class: "uni-movable-area",
        style: { touchAction: props2.scaleArea ? "none" : "auto" }
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$h = _sfc_main$h.setup;
_sfc_main$h.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-movable/components/movable-area/movable-area.vue");
  return _sfc_setup$h ? _sfc_setup$h(props2, ctx) : void 0;
};
class Spring {
  constructor() {
    this.start = 0;
    this.end = 0;
    this.damping = 20;
    this.r1 = 0;
    this.r2 = 0;
    this.a = 0;
    this.b = 0;
  }
  reset(start, end, damping) {
    this.start = start;
    this.end = end;
    this.damping = damping;
    const root = Math.sqrt(damping * damping - 4 * 9 * damping * damping / 40);
    this.r1 = (-damping - root) / 2;
    this.r2 = (-damping + root) / 2;
    const offset = start - end;
    this.b = -this.r1 * offset / (this.r2 - this.r1);
    this.a = offset - this.b;
  }
  value(seconds) {
    return this.end + this.a * Math.exp(this.r1 * seconds) + this.b * Math.exp(this.r2 * seconds);
  }
}
class Friction {
  constructor() {
    this.vx = 0;
    this.vy = 0;
    this.duration = 0;
  }
  reset(vx, vy, friction) {
    this.vx = Number.isFinite(vx) ? vx : 0;
    this.vy = Number.isFinite(vy) ? vy : 0;
    this.duration = Math.sqrt(this.vx * this.vx + this.vy * this.vy) / (1e3 * friction);
  }
  distance(seconds) {
    if (this.duration <= 0)
      return 0;
    const time = Math.min(seconds, this.duration);
    return time - time * time / (2 * this.duration);
  }
}
function finite(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function toPixels(value, rpxRatio) {
  if (typeof value == "number")
    return finite(value, 0);
  const text2 = value.trim().toLowerCase();
  if (text2.endsWith("rpx") || text2.endsWith("upx"))
    return finite(parseFloat(text2), 0) * rpxRatio;
  if (text2.endsWith("px"))
    return finite(parseFloat(text2), 0);
  return finite(Number(text2), 0);
}
class MovableController {
  constructor(options, update) {
    this.x = 0;
    this.y = 0;
    this.scale = 1;
    this.width = 0;
    this.height = 0;
    this.areaWidth = 0;
    this.areaHeight = 0;
    this.ready = false;
    this.dragging = false;
    this.scaling = false;
    this.frame = 0;
    this.destroyed = false;
    this.targetX = 0;
    this.targetY = 0;
    this.targetScale = 1;
    this.revision = 0;
    this.originX = 0;
    this.originY = 0;
    this.startX = 0;
    this.startY = 0;
    this.lastX = 0;
    this.lastY = 0;
    this.lastTime = 0;
    this.vx = 0;
    this.vy = 0;
    this.axis = "";
    this.pinchScale = 1;
    this.animationTime = 0;
    this.mode = "";
    this.source = "";
    this.pending = false;
    this.pendingX = 0;
    this.pendingY = 0;
    this.springX = new Spring();
    this.springY = new Spring();
    this.springScale = new Spring();
    this.friction = new Friction();
    this.options = options;
    this.update = update;
  }
  canX() {
    return this.options.direction == "all" || this.options.direction == "horizontal";
  }
  canY() {
    return this.options.direction == "all" || this.options.direction == "vertical";
  }
  adjustScale(value) {
    if (!this.options.scale)
      return this.scale;
    const min = clamp(finite(this.options.scaleMin, 0.1), 0.1, 10);
    const max = clamp(finite(this.options.scaleMax, 10), min, 10);
    return clamp(finite(value, 1), min, max);
  }
  limitX(value, scale) {
    const bound = this.areaWidth - this.width * scale;
    return clamp(value, Math.min(0, bound), Math.max(0, bound));
  }
  limitY(value, scale) {
    const bound = this.areaHeight - this.height * scale;
    return clamp(value, Math.min(0, bound), Math.max(0, bound));
  }
  apply(x, y, scale, source, notify = true) {
    if (this.destroyed)
      return;
    x = finite(x, this.x);
    y = finite(y, this.y);
    scale = this.adjustScale(scale);
    const moved = Math.abs(x - this.x) > 1e-3 || Math.abs(y - this.y) > 1e-3;
    const scaled = Math.abs(scale - this.scale) > 1e-5;
    this.x = x;
    this.y = y;
    this.scale = scale;
    this.targetX = x;
    this.targetY = y;
    this.targetScale = scale;
    this.update(x, y, scale, source, notify && moved, notify && scaled);
  }
  cancel() {
    this.revision++;
    if (this.frame != 0)
      cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.mode = "";
    this.pending = false;
  }
  resize(areaWidth, areaHeight, width, height) {
    if (this.ready && this.areaWidth == areaWidth && this.areaHeight == areaHeight && this.width == width && this.height == height)
      return;
    this.cancel();
    this.dragging = false;
    this.scaling = false;
    this.areaWidth = Math.max(0, finite(areaWidth, 0));
    this.areaHeight = Math.max(0, finite(areaHeight, 0));
    this.width = Math.max(0, finite(width, 0));
    this.height = Math.max(0, finite(height, 0));
    if (this.ready)
      this.apply(this.limitX(this.x, this.scale), this.limitY(this.y, this.scale), this.scale, "");
    this.ready = true;
  }
  schedule() {
    if (!this.destroyed && this.frame == 0)
      this.frame = requestAnimationFrame(() => {
        this.tick();
      });
  }
  flush() {
    if (!this.pending)
      return;
    const x = this.pendingX;
    const y = this.pendingY;
    this.pending = false;
    this.apply(x, y, this.scale, this.source);
  }
  tick() {
    this.frame = 0;
    if (this.destroyed)
      return;
    if (this.mode == "drag") {
      this.flush();
      return;
    }
    const seconds = Math.max(0, Date.now() - this.animationTime) / 1e3;
    if (this.mode == "spring") {
      const x = this.springX.value(seconds);
      const y = this.springY.value(seconds);
      const scale = this.springScale.value(seconds);
      const done = Math.abs(x - this.springX.end) < 0.05 && Math.abs(y - this.springY.end) < 0.05 && Math.abs(scale - this.springScale.end) < 1e-4 || seconds > 5;
      if (done) {
        this.mode = "";
        this.apply(this.springX.end, this.springY.end, this.springScale.end, this.source);
        return;
      }
      const targetX = this.springX.end;
      const targetY = this.springY.end;
      const targetScale = this.springScale.end;
      const revision = this.revision;
      this.apply(x, y, scale, this.source);
      if (revision == this.revision) {
        this.targetX = targetX;
        this.targetY = targetY;
        this.targetScale = targetScale;
      }
    } else if (this.mode == "friction") {
      if (!this.options.inertia || this.options.disabled) {
        this.cancel();
        return;
      }
      const distance = this.friction.distance(seconds);
      const x = this.limitX(this.startX + this.friction.vx * distance, this.scale);
      const y = this.limitY(this.startY + this.friction.vy * distance, this.scale);
      const done = seconds >= this.friction.duration || x == this.x && y == this.y;
      if (done)
        this.mode = "";
      this.apply(x, y, this.scale, "friction");
      if (done)
        return;
    } else {
      return;
    }
    if (this.mode == "spring" || this.mode == "friction")
      this.schedule();
  }
  moveTo(x, y, scale, source = "", animate = true) {
    this.cancel();
    this.dragging = false;
    this.scaling = false;
    scale = this.adjustScale(scale);
    x = this.limitX(finite(x, this.x), scale);
    y = this.limitY(finite(y, this.y), scale);
    this.targetX = x;
    this.targetY = y;
    this.targetScale = scale;
    if (x == this.x && y == this.y && scale == this.scale)
      return;
    if (!animate || !this.options.animation || !this.ready) {
      this.apply(x, y, scale, source);
      return;
    }
    const damping = clamp(finite(this.options.damping, 20), 1, 1e3);
    this.springX.reset(this.x, x, damping);
    this.springY.reset(this.y, y, damping);
    this.springScale.reset(this.scale, scale, damping);
    this.source = source;
    this.animationTime = Date.now();
    this.mode = "spring";
    this.schedule();
  }
  begin(x, y, time) {
    if (!this.ready || this.destroyed || this.options.disabled || this.scaling || !this.canX() && !this.canY())
      return false;
    this.cancel();
    this.targetX = this.x;
    this.targetY = this.y;
    this.targetScale = this.scale;
    this.dragging = true;
    this.originX = x;
    this.originY = y;
    this.startX = this.x;
    this.startY = this.y;
    this.lastX = this.x;
    this.lastY = this.y;
    this.lastTime = time;
    this.vx = 0;
    this.vy = 0;
    this.axis = "";
    return true;
  }
  drag(x, y, time) {
    if (!this.dragging || this.options.disabled || this.scaling)
      return false;
    const dx = x - this.originX;
    const dy = y - this.originY;
    if (this.axis == "" && Math.max(Math.abs(dx), Math.abs(dy)) >= 3)
      this.axis = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
    if (this.axis == "" || this.options.direction != "all" && this.options.direction != this.axis)
      return false;
    let nextX = this.canX() ? this.startX + dx : this.x;
    let nextY = this.canY() ? this.startY + dy : this.y;
    const boundX = this.limitX(nextX, this.scale);
    const boundY = this.limitY(nextY, this.scale);
    this.source = "touch";
    if (nextX != boundX || nextY != boundY) {
      if (this.options.outOfBounds) {
        this.source = "touch-out-of-bounds";
        nextX = boundX + Math.sign(nextX - boundX) * Math.sqrt(Math.abs(nextX - boundX));
        nextY = boundY + Math.sign(nextY - boundY) * Math.sqrt(Math.abs(nextY - boundY));
      } else {
        nextX = boundX;
        nextY = boundY;
      }
    }
    const dt = time - this.lastTime;
    if (dt > 0 && (nextX != this.lastX || nextY != this.lastY)) {
      this.vx = (nextX - this.lastX) * 1e3 / dt;
      this.vy = (nextY - this.lastY) * 1e3 / dt;
      this.lastTime = time;
      this.lastX = nextX;
      this.lastY = nextY;
    }
    if (!this.pending && nextX == this.x && nextY == this.y)
      return true;
    this.pendingX = nextX;
    this.pendingY = nextY;
    this.pending = true;
    this.mode = "drag";
    this.schedule();
    return true;
  }
  end(time, cancelled = false) {
    if (!this.dragging)
      return;
    const revision = this.revision;
    this.flush();
    if (this.destroyed || revision != this.revision)
      return;
    this.cancel();
    this.dragging = false;
    const x = this.limitX(this.x, this.scale);
    const y = this.limitY(this.y, this.scale);
    if (x != this.x || y != this.y) {
      this.moveTo(x, y, this.scale, "out-of-bounds");
    } else if (!cancelled && this.options.inertia && time - this.lastTime < 100 && (this.vx != 0 || this.vy != 0)) {
      const friction = finite(this.options.friction, 2);
      this.friction.reset(this.vx, this.vy, friction > 0 ? friction : 2);
      this.startX = this.x;
      this.startY = this.y;
      this.animationTime = Date.now();
      this.mode = "friction";
      this.schedule();
    }
  }
  beginScale() {
    if (!this.ready || this.options.disabled || !this.options.scale || this.destroyed)
      return false;
    const revision = this.revision;
    this.flush();
    if (this.destroyed || revision != this.revision)
      return false;
    this.cancel();
    this.dragging = false;
    this.scaling = true;
    this.pinchScale = this.scale;
    return true;
  }
  setScale(ratio) {
    if (!this.scaling || this.options.disabled || !this.options.scale)
      return;
    const scale = this.adjustScale(this.pinchScale * ratio);
    const x = this.limitX(this.x + this.width * (this.scale - scale) / 2, scale);
    const y = this.limitY(this.y + this.height * (this.scale - scale) / 2, scale);
    if (scale != this.scale || x != this.x || y != this.y)
      this.apply(x, y, scale, "");
  }
  endScale() {
    this.scaling = false;
  }
  destroy() {
    this.cancel();
    this.dragging = false;
    this.scaling = false;
    this.destroyed = true;
  }
}
class MovableEvent extends UniCustomEvent$1 {
  constructor(type, detail) {
    super(type, { detail });
  }
}
class UniMovableChangeEvent extends MovableEvent {
  constructor(x, y, source) {
    super("change", { x, y, source });
  }
}
class UniMovableScaleEvent extends MovableEvent {
  constructor(x, y, scale) {
    super("scale", { x, y, scale });
  }
}
class UniMovableViewElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "MOVABLE-VIEW";
    this.nodeName = "MOVABLE-VIEW";
  }
}
const _sfc_main$g = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "movable-view",
    rootElement: {
      name: "uni-movable-view-element",
      class: UniMovableViewElement
    }
  },
  __name: "movable-view",
  __ssrInlineRender: true,
  props: {
    direction: { default: "none", type: String },
    inertia: { type: Boolean, default: false },
    outOfBounds: { type: Boolean, default: false },
    x: { default: 0, type: [Number, String] },
    y: { default: 0, type: [Number, String] },
    damping: { default: 20, type: [Number, String] },
    friction: { default: 2, type: [Number, String] },
    disabled: { type: Boolean, default: false },
    scale: { type: Boolean, default: false },
    scaleMin: { default: 0.1, type: [Number, String] },
    scaleMax: { default: 10, type: [Number, String] },
    scaleValue: { default: 1, type: [Number, String] },
    animation: { type: Boolean, default: true }
  },
  emits: ["change", "scale"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    const emit2 = __emit;
    const rootRef = ref(null);
    const area = inject(MOVABLE_AREA_KEY, null);
    let observer = null;
    let pointerId = -1;
    const touchAction = computed(() => {
      if (props2.disabled)
        return "auto";
      if (props2.scale || props2.direction == "all")
        return "none";
      if (props2.direction == "horizontal")
        return "pan-y";
      if (props2.direction == "vertical")
        return "pan-x";
      return "auto";
    });
    function getOptions() {
      return {
        direction: props2.direction,
        inertia: props2.inertia,
        outOfBounds: props2.outOfBounds,
        damping: Number(props2.damping),
        friction: Number(props2.friction),
        disabled: props2.disabled,
        scale: props2.scale,
        scaleMin: Number(props2.scaleMin),
        scaleMax: Number(props2.scaleMax),
        animation: props2.animation
      };
    }
    function render(x, y, scale, source, moved, scaled) {
      const element = rootRef.value;
      if (element == null)
        return;
      const translateX = x + controller.width * (scale - 1) / 2;
      const translateY = y + controller.height * (scale - 1) / 2;
      element.style.setProperty("transform", `translateX(${translateX}px) translateY(${translateY}px) scale(${scale})`);
      if (moved)
        emit2("change", new UniMovableChangeEvent(x, y, source));
      if (scaled)
        emit2("scale", new UniMovableScaleEvent(x, y, scale));
    }
    const controller = new MovableController(getOptions(), render);
    function getRpxRatio() {
      return typeof props2.x == "number" && typeof props2.y == "number" ? 1 : uni.rpx2px(100) / 100;
    }
    function resize() {
      const element = rootRef.value;
      if (element == null || area == null || controller.destroyed)
        return;
      const size = area.size();
      if (size.width <= 0 || size.height <= 0)
        return;
      const width = element.offsetWidth;
      const height = element.offsetHeight;
      if (width <= 0 || height <= 0)
        return;
      const initial = !controller.ready;
      controller.resize(size.width, size.height, width, height);
      if (initial) {
        const ratio = getRpxRatio();
        const scale = controller.adjustScale(Number(props2.scaleValue));
        controller.apply(controller.limitX(toPixels(props2.x, ratio), scale), controller.limitY(toPixels(props2.y, ratio), scale), scale, "", false);
      }
    }
    function beginScale() {
      return controller.beginScale();
    }
    const child = {
      element: null,
      resize,
      beginScale,
      setScale: (ratio) => {
        controller.setScale(ratio);
      },
      endScale: () => {
        controller.endScale();
      }
    };
    function onTouchCancel() {
      controller.end(Date.now(), true);
    }
    function releasePointer() {
      const id = pointerId;
      pointerId = -1;
      window.removeEventListener("blur", onPointerCancel);
      const element = rootRef.value;
      if (id >= 0 && (element == null ? void 0 : element.hasPointerCapture(id)))
        element.releasePointerCapture(id);
    }
    function onPointerCancel() {
      if (pointerId < 0)
        return;
      releasePointer();
      controller.end(Date.now(), true);
    }
    function updateOptions() {
      controller.options = getOptions();
      if (!controller.ready)
        return;
      onTouchCancel();
      onPointerCancel();
      controller.endScale();
      controller.moveTo(controller.targetX, controller.targetY, controller.adjustScale(controller.targetScale), "", false);
    }
    watch(() => [
      props2.direction,
      props2.disabled,
      props2.outOfBounds,
      props2.animation,
      props2.scale,
      props2.scaleMin,
      props2.scaleMax
    ], () => {
      updateOptions();
    });
    watch(() => [props2.inertia, props2.damping, props2.friction], () => {
      controller.options = getOptions();
    });
    watch(() => [props2.x, props2.y, props2.scaleValue], (values, previous) => {
      if (!controller.ready)
        return;
      controller.options = getOptions();
      const ratio = getRpxRatio();
      const x = controller.canX() && values[0] != previous[0] ? toPixels(props2.x, ratio) : controller.targetX;
      const y = controller.canY() && values[1] != previous[1] ? toPixels(props2.y, ratio) : controller.targetY;
      const scale = props2.scale && values[2] != previous[2] ? Number(props2.scaleValue) : controller.targetScale;
      controller.moveTo(x, y, scale);
    });
    onMounted(() => {
      if (area == null) {
        console.warn("movable-view 必须在 movable-area 中使用");
        return;
      }
      observer = new ResizeObserver(() => {
        resize();
      });
      nextTick(() => {
        const element = rootRef.value;
        if (controller.destroyed || element == null)
          return;
        child.element = element;
        area.register(child);
        observer == null ? void 0 : observer.observe(element);
      });
    });
    onBeforeUnmount(() => {
      releasePointer();
      observer == null ? void 0 : observer.disconnect();
      observer = null;
      controller.destroy();
      area == null ? void 0 : area.unregister(child);
      child.element = null;
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "rootRef",
        ref: rootRef,
        class: "uni-movable-view",
        style: { touchAction: unref(touchAction) }
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$g = _sfc_main$g.setup;
_sfc_main$g.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-movable/components/movable-view/movable-view.vue");
  return _sfc_setup$g ? _sfc_setup$g(props2, ctx) : void 0;
};
class UniNavigatorElement extends UniViewElement {
}
const _sfc_main$f = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "navigator",
    // @ts-ignore
    rootElement: {
      class: UniNavigatorElement
    }
  },
  __name: "navigator",
  __ssrInlineRender: true,
  props: {
    openType: { default: "navigate", type: String },
    url: { default: "", type: String },
    animationType: { default: "", type: String },
    animationDuration: { default: 300, type: Number },
    delta: { default: 1, type: Number }
  },
  __vapor: true,
  setup(__props) {
    var _a;
    const slots = useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) === "string";
    return (_ctx, _push, _parent, _attrs) => {
      if (isStringSlot) {
        _push(`<span${ssrRenderAttrs(mergeProps({
          "uni-text": "",
          style: { "cursor": "pointer" }
        }, _attrs))}>`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, null, true);
        _push(`</span>`);
      } else {
        _push(`<div${ssrRenderAttrs(mergeProps({
          "uni-view": "",
          style: { "cursor": "pointer" }
        }, _attrs))}>`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
        _push(`</div>`);
      }
    };
  }
});
const _sfc_setup$f = _sfc_main$f.setup;
_sfc_main$f.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-navigator/components/navigator/navigator.vue");
  return _sfc_setup$f ? _sfc_setup$f(props2, ctx) : void 0;
};
class UniVueElement extends Object {
}
class UniPageContainerElement extends UniVueElement {
}
class PageContainerManager {
  constructor() {
    this.stack = [];
    this.idCounter = 0;
  }
  register() {
    const id = ++this.idCounter;
    this.stack.push(id);
    return id;
  }
  unregister(id) {
    const index2 = this.stack.indexOf(id);
    if (index2 > -1) {
      this.stack.splice(index2, 1);
    }
  }
  isTop(id) {
    return this.stack.length > 0 && this.stack[this.stack.length - 1] == id;
  }
}
const pageContainerManager = new PageContainerManager();
const _sfc_main$e = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "page-container",
    rootElement: {
      class: UniPageContainerElement
    }
  },
  __name: "page-container",
  __ssrInlineRender: true,
  props: {
    show: { type: Boolean, default: false },
    duration: { default: 300, type: Number },
    zIndex: { default: 100, type: Number },
    overlay: { type: Boolean, default: true },
    round: { type: Boolean, default: false },
    position: { default: "bottom", type: String },
    customStyle: { default: "", type: String },
    overlayStyle: { default: "", type: String },
    closeOnSlideDown: { type: Boolean, default: false }
  },
  emits: ["beforeenter", "enter", "afterenter", "beforeleave", "leave", "afterleave", "clickoverlay"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    const emits2 = __emit;
    const showPageContainer = ref(false);
    const isAnimating = ref(false);
    const transitionTimer = ref(null);
    const isEntered = ref(false);
    const instanceId = ref(0);
    const transitionType = ref(null);
    let transitionVersion = 0;
    let isDragging = false;
    const translateValue = ref(0);
    const isSlideClosing = ref(false);
    const isSlideLeaving = ref(false);
    const overlayStyleMap = computed(() => {
      const styleMap = {
        "z-index": props2.zIndex,
        "transition-duration": props2.duration + "ms"
      };
      if (isEntered.value) {
        styleMap["opacity"] = "1";
        styleMap["pointer-events"] = "auto";
      }
      return styleMap;
    });
    const innerStyleMap = computed(() => {
      const styleMap = {
        "z-index": props2.zIndex + 1,
        "transition-duration": props2.duration + "ms"
      };
      if (translateValue.value != 0 && (isDragging || isSlideClosing.value)) {
        let transformValue = "";
        if (isSlideLeaving.value) {
          switch (props2.position) {
            case "bottom":
              transformValue = "translateY(100%)";
              break;
            case "top":
              transformValue = "translateY(-100%)";
              break;
            case "left":
              transformValue = "translateX(-100%)";
              break;
            case "right":
              transformValue = "translateX(100%)";
              break;
          }
        } else {
          switch (props2.position) {
            case "bottom":
            case "top":
              transformValue = `translateY(${translateValue.value}px)`;
              break;
            case "left":
            case "right":
              transformValue = `translateX(${translateValue.value}px)`;
              break;
          }
        }
        if (transformValue != "") {
          styleMap["transform"] = transformValue;
          styleMap["transition"] = isDragging ? "none" : `transform ${props2.duration}ms ease`;
        }
      } else if (translateValue.value != 0 && !isDragging) {
        styleMap["transition"] = `transform ${props2.duration}ms ease`;
      }
      return styleMap;
    });
    const popupClasses = computed(() => {
      const classes2 = [];
      if (props2.position != null) {
        classes2.push(`uni-page-container-popup-${props2.position}`);
      }
      if (props2.round) {
        classes2.push("uni-page-container-popup-round");
      }
      if (isEntered.value) {
        classes2.push("uni-page-container-popup-enter");
      }
      return classes2;
    });
    function resetDragState() {
      isDragging = false;
      isSlideClosing.value = false;
      isSlideLeaving.value = false;
      translateValue.value = 0;
    }
    function clearTransitionTimer() {
      if (transitionTimer.value != null) {
        clearTimeout(transitionTimer.value);
        transitionTimer.value = null;
      }
    }
    function cancelTransition() {
      transitionVersion++;
      clearTransitionTimer();
      isAnimating.value = false;
      transitionType.value = null;
    }
    function onAnimationEnd(type, version) {
      if (version != transitionVersion || transitionType.value != type) {
        return;
      }
      isAnimating.value = false;
      clearTransitionTimer();
      transitionType.value = null;
      if (type == "enter") {
        emits2("afterenter");
      } else if (type == "leave") {
        showPageContainer.value = false;
        isEntered.value = false;
        pageContainerManager.unregister(instanceId.value);
        instanceId.value = 0;
        resetDragState();
        emits2("afterleave");
      }
    }
    function listenTransitionEnd(type, version) {
      clearTransitionTimer();
      transitionTimer.value = setTimeout(() => {
        onAnimationEnd(type, version);
      }, props2.duration);
    }
    function closeContainer() {
      if (!showPageContainer.value || transitionType.value == "leave") {
        return;
      }
      if (transitionType.value == "enter") {
        cancelTransition();
      }
      emits2("beforeleave");
      isAnimating.value = true;
      transitionType.value = "leave";
      transitionVersion++;
      const version = transitionVersion;
      nextTick(() => {
        if (version != transitionVersion || transitionType.value != "leave") {
          return;
        }
        isEntered.value = false;
        emits2("leave");
        listenTransitionEnd("leave", version);
      });
    }
    function openContainer() {
      if (transitionType.value == "enter" && showPageContainer.value) {
        return;
      }
      if (transitionType.value == "leave") {
        cancelTransition();
      }
      emits2("beforeenter");
      showPageContainer.value = true;
      isEntered.value = false;
      isAnimating.value = true;
      transitionType.value = "enter";
      transitionVersion++;
      const version = transitionVersion;
      if (instanceId.value == 0) {
        instanceId.value = pageContainerManager.register();
      }
      resetDragState();
      nextTick(() => {
        if (version != transitionVersion || transitionType.value != "enter") {
          return;
        }
        emits2("enter");
        requestAnimationFrame(() => {
          if (version != transitionVersion || transitionType.value != "enter") {
            return;
          }
          requestAnimationFrame(() => {
            if (version != transitionVersion || transitionType.value != "enter") {
              return;
            }
            if (!props2.show) {
              closeContainer();
              return;
            }
            isEntered.value = true;
            listenTransitionEnd("enter", version);
          });
        });
      });
    }
    watch(() => props2.show, (newVal) => {
      if (newVal && (!showPageContainer.value || transitionType.value == "leave")) {
        openContainer();
      } else if (!newVal && showPageContainer.value && transitionType.value != "leave") {
        closeContainer();
      }
    });
    function closeTopContainer() {
      if (showPageContainer.value && pageContainerManager.isTop(instanceId.value)) {
        closeContainer();
        return true;
      }
      return false;
    }
    onBackPress(() => closeTopContainer());
    function onKeydown(event) {
      if (event.key == "Escape" || event.key == "Esc") {
        closeTopContainer();
      }
    }
    onMounted(() => {
      document.addEventListener("keydown", onKeydown);
      if (props2.show) {
        openContainer();
      }
    });
    onBeforeUnmount(() => {
      document.removeEventListener("keydown", onKeydown);
      transitionVersion++;
      clearTransitionTimer();
      if (instanceId.value > 0) {
        pageContainerManager.unregister(instanceId.value);
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<!--[$-->`);
      if (__props.overlay && unref(showPageContainer)) {
        _push(`<div uni-view class="uni-page-container-overlay" style="${ssrRenderStyle([unref(overlayStyleMap), __props.overlayStyle])}"></div>`);
      } else {
        _push(`<!---->`);
      }
      if (unref(showPageContainer)) {
        _push(`<div uni-view class="${ssrRenderClass([unref(popupClasses), "uni-page-container-popup"])}" style="${ssrRenderStyle([unref(innerStyleMap), __props.customStyle])}">`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
        _push(`</div>`);
      } else {
        _push(`<!---->`);
      }
      _push(`<!--]-->`);
    };
  }
});
const _sfc_setup$e = _sfc_main$e.setup;
_sfc_main$e.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-page-container/components/page-container/page-container.vue");
  return _sfc_setup$e ? _sfc_setup$e(props2, ctx) : void 0;
};
class UniPickerElement extends UniTextElement {
  constructor() {
    super(...arguments);
    this.tagName = "PICKER";
    this.nodeName = "PICKER";
    this._value = "";
  }
  get value() {
    var _a;
    return ((_a = this.vm) == null ? void 0 : _a.getPickerValue()) ?? this._value;
  }
  set value(val) {
    var _a;
    this._value = val;
    (_a = this.vm) == null ? void 0 : _a.setPickerValue(val);
  }
}
const DEFAULT_START_YEAR = 1970;
const DEFAULT_END_YEAR = 2099;
const _sfc_main$d = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "picker",
    // @ts-ignore
    rootElement: {
      class: UniPickerElement
    }
  },
  __name: "picker",
  __ssrInlineRender: true,
  props: {
    disabled: { type: Boolean, default: false },
    mode: { default: "selector", type: String },
    selectorType: { default: "", type: String },
    range: { default: [], type: Array },
    rangeKey: { default: "", type: String },
    value: { default: "", type: [Number, String, Array] },
    modelValue: { type: [Number, String, Array] },
    start: { default: "", type: String },
    end: { default: "", type: String },
    fields: { default: "day", type: String },
    name: { default: "", type: String }
  },
  emits: ["update:modelValue", "update:value", "change", "columnchange", "cancel"],
  __vapor: true,
  setup(__props, { expose: __expose, emit: __emit }) {
    var _a, _b;
    const uuid = `${Date.now()}${Math.floor(Math.random() * 1e7)}`;
    const baseEventName = `uni_picker_${uuid}`;
    const readyEventName = `${baseEventName}_ready`;
    const optionsEventName = `${baseEventName}_options`;
    const layoutEventName = `${optionsEventName}_layout`;
    const selectorChangeEventName = `${baseEventName}_selector_change`;
    const cancelEventName = `${baseEventName}_cancel_change`;
    const multiSelectorChangeEventName = `${baseEventName}_multiSelector_change`;
    const timeChangeEventName = `${baseEventName}_time_change`;
    const columnChangeEventName = `${baseEventName}_column_change`;
    class UniPickerCancelEvent extends UniCustomEvent$1 {
      constructor() {
        super("cancel", {
          detail: {}
        });
      }
    }
    class UniPickerChangeEvent extends UniCustomEvent$1 {
      constructor(value) {
        super("change", {
          detail: { value }
        });
      }
    }
    class UniPickerColumnChangeEvent extends UniCustomEvent$1 {
      constructor(column, value) {
        super("columnchange", {
          detail: { value, column }
        });
      }
    }
    const props2 = __props;
    const emit2 = __emit;
    const formCtx = inject(FORM_KEY, null);
    const labelCtx = inject(LABEL_KEY, null);
    const slots = useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) == "string";
    const attrs = useAttrs$1();
    const id = attrs.id;
    const proxy = (_b = getCurrentInstance()) == null ? void 0 : _b.proxy;
    let unregisterLabelTarget = null;
    const valueProp = computed(() => props2.modelValue ?? props2.value);
    const innerValue = ref(valueProp.value);
    ref(false);
    watch(valueProp, (value) => {
      innerValue.value = value;
      if (props2.mode == "multiSelector") {
        uni.$emit(optionsEventName, {
          range: props2.range,
          rangeKey: props2.rangeKey,
          multiSelectorValue: value ?? []
        });
      }
    }, { deep: true });
    let openedByKeyboard = false;
    function getPopover() {
      const element = proxy == null ? void 0 : proxy.$el;
      if (element == null)
        return null;
      const { top, left, width, height } = element.getBoundingClientRect();
      return { top, left, width, height };
    }
    function sendLayout() {
      uni.$emit(optionsEventName, {
        layoutOnly: true,
        popover: getPopover()
      });
    }
    function sendOptions(eventName) {
      const baseParams = {
        mode: props2.mode
      };
      const isAppleTouchDevice = navigator.vendor.indexOf("Apple") === 0 && navigator.maxTouchPoints > 0;
      baseParams.selectorType = props2.selectorType === "picker" || props2.selectorType === "select" ? props2.selectorType : isAppleTouchDevice ? "picker" : "select";
      baseParams.popover = getPopover();
      baseParams.byKeyboard = openedByKeyboard;
      openedByKeyboard = false;
      const currentValue = innerValue.value;
      switch (props2.mode) {
        case "selector":
          baseParams.range = props2.range;
          baseParams.rangeKey = props2.rangeKey;
          baseParams.selectorValue = currentValue ?? 0;
          break;
        case "multiSelector":
          baseParams.range = props2.range;
          baseParams.rangeKey = props2.rangeKey;
          baseParams.multiSelectorValue = currentValue ?? [];
          break;
        case "time":
          baseParams.timeValue = getCurrentTimeValue();
          baseParams.start = parseStartAndEndTime("start");
          baseParams.end = parseStartAndEndTime("end");
          break;
        case "date":
          baseParams.dateValue = getCurrentDateValue();
          baseParams.fields = props2.fields;
          baseParams.start = parseStartAndEndDate("start");
          baseParams.end = parseStartAndEndDate("end");
      }
      uni.$emit(eventName, baseParams);
    }
    function copyValue(value) {
      return Array.isArray(value) ? value.slice() : value;
    }
    function updateValue(value) {
      innerValue.value = copyValue(value);
      emit2("update:modelValue", copyValue(value));
      emit2("update:value", copyValue(value));
      if (props2.modelValue != null) {
        nextTick(() => {
          innerValue.value = valueProp.value;
        });
      }
    }
    async function handleChange(value) {
      updateValue(value);
      if (props2.modelValue != null)
        await nextTick();
      emit2("change", new UniPickerChangeEvent(value));
    }
    onMounted(() => {
      const target = {
        id,
        activate: (event) => {
          const element = proxy == null ? void 0 : proxy.$el;
          if (element != null)
            dispatchLabelClick(element, event);
        },
        getDisabled: () => props2.disabled
      };
      if (labelCtx != null)
        labelCtx.register(target);
      if (id != null && id.length > 0)
        unregisterLabelTarget = registerLabelTarget(id, target);
      if (formCtx && props2.name) {
        const initialValue = copyValue(valueProp.value);
        formCtx.registerField({
          name: props2.name,
          getValue: () => innerValue.value,
          reset: () => {
            const current = innerValue.value;
            const unchanged = Array.isArray(current) && Array.isArray(initialValue) ? sameArrayValues(current, initialValue) : current === initialValue;
            if (!unchanged)
              updateValue(initialValue);
          }
        });
      }
      uni.$on(layoutEventName, sendLayout);
      uni.$on(readyEventName, () => {
        sendOptions(optionsEventName);
      });
      uni.$on(cancelEventName, () => {
        emit2("cancel", new UniPickerCancelEvent());
      });
      uni.$on(selectorChangeEventName, handleChange);
      uni.$on(multiSelectorChangeEventName, handleChange);
      uni.$on(timeChangeEventName, handleChange);
      uni.$on(columnChangeEventName, (column, value) => {
        emit2("columnchange", new UniPickerColumnChangeEvent(column, value));
      });
    });
    onUnmounted(() => {
      if (labelCtx != null)
        labelCtx.unregister(id);
      unregisterLabelTarget == null ? void 0 : unregisterLabelTarget();
      unregisterLabelTarget = null;
      if (formCtx && props2.name) {
        formCtx.unregisterField(props2.name);
      }
      uni.$off(layoutEventName, sendLayout);
      uni.$off(readyEventName);
      uni.$off(selectorChangeEventName);
      uni.$off(multiSelectorChangeEventName);
      uni.$off(timeChangeEventName);
      uni.$off(columnChangeEventName);
      uni.$off(cancelEventName);
    });
    function getCurrentDateValue() {
      const today = parseTime(/* @__PURE__ */ new Date());
      const date = innerValue.value;
      let date_data = [];
      if (typeof date === "string" && date.length > 0) {
        const date_val = date.split("-");
        while (date_val.length < 3) {
          date_val.push("1");
        }
        const year = Number(date_val[0]);
        const startYear = props2.start ? Number(props2.start.split("-")[0]) : DEFAULT_START_YEAR;
        const endYear = props2.end ? Number(props2.end.split("-")[0]) : DEFAULT_END_YEAR;
        if (year < startYear) {
          date_val[0] = String(startYear);
        } else if (year > endYear) {
          date_val[0] = String(endYear);
        }
        try {
          const year2 = Number(date_val[0]);
          const month = Number(date_val[1]);
          const day = Number(date_val[2]);
          date_data = parseTime(new Date(year2, month - 1, day));
        } catch (_) {
          date_data = today;
        }
      } else {
        date_data = today;
      }
      return date_data;
    }
    function getCurrentTimeValue() {
      const now = /* @__PURE__ */ new Date();
      const hours = String(now.getHours()).padStart(2, "0");
      const minutes = String(now.getMinutes()).padStart(2, "0");
      const timeArray = [hours, minutes];
      const time = innerValue.value;
      if (typeof time !== "string" || time.length < 2)
        return timeArray;
      return formatTime2(time.split(":"));
    }
    function formatTime2(time) {
      const formattedHours = String(time[0]).padStart(2, "0");
      const formattedMinutes = String(time[1]).padStart(2, "0");
      return [formattedHours, formattedMinutes];
    }
    function parseTime(date) {
      const year = date.getFullYear().toString().padStart(2, "0");
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");
      return [year, month, day];
    }
    function parseStartAndEndTime(type) {
      let time = props2[type];
      let defaultVal = ["00", "00"];
      if (type == "end") {
        defaultVal = ["23", "59"];
      }
      let val;
      if (time) {
        let timeVal = time.split(":");
        if (time.length < 2) {
          val = defaultVal;
        } else {
          val = formatTime2(timeVal);
        }
      } else {
        return defaultVal;
      }
      return val;
    }
    function parseStartAndEndDate(type) {
      const dateStr = props2[type];
      const defaultDate = type == "start" ? [String(DEFAULT_START_YEAR), "01", "01"] : [String(DEFAULT_END_YEAR), "12", "31"];
      if (dateStr == null || dateStr.length == 0)
        return defaultDate;
      const parts = dateStr.split("-");
      if (parts.length != 3)
        return defaultDate;
      const formatPart = (value, length) => {
        return value.padStart(length, "0").slice(0, length);
      };
      const year = formatPart(parts[0], 4);
      const month = formatPart(parts[1], 2);
      const day = formatPart(parts[2], 2);
      return [year, month, day];
    }
    __expose({
      getPickerValue: () => innerValue.value,
      setPickerValue: updateValue
    });
    return (_ctx, _push, _parent, _attrs) => {
      if (isStringSlot) {
        _push(`<span${ssrRenderAttrs(mergeProps({
          "uni-text": "",
          class: ["uni-picker-trigger", unref(classes)([__props.disabled, "uni-picker-trigger--disabled"])],
          role: "button",
          "aria-haspopup": "dialog",
          "aria-disabled": __props.disabled,
          tabindex: __props.disabled ? null : 0
        }, _attrs))}>`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, null, true);
        _push(`</span>`);
      } else {
        _push(`<div${ssrRenderAttrs(mergeProps({
          "uni-view": "",
          class: ["uni-picker-trigger", unref(classes)([__props.disabled, "uni-picker-trigger--disabled"])],
          role: "button",
          "aria-haspopup": "dialog",
          "aria-disabled": __props.disabled,
          tabindex: __props.disabled ? null : 0
        }, _attrs))}>`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
        _push(`</div>`);
      }
    };
  }
});
const _sfc_setup$d = _sfc_main$d.setup;
_sfc_main$d.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/picker/picker.vue");
  return _sfc_setup$d ? _sfc_setup$d(props2, ctx) : void 0;
};
const POPUP_WIDTH = 300;
const POPUP_EDGE = 8;
const POPUP_GAP = 4;
function getPickerPopupStyle(popover, windowWidth, windowHeight, contentHeight, matchTriggerWidth) {
  const availableWidth = Math.max(0, windowWidth - POPUP_EDGE * 2);
  const availableHeight = Math.max(0, windowHeight - POPUP_EDGE * 2);
  const preferredWidth = matchTriggerWidth && popover != null && popover.width > 0 ? popover.width : POPUP_WIDTH;
  const width = Math.min(preferredWidth, availableWidth);
  let height = Math.min(Math.max(0, contentHeight), availableHeight);
  let left = (windowWidth - width) / 2;
  let top = (windowHeight - height) / 2;
  if (popover != null) {
    left = Math.max(POPUP_EDGE, Math.min(windowWidth - width - POPUP_EDGE, popover.left));
    const aboveBottom = popover.top - POPUP_GAP;
    const belowTop = popover.top + popover.height + POPUP_GAP;
    const spaceAbove = Math.max(0, aboveBottom - POPUP_EDGE);
    const spaceBelow = Math.max(0, windowHeight - belowTop - POPUP_EDGE);
    const above = spaceBelow < height && spaceAbove > spaceBelow;
    height = Math.min(height, above ? spaceAbove : spaceBelow);
    top = above ? aboveBottom - height : belowTop;
    top = Math.max(POPUP_EDGE, Math.min(windowHeight - height - POPUP_EDGE, top));
  }
  return {
    content: {
      left: `${left}px`,
      top: `${top}px`,
      right: "auto",
      bottom: "auto",
      width: `${width}px`,
      height: `${height}px`
    }
  };
}
const SELECT_MAX_HEIGHT = 200;
const _sfc_main$c = /* @__PURE__ */ defineComponent$2({
  __name: "picker",
  __ssrInlineRender: true,
  __vapor: true,
  setup(__props) {
    const show = ref(false);
    const readyEventName = ref("");
    const optionsEventName = ref("");
    const cancelEventName = ref("");
    const selectorChangeEventName = ref("");
    const multiSelectorChangeEventName = ref("");
    const timeChangeEventName = ref("");
    const columnChangeEventName = ref("");
    const mode = ref("selector");
    const range = ref([]);
    const rangeKey = ref("");
    const value = ref([]);
    const eventValue = ref([]);
    const prevMultiValue = ref([]);
    const selected = reactive({
      year: (/* @__PURE__ */ new Date()).getFullYear(),
      month: (/* @__PURE__ */ new Date()).getMonth() + 1,
      day: (/* @__PURE__ */ new Date()).getDate()
    });
    const years = ref([]);
    const months = ref(Array.from({ length: 12 }, (_, i) => i + 1));
    const days = ref([]);
    const hours = ref([]);
    const minutes = ref([]);
    const fields = ref("day");
    const start = ref([]);
    const end = ref([]);
    const yearRange = ref([]);
    const monthRange = ref([]);
    const dayRange = ref([]);
    const timer = ref(0);
    const i18nText = {
      "en": {
        "cancel": "Cancel",
        "confirm": "OK",
        "year": "",
        "month": "",
        "day": "",
        "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"]
      },
      "es": {
        "cancel": "Cancelar",
        "confirm": "Aceptar",
        "year": "",
        "month": "",
        "day": "",
        "months": ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"]
      },
      "fr": {
        "cancel": "Annuler",
        "confirm": "Valider",
        "year": "",
        "month": "",
        "day": "",
        "months": ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Aoû", "Sep", "Oct", "Nov", "Déc"]
      },
      "zh-Hans": {
        "cancel": "取消",
        "confirm": "确定",
        "year": "年",
        "month": "月",
        "day": "日",
        "months": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]
      },
      "zh-Hant": {
        "cancel": "取消",
        "confirm": "確定",
        "year": "年",
        "month": "月",
        "day": "日",
        "months": ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"]
      }
    };
    const language = ref("zh-Hans");
    getCurrentInstance();
    const wheelItemHeight = ref(44);
    const mouseQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    function updateWheelHeight() {
      wheelItemHeight.value = mouseQuery.matches ? 32 : 44;
    }
    const popover = ref(null);
    const selectorType = ref("select");
    const windowWidth = ref(0);
    const windowHeight = ref(0);
    let trigger = document.activeElement;
    let openedByKeyboard = false;
    const containerRef = ref(null);
    const selectRef = ref(null);
    const selectHeight = ref(SELECT_MAX_HEIGHT);
    watch(selectRef, (list2) => {
      if (list2)
        selectHeight.value = Math.min(SELECT_MAX_HEIGHT, list2.scrollHeight);
    }, { flush: "post" });
    let layoutFrame = null;
    let closing = false;
    const isDesktop = computed(() => windowWidth.value >= 500 && windowHeight.value >= 500);
    const isYearOnly = computed(() => mode.value == "date" && fields.value == "year");
    const isSelect = computed(() => isDesktop.value && selectorType.value == "select" && (mode.value == "selector" || isYearOnly.value));
    const selectItems = computed(() => isYearOnly.value ? years.value : range.value);
    const popupStyle = computed(() => {
      if (!isDesktop.value)
        return { content: {} };
      const contentHeight = isSelect.value ? selectHeight.value + 8 + 2 : 300;
      return getPickerPopupStyle(popover.value, windowWidth.value, windowHeight.value, contentHeight, isSelect.value);
    });
    const updateLayout = () => {
      windowWidth.value = window.innerWidth;
      windowHeight.value = window.innerHeight;
      uni.$emit(`${optionsEventName.value}_layout`);
    };
    const scheduleLayout = () => {
      if (layoutFrame != null)
        return;
      layoutFrame = window.requestAnimationFrame(() => {
        layoutFrame = null;
        updateLayout();
      });
    };
    const handleScroll = (event) => {
      var _a;
      if (event.target instanceof Node && ((_a = containerRef.value) == null ? void 0 : _a.contains(event.target)))
        return;
      scheduleLayout();
    };
    function restoreFocus() {
      var _a;
      if (trigger instanceof Object && trigger.isConnected && trigger.tabIndex >= 0 && (document.activeElement === document.body || ((_a = containerRef.value) == null ? void 0 : _a.contains(document.activeElement)))) {
        trigger.focus({ preventScroll: true });
      }
    }
    watch(isSelect, (select) => {
      if (!select)
        value.value = eventValue.value.slice();
    });
    watch([show, isSelect], (_, [wasShown]) => {
      if (!show.value)
        return;
      nextTick(() => {
        var _a;
        const panel = (_a = containerRef.value) == null ? void 0 : _a.querySelector(".uni-picker__inner-box");
        if (!panel || closing)
          return;
        let target = null;
        if (isSelect.value) {
          const items = panel.querySelectorAll(".uni-picker__select-item");
          const index2 = Math.max(0, Math.min(eventValue.value[0] ?? 0, items.length - 1));
          target = items[index2];
          if (target && selectRef.value)
            selectRef.value.scrollTop = target.offsetTop - items[0].offsetTop;
        } else if (openedByKeyboard || wasShown) {
          target = panel.querySelector(".picker-view-column");
        }
        (target ?? panel).focus({ preventScroll: true });
      });
    });
    computed(() => {
      const { year, month, day } = selected;
      switch (fields.value) {
        case "year":
          return `${year}`;
        case "month":
          return `${year}-${formatSingle(month)}`;
        case "day":
          return `${year}-${formatSingle(month)}-${formatSingle(day)}`;
        default:
          return `${year}-${formatSingle(month)}-${formatSingle(day)}`;
      }
    });
    const panelColor = computed(() => {
      if (isDesktop.value)
        return "var(--uni-dropdown-bg)";
      return "var(--uni-sheet-bg)";
    });
    const maskTopStyle = computed(() => `background-image: linear-gradient(to bottom, ${panelColor.value}, transparent);`);
    const maskBottomStyle = computed(() => `background-image: linear-gradient(to bottom, transparent, ${panelColor.value});`);
    const indicatorStyle = computed(() => `height: ${wheelItemHeight.value}px; background-color: transparent; border-top-width: 1px; border-bottom-width: 1px;`);
    const cancelText = computed(() => {
      return i18nHandle("cancel", "取消");
    });
    const confirmText = computed(() => {
      return i18nHandle("confirm", "确定");
    });
    const yearText = computed(() => {
      return i18nHandle("year", "年");
    });
    const monthText = computed(() => {
      return i18nHandle("month", "月");
    });
    const dayText = computed(() => {
      return i18nHandle("day", "日");
    });
    const monthsText = computed(() => {
      let monthsList = months.value;
      let i18months = i18nHandle("months", i18nText["zh-Hans"]["months"]);
      let arr = [];
      monthsList.forEach((v) => {
        let index2 = v - 1;
        arr.push(i18months[index2].toString().padStart(2, "0"));
      });
      return arr;
    });
    const handleChange = (e) => {
      const val = e.detail.value;
      if (mode.value == "date") {
        let yIdx = val[0];
        let mIdx = val[1] ?? 0;
        let dIdx = val[2] ?? 0;
        yIdx = Math.max(yearRange.value[0], Math.min(yearRange.value[1], yIdx));
        const currentYear = years.value[yIdx];
        let sy = parseInt(start.value[0]);
        let sm = parseInt(start.value[1]);
        let ey = parseInt(end.value[0]);
        let em = parseInt(end.value[1]);
        if (currentYear == sy || currentYear == ey) {
          let newMonths = getMonths(currentYear);
          if (months.value.length !== newMonths.length) {
            calculateRanges();
            const originalMonth = months.value[mIdx];
            mIdx = newMonths.findIndex((month) => month === originalMonth);
            mIdx = Math.max(0, mIdx);
            months.value = newMonths;
          }
        } else {
          if (months.value.length != 12) {
            const nowMonth = months.value[mIdx];
            months.value = getMonths(currentYear);
            calculateRanges();
            mIdx = nowMonth - 1;
          }
        }
        mIdx = Math.max(0, Math.min(mIdx, months.value.length - 1));
        const monthsValue = months.value[mIdx];
        if (currentYear == sy && monthsValue == sm || currentYear == ey && monthsValue == em) {
          let newDays = getDays(currentYear, monthsValue);
          if (days.value.length != newDays.length) {
            calculateRanges();
            let dayIdx = newDays.length - 1;
            if (currentYear == sy && monthsValue == sm) {
              dIdx = Math.max(0, dIdx - dayIdx);
            }
            if (currentYear == ey && monthsValue == em) {
              dIdx = Math.max(0, dayIdx);
            }
            days.value = newDays;
          }
        } else {
          const nowDay = days.value[dIdx];
          days.value = getDays(currentYear, monthsValue);
          calculateRanges();
          dIdx = days.value.findIndex((day) => day === nowDay);
          dIdx = Math.max(0, dIdx);
        }
        if (dIdx >= days.value.length) {
          dIdx = 0;
        }
        selected.year = years.value[yIdx];
        selected.month = months.value[mIdx];
        selected.day = days.value[dIdx];
        const indices = fields.value == "year" ? [yIdx] : fields.value == "month" ? [yIdx, mIdx] : [yIdx, mIdx, dIdx];
        value.value = indices;
        eventValue.value = indices.slice();
      } else if (mode.value == "time") {
        let h_idx = val[0];
        let m_idx = val[1];
        let h2 = parseInt(hours.value[h_idx]);
        let m = parseInt(minutes.value[m_idx]);
        let sh = parseInt(start.value[0]);
        let eh = parseInt(end.value[0]);
        const adjusted = adjustTime(h2, m);
        h2 = adjusted.h;
        m = adjusted.m;
        const hStr = h2.toString().padStart(2, "0");
        const mStr = m.toString().padStart(2, "0");
        const newHIdx = hours.value.findIndex((e2) => e2 == hStr);
        let newMIdx = minutes.value.findIndex((e2) => e2 == mStr);
        if (h2 == sh || h2 == eh) {
          const newMinutes = getMinutes(h2);
          if (minutes.value.length !== newMinutes.length) {
            const originalMinute = minutes.value[newMIdx];
            newMIdx = newMinutes.findIndex((m2) => m2 === originalMinute);
            newMIdx = Math.max(0, newMIdx);
            minutes.value = newMinutes;
          }
        } else {
          if (minutes.value.length != 60) {
            const nowMinutes = minutes.value[newMIdx];
            minutes.value = getMinutes(h2);
            newMIdx = parseInt(nowMinutes);
          }
        }
        const indices = [newHIdx, newMIdx];
        value.value = indices;
        eventValue.value = indices.slice();
      } else if (mode.value == "multiSelector") {
        const newValue = val;
        const oldValue = prevMultiValue.value;
        newValue.forEach((v, column) => {
          if (oldValue[column] !== v) {
            uni.$emit(columnChangeEventName.value, column, v);
          }
        });
        prevMultiValue.value = [...newValue];
        eventValue.value = [...newValue];
      } else {
        eventValue.value = val;
      }
    };
    const calculateRanges = () => {
      const startYear = parseInt(start.value[0]);
      const endYear = parseInt(end.value[0]);
      yearRange.value = [
        years.value.findIndex((y) => y >= startYear),
        years.value.findIndex((y) => y >= endYear)
      ];
      const startMonth = parseInt(start.value[1]);
      const endMonth = parseInt(end.value[1]);
      monthRange.value = [startMonth - 1, endMonth - 1];
      const startDay = parseInt(start.value[2]);
      const endDay = parseInt(end.value[2]);
      dayRange.value = [startDay - 1, endDay - 1];
    };
    const getYears = () => {
      const startYear = parseInt(start.value[0] || "1970");
      const endYear = parseInt(end.value[0] || "2099");
      return Array.from({ length: endYear - startYear + 1 }, (_, i) => startYear + i);
    };
    const getMonths = (year) => {
      let startMonth = 1;
      let endMonth = 12;
      if (year == parseInt(start.value[0])) {
        startMonth = parseInt(start.value[1]) ?? 1;
      }
      if (year == parseInt(end.value[0])) {
        endMonth = parseInt(end.value[1]) ?? 12;
      }
      return Array.from({ length: endMonth - startMonth + 1 }, (_, i) => startMonth + i);
    };
    const getDays = (currentYear, currentMonth) => {
      let startDay = 1;
      let endDay = new Date(currentYear, currentMonth, 0).getDate();
      if (currentYear == parseInt(start.value[0]) && currentMonth == parseInt(start.value[1])) {
        startDay = parseInt(start.value[2]) || 1;
      }
      if (currentYear == parseInt(end.value[0]) && currentMonth == parseInt(end.value[1])) {
        endDay = Math.min(endDay, parseInt(end.value[2]) || endDay);
      }
      return Array.from({ length: endDay - startDay + 1 }, (_, i) => startDay + i);
    };
    const updateDateColumns = () => {
      years.value = getYears();
      months.value = getMonths(selected.year);
      days.value = getDays(selected.year, selected.month);
    };
    const getHours = () => {
      const sH = parseInt(start.value[0] || "1");
      const eH = parseInt(end.value[0] || "12");
      return Array.from({ length: eH - sH + 1 }, (_, i) => String(sH + i).padStart(2, "0"));
    };
    const getMinutes = (hour) => {
      let startMinute = 0;
      let endMinute = 59;
      if (hour == parseInt(start.value[0])) {
        startMinute = parseInt(start.value[1]) ?? 1;
      }
      if (hour == parseInt(end.value[0])) {
        endMinute = parseInt(end.value[1]) ?? 12;
      }
      return Array.from({ length: endMinute - startMinute + 1 }, (_, i) => String(startMinute + i).padStart(2, "0"));
    };
    const updateTimeColumns = (hour) => {
      hours.value = getHours();
      let minuteHour = hour;
      if (minuteHour == null || isNaN(minuteHour)) {
        minuteHour = parseInt(hours.value[0] || "00");
      }
      minutes.value = getMinutes(minuteHour);
    };
    const adjustTime = (h2, m) => {
      var _a, _b;
      if (!((_a = start.value) == null ? void 0 : _a.length) || !((_b = end.value) == null ? void 0 : _b.length))
        return { h: h2, m };
      const startHour = parseInt(start.value[0]);
      const startMinute = parseInt(start.value[1]);
      const endHour = parseInt(end.value[0]);
      const endMinute = parseInt(end.value[1]);
      const current = h2 * 60 + m;
      const startTotal = startHour * 60 + startMinute;
      const endTotal = endHour * 60 + endMinute;
      if (current < startTotal) {
        return { h: startHour, m: startMinute };
      } else if (current > endTotal) {
        return { h: endHour, m: endMinute };
      } else {
        if (h2 == startHour && m < startMinute)
          return { h: h2, m: startMinute };
        if (h2 == endHour && m > endMinute)
          return { h: h2, m: endMinute };
        return { h: h2, m };
      }
    };
    const initTimeValue = (timeValue) => {
      let h2 = parseInt(timeValue[0]);
      let m = parseInt(timeValue[1]);
      const adjusted = adjustTime(h2, m);
      const hStr = adjusted.h.toString().padStart(2, "0");
      const mStr = adjusted.m.toString().padStart(2, "0");
      return [
        hours.value.findIndex((e) => e == hStr),
        minutes.value.findIndex((e) => e == mStr)
      ];
    };
    const formatSingle = (num) => {
      return num.toString().padStart(2, "0");
    };
    const i18nHandle = (key, defaultVal) => {
      if (language.value.startsWith("en")) {
        return i18nText["en"][key];
      }
      if (language.value.startsWith("es")) {
        return i18nText["es"][key];
      }
      if (language.value.startsWith("fr")) {
        return i18nText["fr"][key];
      }
      if (language.value.startsWith("zh-Hans")) {
        return i18nText["zh-Hans"][key];
      }
      if (language.value.startsWith("zh-Hant")) {
        return i18nText["zh-Hant"][key];
      }
      return defaultVal;
    };
    const initLanguage = () => {
      language.value = uni.getLocale();
    };
    onLoad((options) => {
      readyEventName.value = options["readyEventName"];
      optionsEventName.value = options["optionsEventName"];
      cancelEventName.value = options["cancelEventName"];
      selectorChangeEventName.value = options["selectorChangeEventName"];
      multiSelectorChangeEventName.value = options["multiSelectorChangeEventName"];
      timeChangeEventName.value = options["timeChangeEventName"];
      columnChangeEventName.value = options["columnChangeEventName"];
      uni.$on(optionsEventName.value, (data) => {
        if (data["layoutOnly"] == true) {
          popover.value = data["popover"];
          return;
        }
        if (data["selectorType"] != null) {
          openedByKeyboard = data["byKeyboard"] === true;
          selectorType.value = data["selectorType"];
          popover.value = data["popover"];
        }
        if (data["mode"] != null) {
          mode.value = data["mode"];
        }
        if (data["range"] != null) {
          range.value = data["range"];
        }
        if (data["rangeKey"] != null) {
          rangeKey.value = data["rangeKey"];
        }
        if (data["selectorValue"] != null) {
          value.value = [data["selectorValue"]];
        }
        if (data["multiSelectorValue"] != null) {
          value.value.length = 0;
          const multiSelectorValue = data["multiSelectorValue"];
          const len = range.value.length;
          let arr = Array.from({ length: len }, () => 0);
          arr.forEach((_, index2) => {
            let val = multiSelectorValue[index2] ?? 0;
            value.value.push(val);
          });
          prevMultiValue.value = value.value.slice();
        }
        if (data["timeValue"] != null) {
          const timeVal = data["timeValue"];
          start.value = data["start"];
          end.value = data["end"];
          const timeHour = parseInt(timeVal[0]);
          const timeMinute = parseInt(timeVal[1]);
          const adjusted = adjustTime(timeHour, timeMinute);
          updateTimeColumns(adjusted.h);
          value.value = initTimeValue(timeVal);
        }
        if (data["dateValue"] != null) {
          const dateValue = data["dateValue"];
          const year = dateValue[0];
          const month = dateValue[1];
          const day = dateValue[2];
          fields.value = data["fields"];
          start.value = data["start"] ?? ["1970", "01", "01"];
          end.value = data["end"] ?? ["2099", "12", "31"];
          selected.year = parseInt(year) ?? (/* @__PURE__ */ new Date()).getFullYear();
          selected.month = parseInt(month) ?? 1;
          selected.day = parseInt(day) ?? 1;
          selected.year = Math.max(
            parseInt(start.value[0]),
            Math.min(parseInt(end.value[0]), selected.year)
          );
          selected.month = Math.max(1, Math.min(12, selected.month));
          selected.day = Math.max(1, Math.min(
            new Date(selected.year, selected.month, 0).getDate(),
            selected.day
          ));
          updateDateColumns();
          const yIdx = years.value.findIndex((y) => y == selected.year);
          const mIdx = months.value.findIndex((m) => m == selected.month);
          const dIdx = days.value.findIndex((d) => d == selected.day);
          switch (fields.value) {
            case "year":
              value.value = [yIdx];
              break;
            case "month":
              value.value = [yIdx, mIdx];
              break;
            case "day":
              value.value = [yIdx, mIdx, dIdx];
              break;
          }
        }
        eventValue.value = value.value;
        calculateRanges();
      });
      updateWheelHeight();
      mouseQuery.addEventListener("change", updateWheelHeight);
      updateLayout();
      window.addEventListener("resize", scheduleLayout);
      document.addEventListener("scroll", handleScroll, true);
      uni.$emit(readyEventName.value);
      initLanguage();
    });
    onReady(() => {
      show.value = true;
    });
    onUnload(() => {
      restoreFocus();
      mouseQuery.removeEventListener("change", updateWheelHeight);
      window.removeEventListener("resize", scheduleLayout);
      document.removeEventListener("scroll", handleScroll, true);
      if (layoutFrame != null) {
        window.cancelAnimationFrame(layoutFrame);
        layoutFrame = null;
      }
      uni.$off(optionsEventName.value, null);
      if (timer.value) {
        clearTimeout(timer.value);
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_picker_view = _sfc_main$b;
      const _component_picker_view_column = _sfc_main$a;
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "containerRef",
        ref: containerRef,
        class: ["uni-picker__container", { "uni-picker__container--desktop": unref(isDesktop) }],
        style: { "--uni-picker-wheel-height": unref(wheelItemHeight) + "px" }
      }, _attrs))}><div uni-view class="${ssrRenderClass([{ "picker__ani-show": unref(show) }, "uni-picker__mask"])}"></div><div uni-view class="${ssrRenderClass([[unref(show) ? "picker__ani-box-show" : "", { "uni-picker__inner-box--desktop": unref(isDesktop), "uni-picker__inner-box--select": unref(isSelect) }], "uni-picker__inner-box"])}" style="${ssrRenderStyle(unref(popupStyle).content)}" role="dialog" tabindex="-1">`);
      if (unref(isSelect)) {
        _push(`<!--[0--><div uni-view class="uni-picker__select" role="listbox"><!--[-->`);
        ssrRenderList(unref(selectItems), (item, selectorIdx) => {
          _push(`<div uni-view class="uni-picker__select-item" role="option" tabindex="-1"${ssrRenderAttr("aria-selected", unref(eventValue)[0] == selectorIdx)}><span uni-text class="uni-picker__select-text">${ssrInterpolate(unref(isYearOnly) ? item + unref(yearText) : unref(rangeKey) ? item[unref(rangeKey)] : item, true)}</span></div>`);
        });
        _push(`<!--]--></div><!--]-->`);
      } else {
        _push(`<!--[1--><div uni-view class="uni-picker__header-btn"><span uni-text class="uni-picker__header-btn-cancel" hover-class="uni-press-bg" hover-stay-time="70" hover-start-time="20">${ssrInterpolate(unref(cancelText), true)}</span><span uni-text class="uni-picker__header-btn-ok" hover-class="uni-press-bg" hover-stay-time="70" hover-start-time="20">${ssrInterpolate(unref(confirmText), true)}</span></div><div uni-view class="uni-picker__view">`);
        _push(ssrRenderComponent(_component_picker_view, {
          style: { "flex": "1" },
          onChange: handleChange,
          "mask-top-style": unref(maskTopStyle),
          "mask-bottom-style": unref(maskBottomStyle),
          indicatorStyle: unref(indicatorStyle),
          value: unref(value)
        }, {
          default: withCtx((_, _push2, _parent2, _scopeId, _slotAttrs) => {
            if (_push2) {
              if (unref(mode) == "selector") {
                _push2(ssrRenderComponent(_component_picker_view_column, null, {
                  default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                    if (_push3) {
                      _push3(`<!--[-->`);
                      ssrRenderList(unref(range), (item, selectorIdx) => {
                        _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(unref(rangeKey) ? item[unref(rangeKey)] : item, true)}</span>`);
                      });
                      _push3(`<!--]-->`);
                    } else {
                      return [
                        (openBlock(true), createBlock(Fragment, null, renderList(unref(range), (item, selectorIdx) => {
                          return openBlock(), createBlock("span", {
                            key: selectorIdx,
                            "uni-text": "",
                            class: "uni-picker__view-item",
                            flatten: ""
                          }, toDisplayString(unref(rangeKey) ? item[unref(rangeKey)] : item), 1);
                        }), 128))
                      ];
                    }
                  }),
                  _: 1
                }, _parent2, _scopeId));
              } else {
                _push2(`<!---->`);
              }
              if (unref(mode) == "multiSelector") {
                _push2(`<!--[-->`);
                ssrRenderList(unref(range), (item, multiIdx) => {
                  _push2(ssrRenderComponent(_component_picker_view_column, null, {
                    default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                      if (_push3) {
                        _push3(`<!--[-->`);
                        ssrRenderList(item, (column, colIdx) => {
                          _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(unref(rangeKey) ? column[unref(rangeKey)] : column, true)}</span>`);
                        });
                        _push3(`<!--]-->`);
                      } else {
                        return [
                          (openBlock(true), createBlock(Fragment, null, renderList(item, (column, colIdx) => {
                            return openBlock(), createBlock("span", {
                              key: colIdx,
                              "uni-text": "",
                              class: "uni-picker__view-item",
                              flatten: ""
                            }, toDisplayString(unref(rangeKey) ? column[unref(rangeKey)] : column), 1);
                          }), 128))
                        ];
                      }
                    }),
                    _: 2
                  }, _parent2, _scopeId));
                });
                _push2(`<!--]-->`);
              } else {
                _push2(`<!---->`);
              }
              if (unref(mode) == "time") {
                _push2(`<!--[-->`);
                _push2(ssrRenderComponent(_component_picker_view_column, null, {
                  default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                    if (_push3) {
                      _push3(`<!--[-->`);
                      ssrRenderList(unref(hours), (h2, hIdx) => {
                        _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(h2, true)}</span>`);
                      });
                      _push3(`<!--]-->`);
                    } else {
                      return [
                        (openBlock(true), createBlock(Fragment, null, renderList(unref(hours), (h2, hIdx) => {
                          return openBlock(), createBlock("span", {
                            "uni-text": "",
                            key: h2,
                            class: "uni-picker__view-item",
                            flatten: ""
                          }, toDisplayString(h2), 1);
                        }), 128))
                      ];
                    }
                  }),
                  _: 1
                }, _parent2, _scopeId));
                _push2(ssrRenderComponent(_component_picker_view_column, null, {
                  default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                    if (_push3) {
                      _push3(`<!--[-->`);
                      ssrRenderList(unref(minutes), (m, mIdx) => {
                        _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(m, true)}</span>`);
                      });
                      _push3(`<!--]-->`);
                    } else {
                      return [
                        (openBlock(true), createBlock(Fragment, null, renderList(unref(minutes), (m, mIdx) => {
                          return openBlock(), createBlock("span", {
                            "uni-text": "",
                            key: m,
                            class: "uni-picker__view-item",
                            flatten: ""
                          }, toDisplayString(m), 1);
                        }), 128))
                      ];
                    }
                  }),
                  _: 1
                }, _parent2, _scopeId));
                _push2(`<!--]-->`);
              } else {
                _push2(`<!---->`);
              }
              if (unref(mode) == "date") {
                _push2(`<!--[-->`);
                _push2(ssrRenderComponent(_component_picker_view_column, null, {
                  default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                    if (_push3) {
                      _push3(`<!--[-->`);
                      ssrRenderList(unref(years), (year) => {
                        _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(year, true)}${ssrInterpolate(unref(yearText), true)}</span>`);
                      });
                      _push3(`<!--]-->`);
                    } else {
                      return [
                        (openBlock(true), createBlock(Fragment, null, renderList(unref(years), (year) => {
                          return openBlock(), createBlock("span", {
                            "uni-text": "",
                            key: year,
                            class: "uni-picker__view-item",
                            flatten: ""
                          }, toDisplayString(year) + toDisplayString(unref(yearText)), 1);
                        }), 128))
                      ];
                    }
                  }),
                  _: 1
                }, _parent2, _scopeId));
                if (unref(fields) != "year") {
                  _push2(ssrRenderComponent(_component_picker_view_column, null, {
                    default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                      if (_push3) {
                        _push3(`<!--[-->`);
                        ssrRenderList(unref(monthsText), (month) => {
                          _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(formatSingle(month), true)}${ssrInterpolate(unref(monthText), true)}</span>`);
                        });
                        _push3(`<!--]-->`);
                      } else {
                        return [
                          (openBlock(true), createBlock(Fragment, null, renderList(unref(monthsText), (month) => {
                            return openBlock(), createBlock("span", {
                              "uni-text": "",
                              key: month,
                              class: "uni-picker__view-item",
                              flatten: ""
                            }, toDisplayString(formatSingle(month)) + toDisplayString(unref(monthText)), 1);
                          }), 128))
                        ];
                      }
                    }),
                    _: 1
                  }, _parent2, _scopeId));
                } else {
                  _push2(`<!---->`);
                }
                if (unref(fields) == "day") {
                  _push2(ssrRenderComponent(_component_picker_view_column, null, {
                    default: withCtx((_2, _push3, _parent3, _scopeId2, _slotAttrs2) => {
                      if (_push3) {
                        _push3(`<!--[-->`);
                        ssrRenderList(unref(days), (day) => {
                          _push3(`<span uni-text class="uni-picker__view-item" flatten${_scopeId2}>${ssrInterpolate(formatSingle(day), true)}${ssrInterpolate(unref(dayText), true)}</span>`);
                        });
                        _push3(`<!--]-->`);
                      } else {
                        return [
                          (openBlock(true), createBlock(Fragment, null, renderList(unref(days), (day) => {
                            return openBlock(), createBlock("span", {
                              "uni-text": "",
                              key: day,
                              class: "uni-picker__view-item",
                              flatten: ""
                            }, toDisplayString(formatSingle(day)) + toDisplayString(unref(dayText)), 1);
                          }), 128))
                        ];
                      }
                    }),
                    _: 1
                  }, _parent2, _scopeId));
                } else {
                  _push2(`<!---->`);
                }
                _push2(`<!--]-->`);
              } else {
                _push2(`<!---->`);
              }
            } else {
              return [
                unref(mode) == "selector" ? (openBlock(), createBlock(_component_picker_view_column, { key: 0 }, {
                  default: withCtx(() => [
                    (openBlock(true), createBlock(Fragment, null, renderList(unref(range), (item, selectorIdx) => {
                      return openBlock(), createBlock("span", {
                        key: selectorIdx,
                        "uni-text": "",
                        class: "uni-picker__view-item",
                        flatten: ""
                      }, toDisplayString(unref(rangeKey) ? item[unref(rangeKey)] : item), 1);
                    }), 128))
                  ]),
                  _: 1
                })) : createCommentVNode("", true),
                unref(mode) == "multiSelector" ? (openBlock(true), createBlock(Fragment, { key: 1 }, renderList(unref(range), (item, multiIdx) => {
                  return openBlock(), createBlock(_component_picker_view_column, { key: multiIdx }, {
                    default: withCtx(() => [
                      (openBlock(true), createBlock(Fragment, null, renderList(item, (column, colIdx) => {
                        return openBlock(), createBlock("span", {
                          key: colIdx,
                          "uni-text": "",
                          class: "uni-picker__view-item",
                          flatten: ""
                        }, toDisplayString(unref(rangeKey) ? column[unref(rangeKey)] : column), 1);
                      }), 128))
                    ]),
                    _: 2
                  }, 1024);
                }), 128)) : createCommentVNode("", true),
                unref(mode) == "time" ? (openBlock(), createBlock(Fragment, { key: 2 }, [
                  createVNode(_component_picker_view_column, null, {
                    default: withCtx(() => [
                      (openBlock(true), createBlock(Fragment, null, renderList(unref(hours), (h2, hIdx) => {
                        return openBlock(), createBlock("span", {
                          "uni-text": "",
                          key: h2,
                          class: "uni-picker__view-item",
                          flatten: ""
                        }, toDisplayString(h2), 1);
                      }), 128))
                    ]),
                    _: 1
                  }),
                  createVNode(_component_picker_view_column, null, {
                    default: withCtx(() => [
                      (openBlock(true), createBlock(Fragment, null, renderList(unref(minutes), (m, mIdx) => {
                        return openBlock(), createBlock("span", {
                          "uni-text": "",
                          key: m,
                          class: "uni-picker__view-item",
                          flatten: ""
                        }, toDisplayString(m), 1);
                      }), 128))
                    ]),
                    _: 1
                  })
                ], 64)) : createCommentVNode("", true),
                unref(mode) == "date" ? (openBlock(), createBlock(Fragment, { key: 3 }, [
                  createVNode(_component_picker_view_column, null, {
                    default: withCtx(() => [
                      (openBlock(true), createBlock(Fragment, null, renderList(unref(years), (year) => {
                        return openBlock(), createBlock("span", {
                          "uni-text": "",
                          key: year,
                          class: "uni-picker__view-item",
                          flatten: ""
                        }, toDisplayString(year) + toDisplayString(unref(yearText)), 1);
                      }), 128))
                    ]),
                    _: 1
                  }),
                  unref(fields) != "year" ? (openBlock(), createBlock(_component_picker_view_column, { key: 0 }, {
                    default: withCtx(() => [
                      (openBlock(true), createBlock(Fragment, null, renderList(unref(monthsText), (month) => {
                        return openBlock(), createBlock("span", {
                          "uni-text": "",
                          key: month,
                          class: "uni-picker__view-item",
                          flatten: ""
                        }, toDisplayString(formatSingle(month)) + toDisplayString(unref(monthText)), 1);
                      }), 128))
                    ]),
                    _: 1
                  })) : createCommentVNode("", true),
                  unref(fields) == "day" ? (openBlock(), createBlock(_component_picker_view_column, { key: 1 }, {
                    default: withCtx(() => [
                      (openBlock(true), createBlock(Fragment, null, renderList(unref(days), (day) => {
                        return openBlock(), createBlock("span", {
                          "uni-text": "",
                          key: day,
                          class: "uni-picker__view-item",
                          flatten: ""
                        }, toDisplayString(formatSingle(day)) + toDisplayString(unref(dayText)), 1);
                      }), 128))
                    ]),
                    _: 1
                  })) : createCommentVNode("", true)
                ], 64)) : createCommentVNode("", true)
              ];
            }
          }),
          _: 1
        }, _parent));
        _push(`</div><!--]-->`);
      }
      _push(`</div></div>`);
    };
  }
});
const _style_0 = "\n.uni-picker__container {\n		flex: 1;\n}\n.uni-picker__mask {\n		flex: 1;\n		background-color: var(--uni-sheet-overlay);\n		opacity: 0;\n		transition-property: opacity;\n		transition-duration: 0.3s;\n}\n.picker__ani-show {\n		opacity: 1;\n}\n.uni-picker__inner-box {\n		background-color: var(--uni-sheet-bg);\n		position: absolute;\n		bottom: 0;\n		left: 0;\n		right: 0;\n		height: 300px;\n		transform: translateY(100%);\n		transition-property: transform;\n		transition-duration: 0.2s;\n}\n.picker__ani-box-show {\n		transform: translateY(0%);\n}\n.uni-picker__header-btn {\n		flex-direction: row;\n		justify-content: space-between;\n		align-items: center;\n		height: var(--uni-picker-wheel-height);\n		flex-shrink: 0;\n		box-sizing: border-box;\n		border-bottom: 1px solid var(--uni-separator);\n}\n.uni-picker__header-btn-cancel,\n	.uni-picker__header-btn-ok {\n		font-size: 14px;\n		padding: 0 16px;\n		line-height: var(--uni-picker-wheel-height);\n		background-color: transparent;\n}\n.uni-picker__header-btn-ok {\n		color: var(--uni-primary-color);\n}\n.uni-press-bg {\n		background-color: var(--uni-pressed-bg);\n}\n.uni-picker__view {\n		position: relative;\n		flex: 1;\n}\n.uni-picker__view-item {\n		width: 100%;\n		text-align: center;\n		font-size: 14px;\n		height: var(--uni-picker-wheel-height);\n		line-height: var(--uni-picker-wheel-height);\n}\n.uni-picker__mask {\n		/* 建立滚动容器，通过 CSS 阻止遮罩上的滚动传递到背景页面。 */\n		overflow: auto;\n		overscroll-behavior: none;\n		touch-action: none;\n}\n.uni-picker__container--desktop .uni-picker__mask {\n		background-color: transparent;\n}\n\n	/* Esc 回焦后再次点击触发器时，浏览器仍可能为弹层绘制焦点框。 */\n.uni-picker__inner-box:focus {\n		outline: none;\n}\n.uni-picker__inner-box--desktop {\n		background-color: var(--uni-dropdown-bg);\n		transform: none;\n		opacity: 0;\n		border-radius: var(--uni-dropdown-border-radius);\n		box-shadow: 0 4px 12px var(--uni-popover-shadow);\n		transition-property: opacity;\n}\n.uni-picker__inner-box--desktop.picker__ani-box-show {\n		transform: none;\n		opacity: 1;\n}\n.uni-picker__header-btn-cancel,\n	.uni-picker__header-btn-ok,\n	.uni-picker__view-item {\n		cursor: pointer;\n}\n.uni-picker__inner-box--desktop .uni-picker__view {\n		min-height: 0;\n		overflow: hidden;\n		border-radius: 0 0 var(--uni-dropdown-border-radius) var(--uni-dropdown-border-radius);\n}\n.uni-picker__inner-box--select {\n		box-sizing: border-box;\n		border: 1px solid var(--uni-border);\n		padding: 4px 0;\n		overflow: hidden;\n}\n.uni-picker__select {\n		min-height: 0;\n		flex-shrink: 1;\n		overflow-y: auto;\n		overscroll-behavior: contain;\n}\n.uni-picker__select::-webkit-scrollbar {\n		width: 8px;\n}\n.uni-picker__select::-webkit-scrollbar-thumb {\n		background-color: var(--uni-disabled-text);\n		border-radius: 4px;\n}\n.uni-picker__select-item {\n		flex-direction: row;\n		flex-shrink: 0;\n		align-content: center;\n		align-items: center;\n		box-sizing: border-box;\n		width: 100%;\n		min-height: 32px;\n		font-size: 14px;\n		padding: 0 12px;\n		cursor: pointer;\n}\n.uni-picker__select-text {\n		flex: 1;\n		min-width: 0;\n		font-size: 14px;\n		line-height: 20px;\n		text-align: left;\n		color: var(--uni-text);\n		white-space: nowrap;\n		text-overflow: ellipsis;\n		overflow: hidden;\n}\n.uni-picker__inner-box .picker-view-column:focus-visible {\n		outline: 1px solid var(--uni-primary-focus);\n		outline-offset: -1px;\n}\n.uni-picker__select-item:focus-visible {\n		outline: none;\n		background-color: var(--uni-hover-bg);\n}\n@media (hover: hover) and (pointer: fine) {\n.uni-picker__select-item:hover {\n			outline: none;\n			background-color: var(--uni-hover-bg);\n}\n}\n.uni-picker__select-item:active {\n		background-color: var(--uni-pressed-bg);\n}\n\n";
const _export_sfc = (sfc, props2) => {
  const target = sfc.__vccOpts || sfc;
  for (const [key, val] of props2) {
    target[key] = val;
  }
  return target;
};
const _sfc_setup$c = _sfc_main$c.setup;
_sfc_main$c.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-apiuni:picker.vue");
  return _sfc_setup$c ? _sfc_setup$c(props2, ctx) : void 0;
};
const UniPickerPage = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["styles", [_style_0]]]);
const registerPickerOnce = /* @__PURE__ */ once(() => {
  registerSystemRoute("uni:picker", UniPickerPage);
});
const picker = /* @__PURE__ */ extend({}, _sfc_main$d, {
  setup: (props2, context) => {
    registerPickerOnce();
    return _sfc_main$d.setup(props2, context);
  }
});
class UniPickerViewElement extends UniViewElement {
}
const _sfc_main$b = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "picker-view",
    // @ts-ignore
    rootElement: {
      class: UniPickerViewElement
    },
    externalClasses: ["mask-class", "indicator-class"]
  },
  __name: "picker-view",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Array },
    indicatorStyle: { default: "", type: String },
    indicatorClass: { default: "", type: null },
    maskClass: { default: "", type: null },
    maskTopStyle: { default: "", type: String },
    maskBottomStyle: { default: "", type: String },
    maskStyle: { default: "", type: String },
    name: { default: "", type: String },
    value: { default: () => [], type: Array }
  },
  emits: ["update:modelValue", "update:value", "change"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    class UniPickerViewChangeEvent extends UniCustomEvent$1 {
      constructor(value) {
        super("change", {
          detail: { value }
        });
      }
    }
    const emit2 = __emit;
    function parseIndicatorHeight(styleStr) {
      const re = /height\s*:\s*(\d+)px/i;
      const m = re.exec(styleStr);
      if (m && m.length > 1) {
        const n = parseInt(m[1]);
        if (!isNaN(n) && n > 0)
          return n;
      }
      return 50;
    }
    const itemHeight = computed(() => parseIndicatorHeight(props2.indicatorStyle));
    const pickViewRef = ref(null);
    const offsetHeight = ref(100);
    const containerPaddingPx = computed(() => (offsetHeight.value - itemHeight.value) / 2 + "px");
    const innerValue = ref([]);
    const columns = [];
    function normalizeValue2(value) {
      return columns.map((_, i) => value[i] ?? 0);
    }
    function syncFromProp(indexes) {
      innerValue.value = indexes;
      setTimeout(() => {
        for (let i = 0; i < columns.length; i++) {
          const api2 = columns[i];
          const index2 = innerValue.value[i] ?? 0;
          api2.setScrollTop(index2);
        }
      }, 30);
    }
    const valueProp = computed(() => props2.modelValue ?? props2.value);
    watch(valueProp, (newValue) => {
      syncFromProp(normalizeValue2(newValue));
    }, { deep: true });
    watch(itemHeight, () => {
      setTimeout(() => {
        if (pickViewRef.value)
          offsetHeight.value = pickViewRef.value.offsetHeight;
        for (let i = 0; i < columns.length; i++) {
          const api2 = columns[i];
          api2.setScrollTop(api2.getIndex());
        }
      }, 0);
    }, { flush: "post" });
    function registerColumn(api2) {
      columns.push(api2);
      const idx = columns.length - 1;
      return idx;
    }
    function unregisterColumn(api2) {
      const i = columns.indexOf(api2);
      if (i >= 0) {
        columns.splice(i, 1);
      }
    }
    function syncControlledValue() {
      const value = props2.modelValue;
      if (value == null)
        return;
      const indexes = normalizeValue2(value);
      if (!sameArrayValues(innerValue.value, indexes))
        syncFromProp(indexes);
    }
    function emitModelValue(indexes) {
      const controlled = props2.modelValue != null;
      emit2("update:modelValue", indexes.slice());
      emit2("update:value", indexes.slice());
      if (controlled)
        nextTick(syncControlledValue);
    }
    async function onColumnIndexChange(col, index2) {
      const curr = innerValue.value.slice();
      if (curr[col] !== index2) {
        curr[col] = index2;
        innerValue.value = curr;
        const controlled = props2.modelValue != null;
        emitModelValue(curr);
        if (controlled)
          await nextTick();
        emit2("change", new UniPickerViewChangeEvent(curr));
      }
    }
    provide(PICKER_VIEW_KEY, {
      itemHeight: () => itemHeight.value,
      containerPaddingPx: () => containerPaddingPx.value,
      maskClass: () => props2.maskClass,
      indicatorClass: () => props2.indicatorClass,
      maskTopStyle: () => props2.maskTopStyle,
      maskBottomStyle: () => props2.maskBottomStyle,
      maskStyle: () => props2.maskStyle,
      indicatorStyle: () => props2.indicatorStyle,
      registerColumn,
      unregisterColumn,
      getColumnIndex: (col) => innerValue.value[col] ?? 0,
      onColumnIndexChange
    });
    const formCtx = inject(FORM_KEY, null);
    onMounted(() => {
      const initialValue = valueProp.value.slice();
      if (formCtx && props2.name) {
        formCtx.registerField({
          name: props2.name,
          getValue: () => innerValue.value,
          reset: () => {
            const indexes = normalizeValue2(initialValue);
            const changed = !sameArrayValues(innerValue.value, indexes) || !sameArrayValues(valueProp.value, initialValue);
            syncFromProp(indexes);
            if (changed)
              emitModelValue(initialValue);
          }
        });
      }
      offsetHeight.value = pickViewRef.value.offsetHeight;
      syncFromProp(normalizeValue2(initialValue));
    });
    onUnmounted(() => {
      if (formCtx && props2.name)
        formCtx.unregisterField(props2.name);
      columns.splice(0, columns.length);
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "pickViewRef",
        ref: pickViewRef,
        class: "uni-picker-view"
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$b = _sfc_main$b.setup;
_sfc_main$b.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/picker-view/picker-view.vue");
  return _sfc_setup$b ? _sfc_setup$b(props2, ctx) : void 0;
};
class UniPickerViewColumnElement extends UniViewElement {
}
const EPSILON = 1;
const _sfc_main$a = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "picker-view-column",
    // @ts-ignore
    rootElement: {
      class: UniPickerViewColumnElement
    }
  },
  __name: "picker-view-column",
  __ssrInlineRender: true,
  __vapor: true,
  setup(__props) {
    const ctx = inject(PICKER_VIEW_KEY);
    const itemHeight = computed(() => ctx ? ctx.itemHeight() : 50);
    const containerPaddingPx = computed(() => ctx ? ctx.containerPaddingPx() : "50%");
    const maskClass = computed(() => ctx ? ctx.maskClass() : "");
    const indicatorClass = computed(() => ctx ? ctx.indicatorClass() : "");
    const maskTopStyle = computed(() => (ctx == null ? void 0 : ctx.maskTopStyle()) ?? "");
    const maskBottomStyle = computed(() => (ctx == null ? void 0 : ctx.maskBottomStyle()) ?? "");
    const maskStyle = computed(() => (ctx == null ? void 0 : ctx.maskStyle()) ?? "");
    const indicatorStyle = computed(() => (ctx == null ? void 0 : ctx.indicatorStyle()) ?? "");
    const selectedIndex = ref(0);
    const isScrolling = ref(false);
    const scrollViewRef = ref(null);
    const rootRef = ref(null);
    const contentRef = ref(null);
    const scrollWithAnimation = ref(false);
    let isAdjusting = false;
    let columnIndex = -1;
    function setScrollTop(idx) {
      var _a;
      if (idx < 0) {
        idx = 0;
      }
      selectedIndex.value = idx;
      const scrollTop = Math.max(0, idx * itemHeight.value);
      (_a = scrollViewRef.value) == null ? void 0 : _a.scrollTo(0, scrollTop);
    }
    function getIndex() {
      return selectedIndex.value;
    }
    const api2 = { setScrollTop, getIndex };
    onMounted(() => {
      if (ctx) {
        columnIndex = ctx.registerColumn(api2);
      }
      setTimeout(() => {
        scrollWithAnimation.value = true;
      }, 100);
    });
    onUnmounted(() => {
      if (ctx) {
        ctx.unregisterColumn(api2);
      }
    });
    function onScroll() {
      if (!isScrolling.value) {
        isScrolling.value = true;
      }
    }
    function onScrollEnd(e) {
      isScrolling.value = false;
      if (isAdjusting) {
        return;
      }
      const top = Math.max(e.detail.scrollTop, 0);
      const idx = Math.round(top / itemHeight.value);
      const valueChanged = selectedIndex.value !== idx;
      if (Math.abs(top - idx * itemHeight.value) > EPSILON) {
        isAdjusting = true;
        setScrollTop(idx);
        setTimeout(() => {
          isAdjusting = false;
        }, 0);
      } else {
        selectedIndex.value = idx;
      }
      if (valueChanged) {
        ctx == null ? void 0 : ctx.onColumnIndexChange(columnIndex, idx);
      }
    }
    return (_ctx, _push, _parent, _attrs) => {
      const _component_scroll_view = __syscom_0;
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "picker-view-column",
        ref_key: "rootRef",
        ref: rootRef,
        tabindex: "0"
      }, _attrs))}>`);
      _push(ssrRenderComponent(_component_scroll_view, {
        ref_key: "scrollViewRef",
        ref: scrollViewRef,
        class: "picker-view-scroll",
        direction: "vertical",
        "show-scrollbar": false,
        "scroll-with-animation": unref(scrollWithAnimation),
        onScrollend: onScrollEnd,
        onScroll
      }, {
        default: withCtx((_, _push2, _parent2, _scopeId, _slotAttrs) => {
          if (_push2) {
            _push2(`<div${_slotAttrs ? ssrRenderAttrs(mergeProps({
              "uni-view": "",
              ref_key: "contentRef",
              ref: contentRef,
              style: { "padding-top": unref(containerPaddingPx), "padding-bottom": unref(containerPaddingPx) }
            }, _slotAttrs)) : ` uni-view style="${ssrRenderStyle({ "padding-top": unref(containerPaddingPx), "padding-bottom": unref(containerPaddingPx) })}"`}${_scopeId}>`);
            ssrRenderSlot(_ctx.$slots, "default", {}, null, _push2, _parent2, _scopeId);
            _push2(`</div>`);
          } else {
            return [
              createVNode("div", {
                "uni-view": "",
                ref_key: "contentRef",
                ref: contentRef,
                style: { "padding-top": unref(containerPaddingPx), "padding-bottom": unref(containerPaddingPx) }
              }, [
                renderSlot(_ctx.$slots, "default")
              ], 4)
            ];
          }
        }),
        _: 3
      }, _parent));
      _push(`<div uni-view class="${ssrRenderClass([unref(maskClass), "uni-picker-view-mask uni-picker-view-mask-top"])}" style="${ssrRenderStyle([unref(maskStyle), unref(maskTopStyle)])}"></div><div uni-view class="${ssrRenderClass([unref(indicatorClass), "uni-picker-view-indicator"])}" style="${ssrRenderStyle(unref(indicatorStyle))}"></div><div uni-view class="${ssrRenderClass([unref(maskClass), "uni-picker-view-mask uni-picker-view-mask-bottom"])}" style="${ssrRenderStyle([unref(maskStyle), unref(maskBottomStyle)])}"></div></div>`);
    };
  }
});
const _sfc_setup$a = _sfc_main$a.setup;
_sfc_main$a.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/picker-view-column/picker-view-column.vue");
  return _sfc_setup$a ? _sfc_setup$a(props2, ctx) : void 0;
};
class UniProgressElement extends UniViewElement {
}
const _sfc_main$9 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "progress",
    // @ts-ignore
    rootElement: {
      class: UniProgressElement
    }
  },
  __name: "progress",
  __ssrInlineRender: true,
  props: {
    duration: { default: 30, type: Number },
    percent: { default: 0, type: Number },
    active: { type: Boolean, default: false },
    activeMode: { default: "backwards", type: String },
    backgroundColor: { default: "#ebebeb", type: String },
    strokeWidth: { default: 3, type: Number },
    activeColor: { default: "", type: String },
    showInfo: { type: Boolean, default: false },
    borderRadius: { default: 0, type: Number },
    fontSize: { default: 12, type: Number }
  },
  emits: ["activeend"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    class UniProgressActiveendEvent extends UniCustomEvent$1 {
      constructor(type, curPercent) {
        super(type, {
          detail: { curPercent }
        });
      }
    }
    const emit2 = __emit;
    const fillRef = ref(null);
    let _timerId = 0;
    let _rafId = 0;
    let _lastPercent = 0;
    let _startPercent = 0;
    let _targetPercent = 0;
    let _startTime = 0;
    const percentText = ref("0%");
    const backgroundStyle = computed(() => {
      return {
        "background-color": props2.backgroundColor,
        "height": props2.strokeWidth + "px",
        "border-radius": props2.borderRadius + "px"
      };
    });
    const foregroundStyle = computed(() => {
      if (props2.activeColor) {
        return { "background-color": props2.activeColor };
      }
      return {};
    });
    const fontStyle = computed(() => {
      return {
        "font-size": props2.fontSize + "px"
      };
    });
    watch(() => props2.percent, () => {
      _animate();
    });
    onMounted(() => {
      _animate();
    });
    function renderVisuals(percent) {
      percentText.value = Math.round(percent) + "%";
      let scale = percent / 100;
      if (scale > 0 && scale < 1e-3) {
        scale = 1e-3;
      }
      const fillEl = fillRef.value;
      if (fillEl != null) {
        fillEl.style.setProperty("transform", `scaleX(${scale})`);
      }
    }
    function _animate() {
      const final_percent = Math.max(0, Math.min(100, props2.percent));
      if (!props2.active) {
        renderVisuals(final_percent);
        return;
      }
      clearTimer();
      _startPercent = props2.activeMode == "forwards" ? _lastPercent : 0;
      _targetPercent = final_percent;
      _startTime = Date.now();
      renderVisuals(_startPercent);
      function animateFrame() {
        const currentTime = Date.now();
        const elapsed = currentTime - _startTime;
        const totalDuration = props2.duration * Math.abs(_targetPercent - _startPercent);
        if (elapsed >= totalDuration) {
          renderVisuals(_targetPercent);
          emit2("activeend", new UniProgressActiveendEvent("activeend", _targetPercent));
          _lastPercent = _targetPercent;
          _rafId = 0;
        } else {
          const progress = elapsed / totalDuration;
          const currentPercent = _startPercent + (_targetPercent - _startPercent) * progress;
          renderVisuals(currentPercent);
          _rafId = requestAnimationFrame(animateFrame);
        }
      }
      _rafId = requestAnimationFrame(animateFrame);
    }
    function clearTimer() {
      clearInterval(_timerId);
      if (_rafId != 0) {
        cancelAnimationFrame(_rafId);
        _rafId = 0;
      }
    }
    onUnmounted(() => {
      clearTimer();
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "uni-progress"
      }, _attrs))}><div uni-view class="uni-progress-background" style="${ssrRenderStyle(unref(backgroundStyle))}"><div uni-view class="uni-progress-fill" style="${ssrRenderStyle(unref(foregroundStyle))}"></div></div>`);
      if (__props.showInfo) {
        _push(`<span uni-text class="uni-progress-value" style="${ssrRenderStyle(unref(fontStyle))}">${ssrInterpolate(unref(percentText), true)}</span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$9 = _sfc_main$9.setup;
_sfc_main$9.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-progress/components/progress/progress.vue");
  return _sfc_setup$9 ? _sfc_setup$9(props2, ctx) : void 0;
};
class UniRadioElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "RADIO";
    this.nodeName = "RADIO";
    this._checked = false;
  }
  get checked() {
    var _a;
    return ((_a = this.vm) == null ? void 0 : _a.getRadioChecked()) ?? this._checked;
  }
  set checked(val) {
    var _a;
    this._checked = val;
    (_a = this.vm) == null ? void 0 : _a.setRadioChecked(val);
  }
}
const fontUnicode = "";
const _sfc_main$8 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "radio",
    // @ts-ignore
    rootElement: {
      class: UniRadioElement
    },
    externalClasses: ["icon-class", "radio-class", "radio-active-class"]
  },
  __name: "radio",
  __ssrInlineRender: true,
  props: {
    color: { default: "", type: String },
    disabled: { type: Boolean, default: false },
    checked: { type: Boolean, default: false },
    value: { default: "", type: String },
    iconClass: { default: "", type: null },
    radioClass: { default: "", type: null },
    radioActiveClass: { default: "", type: null }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    var _a, _b;
    const props2 = __props;
    const { isLabelHovered, setLabelHovered } = createLabelHoverState();
    let unregisterLabelChild = null;
    const attrs = useAttrs$1();
    const id = attrs.id;
    const slots = useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) == "string";
    const hasDefaultSlot = slots["default"] != null;
    const proxy = (_b = getCurrentInstance()) == null ? void 0 : _b.proxy;
    const isChecked = ref(false);
    const activeStyle = computed(() => {
      if (isChecked.value && !props2.disabled && props2.color) {
        return {
          "background-color": props2.color,
          "border-color": props2.color
        };
      }
      return {};
    });
    const groupCtx = inject(RADIO_GROUP_KEY, null);
    const labelCtx = inject(LABEL_KEY, null);
    let unregisterLabelTarget = null;
    const setChecked = (checked, syncGroup, notify = false) => {
      if (syncGroup && groupCtx != null) {
        const value = toStringOrEmpty(props2.value);
        if (checked) {
          groupCtx.setSelectedValue(value, notify);
        } else if (groupCtx.selectedValue.value == value) {
          groupCtx.setSelectedValue(null, notify);
        }
        return;
      }
      isChecked.value = checked;
    };
    if (groupCtx != null) {
      watch(() => groupCtx.selectedValue.value == toStringOrEmpty(props2.value), (checked) => {
        setChecked(checked, false);
      }, { immediate: true });
      watch(() => props2.value, (next, previous) => {
        groupCtx.renameOption(toStringOrEmpty(previous), toStringOrEmpty(next));
      });
      watch(() => props2.checked, (checked) => {
        groupCtx.queueOptionChecked(toStringOrEmpty(props2.value), checked);
      });
    } else {
      watch(() => props2.checked, (value) => {
        setChecked(value, false);
      }, { immediate: true });
    }
    onMounted(() => {
      if (groupCtx != null && props2.checked) {
        if (groupCtx.selectedValue.value == null || groupCtx.selectedValue.value.length == 0) {
          groupCtx.setSelectedValue(toStringOrEmpty(props2.value));
        }
      }
      const target = {
        id: id || toStringOrEmpty(props2.value),
        activate: (event) => {
          const element = proxy == null ? void 0 : proxy.$el;
          if (element != null) {
            dispatchLabelClick(element, event);
          }
        },
        getElement: () => proxy == null ? void 0 : proxy.$el,
        canShowPointer: () => !props2.disabled && !isChecked.value,
        setLabelHovered,
        getDisabled: () => props2.disabled
      };
      if (labelCtx != null) {
        unregisterLabelChild = labelCtx.register(target);
      }
      if (id != null && id.length > 0) {
        unregisterLabelTarget = registerLabelTarget(id, target);
      }
    });
    onUnmounted(() => {
      unregisterLabelChild == null ? void 0 : unregisterLabelChild();
      unregisterLabelChild = null;
      unregisterLabelTarget == null ? void 0 : unregisterLabelTarget();
      unregisterLabelTarget = null;
    });
    __expose({
      getRadioChecked: () => {
        return isChecked.value;
      },
      setRadioChecked: (checked) => {
        setChecked(checked, true, true);
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      if (!hasDefaultSlot) {
        _push(`<span${ssrRenderAttrs(mergeProps({
          "uni-text": "",
          class: ["uni-radio-view uni-radio-icon", unref(classes)(
            [__props.disabled, "uni-radio-disabled"],
            [unref(isLabelHovered), "uni-radio-hover"],
            [!__props.disabled && unref(isChecked), "uni-radio-active"],
            [!__props.disabled && unref(isChecked), __props.radioActiveClass],
            [!__props.disabled && !unref(isChecked), __props.radioClass],
            [!__props.disabled, __props.iconClass]
          )],
          style: unref(activeStyle),
          tabindex: __props.disabled ? -1 : 0,
          role: "radio",
          "aria-checked": unref(isChecked),
          "aria-disabled": __props.disabled
        }, _attrs))}>${ssrInterpolate(unref(isChecked) ? fontUnicode : "", true)}</span>`);
      } else {
        _push(`<div${ssrRenderAttrs(mergeProps({
          "uni-view": "",
          class: "uni-radio",
          tabindex: __props.disabled ? -1 : 0,
          role: "radio",
          "aria-checked": unref(isChecked),
          "aria-disabled": __props.disabled
        }, _attrs))}><span uni-text class="${ssrRenderClass([unref(classes)(
          [__props.disabled, "uni-radio-disabled"],
          [unref(isLabelHovered), "uni-radio-hover"],
          [!__props.disabled && unref(isChecked), "uni-radio-active"],
          [!__props.disabled && unref(isChecked), __props.radioActiveClass],
          [!__props.disabled && !unref(isChecked), __props.radioClass],
          [!__props.disabled, __props.iconClass]
        ), "uni-radio-view uni-radio-icon"])}" style="${ssrRenderStyle(unref(activeStyle))}">${ssrInterpolate(unref(isChecked) ? fontUnicode : "", true)}</span>`);
        if (isStringSlot) {
          _push(`<!--[0--><span uni-text>`);
          ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent, null, true);
          _push(`</span><!--]-->`);
        } else {
          _push(`<!--[1-->`);
          ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
          _push(`<!--]-->`);
        }
        _push(`</div>`);
      }
    };
  }
});
const _sfc_setup$8 = _sfc_main$8.setup;
_sfc_main$8.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/radio/radio.vue");
  return _sfc_setup$8 ? _sfc_setup$8(props2, ctx) : void 0;
};
class UniRadioGroupElement extends UniViewElement {
}
const _sfc_main$7 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "radio-group",
    // @ts-ignore
    rootElement: {
      class: UniRadioGroupElement
    }
  },
  __name: "radio-group",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: [String, null] },
    name: { default: "", type: String }
  },
  emits: ["update:modelValue", "change"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    class UniRadioGroupChangeEvent extends UniCustomEvent$1 {
      constructor(value) {
        super("change", {
          detail: { value }
        });
      }
    }
    const emit2 = __emit;
    const props2 = __props;
    const localValue = ref(null);
    const selectedValue = computed(() => props2.modelValue === void 0 ? localValue.value : props2.modelValue);
    const initialValue = ref(null);
    watch(() => props2.modelValue, (next, previous) => {
      if (next === void 0 && previous !== void 0)
        localValue.value = previous;
    });
    const renamedOptions = reactive(/* @__PURE__ */ new Map());
    const pendingChecked = reactive(/* @__PURE__ */ new Map());
    watch(() => renamedOptions.size + pendingChecked.size, () => {
      if (props2.modelValue === void 0) {
        if (localValue.value !== null)
          localValue.value = renamedOptions.get(localValue.value) ?? localValue.value;
        if (initialValue.value !== null)
          initialValue.value = renamedOptions.get(initialValue.value) ?? initialValue.value;
        pendingChecked.forEach((checked, value) => {
          if (checked)
            localValue.value = value;
          else if (localValue.value === value)
            localValue.value = null;
        });
      }
      renamedOptions.clear();
      pendingChecked.clear();
    }, { flush: "post" });
    function setSelectedValue(val, notify = false) {
      if (selectedValue.value === val) {
        return;
      }
      if (props2.modelValue === void 0)
        localValue.value = val;
      if (notify)
        emit2("update:modelValue", val);
    }
    async function change(val) {
      const controlled = props2.modelValue !== void 0;
      setSelectedValue(val, true);
      if (controlled)
        await nextTick();
      emit2("change", new UniRadioGroupChangeEvent(toStringOrEmpty(val)));
    }
    const ctx = {
      selectedValue,
      renameOption: (previous, next) => {
        if (props2.modelValue === void 0)
          renamedOptions.set(previous, next);
      },
      queueOptionChecked: (value, checked) => {
        if (props2.modelValue === void 0)
          pendingChecked.set(value, checked);
      },
      change,
      setSelectedValue
    };
    provide(RADIO_GROUP_KEY, ctx);
    const formCtx = inject(FORM_KEY, null);
    onMounted(() => {
      initialValue.value = selectedValue.value;
      if (formCtx && props2.name) {
        formCtx.registerField({
          name: props2.name,
          getValue: () => toStringOrEmpty(selectedValue.value),
          reset: () => {
            change(initialValue.value);
          }
        });
      }
    });
    onUnmounted(() => {
      if (formCtx && props2.name) {
        formCtx.unregisterField(props2.name);
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "uni-form-radio-group",
        role: "radiogroup"
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$7 = _sfc_main$7.setup;
_sfc_main$7.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/radio-group/radio-group.vue");
  return _sfc_setup$7 ? _sfc_setup$7(props2, ctx) : void 0;
};
class UniCustomEvent2 {
  constructor(type, detail) {
    this.detail = detail;
  }
}
class UniSliderChangeEvent extends UniCustomEvent2 {
  constructor(value) {
    super("change", { value });
  }
}
class UniSliderElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "SLIDER";
    this.nodeName = "SLIDER";
  }
  get value() {
    var _a;
    return (_a = this.vm) == null ? void 0 : _a.getCurrentValue();
  }
  set value(val) {
    var _a;
    if (this.value === val) {
      return;
    }
    (_a = this.vm) == null ? void 0 : _a.renderVisuals(val);
  }
}
const TOUCH_THRESHOLD = 4;
const _sfc_main$6 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "slider",
    externalClasses: ["track-class", "track-active-class", "thumb-class", "value-class"],
    rootElement: {
      name: "uni-slider-element",
      class: UniSliderElement
    }
  },
  __name: "slider",
  __ssrInlineRender: true,
  props: {
    name: { default: "", type: String },
    min: { default: 0, type: Number },
    max: { default: 100, type: Number },
    step: { default: 1, type: Number },
    value: { default: 0, type: Number },
    modelValue: { default: null, type: [Number, null] },
    modelModifiers: { type: Object },
    valueModifiers: { type: Object },
    disabled: { type: Boolean, default: false },
    showValue: { type: Boolean, default: false },
    activeColor: { default: "", type: null },
    activeBackgroundColor: { default: "", type: null },
    backgroundColor: { default: "", type: null },
    blockSize: { default: null, type: [Number, null] },
    blockColor: { default: "", type: null },
    foreColor: { default: "", type: null },
    trackClass: { default: "", type: null },
    trackActiveClass: { default: "", type: null },
    thumbClass: { default: "", type: null },
    valueClass: { default: "", type: null }
  },
  emits: ["update:modelValue", "update:value", "change", "changing"],
  __vapor: true,
  setup(__props, { expose: __expose, emit: __emit }) {
    const emit2 = __emit;
    const props2 = __props;
    ref(null);
    const backgroundRef = ref(null);
    const fillRef = ref(null);
    ref(null);
    const thumbRef = ref(null);
    ref(null);
    function setColor(element, color) {
      if (element == null)
        return;
      if (color.length > 0) {
        element.style.setProperty("background-color", color);
      } else {
        element.style.removeProperty("background-color");
      }
    }
    watchEffect(() => {
      setColor(backgroundRef.value, props2.backgroundColor);
      setColor(fillRef.value, props2.activeBackgroundColor.length > 0 ? props2.activeBackgroundColor : props2.activeColor);
      setColor(thumbRef.value, props2.foreColor.length > 0 ? props2.foreColor : props2.blockColor);
      const blockSize = props2.blockSize;
      const thumbEl = thumbRef.value;
      if (thumbEl != null) {
        if (blockSize != null && !isNaN(blockSize)) {
          const size = Math.min(Math.max(blockSize, 12), 28);
          thumbEl.style.setProperty("width", size + "px");
          thumbEl.style.setProperty("height", size + "px");
          thumbEl.style.setProperty("border-radius", size / 2 + "px");
        } else {
          thumbEl.style.removeProperty("width");
          thumbEl.style.removeProperty("height");
          thumbEl.style.removeProperty("border-radius");
        }
      }
    });
    const propValue = computed(() => props2.modelValue ?? props2.value);
    const initialValue = propValue.value;
    let lastModelValue = initialValue;
    let lastValueModel = props2.value;
    const currentValue = ref(initialValue);
    const isDragging = ref(false);
    let hasPendingValue = false;
    let trackTravelWidth = 0;
    let trackLeft = 0;
    let rafId = 0;
    let ticking = false;
    let cachedDecimalPlaces = -1;
    let cachedStep = props2.step;
    let lastValue = 0;
    const thumbTranslateX = ref(0);
    const trackActiveScaleX = ref(0);
    const effectiveMax = computed(() => {
      const min = Number.isFinite(props2.min) ? props2.min : 0;
      const max = Number.isFinite(props2.max) ? props2.max : min;
      const step = props2.step;
      const range = max - min;
      if (!Number.isFinite(step) || step <= 0 || range <= 0)
        return min;
      return min + Math.floor(range / step) * step;
    });
    let _activeStatus = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let thumbOffsetX = 0;
    let activePointerId = -1;
    let pointerTarget = null;
    let pointerClientX = 0;
    let pointerStartFocus = null;
    function releasePointerCapture() {
      window.removeEventListener("pointermove", handlePointerMove, true);
      window.removeEventListener("pointerup", handlePointerUp, true);
      window.removeEventListener("pointercancel", handlePointerCancel, true);
      window.removeEventListener("blur", handleWindowBlur);
      const target = pointerTarget;
      const pointerId = activePointerId;
      activePointerId = -1;
      pointerTarget = null;
      pointerStartFocus = null;
      if (target != null && target.hasPointerCapture(pointerId)) {
        target.releasePointerCapture(pointerId);
      }
    }
    function resetInteractionState() {
      if (rafId != 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      ticking = false;
      isDragging.value = false;
      _activeStatus = 0;
      trackTravelWidth = 0;
      thumbOffsetX = 0;
      lastValue = currentValue.value;
      releasePointerCapture();
    }
    function lerp(start, end, t) {
      const clampedT = Math.max(0, Math.min(1, t));
      return start * (1 - clampedT) + end * clampedT;
    }
    function getDecimalPlaces(num) {
      if (!Number.isFinite(num) || num == 0)
        return 0;
      if (cachedStep == num && cachedDecimalPlaces != -1) {
        return cachedDecimalPlaces;
      }
      const parts = num.toString().toLowerCase().split("e");
      const decimalIndex = parts[0].indexOf(".");
      const mantissaDecimalPlaces = decimalIndex == -1 ? 0 : parts[0].length - decimalIndex - 1;
      const exponent = parts.length > 1 ? Number(parts[1]) : 0;
      cachedStep = num;
      cachedDecimalPlaces = Math.max(0, mantissaDecimalPlaces - exponent);
      return cachedDecimalPlaces;
    }
    function applyStepPrecision(value) {
      let result = value;
      if (props2.step > 0) {
        result = Math.round(result / props2.step) * props2.step;
        const decimalPlaces = getDecimalPlaces(props2.step);
        if (decimalPlaces > 0) {
          result = parseFloat(result.toFixed(decimalPlaces));
        }
      }
      return result;
    }
    function applyVisualPosition(percentage, fillScale) {
      thumbTranslateX.value = percentage * 100;
      trackActiveScaleX.value = fillScale;
    }
    function renderVisuals(newValue) {
      const min = Number.isFinite(props2.min) ? props2.min : 0;
      const valueMax = Number.isFinite(effectiveMax.value) ? effectiveMax.value : min;
      const visualMax = Number.isFinite(props2.max) ? props2.max : min;
      const clampedValue = Number.isFinite(newValue) ? Math.max(min, Math.min(newValue, valueMax)) : min;
      currentValue.value = clampedValue;
      const range = visualMax - min;
      const percentage = range > 0 ? (clampedValue - min) / range : 0;
      const fillScale = Math.max(0, Math.min(1, percentage));
      applyVisualPosition(percentage, fillScale);
    }
    function emitModelValue(value, commitLazy = true) {
      var _a, _b;
      if ((commitLazy || ((_a = props2.modelModifiers) == null ? void 0 : _a.lazy) != true) && value != lastModelValue) {
        lastModelValue = value;
        emit2("update:modelValue", value);
      }
      if ((commitLazy || ((_b = props2.valueModifiers) == null ? void 0 : _b.lazy) != true) && value != lastValueModel) {
        lastValueModel = value;
        emit2("update:value", value);
      }
    }
    function updateModelValue(newValue, commitLazy = true) {
      renderVisuals(newValue);
      const value = currentValue.value;
      emitModelValue(value, commitLazy);
      return value;
    }
    function calculateValue(clientX) {
      if (trackTravelWidth <= 0)
        return currentValue.value;
      const containerLeft = trackLeft;
      const min = Number.isFinite(props2.min) ? props2.min : 0;
      const max = Number.isFinite(props2.max) ? props2.max : min;
      if (max <= min)
        return min;
      let currentX = clientX - containerLeft - thumbOffsetX;
      currentX = Math.max(0, Math.min(currentX, trackTravelWidth));
      const ratio = currentX / trackTravelWidth;
      let newValue = lerp(min, max, ratio);
      newValue = applyStepPrecision(newValue);
      newValue = Math.max(min, Math.min(newValue, effectiveMax.value));
      return newValue;
    }
    function focusThumb() {
      if (props2.disabled)
        return;
      const element = thumbRef.value;
      if (element != null && element.ownerDocument.activeElement !== element)
        element.focus({ preventScroll: true });
    }
    function finishPointerInteraction(clientX) {
      if (props2.disabled) {
        resetInteractionState();
        return;
      }
      const previousValue = currentValue.value;
      if (_activeStatus != -1) {
        const element = thumbRef.value;
        if (element != null && element.ownerDocument.activeElement === pointerStartFocus)
          focusThumb();
        const newValue = calculateValue(clientX);
        if (newValue != currentValue.value)
          renderVisuals(newValue);
      }
      const value = currentValue.value;
      const changed = _activeStatus != -1 && lastValue !== value;
      resetInteractionState();
      if (previousValue != value || changed)
        emitModelValue(value, changed);
      if (changed)
        emit2("change", new UniSliderChangeEvent(value));
    }
    function handlePointerMove(e) {
      if (e.pointerId != activePointerId || props2.disabled == true) {
        return;
      }
      if (e.pointerType == "mouse" && (e.buttons & 1) == 0) {
        finishPointerInteraction(e.clientX);
        return;
      }
      if (_activeStatus == 0) {
        const deltaX = Math.abs(e.clientX - touchStartX);
        const deltaY = Math.abs(e.clientY - touchStartY);
        if (deltaX <= TOUCH_THRESHOLD && deltaY <= TOUCH_THRESHOLD)
          return;
        _activeStatus = deltaX > deltaY ? 1 : -1;
      }
      if (_activeStatus != 1)
        return;
      if (e.cancelable) {
        e.preventDefault();
      }
      e.stopPropagation();
      pointerClientX = e.clientX;
      if (ticking == false) {
        ticking = true;
        const pointerId = activePointerId;
        const frameId = requestAnimationFrame(() => {
          if (rafId != frameId)
            return;
          rafId = 0;
          ticking = false;
          if (activePointerId != pointerId || props2.disabled)
            return;
          const newValue = calculateValue(pointerClientX);
          if (newValue === currentValue.value)
            return;
          const value = updateModelValue(newValue, false);
          emit2("changing", new UniSliderChangeEvent(value));
        });
        rafId = frameId;
      }
    }
    function handlePointerUp(e) {
      if (e.pointerId != activePointerId || e.button != 0) {
        return;
      }
      e.stopPropagation();
      finishPointerInteraction(e.clientX);
    }
    function handlePointerCancel(e) {
      if (e.pointerId == activePointerId) {
        e.stopPropagation();
        resetInteractionState();
      }
    }
    const pressedSliderKeys = /* @__PURE__ */ new Set();
    function handleWindowBlur() {
      pressedSliderKeys.clear();
      resetInteractionState();
    }
    function handleResize() {
      trackTravelWidth = 0;
      trackLeft = 0;
      renderVisuals(currentValue.value);
    }
    renderVisuals(currentValue.value);
    watch(() => props2.modelValue, (value) => {
      lastModelValue = value ?? props2.value;
    });
    watch(() => props2.value, (value) => {
      lastValueModel = value;
    });
    watch(propValue, (newValue) => {
      if (isDragging.value) {
        hasPendingValue = true;
        return;
      }
      hasPendingValue = false;
      renderVisuals(newValue);
    });
    watch(isDragging, (dragging) => {
      if (!dragging && hasPendingValue) {
        hasPendingValue = false;
        renderVisuals(propValue.value);
      }
    });
    onMounted(() => {
      nextTick(() => {
        watch([
          () => props2.min,
          () => props2.max
        ], () => {
          renderVisuals(currentValue.value);
        });
        watch(() => {
          return props2.step;
        }, () => {
          renderVisuals(currentValue.value);
        });
        watch(() => props2.showValue, () => {
          nextTick(() => setTimeout(handleResize, 10));
        });
        watch(() => props2.disabled, (disabled) => {
          if (disabled) {
            resetInteractionState();
            const element = thumbRef.value;
            if (element != null && element.ownerDocument.activeElement === element)
              element.blur();
          }
        });
      });
      const formCtx = inject(FORM_KEY, null);
      if (formCtx != null && props2.name.length > 0) {
        formCtx.registerField({
          name: props2.name,
          getValue: () => currentValue.value,
          reset: () => {
            updateModelValue(initialValue);
          }
        });
      }
      window.addEventListener("resize", handleResize);
    });
    onUnmounted(() => {
      const formCtx = inject(FORM_KEY, null);
      if (formCtx != null && props2.name.length > 0) {
        formCtx.unregisterField(props2.name);
      }
      resetInteractionState();
    });
    onBeforeUnmount(() => {
      resetInteractionState();
      window.removeEventListener("resize", handleResize);
    });
    __expose({
      renderVisuals,
      getCurrentValue: () => currentValue.value
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "uni-slider"
      }, _attrs))}><div uni-view class="${ssrRenderClass([{ "uni-slider-track-disabled": props2.disabled }, "uni-slider-track"])}"><div uni-view class="${ssrRenderClass([props2.trackClass, "uni-slider-track-bg"])}"><div uni-view class="${ssrRenderClass([[props2.disabled ? "uni-slider-track-fill-disabled" : "", props2.trackActiveClass], "uni-slider-track-fill"])}" style="${ssrRenderStyle({ transform: `scaleX(${unref(trackActiveScaleX)})` })}"></div></div><div uni-view class="uni-slider-handle-wrapper" style="${ssrRenderStyle([{ "overflow": "visible", "align-self": "flex-start", "z-index": "2" }, { width: "100%", transform: `translateX(${unref(thumbTranslateX)}%)` }])}"><div uni-view${ssrRenderAttr("tabindex", props2.disabled ? -1 : 0)} role="slider"${ssrRenderAttr("aria-disabled", props2.disabled)} aria-orientation="horizontal"${ssrRenderAttr("aria-valuenow", unref(currentValue))}${ssrRenderAttr("aria-valuemin", Number.isFinite(props2.min) ? props2.min : 0)}${ssrRenderAttr("aria-valuemax", unref(effectiveMax))} class="${ssrRenderClass([props2.thumbClass, "uni-slider-handle"])}" style="${ssrRenderStyle({ transform: `translateX(-${unref(thumbTranslateX)}%)` })}"></div></div></div>`);
      if (props2.showValue) {
        _push(`<span uni-text flatten class="${ssrRenderClass([props2.valueClass, "uni-slider-value"])}">${ssrInterpolate(unref(currentValue), true)}</span>`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$6 = _sfc_main$6.setup;
_sfc_main$6.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/slider/slider.vue");
  return _sfc_setup$6 ? _sfc_setup$6(props2, ctx) : void 0;
};
const _sfc_main$5 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "sticky-header",
    rootElement: {
      class: UniStickyHeaderElement
    }
  },
  __name: "sticky-header",
  __ssrInlineRender: true,
  __vapor: true,
  setup(__props) {
    const element = ref(null);
    const { section, updateHeaderSize } = inject("__uni_recycle_section");
    const observer = new UniResizeObserver((entries2) => {
      if (element.value && element.value.isConnected) {
        updateHeaderSize(getObservedBorderBoxHeight(entries2[entries2.length - 1]));
      }
    });
    onMounted(() => {
      section.headerElement = element.value;
      updateHeaderSize(element.value.getBoundingClientRect().height);
      observer.observe(element.value);
    });
    onBeforeUnmount(() => {
      observer.disconnect();
      section.headerElement = null;
      updateHeaderSize(0);
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "element",
        ref: element,
        class: "uni-sticky-header",
        style: { "position": "sticky", "top": "0", "width": "100%", "z-index": "1" }
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div>`);
    };
  }
});
const _sfc_setup$5 = _sfc_main$5.setup;
_sfc_main$5.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-list-view/components/sticky-header/sticky-header.vue");
  return _sfc_setup$5 ? _sfc_setup$5(props2, ctx) : void 0;
};
const _sfc_main$4 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "sticky-section",
    rootElement: {
      class: UniStickySectionElement
    }
  },
  __name: "sticky-section",
  __ssrInlineRender: true,
  props: {
    preload: { type: Boolean, default: false }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const instance = getCurrentInstance();
    const sectionId = instance.uid;
    const listView = inject("__uni_recycle_list");
    const element = ref(null);
    const placeholderElement = ref(null);
    const renderRange = ref([0, 0]);
    const store = new RecycleListItemDataStore();
    const idKeyMap = /* @__PURE__ */ new Map();
    let keys = [];
    let listIds = [];
    let hasSyncedDefaultItemSize = false;
    const section = {
      element: null,
      headerElement: null,
      headerSize: 0,
      placeholderSize: 0,
      offsetTop: 0,
      resolveKeyById: (id) => idKeyMap.get(id),
      getItemOffset,
      onScrollContextUpdate,
      applyDefaultItemSize
    };
    listView.sectionMap.set(sectionId, section);
    provide("__uni_recycle_view_instance", instance);
    provide("__uni_recycle_section_id", sectionId);
    provide("__uni_recycle_section", { section, updateHeaderSize });
    provide("__uni_recycle_container", {
      store,
      updateItemSize,
      getItemOffset
    });
    function updateIdKeyMap() {
      if (listIds.length !== keys.length)
        return;
      idKeyMap.clear();
      listIds.forEach((id, index2) => {
        if (id && keys[index2])
          idKeyMap.set(id, keys[index2]);
      });
    }
    function updateList(newList) {
      keys = newList;
      store.updateKeyList(newList);
      updateIdKeyMap();
      updatePlaceholderSize();
    }
    function updateListIds(ids) {
      listIds = ids;
      updateIdKeyMap();
      listView.queueLayout();
    }
    function updateRenderInfo(start, length) {
      store.updateItemOffset(section.headerSize);
      if (renderRange.value[0] !== start || renderRange.value[1] !== length) {
        renderRange.value = [start, length];
      }
    }
    function updatePlaceholderSize() {
      section.placeholderSize = section.headerSize + store.contentSize;
      if (placeholderElement.value)
        placeholderElement.value.style.height = `${store.contentSize}px`;
      listView.queueLayout();
    }
    function updateHeaderSize(height) {
      if (section.headerSize === height)
        return;
      section.headerSize = height;
      updatePlaceholderSize();
    }
    function applyDefaultItemSize(height) {
      hasSyncedDefaultItemSize = true;
      store.defaultItemSize = height;
      store.rebuildItemOffsetsFrom(0);
      updatePlaceholderSize();
    }
    function updateItemSize(key, height) {
      const item = store.keyItemMap.get(key);
      if (!item || item.size === height)
        return;
      const wasUnknown = item.size < 0;
      item.size = height;
      if (!hasSyncedDefaultItemSize && wasUnknown && height > 0) {
        listView.syncDefaultItemSize(height);
      } else {
        store.rebuildItemOffsetsFrom(item.index + 1);
        updatePlaceholderSize();
      }
    }
    function getItemOffset(key) {
      const item = store.keyItemMap.get(key);
      return item ? item.offset + section.headerSize : -1;
    }
    function onScrollContextUpdate(context) {
      if (!section.element || context.containerSize === 0)
        return;
      const top = context.headerSize + section.offsetTop;
      const bottom = top + section.placeholderSize;
      if (!keys.length || !props2.preload && (bottom < context.renderStartOffset || top > context.renderEndOffset)) {
        updateRenderInfo(0, 0);
        return;
      }
      let min = Math.max(0, context.renderStartOffset - top - section.headerSize);
      let max = Math.max(0, context.renderEndOffset - top - section.headerSize);
      if (props2.preload) {
        const contentHeight = store.contentSize;
        min = Math.min(min, contentHeight);
        max = Math.min(max, contentHeight);
        let remaining = Math.min(contentHeight, context.containerSize) - (max - min);
        if (remaining > 0) {
          const prepend = Math.min(remaining, min);
          min -= prepend;
          remaining -= prepend;
          max = Math.min(contentHeight, max + remaining);
        }
      }
      if (max <= min)
        updateRenderInfo(0, 0);
      else
        updateRenderInfo(...store.getRenderRange(min, max));
    }
    onMounted(() => {
      section.element = element.value;
      updatePlaceholderSize();
    });
    watch(
      () => props2.preload,
      () => listView.queueLayout()
    );
    onBeforeUnmount(() => {
      listView.sectionMap.delete(sectionId);
      store.itemInstanceMap.clear();
      listView.queueLayout();
    });
    __expose({ renderRange, updateList, updateListIds, updateRenderInfo });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "element",
        ref: element,
        class: "uni-sticky-section",
        style: { "position": "relative", "overflow": "visible" }
      }, _attrs))}>`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`<div uni-view style="width:1px;flex-shrink:0;"></div></div>`);
    };
  }
});
const _sfc_setup$4 = _sfc_main$4.setup;
_sfc_main$4.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-list-view/components/sticky-section/sticky-section.vue");
  return _sfc_setup$4 ? _sfc_setup$4(props2, ctx) : void 0;
};
class UniSwiperChangeEvent extends UniCustomEvent$1 {
  constructor(current, source, currentItemId) {
    const detail = { current, source };
    if (currentItemId != null) {
      detail.currentItemId = currentItemId;
    }
    super("change", { detail });
  }
}
class UniSwiperTransitionEvent extends UniCustomEvent$1 {
  constructor(dx, dy) {
    super("transition", { detail: { dx, dy } });
  }
}
class UniSwiperAnimationFinishEvent extends UniCustomEvent$1 {
  constructor(current, source, currentItemId) {
    const detail = { current, source };
    if (currentItemId != null) {
      detail.currentItemId = currentItemId;
    }
    super("animationfinish", { detail });
  }
}
function parsePxRpx(margin) {
  if (margin.length == 0) {
    return 0;
  }
  if (margin.endsWith("px")) {
    return parseFloat(margin);
  }
  if (margin.endsWith("rpx")) {
    return parseFloat(margin) * (750 / uni.getWindowInfo().windowWidth);
  }
  return 0;
}
class UniSwiperElement extends UniViewElement {
}
const _sfc_main$3 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "swiper",
    rootElement: {
      class: UniSwiperElement
    },
    externalClasses: ["indicator-class", "indicator-active-class"]
  },
  __name: "swiper",
  __ssrInlineRender: true,
  props: {
    vertical: { type: [Boolean, String], default: false },
    current: { type: Number },
    circular: { type: [Boolean, String], default: false },
    autoplay: { type: [Boolean, String], default: false },
    interval: { default: 3e3, type: Number },
    duration: { default: 500, type: Number },
    easingFunction: { default: "default", type: String },
    previousMargin: { default: "0px", type: String },
    nextMargin: { default: "0px", type: String },
    disableTouch: { type: [Boolean, String], default: false },
    disableBounce: { type: [Boolean, String], default: false },
    indicatorDots: { type: [Boolean, String], default: false },
    indicatorClass: { default: "", type: null },
    indicatorActiveClass: { default: "", type: null },
    indicatorStyle: { default: "", type: String },
    indicatorActiveStyle: { default: "", type: String },
    autoHeight: { type: [Boolean, String], default: false },
    currentItemId: { type: String }
  },
  emits: ["change", "transition", "animationfinish"],
  __vapor: true,
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    const emit2 = __emit;
    const wrapper = ref(null);
    const currentIndex = ref(0);
    const sliderCount = ref(0);
    const animating = ref(false);
    const autoPlayTimer = ref(0);
    let resizeObserver = null;
    let observedContent = null;
    let intersectionObserver = null;
    let swiperVisible = true;
    const swiperInstance = getCurrentInstance();
    let translate_value = 0;
    let dragging = false, prevMargin = parsePxRpx(props2.previousMargin), nextMargin = parsePxRpx(props2.nextMargin), sliderItemSize = 0, firstSliderPosition = "start", lastSliderPosition = "end", initHasFixedHeight = false, initd = false, animationFrameId = 0, animationStartTranslate = 0, animationTargetTranslate = 0, lastAnimationTranslate = 0, animationStartTime = 0, animationSource = "", sequenceStartTranslate = 0, needInitAfterAnimate = false, lastSliderCount = 0, lastSliderItemSize = 0, destroyFlag = false;
    const slots = useSlots();
    const hasCustomIndicator = computed(() => {
      return slots["indicator"] != null;
    });
    function updateContainerTransform() {
      if (destroyFlag)
        return;
      if (swiperContainer == null)
        return;
      const offset = translate_value + prevMargin;
      if (props2.vertical) {
        swiperContainer.style.setProperty("transform", `translateY(${offset}px)`);
      } else {
        swiperContainer.style.setProperty("transform", `translateX(${offset}px)`);
      }
    }
    function setItemTransform(item, offset) {
      if (destroyFlag)
        return;
      if (props2.vertical) {
        item.style.setProperty("transform", `translateY(${offset}px)`);
      } else {
        item.style.setProperty("transform", `translateX(${offset}px)`);
      }
    }
    function updateItemPositions() {
      if (sliders == null)
        return;
      for (let i = 0; i < sliders.length; i++) {
        const item = sliders[i];
        const baseOffset = i * sliderItemSize;
        setItemTransform(item, baseOffset);
      }
      firstSliderPosition = "start";
      lastSliderPosition = "end";
    }
    const isMarginAndMultipleSliders = computed(() => {
      return (prevMargin > 0 || nextMargin > 0) && sliderCount.value > 2;
    });
    let sliders = null;
    let swiperContainer = null;
    const getSliders = () => {
      const wrapperEl = wrapper.value;
      if (wrapperEl == null)
        return null;
      const container = wrapperEl.querySelector(".uni-swiper-container");
      if (container == null)
        return null;
      swiperContainer = container;
      const sliders2 = container.children;
      if (sliders2 == null || sliders2.length == 0)
        return null;
      return sliders2;
    };
    const mergeStyle = (isActive) => {
      let style = props2.indicatorStyle;
      if (isActive && props2.indicatorActiveStyle.length > 0) {
        style = style.length > 0 ? style + "; " + props2.indicatorActiveStyle : props2.indicatorActiveStyle;
      }
      return style;
    };
    function stopAnimationFrame() {
      if (animationFrameId > 0) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    }
    function getEasingProgress(progress) {
      if (props2.easingFunction === "linear") {
        return progress;
      }
      return 1 - Math.pow(1 - progress, 2);
    }
    function dispatchTransitionEvent(offset) {
      const accumulatedDx = props2.vertical ? 0 : -offset;
      const accumulatedDy = props2.vertical ? -offset : 0;
      emit2("transition", new UniSwiperTransitionEvent(accumulatedDx, accumulatedDy));
    }
    function getInterruptedTranslate() {
      if (!isSupportCircular()) {
        return lastAnimationTranslate;
      }
      const stableMinTranslate = -(sliderCount.value - 1) * sliderItemSize;
      if (lastAnimationTranslate <= 0 && lastAnimationTranslate >= stableMinTranslate) {
        return lastAnimationTranslate;
      }
      return -(currentIndex.value * sliderItemSize);
    }
    function animateSlide() {
      if (destroyFlag) {
        animating.value = false;
        stopAnimationFrame();
        return;
      }
      if (!animating.value) {
        stopAnimationFrame();
        return;
      }
      const now = Date.now();
      const elapsed = now - animationStartTime;
      let timeProgress = elapsed / props2.duration;
      if (timeProgress >= 1) {
        timeProgress = 1;
        translate_value = animationTargetTranslate;
        lastAnimationTranslate = animationTargetTranslate;
        updateContainerTransform();
        dispatchTransitionEvent(animationTargetTranslate - sequenceStartTranslate);
        emit2("animationfinish", new UniSwiperAnimationFinishEvent(currentIndex.value, animationSource, getItemIdByIndex(currentIndex.value)));
        animating.value = false;
        stopAnimationFrame();
        resetSlidersPosition();
        if (needInitAfterAnimate) {
          init();
        }
        nextTick(() => {
          if (initd && !destroyFlag) {
            init();
          }
        });
        sequenceStartTranslate = translate_value;
        animationSource = "";
        return;
      }
      const easedProgress = getEasingProgress(timeProgress);
      const currentAnimationTranslate = animationStartTranslate + (animationTargetTranslate - animationStartTranslate) * easedProgress;
      translate_value = currentAnimationTranslate;
      lastAnimationTranslate = currentAnimationTranslate;
      updateContainerTransform();
      const totalTranslateChange = currentAnimationTranslate - sequenceStartTranslate;
      dispatchTransitionEvent(totalTranslateChange);
      animationFrameId = requestAnimationFrame(animateSlide);
    }
    function isStartToEndSlide(targetIndex, direction2) {
      return currentIndex.value == 0 && targetIndex == sliderCount.value - 1 && direction2 == -1;
    }
    function isEndToStartSlide(targetIndex, direction2) {
      return currentIndex.value == sliderCount.value - 1 && targetIndex == 0 && direction2 == 1;
    }
    function isSupportCircular() {
      return props2.circular && (sliderCount.value > 2 || sliderCount.value == 2 && prevMargin == 0 && nextMargin == 0);
    }
    let resetSlidersPosition = () => {
    };
    function adjustSliderPositionWhenNoMargin(targetIndex, direction2) {
      if (!isSupportCircular())
        return;
      if (sliders == null)
        return;
      const totalSize = sliderCount.value * sliderItemSize;
      if (totalSize == 0)
        return;
      const currentTranslate = translate_value;
      const rightBound = -(sliderCount.value - 1) * sliderItemSize;
      const leftBound = 0;
      const visualIndex = Math.round(-currentTranslate / sliderItemSize);
      let needItem0AtEnd = false;
      if (currentTranslate < rightBound) {
        needItem0AtEnd = true;
      } else if (isEndToStartSlide(targetIndex, direction2)) {
        needItem0AtEnd = true;
      } else if (visualIndex == sliderCount.value - 1 && targetIndex == 0 && direction2 == 1) {
        needItem0AtEnd = true;
      }
      let needItemLastAtStart = false;
      if (currentTranslate > leftBound) {
        needItemLastAtStart = true;
      } else if (isStartToEndSlide(targetIndex, direction2)) {
        needItemLastAtStart = true;
      } else if (visualIndex == 0 && targetIndex == sliderCount.value - 1 && direction2 == -1) {
        needItemLastAtStart = true;
      }
      if (needItem0AtEnd) {
        if (firstSliderPosition != "end") {
          const firstSlider = sliders[0];
          if (firstSlider != null) {
            setItemTransform(firstSlider, totalSize);
          }
          firstSliderPosition = "end";
        }
      } else {
        if (firstSliderPosition == "end") {
          const firstSlider = sliders[0];
          if (firstSlider != null) {
            setItemTransform(firstSlider, 0);
          }
          firstSliderPosition = "start";
        }
      }
      if (needItemLastAtStart) {
        if (lastSliderPosition != "start") {
          const lastSlider = sliders[sliders.length - 1];
          if (lastSlider != null) {
            setItemTransform(lastSlider, -sliderItemSize);
          }
          lastSliderPosition = "start";
        }
      } else {
        if (lastSliderPosition == "start") {
          const lastSlider = sliders[sliders.length - 1];
          if (lastSlider != null) {
            setItemTransform(lastSlider, (sliders.length - 1) * sliderItemSize);
          }
          lastSliderPosition = "end";
        }
      }
    }
    function adjustSliderPositionWhenHasMargin(targetIndex, direction2) {
      if (!isSupportCircular())
        return;
      if (sliders == null)
        return;
      const totalSize = sliderCount.value * sliderItemSize;
      if (totalSize == 0)
        return;
      const currentTranslate = translate_value;
      const visualIndex = Math.round(-currentTranslate / sliderItemSize);
      const rightBound = -(sliderCount.value - 1) * sliderItemSize;
      const leftBound = 0;
      let needItem0AtEnd = false;
      if (currentTranslate < rightBound) {
        needItem0AtEnd = true;
      } else if (targetIndex != null && isEndToStartSlide(targetIndex, direction2)) {
        needItem0AtEnd = true;
      } else if (visualIndex == sliderCount.value - 1 && targetIndex == 0 && direction2 == 1) {
        needItem0AtEnd = true;
      } else if (direction2 == null && targetIndex == sliderCount.value - 1) {
        needItem0AtEnd = true;
      }
      let needItemLastAtStart = false;
      if (currentTranslate > leftBound) {
        needItemLastAtStart = true;
      } else if (targetIndex != null && isStartToEndSlide(targetIndex, direction2)) {
        needItemLastAtStart = true;
      } else if (visualIndex == 0 && targetIndex == sliderCount.value - 1 && direction2 == -1) {
        needItemLastAtStart = true;
      } else if (direction2 == null && targetIndex == 0) {
        needItemLastAtStart = true;
      }
      if (needItem0AtEnd) {
        if (firstSliderPosition != "end") {
          const firstSlider = sliders[0];
          if (firstSlider != null) {
            setItemTransform(firstSlider, totalSize);
          }
          firstSliderPosition = "end";
        }
      } else {
        if (firstSliderPosition == "end") {
          const firstSlider = sliders[0];
          if (firstSlider != null) {
            setItemTransform(firstSlider, 0);
          }
          firstSliderPosition = "start";
        }
      }
      if (needItemLastAtStart) {
        if (lastSliderPosition != "start") {
          const lastSlider = sliders[sliders.length - 1];
          if (lastSlider != null) {
            setItemTransform(lastSlider, -sliderItemSize);
          }
          lastSliderPosition = "start";
        }
      } else {
        if (lastSliderPosition == "start") {
          const lastSlider = sliders[sliders.length - 1];
          if (lastSlider != null) {
            setItemTransform(lastSlider, (sliders.length - 1) * sliderItemSize);
          }
          lastSliderPosition = "end";
        }
      }
    }
    function adjustSliderPosition(targetIndex, direction2) {
      if (!isSupportCircular())
        return;
      if (sliders == null)
        return;
      if (isMarginAndMultipleSliders.value) {
        adjustSliderPositionWhenHasMargin(targetIndex, direction2);
      } else {
        adjustSliderPositionWhenNoMargin(targetIndex, direction2);
      }
    }
    function resetSlidersPositionWhenHasMargin() {
      if (!isSupportCircular())
        return;
      if (sliders == null)
        return;
      if (currentIndex.value == 0) {
        if (firstSliderPosition != "start") {
          translate_value = 0;
          updateContainerTransform();
          if (sliders[0] != null) {
            setItemTransform(sliders[0], 0);
          }
          firstSliderPosition = "start";
        }
        if (lastSliderPosition != "end") {
          if (sliders[sliders.length - 1] != null) {
            setItemTransform(sliders[sliders.length - 1], (sliders.length - 1) * sliderItemSize);
          }
          lastSliderPosition = "end";
        }
        adjustSliderPosition(currentIndex.value, null);
        return;
      }
      if (currentIndex.value == sliderCount.value - 1) {
        if (firstSliderPosition != "start") {
          if (sliders[0] != null) {
            setItemTransform(sliders[0], 0);
          }
          firstSliderPosition = "start";
        }
        if (lastSliderPosition != "end") {
          if (sliders[sliders.length - 1] != null) {
            setItemTransform(sliders[sliders.length - 1], (sliders.length - 1) * sliderItemSize);
          }
          lastSliderPosition = "end";
        }
        translate_value = -(sliderCount.value - 1) * sliderItemSize;
        updateContainerTransform();
        adjustSliderPosition(currentIndex.value, null);
        return;
      }
      if (lastSliderPosition != "end" && firstSliderPosition != "start") {
        adjustSliderPosition(currentIndex.value, null);
      }
    }
    function resetSlidersPositionWhenNoMargin() {
      if (!isSupportCircular())
        return;
      const totalSize = sliderCount.value * sliderItemSize;
      if (totalSize == 0)
        return;
      if (translate_value <= -totalSize + 1) {
        translate_value += totalSize;
        updateContainerTransform();
        updateItemPositions();
        firstSliderPosition = "start";
        lastSliderPosition = "end";
      } else if (translate_value >= 1) {
        translate_value -= totalSize;
        updateContainerTransform();
        updateItemPositions();
        firstSliderPosition = "start";
        lastSliderPosition = "end";
      }
    }
    resetSlidersPosition = () => {
      if (sliders == null)
        return;
      if (isMarginAndMultipleSliders.value) {
        resetSlidersPositionWhenHasMargin();
      } else {
        resetSlidersPositionWhenNoMargin();
      }
    };
    function getItemIdByIndex(index2) {
      var _a;
      if (sliders == null)
        return null;
      return (_a = sliders[index2]) == null ? void 0 : _a.itemId;
    }
    function slideTo(targetIndex, source, direction2) {
      if (destroyFlag)
        return;
      if (targetIndex < 0 || targetIndex >= sliderCount.value)
        return;
      if (animating.value || dragging) {
        animating.value = false;
        stopAnimationFrame();
        dragging = false;
        if (isSupportCircular()) {
          updateItemPositions();
          firstSliderPosition = "start";
          lastSliderPosition = "end";
        }
        translate_value = getInterruptedTranslate();
        updateContainerTransform();
      }
      stopAnimationFrame();
      const oldTranslate = translate_value;
      adjustSliderPosition(targetIndex, direction2);
      const translateDelta = translate_value - oldTranslate;
      sequenceStartTranslate += translateDelta;
      animationStartTranslate = translate_value;
      lastAnimationTranslate = animationStartTranslate;
      animationStartTime = Date.now();
      animationSource = source;
      if (props2.circular && isStartToEndSlide(targetIndex, direction2)) {
        animationTargetTranslate = 1 * sliderItemSize;
      } else if (props2.circular && isEndToStartSlide(targetIndex, direction2)) {
        animationTargetTranslate = sliderCount.value * sliderItemSize * -1;
      } else {
        animationTargetTranslate = targetIndex * sliderItemSize * -1;
      }
      if (targetIndex != currentIndex.value) {
        currentIndex.value = targetIndex;
        emit2("change", new UniSwiperChangeEvent(targetIndex, source, getItemIdByIndex(targetIndex)));
      }
      animating.value = true;
      animationFrameId = requestAnimationFrame(animateSlide);
    }
    function startAutoPlay() {
      if (!props2.autoplay || sliderCount.value <= 1)
        return;
      if (!swiperVisible)
        return;
      stopAutoPlay();
      autoPlayTimer.value = setInterval(() => {
        if (destroyFlag) {
          stopAutoPlay();
          return;
        }
        const next = currentIndex.value == sliderCount.value - 1 ? 0 : currentIndex.value + 1;
        slideTo(next, "autoplay", 1);
      }, props2.interval);
    }
    function stopAutoPlay() {
      if (autoPlayTimer.value > 0) {
        clearInterval(autoPlayTimer.value);
        autoPlayTimer.value = 0;
      }
    }
    function setupIntersectionObserver() {
      if (intersectionObserver != null)
        return;
      if (swiperInstance == null || swiperInstance.proxy == null)
        return;
      intersectionObserver = uni.createIntersectionObserver(swiperInstance.proxy, { thresholds: [0] });
      intersectionObserver.relativeToViewport().observe(".uni-swiper-wrapper", (res) => {
        const visible = res.intersectionRatio > 0;
        if (visible == swiperVisible)
          return;
        swiperVisible = visible;
        if (visible) {
          startAutoPlay();
        } else {
          stopAutoPlay();
        }
      });
    }
    function destroyIntersectionObserver() {
      if (intersectionObserver != null) {
        intersectionObserver.disconnect();
        intersectionObserver = null;
      }
    }
    function observeContent(content) {
      if (content == observedContent)
        return;
      if (observedContent != null)
        resizeObserver == null ? void 0 : resizeObserver.unobserve(observedContent);
      observedContent = content;
      if (content != null)
        resizeObserver == null ? void 0 : resizeObserver.observe(content);
    }
    function syncContentHeight(content) {
      const el = wrapper.value;
      if (el == null)
        return;
      const height = `${content.offsetHeight}px`;
      if (el.style.getPropertyValue("height") != height) {
        el.style.setProperty("height", height);
      }
    }
    function updateWrapperHeight(index2) {
      var _a;
      if (destroyFlag || !props2.autoHeight)
        return;
      const content = ((_a = sliders == null ? void 0 : sliders[index2]) == null ? void 0 : _a.querySelector(".uni-swiper-item-content")) ?? null;
      observeContent(content);
      if (content != null)
        syncContentHeight(content);
    }
    function initSliders() {
      sliders = getSliders();
      sliderCount.value = sliders ? sliders.length : 0;
    }
    function updateMinTranslate() {
      -(sliderCount.value - 1) * sliderItemSize;
    }
    function getSlideDirection(targetIndex) {
      const count = sliderCount.value;
      const current = currentIndex.value;
      if (count <= 1 || targetIndex == current) {
        return 1;
      }
      if (!props2.circular) {
        return targetIndex > current ? 1 : -1;
      }
      const forward = (targetIndex - current + count) % count;
      const backward = (current - targetIndex + count) % count;
      return forward <= backward ? 1 : -1;
    }
    function calculateSliderContainerSize() {
      const wrapperEl = wrapper.value;
      let containerWidth = wrapperEl.offsetWidth;
      let containerHeight = wrapperEl.offsetHeight;
      if (containerWidth <= 0 || containerHeight <= 0) {
        const rect = wrapperEl.getBoundingClientRect();
        if (containerWidth <= 0 && rect.width > 0) {
          containerWidth = rect.width;
        }
        if (containerHeight <= 0 && rect.height > 0) {
          containerHeight = rect.height;
        }
      }
      if (containerWidth <= 0) {
        const wrapperWidth = wrapperEl.style.getPropertyValue("width");
        if (wrapperWidth.endsWith("px") || wrapperWidth.endsWith("rpx")) {
          const parsedWidth = parsePxRpx(wrapperWidth);
          if (parsedWidth > 0) {
            containerWidth = parsedWidth;
          }
        }
      }
      if (containerHeight <= 0) {
        const wrapperHeight = wrapperEl.style.getPropertyValue("height");
        if (wrapperHeight.endsWith("px") || wrapperHeight.endsWith("rpx")) {
          const parsedHeight = parsePxRpx(wrapperHeight);
          if (parsedHeight > 0) {
            containerHeight = parsedHeight;
          }
        }
      }
      return {
        containerWidth,
        containerHeight
      };
    }
    function calculateSliderItemSize(hasFixedHeight, containerWidth, containerHeight) {
      if (props2.vertical) {
        if (hasFixedHeight && containerHeight > 0) {
          sliderItemSize = containerHeight - prevMargin - nextMargin;
        } else {
          sliderItemSize = 0;
        }
      } else {
        sliderItemSize = containerWidth - prevMargin - nextMargin;
        if (sliderItemSize <= 0) {
          sliderItemSize = containerWidth;
        }
      }
      if (sliderItemSize < 0) {
        sliderItemSize = 0;
      }
    }
    function updateContainerSize(containerWidth, containerHeight, hasFixedHeight) {
      if (sliders == null)
        return;
      const container = wrapper.value.querySelector(".uni-swiper-container");
      if (props2.vertical) {
        if (containerWidth > 0) {
          container.style.setProperty("width", containerWidth + "px");
        }
        if (sliderItemSize > 0) {
          const totalSize = sliderItemSize * sliders.length;
          container.style.setProperty("height", totalSize + "px");
        }
      } else {
        const totalSize = sliderItemSize * sliders.length;
        container.style.setProperty("width", totalSize + "px");
        if (hasFixedHeight) {
          container.style.setProperty("height", "100%");
        }
      }
    }
    function updateSlidersSize(containerWidth, sliderItemSize2, hasFixedHeight) {
      let sliderWidth = "", sliderHeight = "";
      if (props2.vertical) {
        if (containerWidth > 0) {
          sliderWidth = containerWidth + "px";
        }
        if (sliderItemSize2 > 0) {
          sliderHeight = sliderItemSize2 + "px";
        }
      } else {
        if (sliderItemSize2 > 0) {
          sliderWidth = sliderItemSize2 + "px";
        } else if (containerWidth > 0) {
          sliderWidth = containerWidth + "px";
        }
        if (hasFixedHeight) {
          sliderHeight = "100%";
        }
      }
      if (sliders == null)
        return;
      for (let i = 0; i < sliders.length; i++) {
        const item = sliders[i];
        if (sliderWidth.length > 0) {
          item.style.setProperty("width", sliderWidth);
        }
        if (sliderHeight.length > 0) {
          item.style.setProperty("height", sliderHeight);
        }
        item.style.removeProperty("visibility");
      }
      const savedFirstPos = firstSliderPosition;
      const savedLastPos = lastSliderPosition;
      updateItemPositions();
      if (isSupportCircular() && sliderCount.value > 0) {
        if (savedFirstPos == "end") {
          const firstSlider = sliders[0];
          const totalSize = sliderCount.value * sliderItemSize2;
          setItemTransform(firstSlider, totalSize);
          firstSliderPosition = "end";
        }
        if (savedLastPos == "start") {
          const lastSlider = sliders[sliders.length - 1];
          setItemTransform(lastSlider, -sliderItemSize2);
          lastSliderPosition = "start";
        }
      }
    }
    function updateWrapperOverflow() {
      if (prevMargin > 0 || nextMargin > 0) {
        if (props2.vertical) {
          wrapper.value.style.setProperty("overflow-x", "hidden");
          wrapper.value.style.setProperty("overflow-y", "visible");
        } else {
          wrapper.value.style.setProperty("overflow-x", "visible");
          wrapper.value.style.setProperty("overflow-y", "hidden");
        }
      }
    }
    function init() {
      stopAutoPlay();
      needInitAfterAnimate = false;
      if (wrapper == null || destroyFlag)
        return;
      let { containerWidth, containerHeight } = calculateSliderContainerSize();
      const isFirstInit = !initd;
      if (isFirstInit) {
        initd = true;
      }
      initHasFixedHeight = containerHeight > 0;
      initSliders();
      if (sliders == null) {
        observeContent(null);
        return;
      }
      calculateSliderItemSize(initHasFixedHeight, containerWidth, containerHeight);
      updateContainerSize(containerWidth, containerHeight, initHasFixedHeight);
      updateSlidersSize(containerWidth, sliderItemSize, initHasFixedHeight);
      updateWrapperOverflow();
      const sliderStructureChanged = sliderCount.value != lastSliderCount || sliderItemSize != lastSliderItemSize;
      lastSliderCount = sliderCount.value;
      lastSliderItemSize = sliderItemSize;
      if (isFirstInit) {
        if (props2.current != void 0) {
          currentIndex.value = props2.current > 0 && props2.current < sliderCount.value ? props2.current : 0;
        } else if (props2.currentItemId != void 0) {
          const targetIndex = getItemIndexByItemId(props2.currentItemId);
          if (targetIndex != null) {
            currentIndex.value = targetIndex;
          }
        }
      } else {
        if (currentIndex.value >= sliderCount.value) {
          currentIndex.value = sliderCount.value - 1;
        }
      }
      if (animating.value || dragging) {
        if (sliderStructureChanged) {
          animating.value = false;
          stopAnimationFrame();
          dragging = false;
          updateItemPositions();
          firstSliderPosition = "start";
          lastSliderPosition = "end";
          if (currentIndex.value >= sliderCount.value) {
            currentIndex.value = Math.max(sliderCount.value - 1, 0);
          }
          translate_value = -(currentIndex.value * sliderItemSize);
          updateContainerTransform();
          sequenceStartTranslate = translate_value;
          animationSource = "";
          needInitAfterAnimate = false;
          updateMinTranslate();
          updateWrapperHeight(currentIndex.value);
        } else {
          needInitAfterAnimate = true;
          updateMinTranslate();
          updateWrapperHeight(currentIndex.value);
          return;
        }
      }
      if (currentIndex.value != 0) {
        translate_value = -(currentIndex.value * sliderItemSize);
      } else {
        translate_value = 0;
      }
      updateContainerTransform();
      adjustSliderPosition(currentIndex.value, null);
      sequenceStartTranslate = translate_value;
      updateMinTranslate();
      updateWrapperHeight(currentIndex.value);
      startAutoPlay();
    }
    let capturedPointerId = -1;
    let capturedPointerTarget = null;
    function releaseCapturedPointer() {
      const target = capturedPointerTarget;
      const pointerId = capturedPointerId;
      capturedPointerTarget = null;
      capturedPointerId = -1;
      if (target == null || pointerId < 0)
        return;
      try {
        if (typeof target.hasPointerCapture !== "function" || target.hasPointerCapture(pointerId)) {
          target.releasePointerCapture(pointerId);
        }
      } catch (err) {
      }
    }
    const handleSwiperItemMounted = () => {
      if (initd && !destroyFlag) {
        init();
      }
      nextTick(() => {
        if (initd && !destroyFlag) {
          init();
        }
      });
    };
    const handleSwiperItemUnMounted = () => {
      nextTick(() => {
        if (initd && !destroyFlag) {
          init();
        }
      });
    };
    provide("handleSwiperItemMounted", handleSwiperItemMounted);
    provide("handleSwiperItemUnMounted", handleSwiperItemUnMounted);
    provide("autoHeight", props2.autoHeight);
    function getItemIndexByItemId(itemId) {
      const list2 = sliders;
      if (list2 == null)
        return null;
      let res = null;
      for (let i = 0; i < list2.length; i++) {
        if (list2[i].itemId == itemId) {
          res = i;
          break;
        }
      }
      return res;
    }
    onMounted(() => {
      destroyFlag = false;
      watch(() => props2.current, (newVal) => {
        if (newVal == currentIndex.value || newVal < 0 || newVal >= sliderCount.value)
          return;
        const direction2 = getSlideDirection(newVal);
        slideTo(newVal, "prop", direction2);
      });
      watch(() => props2.currentItemId, (newVal) => {
        if (props2.current != void 0)
          return;
        const targetIndex = getItemIndexByItemId(newVal);
        if (targetIndex != null) {
          currentIndex.value = targetIndex;
        }
        const direction2 = getSlideDirection(currentIndex.value);
        slideTo(currentIndex.value, "prop", direction2);
      });
      watch(currentIndex, (newVal) => {
        updateWrapperHeight(newVal);
      });
      watch(() => props2.autoplay, (newVal) => {
        newVal ? startAutoPlay() : stopAutoPlay();
      });
      watch(() => props2.vertical, (newVal) => {
        init();
      });
      resizeObserver = new UniResizeObserver((entries2) => {
        if (destroyFlag)
          return;
        for (const entry of entries2) {
          if (entry.target == wrapper.value) {
            init();
            return;
          }
          if (entry.target == observedContent)
            syncContentHeight(entry.target);
        }
      });
      resizeObserver.observe(wrapper.value);
      init();
      setupIntersectionObserver();
    });
    onBeforeUnmount(() => {
      destroyFlag = true;
      stopAutoPlay();
      stopAnimationFrame();
      destroyIntersectionObserver();
      resizeObserver == null ? void 0 : resizeObserver.disconnect();
      resizeObserver = null;
      observedContent = null;
      releaseCapturedPointer();
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        ref_key: "wrapper",
        ref: wrapper,
        class: "uni-swiper-wrapper"
      }, _attrs))}><div uni-view class="${ssrRenderClass([__props.vertical ? "uni-swiper-container_vertical" : "uni-swiper-container_horizontal", "uni-swiper-container"])}">`);
      ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
      _push(`</div><div uni-view class="${ssrRenderClass([
        __props.vertical ? "uni-swiper-indicator_vertical" : "uni-swiper-indicator_horizontal",
        "uni-swiper-indicator"
      ])}">`);
      ssrRenderSlot(_ctx.$slots, "indicator", {}, null, _push, _parent);
      if (__props.indicatorDots && !unref(hasCustomIndicator)) {
        _push(`<!--[-->`);
        ssrRenderList(unref(sliderCount), (i) => {
          _push(`<div uni-view class="${ssrRenderClass([[
            __props.indicatorClass,
            { active: unref(currentIndex) == i - 1 },
            { [__props.indicatorActiveClass]: unref(currentIndex) == i - 1 }
          ], "uni-swiper-indicator-item"])}" style="${ssrRenderStyle(mergeStyle(unref(currentIndex) == i - 1))}" tabindex="0"></div>`);
        });
        _push(`<!--]-->`);
      } else {
        _push(`<!---->`);
      }
      _push(`</div></div>`);
    };
  }
});
const _sfc_setup$3 = _sfc_main$3.setup;
_sfc_main$3.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-swiper/components/swiper/swiper.vue");
  return _sfc_setup$3 ? _sfc_setup$3(props2, ctx) : void 0;
};
class UniSwiperItemElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.itemId = null;
  }
}
const _sfc_main$2 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "swiper-item",
    rootElement: {
      class: UniSwiperItemElement
    }
  },
  __name: "swiper-item",
  __ssrInlineRender: true,
  props: {
    itemId: { default: null, type: String }
  },
  __vapor: true,
  setup(__props) {
    const swiperItem = ref(null);
    const props2 = __props;
    const autoHeight = inject("autoHeight", false);
    const handleMounted = inject("handleSwiperItemMounted");
    const handleUnMounted = inject("handleSwiperItemUnMounted");
    onMounted(() => {
      swiperItem.value.itemId = props2.itemId;
      handleMounted();
    });
    onUnmounted(() => {
      nextTick(() => {
        handleUnMounted();
      });
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: "uni-swiper-item",
        style: { "position": "absolute", "visibility": "hidden" },
        ref_key: "swiperItem",
        ref: swiperItem
      }, _attrs))}>`);
      if (unref(autoHeight)) {
        _push(`<!--[0--><div uni-view class="uni-swiper-item-content">`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
        _push(`</div><!--]-->`);
      } else {
        _push(`<!--[1-->`);
        ssrRenderSlot(_ctx.$slots, "default", {}, null, _push, _parent);
        _push(`<!--]-->`);
      }
      _push(`</div>`);
    };
  }
});
const _sfc_setup$2 = _sfc_main$2.setup;
_sfc_main$2.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-swiper/components/swiper-item/swiper-item.vue");
  return _sfc_setup$2 ? _sfc_setup$2(props2, ctx) : void 0;
};
class UniSwitchElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "SWITCH";
    this.nodeName = "SWITCH";
    this._checked = false;
  }
  get checked() {
    var _a;
    return ((_a = this.vm) == null ? void 0 : _a.getSwitchChecked()) ?? this._checked;
  }
  set checked(val) {
    var _a;
    this._checked = val;
    (_a = this.vm) == null ? void 0 : _a.setSwitchChecked(val);
  }
}
const _sfc_main$1 = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "switch",
    // @ts-ignore
    rootElement: {
      class: UniSwitchElement
    },
    externalClasses: ["thumb-class", "thumb-active-class", "switch-active-class"]
  },
  __name: "switch",
  __ssrInlineRender: true,
  props: {
    modelValue: { type: Boolean, default: void 0 },
    color: { default: "", type: String },
    disabled: { type: Boolean, default: false },
    checked: { type: Boolean, default: false },
    name: { default: "", type: String },
    thumbClass: { default: "", type: null },
    thumbActiveClass: { default: "", type: null },
    switchActiveClass: { default: "", type: null }
  },
  emits: ["update:modelValue", "update:checked", "change"],
  __vapor: true,
  setup(__props, { expose: __expose, emit: __emit }) {
    var _a;
    const props2 = __props;
    const { isLabelHovered, setLabelHovered } = createLabelHoverState();
    let unregisterLabelChild = null;
    const attrs = useAttrs$1();
    const id = attrs.id;
    const proxy = (_a = getCurrentInstance()) == null ? void 0 : _a.proxy;
    const emit2 = __emit;
    const formCtx = inject(FORM_KEY, null);
    const labelCtx = inject(LABEL_KEY, null);
    let unregisterLabelTarget = null;
    const localChecked = ref(props2.checked);
    const isChecked = computed(() => props2.modelValue ?? localChecked.value);
    const activeStyle = computed(() => {
      if (isChecked.value && props2.color) {
        return { "background-color": props2.color };
      }
      return {};
    });
    const initialChecked = ref(false);
    const enableTransition = ref(false);
    const setChecked = (checked) => {
      if (isChecked.value === checked)
        return;
      if (props2.modelValue == null)
        localChecked.value = checked;
      emit2("update:modelValue", checked);
      emit2("update:checked", checked);
    };
    watch(() => props2.modelValue, (value, previous) => {
      if (value == null && previous != null)
        localChecked.value = previous;
    }, { flush: "sync" });
    watch(() => props2.checked, (value) => {
      localChecked.value = value;
    });
    onMounted(() => {
      initialChecked.value = isChecked.value;
      if (formCtx && props2.name) {
        formCtx.registerField({
          name: props2.name,
          getValue: () => isChecked.value,
          reset: () => {
            setChecked(initialChecked.value);
          }
        });
      }
      const target = {
        id: id || props2.name,
        activate: (event) => {
          const element = proxy == null ? void 0 : proxy.$el;
          if (element != null) {
            dispatchLabelClick(element, event);
          }
        },
        getElement: () => proxy == null ? void 0 : proxy.$el,
        canShowPointer: () => !props2.disabled,
        setLabelHovered,
        getDisabled: () => props2.disabled
      };
      if (labelCtx != null) {
        unregisterLabelChild = labelCtx.register(target);
      }
      if (id != null && id.length > 0) {
        unregisterLabelTarget = registerLabelTarget(id, target);
      }
      enableTransition.value = true;
    });
    onUnmounted(() => {
      if (formCtx && props2.name) {
        formCtx.unregisterField(props2.name);
      }
      unregisterLabelChild == null ? void 0 : unregisterLabelChild();
      unregisterLabelChild = null;
      unregisterLabelTarget == null ? void 0 : unregisterLabelTarget();
      unregisterLabelTarget = null;
    });
    __expose({
      getSwitchChecked: () => {
        return isChecked.value;
      },
      setSwitchChecked: (checked) => {
        setChecked(checked);
      }
    });
    return (_ctx, _push, _parent, _attrs) => {
      _push(`<div${ssrRenderAttrs(mergeProps({
        "uni-view": "",
        class: ["uni-switch", unref(classes)(
          [unref(enableTransition), "transition-enabled"],
          [__props.disabled, "uni-switch-disabled"],
          [unref(isLabelHovered), "uni-switch-hover"],
          [unref(isChecked), "uni-switch-active"],
          [unref(isChecked), __props.switchActiveClass]
        )],
        style: unref(activeStyle),
        tabindex: __props.disabled ? -1 : 0,
        role: "switch",
        "aria-checked": unref(isChecked),
        "aria-disabled": __props.disabled
      }, _attrs))}><div uni-view class="${ssrRenderClass([unref(classes)(
        [unref(enableTransition), "thumb-transition-enabled"],
        [unref(isChecked), "uni-switch-active-thumb"],
        [unref(isChecked), __props.thumbActiveClass, __props.thumbClass]
      ), "uni-switch-thumb"])}"></div></div>`);
    };
  }
});
const _sfc_setup$1 = _sfc_main$1.setup;
_sfc_main$1.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-form/components/switch/switch.vue");
  return _sfc_setup$1 ? _sfc_setup$1(props2, ctx) : void 0;
};
const defaultItemSize = 100;
const _sfc_main = /* @__PURE__ */ defineComponent$2({
  ...{
    name: "waterflow",
    rootElement: {
      class: UniWaterflowElement
    }
  },
  __name: "waterflow",
  __ssrInlineRender: true,
  props: {
    crossAxisCount: { type: [Number, String], default: 2 },
    mainAxisGap: { type: [Number, String], default: 0 },
    crossAxisGap: { type: [Number, String], default: 0 },
    maxCrossAxisExtent: { type: [Number, String], default: 0 },
    scrollIntoView: { type: String, default: "" }
  },
  __vapor: true,
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const attrs = useAttrs$1();
    const realCrossAxisCount = computed(
      () => parseInt(String(props2.crossAxisCount))
    );
    const realMainAxisGap = computed(() => parseFloat(String(props2.mainAxisGap)));
    const realCrossAxisGap = computed(() => parseFloat(String(props2.crossAxisGap)));
    const realMaxCrossAxisExtent = computed(
      () => parseFloat(String(props2.maxCrossAxisExtent))
    );
    const scrollElement = ref(null);
    const placeholderElement = ref(null);
    const renderRange = ref([0, 0]);
    let list2 = [];
    let keyItemMap = /* @__PURE__ */ new Map();
    const itemInstanceMap = /* @__PURE__ */ new Map();
    const idKeyMap = /* @__PURE__ */ new Map();
    let listIds = [];
    let size = 0;
    let containerCrossAxisSize = 0;
    let itemCrossAxisSize = 0;
    let layoutCrossAxisCount = 2;
    let placeholderSize = 0;
    let scrollOffset = 0;
    let maxItemSize = defaultItemSize;
    let queued = false;
    let destroyed = false;
    let pendingScrollId = props2.scrollIntoView;
    let scrollingToItemKey;
    let scrollingToItemOffset = -1;
    let scrollingToItemTimestamp = 0;
    let scrollEndTimer;
    provide("__uni_recycle_view_instance", getCurrentInstance());
    provide("__uni_recycle_state_map", /* @__PURE__ */ new Map());
    provide("__uni_recycle_waterflow", {
      itemInstanceMap,
      updateItemSize,
      getItemOffset,
      getItemCrossAxisSize: () => itemCrossAxisSize
    });
    function updateIdKeyMap() {
      if (listIds.length !== list2.length)
        return;
      idKeyMap.clear();
      listIds.forEach((id, index2) => {
        if (id && list2[index2].key)
          idKeyMap.set(id, list2[index2].key);
      });
    }
    function updateList(keys) {
      const oldItems = keyItemMap;
      keyItemMap = /* @__PURE__ */ new Map();
      list2 = keys.map((key, index2) => {
        const instance = itemInstanceMap.get(key);
        const item = oldItems.get(key) || {
          key,
          index: index2,
          size: instance ? instance.size : -1,
          offsetX: 0,
          offsetY: 0,
          maxEndOffset: 0
        };
        item.index = index2;
        keyItemMap.set(key, item);
        return item;
      });
      rebuildItemOffsetsFrom(0);
      updateIdKeyMap();
      queueLayout();
    }
    function updateListIds(ids) {
      listIds = ids;
      updateIdKeyMap();
      queueLayout();
    }
    function updateRenderInfo(start, length) {
      if (renderRange.value[0] !== start || renderRange.value[1] !== length) {
        renderRange.value = [start, length];
      }
    }
    function realItemSize(item) {
      return item.size < 0 ? defaultItemSize : item.size;
    }
    function rebuildItemOffsetsFrom(start) {
      const columns = new Array(layoutCrossAxisCount).fill(0);
      const mainGap = realMainAxisGap.value;
      const crossGap = realCrossAxisGap.value;
      for (let i = 0; i < start; i++) {
        const item = list2[i];
        const column = itemCrossAxisSize + crossGap > 0 ? Math.min(
          layoutCrossAxisCount - 1,
          Math.round(item.offsetX / (itemCrossAxisSize + crossGap))
        ) : 0;
        columns[column] = Math.max(
          columns[column],
          item.offsetY + realItemSize(item) + mainGap
        );
      }
      let maxEnd = start > 0 ? list2[start - 1].maxEndOffset : 0;
      for (let i = start; i < list2.length; i++) {
        const item = list2[i];
        let column = 0;
        for (let c = 1; c < columns.length; c++) {
          if (columns[c] < columns[column])
            column = c;
        }
        item.offsetX = column * (itemCrossAxisSize + crossGap);
        item.offsetY = columns[column];
        const end = item.offsetY + realItemSize(item);
        item.maxEndOffset = maxEnd = Math.max(maxEnd, end);
        columns[column] = end + mainGap;
      }
      placeholderSize = Math.max(0, Math.max(...columns) - mainGap);
    }
    function updateCrossAxisMetrics() {
      const gap = realCrossAxisGap.value;
      const extent = realMaxCrossAxisExtent.value;
      layoutCrossAxisCount = extent > 0 && containerCrossAxisSize > 0 ? Math.max(1, Math.ceil(containerCrossAxisSize / (extent + gap))) : Math.max(1, realCrossAxisCount.value);
      const width = Math.max(
        0,
        (containerCrossAxisSize - gap * (layoutCrossAxisCount - 1)) / layoutCrossAxisCount
      );
      if (width !== itemCrossAxisSize) {
        itemCrossAxisSize = width;
        list2.forEach((item) => {
          item.size = -1;
        });
        itemInstanceMap.forEach((item) => item.updateItemCrossAxisSize(width));
      }
      rebuildItemOffsetsFrom(0);
      queueLayout();
    }
    function updateItemSize(key, height) {
      const item = keyItemMap.get(key);
      if (!item || item.size === height)
        return;
      maxItemSize = Math.max(maxItemSize, height);
      item.size = height;
      rebuildItemOffsetsFrom(item.index);
      queueLayout();
    }
    function getItemOffset(key) {
      const item = keyItemMap.get(key);
      return item ? [item.offsetX, item.offsetY] : [-1, -1];
    }
    function queueLayout() {
      if (queued || destroyed)
        return;
      queued = true;
      nextTick(() => {
        queued = false;
        if (!destroyed && scrollElement.value)
          updateRenderList();
      });
    }
    function updateRenderList() {
      if (placeholderElement.value)
        placeholderElement.value.style.height = `${placeholderSize}px`;
      if (pendingScrollId) {
        const key = idKeyMap.get(pendingScrollId);
        if (key !== void 0) {
          pendingScrollId = "";
          scrollingToItemKey = key;
          scrollingToItemOffset = -1;
          scrollingToItemTimestamp = Date.now();
        }
      }
      if (scrollingToItemKey !== void 0) {
        const item = keyItemMap.get(scrollingToItemKey);
        if (item && item.offsetY !== scrollingToItemOffset) {
          scrollingToItemOffset = item.offsetY;
          const animation = attrs["scroll-with-animation"];
          const animated = (animation === "" || animation === true || animation === "true") && Date.now() - scrollingToItemTimestamp < 300;
          scrollElement.value.scrollTo({
            top: item.offsetY,
            behavior: animated ? "smooth" : "instant"
          });
          if (!animated)
            scrollOffset = scrollElement.value.scrollTop;
        }
      }
      itemInstanceMap.forEach((instance, key) => {
        const item = keyItemMap.get(key);
        if (item)
          instance.updateItemOffset(item.offsetX, item.offsetY);
      });
      const cachedSize = maxItemSize * 2;
      const cachedSizeStart = scrollingToItemKey === void 0 ? cachedSize : 0;
      const min = Math.max(0, scrollOffset - cachedSizeStart + 0.2);
      const max = scrollOffset + size + cachedSize - 0.2;
      let low = 0;
      let high = list2.length;
      while (low < high) {
        const mid = low + high >>> 1;
        if (list2[mid].maxEndOffset < min)
          low = mid + 1;
        else
          high = mid;
      }
      const start = low;
      high = list2.length;
      while (low < high) {
        const mid = low + high >>> 1;
        if (list2[mid].offsetY <= max)
          low = mid + 1;
        else
          high = mid;
      }
      updateRenderInfo(start, low - start);
    }
    function onScroll() {
      scrollOffset = Math.max(0, scrollElement.value.scrollTop);
      updateRenderList();
      clearTimeout(scrollEndTimer);
      scrollEndTimer = setTimeout(onScrollEnd, 150);
    }
    function onScrollEnd() {
      clearTimeout(scrollEndTimer);
      updateRenderList();
      scrollingToItemKey = void 0;
    }
    const observer = new ResizeObserver((entries2) => {
      const entry = entries2[entries2.length - 1];
      size = entry.contentRect.height;
      if (containerCrossAxisSize !== entry.contentRect.width) {
        containerCrossAxisSize = entry.contentRect.width;
        updateCrossAxisMetrics();
      } else
        queueLayout();
    });
    onMounted(() => {
      const element = scrollElement.value;
      const style = getComputedStyle(element);
      size = element.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      containerCrossAxisSize = element.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      scrollOffset = element.scrollTop;
      updateCrossAxisMetrics();
      observer.observe(element);
    });
    watch(
      [
        realCrossAxisCount,
        realMainAxisGap,
        realCrossAxisGap,
        realMaxCrossAxisExtent
      ],
      updateCrossAxisMetrics
    );
    watch(
      () => props2.scrollIntoView,
      (id) => {
        pendingScrollId = id;
        scrollingToItemKey = void 0;
        queueLayout();
      }
    );
    onBeforeUnmount(() => {
      destroyed = true;
      clearTimeout(scrollEndTimer);
      observer.disconnect();
      itemInstanceMap.clear();
    });
    __expose({ renderRange, updateList, updateListIds, updateRenderInfo });
    return (_ctx, _push, _parent, _attrs) => {
      const _component_scroll_view = __syscom_0;
      _push(ssrRenderComponent(_component_scroll_view, mergeProps({
        ref_key: "scrollElement",
        ref: scrollElement,
        onScroll,
        onScrollend: onScrollEnd
      }, _attrs), {
        refresher: withCtx((_, _push2, _parent2, _scopeId, _slotAttrs, _uniTextMode) => {
          if (_push2) {
            ssrRenderSlot(_ctx.$slots, "refresher", {}, null, _push2, _parent2, _scopeId, _uniTextMode);
          } else {
            return [
              renderSlot(_ctx.$slots, "refresher")
            ];
          }
        }),
        default: withCtx((_, _push2, _parent2, _scopeId, _slotAttrs) => {
          if (_push2) {
            _push2(`<div uni-view style="position:relative;overflow-anchor:none;"${_scopeId}>`);
            ssrRenderSlot(_ctx.$slots, "default", {}, null, _push2, _parent2, _scopeId);
            _push2(`<div uni-view style="width:1px;flex-shrink:0;"${_scopeId}></div></div><div uni-view style="overflow-anchor:none;"${_scopeId}>`);
            ssrRenderSlot(_ctx.$slots, "load-more", {}, null, _push2, _parent2, _scopeId);
            _push2(`</div>`);
          } else {
            return [
              createVNode("div", {
                "uni-view": "",
                style: { "position": "relative", "overflow-anchor": "none" }
              }, [
                renderSlot(_ctx.$slots, "default"),
                createVNode("div", {
                  "uni-view": "",
                  ref_key: "placeholderElement",
                  ref: placeholderElement,
                  style: { "width": "1px", "flex-shrink": "0" }
                }, null, 512)
              ]),
              createVNode("div", {
                "uni-view": "",
                style: { "overflow-anchor": "none" }
              }, [
                renderSlot(_ctx.$slots, "load-more")
              ])
            ];
          }
        }),
        _: 3
      }, _parent));
    };
  }
});
const _sfc_setup = _sfc_main.setup;
_sfc_main.setup = (props2, ctx) => {
  const ssrContext = useSSRContext();
  (ssrContext.modules || (ssrContext.modules = /* @__PURE__ */ new Set())).add("../../uni-ext-api/uni_modules/uni-waterflow/components/waterflow/waterflow.vue");
  return _sfc_setup ? _sfc_setup(props2, ctx) : void 0;
};
const _hoisted_1$2 = { class: "uni-video-cover" };
const _hoisted_2 = { class: "uni-video-cover-play-button uni-video-icon" };
const _hoisted_3 = { class: "uni-video-icon uni-video-toast-icon" };
const _hoisted_4 = { class: "uni-video-current-time" };
const _hoisted_5 = { class: "uni-video-duration" };
const _hoisted_6 = { class: "uni-video-toast-title-current-time" };
const _hoisted_7 = { class: "uni-video-slots" };
const __moduleId = "packages/uni-h5/src/view/components/video/useVideo.tsx";
function formatTime(val) {
  val = val > 0 && val < Infinity ? val : 0;
  const h2 = Math.floor(val / 3600);
  const m = Math.floor(val % 3600 / 60);
  const s = Math.floor(val % 3600 % 60);
  const hStr = (h2 < 10 ? "0" : "") + h2;
  const mStr = (m < 10 ? "0" : "") + m;
  const sStr = (s < 10 ? "0" : "") + s;
  let str = mStr + ":" + sStr;
  if (hStr !== "00") {
    str = hStr + ":" + str;
  }
  return str;
}
function useGesture(props2, videoState, videoRef, fullscreenState) {
  const state = reactive({
    seeking: false,
    gestureType: "none",
    volumeOld: 0,
    volumeNew: 0,
    currentTimeOld: 0,
    currentTimeNew: 0,
    toastThin: false
  });
  const touchStartOrigin = {
    x: 0,
    y: 0
  };
  let changeToastThinTimer = null;
  const changeToastThin = () => {
    if (state.gestureType !== "none" && changeToastThinTimer != null)
      return;
    changeToastThinTimer = setTimeout(() => {
      state.toastThin = true;
    }, 500);
  };
  let showToastTimer = void 0;
  function changeShowToast() {
    if (showToastTimer != void 0)
      return;
    showToastTimer = setTimeout(() => {
      state.toastThin = false;
      showToastTimer = void 0;
    }, 1e3);
  }
  function clearChangeShowToast() {
    clearTimeout(showToastTimer);
    showToastTimer = void 0;
  }
  function onTouchstart(event) {
    const toucher = event.targetTouches[0];
    touchStartOrigin.x = toucher.pageX;
    touchStartOrigin.y = toucher.pageY;
    state.gestureType = "none";
    state.volumeOld = 0;
    if (fullscreenState.fullscreen) {
      event.stopPropagation();
    }
  }
  function onTouchmove(event) {
    function stop() {
      if (fullscreenState.fullscreen) {
        event.stopPropagation();
      }
      event.preventDefault();
    }
    if (fullscreenState.fullscreen) {
      stop();
    }
    const gestureType = state.gestureType;
    if (gestureType === "stop") {
      return;
    }
    const toucher = event.targetTouches[0];
    const pageX = toucher.pageX;
    const pageY = toucher.pageY;
    const origin = touchStartOrigin;
    const video = videoRef.value;
    if (gestureType === "progress") {
      changeProgress(pageX - origin.x);
      state.seeking = true;
    } else if (gestureType === "volume") {
      changeVolume(pageY - origin.y);
    }
    if (gestureType !== "none") {
      stop();
      return;
    }
    if (Math.abs(pageX - origin.x) > Math.abs(pageY - origin.y)) {
      if (!props2.enableProgressGesture) {
        state.gestureType = "stop";
        return;
      }
      state.gestureType = "progress";
      state.currentTimeOld = state.currentTimeNew = video.currentTime;
      if (!fullscreenState.fullscreen) {
        stop();
      }
    } else {
      if (!props2.pageGesture && !props2.vslideGesture) {
        state.gestureType = "stop";
        return;
      }
      startVolume();
      if (!fullscreenState.fullscreen) {
        stop();
      }
    }
  }
  function onTouchend(event) {
    const video = videoRef.value;
    if (state.gestureType !== "none" && state.gestureType !== "stop") {
      if (fullscreenState.fullscreen) {
        event.stopPropagation();
      }
      event.preventDefault();
    }
    if (state.gestureType === "progress" && state.currentTimeOld !== state.currentTimeNew) {
      if (event.type === "touchcancel") {
        state.currentTimeNew = state.currentTimeOld;
      } else {
        video.currentTime = state.currentTimeNew;
      }
    }
    if (state.gestureType === "volume")
      endVolume();
    else
      state.gestureType = "none";
  }
  function changeProgress(x) {
    const duration = videoState.currentDuration;
    let currentTimeNew = x / 600 * duration + state.currentTimeOld;
    if (currentTimeNew < 0) {
      currentTimeNew = 0;
    } else if (currentTimeNew > duration) {
      currentTimeNew = duration;
    }
    state.currentTimeNew = currentTimeNew;
  }
  function changeVolume(y) {
    const video = videoRef.value;
    const valueOld = state.volumeOld;
    let value;
    if (typeof valueOld === "number") {
      value = valueOld - y / 200;
      if (value < 0) {
        value = 0;
      } else if (value > 1) {
        value = 1;
      }
      clearChangeShowToast();
      changeShowToast();
      video.volume = value;
      state.volumeNew = value;
    }
  }
  function startVolume() {
    changeToastThin();
    state.gestureType = "volume";
    state.volumeOld = videoRef.value.volume;
    state.volumeNew = state.volumeOld;
  }
  function endVolume() {
    state.gestureType = "none";
    if (changeToastThinTimer != null)
      clearTimeout(changeToastThinTimer);
    changeToastThinTimer = null;
    clearChangeShowToast();
    state.toastThin = false;
  }
  onBeforeUnmount(endVolume);
  return {
    state,
    startVolume,
    changeVolume,
    endVolume,
    onTouchstart,
    onTouchmove,
    onTouchend
  };
}
function useFullscreen(trigger, containerRef, videoRef, userActionState, rootRef) {
  const state = reactive({ fullscreen: false });
  const isSafari = /^Apple/.test(navigator.vendor);
  function onFullscreenChange($event, webkit) {
    if (webkit && document.fullscreenEnabled) {
      return;
    }
    emitFullscreenChange(!!(document.fullscreenElement || document.webkitFullscreenElement));
  }
  function emitFullscreenChange(val) {
    state.fullscreen = val;
    trigger("fullscreenchange", {}, {
      fullScreen: val,
      direction: "vertical"
    });
  }
  function toggleFullscreen(val) {
    const root = rootRef.value;
    const container = containerRef.value;
    const video = videoRef.value;
    let mockFullScreen;
    if (val) {
      if ((document.fullscreenEnabled || document.webkitFullscreenEnabled) && (!isSafari || userActionState.userAction)) {
        container[document.fullscreenEnabled ? "requestFullscreen" : "webkitRequestFullscreen"]();
      } else if (video.webkitEnterFullScreen) {
        video.webkitEnterFullScreen();
      } else {
        mockFullScreen = true;
        container.remove();
        container.classList.add("uni-video-type-fullscreen");
        document.body.appendChild(container);
      }
    } else {
      if (document.fullscreenEnabled || document.webkitFullscreenEnabled) {
        if (document.fullscreenElement) {
          document.exitFullscreen();
        } else if (document.webkitFullscreenElement) {
          document.webkitExitFullscreen();
        }
      } else if (video.webkitExitFullScreen) {
        video.webkitExitFullScreen();
      } else {
        mockFullScreen = true;
        container.remove();
        container.classList.remove("uni-video-type-fullscreen");
        root.appendChild(container);
      }
    }
    if (mockFullScreen) {
      emitFullscreenChange(val);
    }
  }
  function requestFullScreen() {
    toggleFullscreen(true);
  }
  function exitFullScreen() {
    toggleFullscreen(false);
  }
  onBeforeUnmount(exitFullScreen);
  return {
    state,
    onFullscreenChange,
    emitFullscreenChange,
    toggleFullscreen,
    requestFullScreen,
    exitFullScreen
  };
}
function useVideo(props2, attrs, trigger) {
  const videoRef = ref(null);
  const src = computed(() => getRealPath(props2.src));
  const muted = computed(() => props2.muted === "true" || props2.muted === true);
  const state = reactive({
    start: false,
    src,
    playing: false,
    currentTime: 0,
    duration: 0,
    currentDuration: 0,
    progress: 0,
    buffered: 0,
    muted,
    pauseUpdatingCurrentTime: false
  });
  watch(() => src.value, () => {
    state.playing = false;
    state.currentTime = 0;
  });
  watch(() => state.buffered, (buffered) => {
    trigger("progress", {}, { buffered });
  });
  watch(() => muted.value, (muted2) => {
    const video = videoRef.value;
    video.muted = muted2;
  });
  watch([() => state.duration, () => props2.duration], () => {
    let _duration = Number(props2.duration);
    isNaN(_duration) && (_duration = 0);
    state.currentDuration = _duration > 0 ? _duration : state.duration;
  });
  function onDurationChange({ target }) {
    state.duration = target.duration;
  }
  function onLoadedMetadata($event) {
    const initialTime = Number(props2.initialTime) || 0;
    const video = $event.target;
    if (initialTime > 0) {
      video.currentTime = initialTime;
    }
    trigger("loadedmetadata", $event, {
      width: video.videoWidth,
      height: video.videoHeight,
      duration: video.duration
    });
    onProgress($event);
  }
  function onProgress($event) {
    const video = $event.target;
    const buffered = video.buffered;
    if (buffered.length) {
      state.buffered = buffered.end(buffered.length - 1) / video.duration * 100;
    }
  }
  function onWaiting($event) {
    trigger("waiting", $event, {});
  }
  function onVideoError($event) {
    state.playing = false;
    trigger("error", $event, {});
  }
  function onPlay($event) {
    state.start = true;
    state.playing = true;
    trigger("play", $event, {});
  }
  function onPause($event) {
    state.playing = false;
    trigger("pause", $event, {});
  }
  function onEnded($event) {
    state.playing = false;
    trigger("ended", $event, {});
  }
  function onTimeUpdate($event) {
    const video = $event.target;
    if (!state.pauseUpdatingCurrentTime) {
      state.currentTime = video.currentTime;
    }
    const currentTime = video.currentTime;
    trigger("timeupdate", $event, {
      currentTime,
      duration: video.duration
    });
  }
  function toggle() {
    const video = videoRef.value;
    if (state.playing) {
      video.pause();
    } else {
      video.play();
    }
  }
  function play() {
    const video = videoRef.value;
    state.start = true;
    video.play();
  }
  function pause() {
    const video = videoRef.value;
    video.pause();
  }
  function seek(position) {
    const video = videoRef.value;
    position = Number(position);
    if (typeof position === "number" && !isNaN(position)) {
      video.currentTime = position;
    }
  }
  function stop() {
    seek(0);
    pause();
  }
  function playbackRate(rate) {
    const video = videoRef.value;
    video.playbackRate = rate;
  }
  return {
    videoRef,
    state,
    play,
    pause,
    stop,
    seek,
    playbackRate,
    toggle,
    onDurationChange,
    onLoadedMetadata,
    onProgress,
    onWaiting,
    onVideoError,
    onPlay,
    onPause,
    onEnded,
    onTimeUpdate
  };
}
function useControls(props2, videoState, containerRef, gesture, seek, seeking) {
  const progressRef = ref(null);
  const ballRef = ref(null);
  const centerPlayBtnShow = computed(() => props2.showCenterPlayBtn && !videoState.start);
  const controlsVisible = ref(true);
  const controlsShow = computed(() => !centerPlayBtnShow.value && props2.controls && controlsVisible.value);
  const state = reactive({
    seeking: false,
    touching: false,
    controlsTouching: false,
    centerPlayBtnShow,
    controlsShow,
    controlsVisible
  });
  function clickProgress(event) {
    const rect = progressRef.value.getBoundingClientRect();
    const x = event.clientX - rect.left;
    if (rect.width > 0 && x >= 0 && x <= rect.width) {
      seek(videoState.currentDuration * x / rect.width);
    }
  }
  function toggleControls() {
    state.controlsVisible = !state.controlsVisible;
  }
  let hideTiming;
  function autoHideStart() {
    hideTiming = setTimeout(() => {
      state.controlsVisible = false;
    }, 3e3);
  }
  function autoHideEnd() {
    if (hideTiming) {
      clearTimeout(hideTiming);
      hideTiming = null;
    }
  }
  let removeProgressListeners;
  onBeforeUnmount(() => {
    if (hideTiming) {
      clearTimeout(hideTiming);
    }
    removeProgressListeners == null ? void 0 : removeProgressListeners();
  });
  watch(() => state.controlsShow && videoState.playing && !state.controlsTouching, (val) => {
    if (val) {
      autoHideStart();
    } else {
      autoHideEnd();
    }
  });
  onMounted(() => {
    const passiveOptions2 = passive(false);
    let originX;
    let originY;
    let moveOnce = true;
    let originProgress;
    let trackWidth;
    let trackLeft;
    let mouseDragging = false;
    let draggingTrack = false;
    let draggingVideo = false;
    let draggingVolume = false;
    let suppressClick = false;
    const ball = ballRef.value;
    const progress = progressRef.value;
    const container = containerRef.value;
    function updateDrag(event) {
      const toucher = event.type === "touchmove" ? event.targetTouches[0] : event;
      const pageX = toucher.pageX;
      const pageY = toucher.pageY;
      if (pageX === originX && pageY === originY && moveOnce)
        return;
      if ((event.type === "touchmove" || mouseDragging && draggingVideo) && moveOnce && Math.abs(pageX - originX) < Math.abs(pageY - originY)) {
        if (mouseDragging && (props2.pageGesture || props2.vslideGesture)) {
          gesture.startVolume();
          draggingVolume = true;
          moveOnce = false;
        } else {
          if (mouseDragging)
            mousecancel();
          else
            endDrag(event);
          return;
        }
      }
      if (draggingVolume) {
        gesture.changeVolume(pageY - originY);
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (mouseDragging && draggingVideo && !props2.enableProgressGesture) {
        mousecancel();
        return;
      }
      if (moveOnce && pageX === originX)
        return;
      if (mouseDragging && moveOnce)
        state.controlsVisible = true;
      moveOnce = false;
      let progress2 = mouseDragging && draggingTrack ? (toucher.clientX - trackLeft) / trackWidth * 100 : originProgress + (pageX - originX) / trackWidth * 100;
      if (progress2 < 0) {
        progress2 = 0;
      } else if (progress2 > 100) {
        progress2 = 100;
      }
      if (!state.seeking || progress2 !== videoState.progress) {
        videoState.progress = progress2;
        seeking == null ? void 0 : seeking(videoState.currentDuration * progress2 / 100);
      }
      state.seeking = true;
      event.preventDefault();
      event.stopPropagation();
    }
    function endDrag(event) {
      if (mouseDragging)
        return;
      state.controlsTouching = false;
      if (state.touching) {
        ball.removeEventListener("touchmove", updateDrag, passiveOptions2);
        if (state.seeking) {
          event.preventDefault();
          event.stopPropagation();
          if (event.type === "touchcancel")
            resetProgress();
          else
            seek(videoState.currentDuration * videoState.progress / 100);
        }
        state.seeking = false;
        state.touching = false;
      }
    }
    function start(toucher, fromVideo = false) {
      const rect = (fromVideo ? container : progress).getBoundingClientRect();
      trackWidth = rect.width;
      if (!trackWidth)
        return false;
      trackLeft = rect.left;
      suppressClick = false;
      state.controlsTouching = true;
      originX = toucher.pageX;
      originY = toucher.pageY;
      originProgress = videoState.progress;
      moveOnce = true;
      state.seeking = false;
      state.touching = true;
      return true;
    }
    function touchstart(event) {
      if (state.touching || !start(event.targetTouches[0]))
        return;
      ball.addEventListener("touchmove", updateDrag, passiveOptions2);
    }
    function releaseMouse() {
      if (draggingVolume) {
        gesture.endVolume();
        draggingVolume = false;
      }
      mouseDragging = false;
      window.removeEventListener("mousemove", mousemove, true);
      window.removeEventListener("mouseup", mouseend, true);
      window.removeEventListener("blur", mousecancel);
    }
    function mousestart(event) {
      if (event.button !== 0 || state.touching)
        return;
      suppressClick = false;
      const target = event.target;
      const fromVideo = !progress.contains(target);
      if (fromVideo && (!props2.enableProgressGesture && !props2.pageGesture && !props2.vslideGesture || target.closest(".uni-video-bar, .uni-video-cover-play-button, .uni-video-slots")))
        return;
      if (!start(event, fromVideo))
        return;
      draggingTrack = !fromVideo && !ball.contains(target);
      draggingVideo = fromVideo;
      event.preventDefault();
      event.stopPropagation();
      mouseDragging = true;
      window.addEventListener("mousemove", mousemove, {
        capture: true,
        passive: false
      });
      window.addEventListener("mouseup", mouseend, true);
      window.addEventListener("blur", mousecancel);
    }
    function mousemove(event) {
      if (!(event.buttons & 1)) {
        mouseend(event);
        return;
      }
      updateDrag(event);
    }
    function mouseend(event) {
      if (event.type === "mouseup" && event.button !== 0)
        return;
      if (!moveOnce || event.pageX !== originX || event.pageY !== originY)
        updateDrag(event);
      suppressClick = !moveOnce;
      releaseMouse();
      endDrag(event);
    }
    function mousecancel() {
      suppressClick = !moveOnce;
      releaseMouse();
      state.controlsTouching = state.touching = false;
      resetProgress();
    }
    function resetProgress() {
      if (state.seeking) {
        videoState.progress = originProgress;
        seeking == null ? void 0 : seeking(videoState.currentDuration * originProgress / 100);
        state.seeking = false;
      }
    }
    function click(event) {
      if (!suppressClick)
        return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    }
    container.addEventListener("mousedown", mousestart);
    container.addEventListener("click", click, true);
    ball.addEventListener("touchstart", touchstart);
    ball.addEventListener("touchend", endDrag);
    ball.addEventListener("touchcancel", endDrag);
    removeProgressListeners = () => {
      releaseMouse();
      container.removeEventListener("mousedown", mousestart);
      container.removeEventListener("click", click, true);
      ball.removeEventListener("touchstart", touchstart);
      ball.removeEventListener("touchmove", updateDrag);
      ball.removeEventListener("touchend", endDrag);
      ball.removeEventListener("touchcancel", endDrag);
    };
  });
  return {
    state,
    progressRef,
    ballRef,
    clickProgress,
    toggleControls,
    autoHideStart,
    autoHideEnd
  };
}
function useDanmu(props2, videoState) {
  const danmuRef = ref(null);
  const state = reactive({ enable: Boolean(props2.enableDanmu) });
  let danmuIndex = {
    time: 0,
    index: -1
  };
  const danmuList = isArray(props2.danmuList) ? JSON.parse(JSON.stringify(props2.danmuList)) : [];
  danmuList.sort(function(a, b) {
    return (a.time || 0) - (b.time || 0);
  });
  function toggleDanmu() {
    state.enable = !state.enable;
  }
  function updateDanmu(event) {
    const video = event.target;
    const currentTime = video.currentTime;
    const oldDanmuIndex = danmuIndex;
    const newDanmuIndex = {
      time: currentTime,
      index: oldDanmuIndex.index
    };
    if (currentTime > oldDanmuIndex.time) {
      for (let index2 = oldDanmuIndex.index + 1; index2 < danmuList.length; index2++) {
        const element = danmuList[index2];
        if (currentTime >= (element.time || 0)) {
          newDanmuIndex.index = index2;
          if (videoState.playing && state.enable) {
            playDanmu(element);
          }
        } else {
          break;
        }
      }
    } else if (currentTime < oldDanmuIndex.time) {
      for (let index2 = oldDanmuIndex.index - 1; index2 > -1; index2--) {
        const element = danmuList[index2];
        if (currentTime <= (element.time || 0)) {
          newDanmuIndex.index = index2 - 1;
        } else {
          break;
        }
      }
    }
    danmuIndex = newDanmuIndex;
  }
  function playDanmu(danmu) {
    const p = document.createElement("p");
    p.className = "uni-video-danmu-item";
    p.innerText = danmu.text;
    let style = `bottom: ${Math.random() * 100}%;color: ${danmu.color};`;
    p.setAttribute("style", style);
    const danmuEl = danmuRef.value;
    danmuEl.appendChild(p);
    setTimeout(function() {
      style += "left: 0;-webkit-transform: translateX(-100%);transform: translateX(-100%);";
      p.setAttribute("style", style);
      setTimeout(function() {
        p.remove();
      }, 4e3);
    }, 17);
  }
  function sendDanmu(danmu) {
    danmuList.splice(danmuIndex.index + 1, 0, {
      text: String(danmu.text),
      color: danmu.color,
      time: videoState.currentTime || 0
    });
  }
  return {
    state,
    danmuRef,
    updateDanmu,
    toggleDanmu,
    sendDanmu
  };
}
function useContext(play, pause, stop, seek, sendDanmu, playbackRate, requestFullScreen, exitFullScreen) {
  const methods = {
    play,
    stop,
    pause,
    seek,
    sendDanmu,
    playbackRate,
    requestFullScreen,
    exitFullScreen
  };
  const id = useContextInfo();
  useSubscribe((type, data) => {
    let options;
    switch (type) {
      case "seek":
        options = data.position;
        break;
      case "sendDanmu":
        options = data;
        break;
      case "playbackRate":
        options = data.rate;
        break;
    }
    if (type in methods) {
      methods[type](options);
    }
  }, id);
}
function useProgressing(videoState, gestureState, controlsState, autoHideEnd, autoHideStart) {
  const progressing = computed(() => gestureState.gestureType === "progress" || controlsState.touching && controlsState.seeking);
  watch(progressing, (val) => {
    videoState.pauseUpdatingCurrentTime = val;
    controlsState.controlsTouching = val;
    if (gestureState.gestureType === "progress" && val) {
      controlsState.controlsVisible = val;
    }
  });
  watch([() => videoState.currentTime, () => videoState.currentDuration], () => {
    if (videoState.currentDuration > 0) {
      videoState.progress = videoState.currentTime / videoState.currentDuration * 100;
    } else {
      videoState.progress = 0;
    }
    videoState.progress > 100 && (videoState.progress = 100);
  }, { immediate: true });
  watch(() => gestureState.currentTimeNew, (currentTimeNew) => {
    videoState.currentTime = currentTimeNew;
  });
  return progressing;
}
const videoProps = {
  id: {
    type: String,
    default: ""
  },
  src: {
    type: String,
    default: ""
  },
  duration: {
    type: [Number, String],
    default: ""
  },
  controls: {
    type: [Boolean, String],
    default: true
  },
  danmuList: {
    type: Array,
    default() {
      return [];
    }
  },
  danmuBtn: {
    type: [Boolean, String],
    default: false
  },
  enableDanmu: {
    type: [Boolean, String],
    default: false
  },
  autoplay: {
    type: [Boolean, String],
    default: false
  },
  loop: {
    type: [Boolean, String],
    default: false
  },
  muted: {
    type: [Boolean, String],
    default: false
  },
  objectFit: {
    type: String,
    default: "contain"
  },
  poster: {
    type: String,
    default: ""
  },
  direction: {
    type: [String, Number],
    default: ""
  },
  showProgress: {
    type: Boolean,
    default: true
  },
  initialTime: {
    type: [String, Number],
    default: 0
  },
  showFullscreenBtn: {
    type: [Boolean, String],
    default: true
  },
  pageGesture: {
    type: [Boolean, String],
    default: false
  },
  vslideGesture: {
    type: [Boolean, String],
    default: false
  },
  enableProgressGesture: {
    type: [Boolean, String],
    default: true
  },
  showPlayBtn: {
    type: [Boolean, String],
    default: true
  },
  showCenterPlayBtn: {
    type: [Boolean, String],
    default: true
  }
};
const videoEmits = [
  "fullscreenchange",
  "progress",
  "loadedmetadata",
  "waiting",
  "error",
  "play",
  "pause",
  "ended",
  "timeupdate"
];
function useVideoComponent(props2, { emit: emit2, attrs, slots }) {
  const rootRef = ref(null);
  const containerRef = ref(null);
  const trigger = useCustomEvent(rootRef, emit2);
  const { state: userActionState } = useUserAction();
  const { $attrs: videoAttrs } = useAttrs({ excludeListeners: true });
  initI18nVideoMsgsOnce();
  const { videoRef, state: videoState, play, pause, stop, seek, playbackRate, toggle, onDurationChange, onLoadedMetadata, onProgress, onWaiting, onVideoError, onPlay, onPause, onEnded, onTimeUpdate } = useVideo(props2, attrs, trigger);
  const { state: danmuState, danmuRef, updateDanmu, toggleDanmu, sendDanmu } = useDanmu(props2, videoState);
  const { state: fullscreenState, onFullscreenChange, emitFullscreenChange, toggleFullscreen, requestFullScreen, exitFullScreen } = useFullscreen(trigger, containerRef, videoRef, userActionState, rootRef);
  const gesture = useGesture(props2, videoState, videoRef, fullscreenState);
  const { state: gestureState, onTouchstart, onTouchend, onTouchmove } = gesture;
  const { state: controlsState, progressRef, ballRef, clickProgress, toggleControls, autoHideEnd, autoHideStart } = useControls(props2, videoState, containerRef, gesture, seek, (currentTimeNew) => {
    gestureState.currentTimeNew = currentTimeNew;
  });
  useContext(play, pause, stop, seek, sendDanmu, playbackRate, requestFullScreen, exitFullScreen);
  const progressing = useProgressing(videoState, gestureState, controlsState);
  return {
    rootRef,
    toggleControls,
    methods: {
      play,
      pause,
      stop,
      seek,
      sendDanmu,
      playbackRate,
      requestFullScreen,
      exitFullScreen
    },
    render: () => {
      return (() => {
        const _cache = createVNodeCache("30ba2fb0");
        return openBlock(), createBlock("div", {
          ref: containerRef,
          class: {
            "uni-video-container": true,
            "uni-video-container-seekable": props2.enableProgressGesture || props2.pageGesture || props2.vslideGesture
          }
        }, [
          createVNode("video", mergeProps({
            ref: videoRef,
            style: { "object-fit": props2.objectFit },
            muted: !!props2.muted,
            loop: !!props2.loop,
            src: videoState.src,
            poster: props2.poster,
            autoplay: !!props2.autoplay
          }, videoAttrs.value, {
            class: {
              "uni-video-video": true,
              "uni-video-video-fullscreen": fullscreenState.fullscreen
            },
            "webkit-playsinline": true,
            playsinline: true
          }), null, 16),
          withDirectives(createVNode("div", { class: {
            "uni-video-bar": true,
            "uni-video-bar-full": true,
            "uni-video-bar-no-progress": !props2.showProgress
          } }, [
            withDirectives(createVNode("div", { class: {
              "uni-video-icon": true,
              "uni-video-control-button": true,
              "uni-video-control-button-play": !videoState.playing,
              "uni-video-control-button-pause": videoState.playing
            } }, null, 512), [[vShow, props2.showPlayBtn]]),
            withDirectives(createVNode("div", _hoisted_4, [normalizeVNode(() => formatTime(videoState.currentTime))], 512), [[vShow, props2.showProgress]]),
            withDirectives(createVNode("div", {
              ref: progressRef,
              class: {
                "uni-video-progress": true,
                "uni-video-progress-progressing": progressing.value
              },
              style: {
                // 伪元素绘制播放和缓冲进度，圆点保留独立的拖动区域。
                "--uni-video-progress": videoState.progress + "%",
                "--uni-video-buffered": videoState.buffered + "%"
              }
            }, [createVNode("div", {
              ref: ballRef,
              style: { left: videoState.progress + "%" },
              class: {
                "uni-video-ball": true,
                "uni-video-ball-progressing": progressing.value
              }
            }, null, 512)], 512), [[vShow, props2.showProgress]]),
            withDirectives(createVNode("div", _hoisted_5, [normalizeVNode(() => formatTime(videoState.currentDuration))], 512), [[vShow, props2.showProgress]]),
            withDirectives(createVNode("div", { class: {
              "uni-video-icon": true,
              "uni-video-danmu-button": true,
              "uni-video-danmu-button-active": danmuState.enable
            } }, null, 512), [[vShow, props2.danmuBtn]]),
            withDirectives(createVNode("div", { class: {
              "uni-video-icon": true,
              "uni-video-fullscreen": true,
              "uni-video-type-fullscreen": fullscreenState.fullscreen
            } }, null, 512), [[vShow, props2.showFullscreenBtn]])
          ], 512), [[vShow, controlsState.controlsShow]]),
          withDirectives(createVNode("div", {
            ref: danmuRef,
            style: "z-index: 0;",
            class: "uni-video-danmu"
          }, null, 512), [[vShow, videoState.start && danmuState.enable]]),
          normalizeVNode(() => controlsState.centerPlayBtnShow && (openBlock(), createBlock("div", _hoisted_1$2))),
          normalizeVNode(() => controlsState.centerPlayBtnShow && (openBlock(), createBlock("div", _hoisted_2))),
          gestureState.gestureType === "volume" ? (openBlock(), createBlock("div", {
            key: 0,
            class: {
              "uni-video-toast-container": true,
              "uni-video-toast-container-thin": gestureState.toastThin
            }
          }, [normalizeVNode(() => !gestureState.toastThin && (openBlock(), createBlock("span", _hoisted_3, [gestureState.volumeNew > 0 ? normalizeVNode(() => "") : normalizeVNode(() => "")]))), createVNode("div", {
            class: "uni-video-toast-draw",
            style: { width: `${gestureState.volumeNew * 100}%` }
          })])) : normalizeVNode(() => null),
          createVNode("div", { class: {
            "uni-video-toast": true,
            "uni-video-toast-progress": progressing.value
          } }, [
            createVNode("span", _hoisted_6, [normalizeVNode(() => formatTime(gestureState.currentTimeNew))]),
            _cache[0] || (_cache[0] = normalizeVNode(" / ", -1)),
            normalizeVNode(() => formatTime(videoState.currentDuration))
          ]),
          createVNode("div", _hoisted_7, [normalizeVNode(() => slots.default && slots.default())])
        ], 512);
      })();
    }
  };
}
ssrRegisterHelper(useVideoComponent, __moduleId);
class UniVideoElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniVideoElement && value instanceof UniViewElement && value.hasAttribute("uni-video") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$3 = { value: "VIDEO" };
const indexVapor$3 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Video",
  props: videoProps,
  emits: videoEmits,
  rootElement: {
    name: "uni-video",
    class: UniVideoElement
  },
  setup(props2, context) {
    const { rootRef, toggleControls, methods, render } = useVideoComponent(props2, context);
    const root = (openBlock(), createBlock("div", {
      "uni-video": "",
      "uni-view": "",
      ref: rootRef,
      id: props2.id
    }, [normalizeVNode(() => render())], 512));
    Object.assign(root, methods);
    initUniElement(root, uniTagName$3);
    return root;
  }
});
const onWebInvokeAppService = ({ name, arg }) => {
  if (name === "postMessage")
    ;
  else {
    switch (name) {
      case "navigateTo":
        uni.navigateTo(arg);
        break;
      case "navigateBack":
        uni.navigateBack(arg);
        break;
      case "switchTab":
        uni.switchTab(arg);
        break;
      case "reLaunch":
        uni.reLaunch(arg);
        break;
      case "redirectTo":
        uni.redirectTo(arg);
        break;
    }
  }
};
const initWebViewBridge = /* @__PURE__ */ once(
  () => UniServiceJSBridge.on(ON_WEB_INVOKE_APP_SERVICE, onWebInvokeAppService)
);
const webViewProps = {
  src: {
    type: String,
    default: ""
  }
};
class UniWebViewElement extends UniElement2 {
  static [Symbol.hasInstance](value) {
    const el = value;
    return this === UniWebViewElement && (el == null ? void 0 : el.nodeType) === 1 && el.localName === "iframe" && el.hasAttribute("uni-web-view") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$2 = { value: "WEB-VIEW" };
const indexVapor$2 = /* @__PURE__ */ defineBuiltInComponent({
  name: "WebView",
  props: webViewProps,
  emits: ["load"],
  rootElement: {
    name: "uni-web-view",
    class: UniWebViewElement
  },
  setup(props2, { emit: emit2 }) {
    initWebViewBridge();
    const rootRef = ref(null);
    const root = (openBlock(), createBlock("iframe", {
      "uni-web-view": "",
      "uni-view": "",
      class: "uni-webview",
      src: getRealPath(props2.src),
      ref: rootRef
    }, null, 512));
    initUniElement(root, uniTagName$2);
    return root;
  }
});
function createCallout(maps2) {
  function onAdd() {
    const div = this.div;
    const panes = this.getPanes();
    panes.floatPane.appendChild(div);
  }
  function onRemove() {
    const parentNode = this.div.parentNode;
    if (parentNode) {
      parentNode.removeChild(this.div);
    }
  }
  function createAMapText() {
    const option = this.option;
    this.Text = new maps2.Text({
      text: option.content,
      anchor: "bottom-center",
      // 设置文本标记锚点
      offset: new maps2.Pixel(0, option.offsetY - 16),
      style: {
        padding: (option.padding || 8) + "px",
        "line-height": (option.fontSize || 14) + "px",
        "border-radius": (option.borderRadius || 0) + "px",
        "border-color": `${option.bgColor || "#fff"} transparent transparent`,
        "background-color": option.bgColor || "#fff",
        "box-shadow": "0 2px 6px 0 rgba(114, 124, 245, .5)",
        "text-align": "center",
        "font-size": (option.fontSize || 14) + "px",
        color: option.color || "#000"
      },
      position: option.position
    });
    const event = maps2.event || maps2.Event;
    event.addListener(this.Text, "click", () => {
      this.callback();
    });
    this.Text.setMap(option.map);
  }
  function createBMapText() {
  }
  function removeAMapText() {
    if (this.Text) {
      this.option.map.remove(this.Text);
    }
  }
  function removeBMapText() {
    if (this.Text) {
      this.option.map.remove(this.Text);
    }
  }
  class Callout {
    constructor(option = {}, callback) {
      this.createAMapText = createAMapText;
      this.removeAMapText = removeAMapText;
      this.createBMapText = createBMapText;
      this.removeBMapText = removeBMapText;
      this.onAdd = onAdd;
      this.construct = onAdd;
      this.onRemove = onRemove;
      this.destroy = onRemove;
      this.option = option || {};
      const visible = this.visible = this.alwaysVisible = option.display === "ALWAYS";
      if (getIsAMap()) {
        this.callback = callback;
        if (this.visible) {
          this.createAMapText();
        }
      } else if (getIsBMap()) {
        if (this.visible) {
          this.createBMapText();
        }
      } else {
        const map = option.map;
        this.position = option.position;
        this.index = 1;
        const div = this.div = document.createElement("div");
        const divStyle = div.style;
        divStyle.position = "absolute";
        divStyle.whiteSpace = "nowrap";
        divStyle.transform = "translateX(-50%) translateY(-100%)";
        divStyle.zIndex = "1";
        divStyle.boxShadow = option.boxShadow || "none";
        divStyle.display = visible ? "block" : "none";
        const triangle = this.triangle = document.createElement("div");
        triangle.setAttribute(
          "style",
          "position: absolute;white-space: nowrap;border-width: 4px;border-style: solid;border-color: #fff transparent transparent;border-image: initial;font-size: 12px;padding: 0px;background-color: transparent;width: 0px;height: 0px;transform: translate(-50%, 100%);left: 50%;bottom: 0;"
        );
        this.setStyle(option);
        div.appendChild(triangle);
        if (map) {
          this.setMap(map);
        }
      }
    }
    set onclick(callback) {
      this.div.onclick = callback;
    }
    get onclick() {
      return this.div.onclick;
    }
    setOption(option) {
      this.option = option;
      if (option.display === "ALWAYS") {
        this.alwaysVisible = this.visible = true;
      } else {
        this.alwaysVisible = false;
      }
      if (getIsAMap()) {
        if (this.visible) {
          this.createAMapText();
        }
      } else if (getIsBMap()) {
        if (this.visible) {
          this.createBMapText();
        }
      } else {
        this.setPosition(option.position);
        this.setStyle(option);
      }
    }
    setStyle(option) {
      const div = this.div;
      const divStyle = div.style;
      div.innerText = option.content || "";
      divStyle.lineHeight = (option.fontSize || 14) + "px";
      divStyle.fontSize = (option.fontSize || 14) + "px";
      divStyle.padding = (option.padding || 8) + "px";
      divStyle.color = option.color || "#000";
      divStyle.borderRadius = (option.borderRadius || 0) + "px";
      divStyle.backgroundColor = option.bgColor || "#fff";
      divStyle.marginTop = "-" + ((option.top || 0) + 5) + "px";
      this.triangle.style.borderColor = `${option.bgColor || "#fff"} transparent transparent`;
    }
    setPosition(position) {
      this.position = position;
      this.draw();
    }
    draw() {
      const overlayProjection = this.getProjection();
      if (!this.position || !this.div || !overlayProjection) {
        return;
      }
      const pixel = overlayProjection.fromLatLngToDivPixel(
        this.position
      );
      const divStyle = this.div.style;
      divStyle.left = pixel.x + "px";
      divStyle.top = pixel.y + "px";
    }
    changed() {
      const divStyle = this.div.style;
      divStyle.display = this.visible ? "block" : "none";
    }
  }
  if (!getIsAMap() && !getIsBMap()) {
    const overlay = new (maps2.OverlayView || maps2.Overlay)();
    Callout.prototype.setMap = overlay.setMap;
    Callout.prototype.getMap = overlay.getMap;
    Callout.prototype.getPanes = overlay.getPanes;
    Callout.prototype.getProjection = overlay.getProjection;
    Callout.prototype.map_changed = overlay.map_changed;
    Callout.prototype.set = overlay.set;
    Callout.prototype.get = overlay.get;
    Callout.prototype.setOptions = overlay.setValues;
    Callout.prototype.bindTo = overlay.bindTo;
    Callout.prototype.bindsTo = overlay.bindsTo;
    Callout.prototype.notify = overlay.notify;
    Callout.prototype.setValues = overlay.setValues;
    Callout.prototype.unbind = overlay.unbind;
    Callout.prototype.unbindAll = overlay.unbindAll;
    Callout.prototype.addListener = overlay.addListener;
  }
  return Callout;
}
let maps;
const callbacksMap = {};
const GOOGLE_MAP_CALLBACKNAME = "__map_callback__";
function loadMaps(libraries, callback) {
  const mapInfo = getMapInfo();
  if (!mapInfo.key) {
    console.error("Map key not configured.");
    return;
  }
  const callbacks = callbacksMap[mapInfo.type] = callbacksMap[mapInfo.type] || [];
  if (maps) {
    callback(maps);
  } else if (window[mapInfo.type] && window[mapInfo.type].maps) {
    maps = getIsAMap() || getIsBMap() ? window[mapInfo.type] : window[mapInfo.type].maps;
    maps.Callout = maps.Callout || createCallout(maps);
    callback(maps);
  } else if (callbacks.length) {
    callbacks.push(callback);
  } else {
    callbacks.push(callback);
    const globalExt = window;
    const callbackName = GOOGLE_MAP_CALLBACKNAME + mapInfo.type;
    globalExt[callbackName] = function() {
      delete globalExt[callbackName];
      maps = getIsAMap() || getIsBMap() ? window[mapInfo.type] : window[mapInfo.type].maps;
      maps.Callout = createCallout(maps);
      callbacks.forEach((callback2) => callback2(maps));
      callbacks.length = 0;
    };
    if (getIsAMap()) {
      handleAMapSecurityPolicy(mapInfo);
    }
    const script = document.createElement("script");
    let src = getScriptBaseUrl(mapInfo.type);
    if (mapInfo.type === MapType.QQ) {
      libraries.push("geometry");
    }
    if (libraries.length) {
      src += `libraries=${libraries.join("%2C")}&`;
    }
    if (mapInfo.type === MapType.BMAP) {
      script.src = `${src}ak=${mapInfo.key}&callback=${callbackName}`;
    } else {
      script.src = `${src}key=${mapInfo.key}&callback=${callbackName}`;
    }
    script.onerror = function() {
      console.error("Map load failed.");
    };
    document.body.appendChild(script);
  }
}
const getScriptBaseUrl = (mapType) => {
  const urlMap = {
    qq: "https://map.qq.com/api/js?v=2.exp&",
    google: "https://maps.googleapis.com/maps/api/js?",
    AMap: "https://webapi.amap.com/maps?v=2.0&",
    BMapGL: "https://api.map.baidu.com/api?type=webgl&v=1.0&"
  };
  return urlMap[mapType];
};
function handleAMapSecurityPolicy(mapInfo) {
  window._AMapSecurityConfig = {
    securityJsCode: mapInfo.securityJsCode || "",
    serviceHost: mapInfo.serviceHost || ""
  };
}
const ICON_PATH_ORIGIN = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIQAAACECAMAAABmmnOVAAAC01BMVEUAAAAAef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef8Aef96quGStdqStdpbnujMzMzCyM7Gyc7Ky83MzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMwAef8GfP0yjfNWnOp0qOKKsdyYt9mju9aZt9mMstx1qeJYnekyjvIIfP0qivVmouaWttnMzMyat9lppOUujPQKffxhoOfNzc3Y2Njh4eHp6enu7u7y8vL19fXv7+/i4uLZ2dnOzs6auNgOf/sKff15quHR0dHx8fH9/f3////j4+N6quFdn+iywdPb29vw8PD+/v7c3NyywtLa2tr29vbS0tLd3d38/Pzf39/o6Ojc7f+q0v+HwP9rsf9dqv9Hnv9Vpv/q6urj8P+Vx/9Am/8Pgf8Iff/z8/OAvP95uf/n5+c5l//V6f+52v+y1//7+/vt7e0rkP/09PTQ0NDq9P8Whf+cy//W1tbe3t7A3v/m5ubs7OxOov/r6+vk5OQiaPjKAAAAknRSTlMACBZ9oB71/jiqywJBZATT6hBukRXv+zDCAVrkDIf4JbQsTb7eVeJLbwfa8Rh4G/OlPS/6/kxQ9/xdmZudoJxNVhng7B6wtWdzAtQOipcF1329wS44doK/BAkyP1pvgZOsrbnGXArAg34G2IsD1eMRe7bi7k5YnqFT9V0csyPedQyYD3p/Fje+hDpskq/MwpRBC6yKp2MAAAQdSURBVHja7Zn1exMxGIAPHbrhDsPdneHuNtzd3d3dIbjLh93o2o4i7TpgG1Jk0g0mMNwd/gTa5rq129reHnK5e/bk/TFNk/dJ7r5894XjGAwGg8GgTZasCpDIll1+hxw5vXLJLpEboTx5ZXbIhyzkl9fB28cqUaCgrBKFkI3CcjoUKYolihWXUSI7EihRUjaHXF52CVRKLoe8eZIdUOkyMknkRw6UlcehYAFHiXK+skgURk6Ul8OhQjFnCVRRBolKqRxQ5SzUHaqgNGSj7VCmalqJnDkoS5RF6ZCbroNvufQkUD6qEuXTdUA+3hQdqiEXVKfnUKOmK4latalJ1EEuoZZ6162HJ9x/4OChw0eOHj12/MTJU6dxG7XUu751tjNnz4ET5y9ctLZTSr0beKFLl89bpuUDrqgC1RqNWqsKuqqzNFw7e51S6u3tc+OmZUJ9kCHY6ECwOkRvab51iUrqXej2HYDQsHBjWgx3Ae7dppB6N2wEcF9jdMGDUIDGTaR2aNoM9FqjG7QmaN5CWgc/gIePjG559BigpZQOrYB/4jBfRGRUtDkmJjY6KjLCofkpD62lc2gDfMpWPIuLdwyV8XEpHgaddBZ+wBuSFcwJqSN2ovmZ/dfnOvCTxqGtwzq8SEjv4EhISn48eWgnhUP7DvDSvgzxrs6vV6+FLiro2EkCic4QKkzwJsH1KYreCp0eQhfyDl1B/w4P/xa5JVJ4U03QjbRD9x7wXlgH5IE3wmMBHXoSlugFAcI6f/AkkSi8q6HQm6xDn77wEQ8djTwSj3tqAMguRTe4ikeOQyJ4YV+KfkQl+oNW5GbY4gWOWgbwJ+kwAD6Fi90MK2ZsrIeBBCUGwRXbqJ+/iJMQliIEBhOU6AJhtlG/IpHE2bqrYQg5h6HA4yQiRqwEfkGCdTCMmMRw+IbPDCQaHCsCYAQxiZHw3TbmD/ESOHgHwShiEqPhp/gggYkSztIxxCRawy/bmEniJaJtfwiEscQkxkFgRqJESqQwwHhiEuMBp3Vm8RK/cZoHEzKXhCK2QxEPpiJe0YlKCFaKCNv/cYBNUsBRPlkJSc0U+dM7E9H0ThGJbgZT/iR7yj+VqMS06Qr4+OFm2JdCxIa8lugzkJs5K6MfxAaYPUcBpYG5khZJEkUUSb7DPCnKRfPBXj6M8FwuegoLpCgXcQszVjhbJFUJUee2hBhLoYTIcYtB57KY+opSMdVqwatSlZVj05aV//CwJLMX2DluaUcwhXm4ali2XOoLjxUrPV26zFtF4f5p0Gp310+z13BUWNvbehEXona6iAtX/zVZmtfN4WixfsNky4S6gCCVVq3RPLdfSfpv3MRRZfPoLc6Xs/5bt3EyMGzE9h07/Xft2t15z6i9+zgGg8FgMBgMBoPBYDAYDAYj8/APG67Rie8pUDsAAAAASUVORK5CYII=";
var MapType = /* @__PURE__ */ ((MapType2) => {
  MapType2["QQ"] = "qq";
  MapType2["GOOGLE"] = "google";
  MapType2["AMAP"] = "AMap";
  MapType2["BMAP"] = "BMapGL";
  MapType2["UNKNOWN"] = "";
  return MapType2;
})(MapType || {});
function getMapInfo() {
  if (__uniConfig.bMapKey) {
    return {
      type: "BMapGL",
      key: __uniConfig.bMapKey
    };
  }
  if (__uniConfig.qqMapKey) {
    return {
      type: "qq",
      key: __uniConfig.qqMapKey
    };
  }
  if (__uniConfig.googleMapKey) {
    return {
      type: "google",
      key: __uniConfig.googleMapKey
    };
  }
  if (__uniConfig.aMapKey) {
    return {
      type: "AMap",
      key: __uniConfig.aMapKey,
      securityJsCode: __uniConfig.aMapSecurityJsCode,
      serviceHost: __uniConfig.aMapServiceHost
    };
  }
  return {
    type: "",
    key: ""
  };
}
let IS_AMAP = false;
let hasGetIsAMap = false;
const getIsAMap = () => {
  if (hasGetIsAMap) {
    return IS_AMAP;
  } else {
    hasGetIsAMap = true;
    return IS_AMAP = getMapInfo().type === "AMap";
  }
};
const getIsBMap = () => {
  return getMapInfo().type === "BMapGL";
};
const props$4 = {
  id: {
    type: [Number, String],
    default: ""
  },
  latitude: {
    type: [Number, String],
    require: true
  },
  longitude: {
    type: [Number, String],
    require: true
  },
  title: {
    type: String,
    default: ""
  },
  iconPath: {
    type: String,
    require: true
  },
  rotate: {
    type: [Number, String],
    default: 0
  },
  alpha: {
    type: [Number, String],
    default: 1
  },
  width: {
    type: [Number, String],
    default: ""
  },
  height: {
    type: [Number, String],
    default: ""
  },
  callout: {
    type: Object,
    default: null
  },
  label: {
    type: Object,
    default: null
  },
  anchor: {
    type: Object,
    default: null
  },
  clusterId: {
    type: [Number, String],
    default: ""
  },
  customCallout: {
    type: Object,
    default: null
  },
  ariaLabel: {
    type: String,
    default: ""
  }
};
function useMarkerLabelStyle(id) {
  const className = "uni-map-marker-label-" + id;
  const styleEl = document.createElement("style");
  styleEl.id = className;
  document.head.appendChild(styleEl);
  onUnmounted(() => {
    styleEl.remove();
  });
  return function updateMarkerLabelStyle(style) {
    const newStyle = Object.assign({}, style, {
      position: "absolute",
      top: "70px",
      borderStyle: "solid"
    });
    const div = document.createElement("div");
    Object.keys(newStyle).forEach((key) => {
      div.style[key] = newStyle[key] || "";
    });
    styleEl.innerText = `.${className}{${div.getAttribute("style")}}`;
    return className;
  };
}
const MapMarker = /* @__PURE__ */ defineSystemComponent({
  name: "MapMarker",
  props: props$4,
  setup(props2) {
    const id = String(!isNaN(Number(props2.id)) ? props2.id : "");
    const onMapReady = inject("onMapReady");
    const updateMarkerLabelStyle = useMarkerLabelStyle(id);
    let marker;
    function removeMarker() {
      if (marker) {
        if (marker.label && "setMap" in marker.label) {
          marker.label.setMap(null);
        }
        if (marker.callout) {
          removeMarkerCallout(marker.callout);
        }
        marker.setMap(null);
      }
    }
    function removeMarkerCallout(callout) {
      if (getIsAMap()) {
        callout.removeAMapText();
      } else {
        callout.setMap(null);
      }
    }
    onMapReady((map, maps2, trigger) => {
      function updateMarker(option) {
        const title = option.title;
        let position;
        if (getIsAMap()) {
          position = new maps2.LngLat(option.longitude, option.latitude);
        } else if (getIsBMap()) {
          position = new maps2.Point(option.longitude, option.latitude);
        } else {
          position = new maps2.LatLng(option.latitude, option.longitude);
        }
        const img = new Image();
        let imgHeight = 0;
        img.onload = () => {
          const anchor = option.anchor || {};
          let icon;
          let w;
          let h2;
          let top;
          let x = typeof anchor.x === "number" ? anchor.x : 0.5;
          let y = typeof anchor.y === "number" ? anchor.y : 1;
          if (option.iconPath && (option.width || option.height)) {
            w = option.width || img.width / img.height * option.height;
            h2 = option.height || img.height / img.width * option.width;
          } else {
            w = img.width / 2;
            h2 = img.height / 2;
          }
          imgHeight = h2;
          top = h2 - (h2 - y * h2);
          if ("MarkerImage" in maps2) {
            icon = new maps2.MarkerImage(img.src, null, null, new maps2.Point(x * w, y * h2), new maps2.Size(w, h2));
          } else if ("Icon" in maps2) {
            icon = new maps2.Icon({
              image: img.src,
              size: new maps2.Size(w, h2),
              imageSize: new maps2.Size(w, h2),
              imageOffset: new maps2.Pixel(x * w, y * h2)
            });
          } else {
            icon = {
              url: img.src,
              anchor: new maps2.Point(x, y),
              size: new maps2.Size(w, h2)
            };
          }
          if (getIsBMap()) {
            marker = new maps2.Marker(new maps2.Point(position.lng, position.lat));
            map.addOverlay(marker);
          } else {
            marker.setPosition(position);
            marker.setIcon(icon);
          }
          if ("setRotation" in marker) {
            marker.setRotation(option.rotate || 0);
          }
          const labelOpt = option.label || {};
          if ("label" in marker) {
            marker.label.setMap(null);
            delete marker.label;
          }
          let label;
          if (labelOpt.content) {
            const labelStyle = {
              borderColor: labelOpt.borderColor,
              borderWidth: (Number(labelOpt.borderWidth) || 0) + "px",
              padding: (Number(labelOpt.padding) || 0) + "px",
              borderRadius: (Number(labelOpt.borderRadius) || 0) + "px",
              backgroundColor: labelOpt.bgColor,
              color: labelOpt.color,
              fontSize: (labelOpt.fontSize || 14) + "px",
              lineHeight: (labelOpt.fontSize || 14) + "px",
              marginLeft: (Number(labelOpt.anchorX || labelOpt.x) || 0) + "px",
              marginTop: (Number(labelOpt.anchorY || labelOpt.y) || 0) + "px"
            };
            if ("Label" in maps2) {
              label = new maps2.Label({
                position,
                map,
                clickable: false,
                content: labelOpt.content,
                style: labelStyle
              });
              marker.label = label;
            } else if ("setLabel" in marker) {
              if (getIsAMap()) {
                const content = `<div style="
                  margin-left:${labelStyle.marginLeft};
                  margin-top:${labelStyle.marginTop};
                  padding:${labelStyle.padding};
                  background-color:${labelStyle.backgroundColor};
                  border-radius:${labelStyle.borderRadius};
                  line-height:${labelStyle.lineHeight};
                  color:${labelStyle.color};
                  font-size:${labelStyle.fontSize};

                  ">
                  ${labelOpt.content}
                <div>`;
                marker.setLabel({
                  content,
                  direction: "bottom-right"
                });
              } else {
                const className = updateMarkerLabelStyle(labelStyle);
                marker.setLabel({
                  text: labelOpt.content,
                  color: labelStyle.color,
                  fontSize: labelStyle.fontSize,
                  className
                });
              }
            }
          }
          const calloutOpt = option.callout || {};
          let callout = marker.callout;
          let calloutStyle;
          if (calloutOpt.content || title) {
            if (getIsAMap() && calloutOpt.content) {
              calloutOpt.content = calloutOpt.content.replaceAll("\n", "<br/>");
            }
            const boxShadow = "0px 0px 3px 1px rgba(0,0,0,0.5)";
            let offsetY = -imgHeight / 2;
            if (option.width || option.height) {
              offsetY += 14 - imgHeight / 2;
            }
            calloutStyle = calloutOpt.content ? {
              position,
              map,
              top,
              // handle AMap callout offset
              offsetY,
              content: calloutOpt.content,
              color: calloutOpt.color,
              fontSize: calloutOpt.fontSize,
              borderRadius: calloutOpt.borderRadius,
              bgColor: calloutOpt.bgColor,
              padding: calloutOpt.padding,
              boxShadow: calloutOpt.boxShadow || boxShadow,
              display: calloutOpt.display
            } : {
              position,
              map,
              top,
              // handle AMap callout offset
              offsetY,
              content: title,
              boxShadow
            };
            if (callout) {
              callout.setOption(calloutStyle);
            } else {
              if (getIsAMap()) {
                const callback = () => {
                  if (id !== "") {
                    trigger("callouttap", {}, { markerId: Number(id) });
                  }
                };
                callout = marker.callout = new maps2.Callout(calloutStyle, callback);
              } else {
                callout = marker.callout = new maps2.Callout(calloutStyle);
                callout.div.onclick = function($event) {
                  if (id !== "") {
                    trigger("callouttap", $event, { markerId: Number(id) });
                  }
                  $event.stopPropagation();
                  $event.preventDefault();
                };
                if (getMapInfo().type === MapType.GOOGLE) {
                  callout.div.ontouchstart = function($event) {
                    $event.stopPropagation();
                  };
                  callout.div.onpointerdown = function($event) {
                    $event.stopPropagation();
                  };
                }
              }
            }
          } else {
            if (callout) {
              removeMarkerCallout(callout);
              delete marker.callout;
            }
          }
        };
        if (option.iconPath) {
          img.src = getRealPath(option.iconPath);
        } else {
          console.error("Marker.iconPath is required.");
        }
      }
      function addMarker(props3) {
        if (!getIsBMap()) {
          marker = new maps2.Marker({
            map,
            flat: true,
            autoRotation: false
          });
        }
        updateMarker(props3);
        const MapsEvent = maps2.event || maps2.Event;
        if (getIsBMap())
          ;
        else {
          MapsEvent.addListener(marker, "click", () => {
            const callout = marker.callout;
            if (callout && !callout.alwaysVisible) {
              if (getIsAMap()) {
                callout.visible = !callout.visible;
                if (callout.visible) {
                  marker.callout.createAMapText();
                } else {
                  marker.callout.removeAMapText();
                }
              } else {
                callout.set("visible", !callout.visible);
                if (callout.visible) {
                  const div = callout.div;
                  const parent = div.parentNode;
                  parent.removeChild(div);
                  parent.appendChild(div);
                }
              }
            }
            if (id) {
              trigger("markertap", {}, {
                markerId: Number(id),
                latitude: props3.latitude,
                longitude: props3.longitude
              });
            }
          });
        }
      }
      addMarker(props2);
      watch(props2, updateMarker);
    });
    if (id) {
      const addMapChidlContext = inject("addMapChidlContext");
      const removeMapChidlContext = inject("removeMapChidlContext");
      const context = {
        id,
        translate(data) {
          onMapReady((map, maps2, trigger) => {
            const destination = data.destination;
            const duration = data.duration;
            const autoRotate = !!data.autoRotate;
            let rotate = Number(data.rotate) || 0;
            let rotation = 0;
            if ("getRotation" in marker) {
              rotation = marker.getRotation();
            }
            const a = marker.getPosition();
            const b = new maps2.LatLng(destination.latitude, destination.longitude);
            const distance = maps2.geometry.spherical.computeDistanceBetween(a, b) / 1e3;
            const time = (typeof duration === "number" ? duration : 1e3) / (1e3 * 60 * 60);
            const speed = distance / time;
            const MapsEvent = maps2.event || maps2.Event;
            const movingEvent = MapsEvent.addListener(marker, "moving", (e) => {
              const latLng = e.latLng;
              const label = marker.label;
              if (label) {
                label.setPosition(latLng);
              }
              const callout = marker.callout;
              if (callout) {
                callout.setPosition(latLng);
              }
            });
            const event = MapsEvent.addListener(marker, "moveend", () => {
              event.remove();
              movingEvent.remove();
              marker.lastPosition = a;
              marker.setPosition(b);
              const label = marker.label;
              if (label) {
                label.setPosition(b);
              }
              const callout = marker.callout;
              if (callout) {
                callout.setPosition(b);
              }
              const cb = data.animationEnd;
              if (isFunction(cb)) {
                cb();
              }
            });
            let lastRtate = 0;
            if (autoRotate) {
              if (marker.lastPosition) {
                lastRtate = maps2.geometry.spherical.computeHeading(marker.lastPosition, a);
              }
              rotate = maps2.geometry.spherical.computeHeading(a, b) - lastRtate;
            }
            if ("setRotation" in marker) {
              marker.setRotation(rotation + rotate);
            }
            if ("moveTo" in marker) {
              marker.moveTo(b, speed);
            } else {
              marker.setPosition(b);
              MapsEvent.trigger(marker, "moveend", {});
            }
          });
        }
      };
      addMapChidlContext(context);
      onUnmounted(() => removeMapChidlContext(context));
    }
    onUnmounted(removeMarker);
    return [];
  }
});
const props$3 = {
  points: {
    type: Array,
    require: true
  },
  color: {
    type: String,
    default: "#000000"
  },
  width: {
    type: [Number, String],
    default: ""
  },
  dottedLine: {
    type: [Boolean, String],
    default: false
  },
  arrowLine: {
    type: [Boolean, String],
    default: false
  },
  arrowIconPath: {
    type: String,
    default: ""
  },
  borderColor: {
    type: String,
    default: "#000000"
  },
  borderWidth: {
    type: [Number, String],
    default: ""
  },
  colorList: {
    type: Array,
    default() {
      return [];
    }
  },
  level: {
    type: String,
    default: ""
  }
};
const MapPolyline = /* @__PURE__ */ defineSystemComponent({
  name: "MapPolyline",
  props: props$3,
  setup(props2) {
    const onMapReady = inject("onMapReady");
    let polyline;
    let polylineBorder;
    function removePolyline() {
      if (polyline) {
        polyline.setMap(null);
      }
      if (polylineBorder) {
        polylineBorder.setMap(null);
      }
    }
    onMapReady((map, maps2) => {
      function updatePolyline(option) {
        removePolyline();
        addPolyline(option);
      }
      function addPolyline(option) {
        const path = [];
        option.points.forEach((point) => {
          let pointPosition;
          if (getIsAMap()) {
            pointPosition = [point.longitude, point.latitude];
          } else if (getIsBMap()) {
            pointPosition = new maps2.Point(point.longitude, point.latitude);
          } else {
            pointPosition = new maps2.LatLng(point.latitude, point.longitude);
          }
          path.push(pointPosition);
        });
        const strokeWeight = Number(option.width) || 1;
        const { r: sr, g: sg, b: sb, a: sa } = hexToRgba(option.color);
        const { r: br, g: bg, b: bb, a: ba } = hexToRgba(option.borderColor);
        const polylineOptions = {
          map,
          clickable: false,
          path,
          strokeWeight,
          strokeColor: option.color || void 0,
          strokeDashStyle: option.dottedLine ? "dash" : "solid"
        };
        const borderWidth = Number(option.borderWidth) || 0;
        const polylineBorderOptions = {
          map,
          clickable: false,
          path,
          strokeWeight: strokeWeight + borderWidth * 2,
          strokeColor: option.borderColor || void 0,
          strokeDashStyle: option.dottedLine ? "dash" : "solid"
        };
        if ("Color" in maps2) {
          polylineOptions.strokeColor = new maps2.Color(sr, sg, sb, sa);
          polylineBorderOptions.strokeColor = new maps2.Color(br, bg, bb, ba);
        } else {
          polylineOptions.strokeColor = `rgb(${sr}, ${sg}, ${sb})`;
          polylineOptions.strokeOpacity = sa;
          polylineBorderOptions.strokeColor = `rgb(${br}, ${bg}, ${bb})`;
          polylineBorderOptions.strokeOpacity = ba;
        }
        if (borderWidth) {
          polylineBorder = new maps2.Polyline(polylineBorderOptions);
        }
        if (getIsBMap()) {
          polyline = new maps2.Polyline(polylineOptions.path, polylineOptions);
          map.addOverlay(polyline);
        } else {
          polyline = new maps2.Polyline(polylineOptions);
        }
      }
      addPolyline(props2);
      watch(props2, updatePolyline);
    });
    onUnmounted(removePolyline);
    return [];
  }
});
const props$2 = {
  latitude: {
    type: [Number, String],
    require: true
  },
  longitude: {
    type: [Number, String],
    require: true
  },
  color: {
    type: String,
    default: "#000000"
  },
  fillColor: {
    type: String,
    default: "#00000000"
  },
  radius: {
    type: [Number, String],
    require: true
  },
  strokeWidth: {
    type: [Number, String],
    default: ""
  },
  level: {
    type: String,
    default: ""
  }
};
const MapCircle = /* @__PURE__ */ defineSystemComponent({
  name: "MapCircle",
  props: props$2,
  setup(props2) {
    const onMapReady = inject("onMapReady");
    let circle;
    function removeCircle() {
      if (circle) {
        circle.setMap(null);
      }
    }
    onMapReady((map, maps2) => {
      function updateCircle(option) {
        removeCircle();
        addCircle(option);
      }
      function addCircle(option) {
        const center = getIsAMap() || getIsBMap() ? [option.longitude, option.latitude] : new maps2.LatLng(option.latitude, option.longitude);
        const circleOptions = {
          map,
          center,
          clickable: false,
          radius: option.radius,
          strokeWeight: Number(option.strokeWidth) || 1,
          strokeDashStyle: "solid"
        };
        if (getIsBMap()) {
          circleOptions.strokeColor = option.color;
          circleOptions.fillColor = option.fillColor || "#000";
          circleOptions.fillOpacity = 1;
        } else {
          const { r: fr, g: fg, b: fb, a: fa } = hexToRgba(option.fillColor);
          const { r: sr, g: sg, b: sb, a: sa } = hexToRgba(option.color);
          if ("Color" in maps2) {
            circleOptions.fillColor = new maps2.Color(fr, fg, fb, fa);
            circleOptions.strokeColor = new maps2.Color(sr, sg, sb, sa);
          } else {
            circleOptions.fillColor = `rgb(${fr}, ${fg}, ${fb})`;
            circleOptions.fillOpacity = fa;
            circleOptions.strokeColor = `rgb(${sr}, ${sg}, ${sb})`;
            circleOptions.strokeOpacity = sa;
          }
        }
        if (getIsBMap()) {
          let pt = new maps2.Point(
            // @ts-expect-error
            circleOptions.center[0],
            // @ts-expect-error
            circleOptions.center[1]
          );
          circle = new maps2.Circle(pt, circleOptions.radius, circleOptions);
          map.addOverlay(circle);
        } else {
          circle = new maps2.Circle(circleOptions);
          if (getIsAMap()) {
            map.add(circle);
          }
        }
      }
      addCircle(props2);
      watch(props2, updateCircle);
    });
    onUnmounted(removeCircle);
    return [];
  }
});
const _hoisted_1$1 = { class: "uni-map-control" };
const props$1 = {
  id: {
    type: [Number, String],
    default: ""
  },
  position: {
    type: Object,
    required: true
  },
  iconPath: {
    type: String,
    required: true
  },
  clickable: {
    type: [Boolean, String],
    default: ""
  },
  trigger: {
    type: Function,
    required: true
  }
};
const MapControl = /* @__PURE__ */ defineSystemComponent({
  name: "MapControl",
  props: props$1,
  setup(props2) {
    const imgPath = computed(() => getRealPath(props2.iconPath));
    const positionStyle = computed(() => {
      let positionStyle2 = `top:${props2.position.top || 0}px;left:${props2.position.left || 0}px;`;
      if (props2.position.width) {
        positionStyle2 += `width:${props2.position.width}px;`;
      }
      if (props2.position.height) {
        positionStyle2 += `height:${props2.position.height}px;`;
      }
      return positionStyle2;
    });
    return () => {
      return openBlock(), createBlock("div", _hoisted_1$1, [createVNode("img", {
        src: imgPath.value,
        style: positionStyle.value,
        class: "uni-map-control-icon"
      })]);
    };
  }
});
const CONTEXT_ID = "MAP_LOCATION";
const MapLocation = /* @__PURE__ */ defineSystemComponent({
  name: "MapLocation",
  setup() {
    const state = reactive({
      latitude: 0,
      longitude: 0,
      rotate: 0
    });
    const renderMarker = () => (openBlock(), createBlock(MapMarker, mergeProps({
      anchor: {
        x: 0.5,
        y: 0.5
      },
      width: "44",
      height: "44",
      iconPath: ICON_PATH_ORIGIN
    }, state), null, 16));
    return () => state.latitude ? renderMarker() : null;
  }
});
const props = {
  // 边框虚线，腾讯地图支持，google 高德 地图不支持，默认值为[0, 0] 为实线，非 [0, 0] 为虚线，H5 端无法像微信小程序一样控制虚线的间隔像素大小
  dashArray: {
    type: Array,
    default: () => [0, 0]
  },
  // 经纬度数组，[{latitude: 0, longitude: 0}]
  points: {
    type: Array,
    required: true
  },
  // 描边的宽度
  strokeWidth: {
    type: Number,
    default: 1
  },
  // 描边的颜色，十六进制
  strokeColor: {
    type: String,
    default: "#000000"
  },
  // 填充颜色，十六进制
  fillColor: {
    type: String,
    default: "#00000000"
  },
  // 设置多边形 Z 轴数值
  zIndex: {
    type: Number,
    default: 0
  }
};
const MapPolygon = /* @__PURE__ */ defineSystemComponent({
  name: "MapPolygon",
  props,
  setup(props2) {
    let polygonIns;
    const onMapReady = inject("onMapReady");
    onMapReady((map, maps2, trigger) => {
      function drawPolygon() {
        const { points, strokeWidth, strokeColor, dashArray, fillColor, zIndex } = props2;
        const path = points.map((item) => {
          const { latitude, longitude } = item;
          if (getIsAMap()) {
            return [longitude, latitude];
          } else if (getIsBMap()) {
            return new maps2.Point(longitude, latitude);
          } else {
            return new maps2.LatLng(latitude, longitude);
          }
        });
        const { r: fcR, g: fcG, b: fcB, a: fcA } = hexToRgba(fillColor);
        const { r: scR, g: scG, b: scB, a: scA } = hexToRgba(strokeColor);
        const polygonOptions = {
          //多边形是否可点击。
          clickable: true,
          //鼠标在多边形内的光标样式。
          cursor: "crosshair",
          //多边形是否可编辑。
          editable: false,
          // 地图实例，即要显示多边形的地图
          // @ts-expect-error
          map,
          // 区域填充色
          fillColor: "",
          //多边形的路径，以经纬度坐标数组构成。
          path,
          // 区域边框
          strokeColor: "",
          //多边形的边框样式。实线是solid，虚线是dash。
          strokeDashStyle: dashArray.some((item) => item > 0) ? "dash" : "solid",
          //多边形的边框线宽。
          strokeWeight: strokeWidth,
          //多边形是否可见。
          visible: true,
          //多边形的zIndex值。
          zIndex
        };
        if (maps2.Color) {
          polygonOptions.fillColor = new maps2.Color(fcR, fcG, fcB, fcA);
          polygonOptions.strokeColor = new maps2.Color(scR, scG, scB, scA);
        } else {
          polygonOptions.fillColor = `rgb(${fcR}, ${fcG}, ${fcB})`;
          polygonOptions.fillOpacity = fcA;
          polygonOptions.strokeColor = `rgb(${scR}, ${scG}, ${scB})`;
          polygonOptions.strokeOpacity = scA;
        }
        if (polygonIns) {
          polygonIns.setOptions(polygonOptions);
          return;
        }
        if (getIsBMap()) {
          polygonIns = new maps2.Polygon(polygonOptions.path, polygonOptions);
          map.addOverlay(polygonIns);
        } else {
          polygonIns = new maps2.Polygon(polygonOptions);
        }
      }
      drawPolygon();
      watch(props2, drawPolygon);
    });
    onUnmounted(() => {
      polygonIns == null ? void 0 : polygonIns.setMap(null);
    });
    return [];
  }
});
const mapProps = {
  id: {
    type: String,
    default: ""
  },
  latitude: {
    type: [String, Number],
    default: 0
  },
  longitude: {
    type: [String, Number],
    default: 0
  },
  scale: {
    type: [String, Number],
    default: 16
  },
  markers: {
    type: Array,
    default() {
      return [];
    }
  },
  includePoints: {
    type: Array,
    default() {
      return [];
    }
  },
  polyline: {
    type: Array,
    default() {
      return [];
    }
  },
  circles: {
    type: Array,
    default() {
      return [];
    }
  },
  controls: {
    type: Array,
    default() {
      return [];
    }
  },
  showLocation: {
    type: [Boolean, String],
    default: false
  },
  libraries: {
    type: Array,
    default() {
      return [];
    }
  },
  polygons: {
    type: Array,
    default: () => []
  }
};
function getPoints(points) {
  const newPoints = [];
  if (isArray(points)) {
    points.forEach((point) => {
      if (point && point.latitude && point.longitude) {
        newPoints.push({
          latitude: point.latitude,
          longitude: point.longitude
        });
      }
    });
  }
  return newPoints;
}
function getAMapPosition(maps2, latitude, longitude) {
  return new maps2.LngLat(longitude, latitude);
}
function getBMapPosition(maps2, latitude, longitude) {
  return new maps2.Point(longitude, latitude);
}
function getGoogleOrQQMapPosition(maps2, latitude, longitude) {
  return new maps2.LatLng(latitude, longitude);
}
function getMapPosition(maps2, latitude, longitude) {
  if (getIsBMap()) {
    return getBMapPosition(maps2, latitude, longitude);
  } else if (getIsAMap()) {
    return getAMapPosition(maps2, latitude, longitude);
  } else {
    return getGoogleOrQQMapPosition(
      maps2,
      latitude,
      longitude
    );
  }
}
function getLat(latLng) {
  if ("getLat" in latLng) {
    return latLng.getLat();
  } else {
    if (getIsBMap()) {
      return latLng.lat;
    }
    return latLng.lat();
  }
}
function getLng(latLng) {
  if ("getLng" in latLng) {
    return latLng.getLng();
  } else {
    if (getIsBMap()) {
      return latLng.lng;
    }
    return latLng.lng();
  }
}
function useMap(props2, rootRef, emit2) {
  const trigger = useCustomEvent(rootRef, emit2);
  const mapRef = ref(null);
  let maps2;
  let map;
  const state = reactive({
    latitude: Number(props2.latitude),
    longitude: Number(props2.longitude),
    includePoints: getPoints(props2.includePoints)
  });
  const onMapReadyCallbacks = [];
  let isMapReady;
  function onMapReady(callback) {
    if (isMapReady) {
      callback(map, maps2, trigger);
    } else {
      onMapReadyCallbacks.push(callback);
    }
  }
  function emitMapReady() {
    isMapReady = true;
    onMapReadyCallbacks.forEach((callback) => callback(map, maps2, trigger));
    onMapReadyCallbacks.length = 0;
  }
  let isBoundsReady;
  const onBoundsReadyCallbacks = [];
  function onBoundsReady(callback) {
    if (isBoundsReady) {
      callback();
    } else {
      onMapReadyCallbacks.push(callback);
    }
  }
  const contexts = {};
  function addMapChidlContext(context) {
    contexts[context.id] = context;
  }
  function removeMapChidlContext(context) {
    delete contexts[context.id];
  }
  watch(
    [() => props2.latitude, () => props2.longitude],
    ([latitudeVlaue, longitudeVlaue]) => {
      const latitude = Number(latitudeVlaue);
      const longitude = Number(longitudeVlaue);
      if (latitude !== state.latitude || longitude !== state.longitude) {
        state.latitude = latitude;
        state.longitude = longitude;
        if (map) {
          const centerPosition = getMapPosition(
            maps2,
            state.latitude,
            state.longitude
          );
          map.setCenter(centerPosition);
        }
      }
    }
  );
  watch(
    () => props2.includePoints,
    (points) => {
      state.includePoints = getPoints(points);
      if (isBoundsReady) {
        updateBounds();
      }
    },
    {
      deep: true
    }
  );
  function emitBoundsReady() {
    isBoundsReady = true;
    onBoundsReadyCallbacks.forEach((callback) => callback());
    onBoundsReadyCallbacks.length = 0;
  }
  function getMapInfo2() {
    const center = map.getCenter();
    return {
      scale: map.getZoom(),
      centerLocation: {
        latitude: getLat(center),
        longitude: getLng(center)
      }
    };
  }
  function updateCenter() {
    const centerPosition = getMapPosition(maps2, state.latitude, state.longitude);
    map.setCenter(centerPosition);
  }
  function updateBounds() {
    if (getIsAMap()) {
      const points = [];
      state.includePoints.forEach((point) => {
        points.push([point.longitude, point.latitude]);
      });
      const bounds = new maps2.Bounds(...points);
      map.setBounds(bounds);
    } else if (getIsBMap())
      ;
    else {
      const bounds = new maps2.LatLngBounds();
      state.includePoints.forEach(({ latitude, longitude }) => {
        const latLng = new maps2.LatLng(
          latitude,
          longitude
        );
        bounds.extend(latLng);
      });
      map.fitBounds(bounds);
    }
  }
  function initMap() {
    const mapEl = mapRef.value;
    const center = getMapPosition(maps2, state.latitude, state.longitude);
    const event = maps2.event || maps2.Event;
    const map2 = new maps2.Map(mapEl, {
      center,
      zoom: Number(props2.scale),
      // scrollwheel: false,
      disableDoubleClickZoom: true,
      mapTypeControl: false,
      zoomControl: false,
      scaleControl: false,
      panControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      keyboardShortcuts: false,
      minZoom: 5,
      maxZoom: 18,
      draggable: true
    });
    if (getIsBMap()) {
      map2.centerAndZoom(center, Number(props2.scale));
      map2.enableScrollWheelZoom();
      map2._printLog && map2._printLog("uniapp");
    }
    watch(
      () => props2.scale,
      (scale) => {
        map2.setZoom(Number(scale) || 16);
      }
    );
    onBoundsReady(() => {
      if (state.includePoints.length) {
        updateBounds();
        updateCenter();
      }
    });
    if (getIsBMap()) {
      map2.addEventListener("click", () => {
        trigger("tap", {}, {});
        trigger("click", {}, {});
      });
      map2.addEventListener("dragstart", () => {
        trigger("regionchange", {}, {
          type: "begin",
          causedBy: "gesture"
        });
      });
      map2.addEventListener("dragend", () => {
        trigger(
          "regionchange",
          {},
          extend(
            {
              type: "end",
              causedBy: "drag"
            },
            getMapInfo2()
          )
        );
      });
    } else {
      const boundsChangedEvent = event.addListener(
        map2,
        "bounds_changed",
        () => {
          boundsChangedEvent.remove();
          emitBoundsReady();
        }
      );
      event.addListener(map2, "complete", () => {
        emitBoundsReady();
      });
      event.addListener(map2, "click", () => {
        trigger("tap", {}, {});
        trigger("click", {}, {});
      });
      event.addListener(map2, "dragstart", () => {
        trigger("regionchange", {}, {
          type: "begin",
          causedBy: "gesture"
        });
      });
      event.addListener(map2, "dragend", () => {
        trigger(
          "regionchange",
          {},
          extend(
            {
              type: "end",
              causedBy: "drag"
            },
            getMapInfo2()
          )
        );
      });
      const zoomChangedCallback = () => {
        emit2("update:scale", map2.getZoom());
        trigger(
          "regionchange",
          {},
          extend(
            {
              type: "end",
              causedBy: "scale"
            },
            getMapInfo2()
          )
        );
      };
      event.addListener(map2, "zoom_changed", zoomChangedCallback);
      event.addListener(map2, "zoomend", zoomChangedCallback);
      event.addListener(map2, "center_changed", () => {
        const center2 = map2.getCenter();
        const latitude = getLat(center2);
        const longitude = getLng(center2);
        emit2("update:latitude", latitude);
        emit2("update:longitude", longitude);
      });
    }
    return map2;
  }
  try {
    const id = useContextInfo();
    useSubscribe(
      (type, data = {}) => {
        switch (type) {
          case "getCenterLocation":
            onMapReady(() => {
              const center = map.getCenter();
              callOptions(data, {
                latitude: getLat(center),
                longitude: getLng(center),
                errMsg: `${type}:ok`
              });
            });
            break;
          case "moveToLocation":
            {
              let latitude = Number(data.latitude);
              let longitude = Number(data.longitude);
              if (!latitude || !longitude) {
                const context = contexts[CONTEXT_ID];
                if (context) {
                  latitude = context.state.latitude;
                  longitude = context.state.longitude;
                }
              }
              if (latitude && longitude) {
                state.latitude = latitude;
                state.longitude = longitude;
                if (map) {
                  const centerPosition = getMapPosition(
                    maps2,
                    latitude,
                    longitude
                  );
                  map.setCenter(centerPosition);
                }
                onMapReady(() => {
                  callOptions(data, `${type}:ok`);
                });
              } else {
                callOptions(data, `${type}:fail`);
              }
            }
            break;
          case "translateMarker":
            onMapReady(() => {
              const context = contexts[data.markerId];
              if (context) {
                try {
                  context.translate(data);
                } catch (error) {
                  callOptions(data, `${type}:fail ${error.message}`);
                }
                callOptions(data, `${type}:ok`);
              } else {
                callOptions(data, `${type}:fail not found`);
              }
            });
            break;
          case "includePoints":
            state.includePoints = getPoints(data.includePoints);
            if (isBoundsReady || getIsAMap()) {
              updateBounds();
            }
            onBoundsReady(() => {
              callOptions(data, `${type}:ok`);
            });
            break;
          case "getRegion":
            onBoundsReady(() => {
              const latLngBounds = map.getBounds();
              const southwest = latLngBounds.getSouthWest();
              const northeast = latLngBounds.getNorthEast();
              callOptions(data, {
                southwest: {
                  latitude: getLat(southwest),
                  longitude: getLng(southwest)
                },
                northeast: {
                  latitude: getLat(northeast),
                  longitude: getLng(northeast)
                },
                errMsg: `${type}:ok`
              });
            });
            break;
          case "getScale":
            onMapReady(() => {
              callOptions(data, {
                scale: map.getZoom(),
                errMsg: `${type}:ok`
              });
            });
            break;
        }
      },
      id,
      true
    );
  } catch (error) {
  }
  onMounted(() => {
    loadMaps(props2.libraries, (result) => {
      maps2 = result;
      map = initMap();
      emitMapReady();
      trigger("updated", {}, {});
    });
  });
  provide("onMapReady", onMapReady);
  provide("addMapChidlContext", addMapChidlContext);
  provide("removeMapChidlContext", removeMapChidlContext);
  return {
    state,
    mapRef,
    trigger
  };
}
const mapEmits = [
  "markertap",
  "labeltap",
  "callouttap",
  "controltap",
  "regionchange",
  "tap",
  "click",
  "updated",
  "update:scale",
  "update:latitude",
  "update:longitude"
];
const _hoisted_1 = { style: "position: absolute;top: 0;width: 100%;height: 100%;overflow: hidden;pointer-events: none;" };
class UniMapElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniMapElement && value instanceof UniViewElement && value.hasAttribute("uni-map") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$1 = { value: "MAP" };
const indexVapor$1 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Map",
  props: mapProps,
  emits: mapEmits,
  rootElement: {
    name: "uni-map",
    class: UniMapElement
  },
  setup(props2, { emit: emit2, slots }) {
    const rootRef = ref(null);
    const { mapRef, trigger } = useMap(props2, rootRef, emit2);
    const root = (openBlock(), createBlock("div", {
      "uni-map": "",
      "uni-view": "",
      ref: rootRef,
      id: props2.id
    }, [
      createVNode("div", {
        ref: mapRef,
        style: "width: 100%; height: 100%; position: relative; overflow: hidden"
      }, null, 512),
      normalizeVNode(() => props2.markers.map((item) => (openBlock(), createBlock(MapMarker, mergeProps({ key: item.id }, item), null, 16)))),
      normalizeVNode(() => props2.polyline.map((item) => (openBlock(), createBlock(MapPolyline, item, null, 16)))),
      normalizeVNode(() => props2.circles.map((item) => (openBlock(), createBlock(MapCircle, item, null, 16)))),
      normalizeVNode(() => props2.controls.map((item) => (openBlock(), createBlock(MapControl, mergeProps(item, { trigger }), null, 16)))),
      normalizeVNode(() => props2.showLocation && (openBlock(), createBlock(MapLocation))),
      normalizeVNode(() => props2.polygons.map((item) => (openBlock(), createBlock(MapPolygon, item, null, 16)))),
      createVNode("div", _hoisted_1, [normalizeVNode(() => slots.default && slots.default())])
    ], 512));
    initUniElement(root, uniTagName$1);
    return root;
  }
});
const _AdConfig = class _AdConfig {
  constructor() {
    this._adConfig = null;
    this._isLoading = false;
    this._callbacks = [];
    this._configLast = 0;
  }
  static get instance() {
    if (!_AdConfig._instance) {
      _AdConfig._instance = new _AdConfig();
      _AdConfig._instance._init();
    }
    return _AdConfig._instance;
  }
  get adConfig() {
    return this._adConfig;
  }
  get isExpired() {
    if (this._adConfig == null) {
      return true;
    }
    if (!this._configLast) {
      return true;
    }
    return Math.abs(Date.now() - this._configLast) > _AdConfig.CACHE_TIME;
  }
  _init() {
    var config = this._getConfig();
    if (config === null || !config.last) {
      return;
    }
    if (Math.abs(Date.now() - config.last) <= _AdConfig.CACHE_TIME) {
      this._adConfig = config.data;
      this._configLast = config.last;
    }
  }
  get(adpid, success, fail) {
    _AdConfig.IC++;
    if (this._adConfig != null) {
      this._doCallback(adpid, success, fail);
      if (this.isExpired) {
        this._loadAdConfig(adpid);
      }
      return;
    }
    this._callbacks.push({
      adpid,
      success,
      fail
    });
    this._loadAdConfig(adpid);
  }
  _doCallback(adpid, success, fail) {
    _AdConfig.IS++;
    var { a, b } = this._adConfig;
    const adData = a[adpid];
    if (adData) {
      success(b, Array.isArray(adData) ? adData : [adData]);
    } else {
      fail(_AdConfig.ERROR_INVALID_ADPID);
    }
  }
  _loadAdConfig(adpid) {
    if (this._isLoading === true) {
      return;
    }
    this._isLoading = true;
    const appid = typeof __uniConfig !== "undefined" ? __uniConfig.appId ?? "" : "";
    uni.request({
      url: _AdConfig.URL,
      method: "GET",
      timeout: 8e3,
      data: {
        d: location.hostname,
        a: adpid,
        appid
      },
      dataType: "json",
      success: (res) => {
        const rd = res.data;
        if (rd.ret === 0) {
          const data = rd.data;
          this._adConfig = data;
          this._configLast = Date.now();
          this._setConfig(data);
          this._callbacks.forEach(({ adpid: adpid2, success, fail }) => {
            this._doCallback(adpid2, success, fail);
          });
        } else {
          this._callbacks.forEach((i) => {
            i.fail({ errCode: rd.ret, errMsg: rd.msg });
          });
        }
        this._callbacks = [];
      },
      fail: (err) => {
        this._callbacks.forEach((i) => {
          i.fail(err);
        });
        this._callbacks = [];
      },
      complete: (c) => {
        this._isLoading = false;
      }
    });
  }
  _getConfig() {
    if (!navigator.cookieEnabled || !window.localStorage) {
      return null;
    }
    var data = localStorage.getItem(_AdConfig.KEY);
    return data ? JSON.parse(data) : null;
  }
  _setConfig(data) {
    if (!navigator.cookieEnabled || !window.localStorage) {
      return null;
    }
    localStorage.setItem(
      _AdConfig.KEY,
      JSON.stringify({
        last: Date.now(),
        data
      })
    );
  }
};
_AdConfig.IC = 0;
_AdConfig.IS = 0;
_AdConfig.URL = "https://hac1.dcloud.net.cn/ah5v2";
_AdConfig.KEY = "uni_app_ad_config";
_AdConfig.CACHE_TIME = 1e3 * 60 * 10;
_AdConfig.ERROR_INVALID_ADPID = {
  "-5002": "invalid adpid"
};
let AdConfig = _AdConfig;
const _AdReport = class _AdReport {
  static get instance() {
    if (!_AdReport._instance) {
      _AdReport._instance = new _AdReport();
    }
    return _AdReport._instance;
  }
  constructor() {
    var config = this._getConfig();
    if (config && config.guid) {
      this._guid = config.guid;
      return;
    }
    this._guid = this._newGUID();
    this._setConfig(this._guid);
  }
  get(data) {
    this._process(
      Object.assign(data, {
        d: location.hostname,
        i: this._guid
      })
    );
  }
  _process(data) {
    uni.request({
      url: _AdReport.URL,
      method: "GET",
      data,
      dataType: "json",
      success: () => {
      }
    });
  }
  _newGUID() {
    let guid = "";
    const format = "xxxxxxxx-xxxx-4xxx-xxxx-xxxxxxxxxxxx";
    for (let i = 0; i < format.length; i++) {
      if (format[i] === "x") {
        guid += (Math.random() * 16 | 0).toString(16);
      } else {
        guid += format[i];
      }
    }
    return guid.toUpperCase();
  }
  _getConfig() {
    if (!navigator.cookieEnabled || !window.localStorage) {
      return null;
    }
    var data = localStorage.getItem(_AdReport.KEY);
    return data ? JSON.parse(data) : null;
  }
  _setConfig(guid) {
    if (!navigator.cookieEnabled || !window.localStorage) {
      return null;
    }
    localStorage.setItem(
      _AdReport.KEY,
      JSON.stringify({
        last: Date.now(),
        guid
      })
    );
  }
};
_AdReport.URL = "https://has1.dcloud.net.cn/ahl";
_AdReport.KEY = "uni_app_ad_guid";
let AdReport = _AdReport;
class AdScript {
  static get instance() {
    if (!AdScript._instance) {
      AdScript._instance = new AdScript();
    }
    return AdScript._instance;
  }
  constructor() {
    this._callback = {};
    this._cache = {};
  }
  load(data, success, fail) {
    const provider = data.provider;
    if (this._cache[provider] === void 0) {
      this.loadScript(data);
    }
    if (this._cache[provider] === 1) {
      success();
    } else {
      if (!this._callback[provider]) {
        this._callback[provider] = [];
      }
      this._callback[provider].push({
        success,
        fail
      });
    }
  }
  loadScript(data) {
    const provider = data.provider;
    this._cache[provider] = 0;
    const domid = "uniad_provider" + provider;
    const adScriptDom = document.getElementById(domid);
    const src = adScriptDom && adScriptDom.getAttribute("src");
    if (src) {
      this._cache[provider] = 1;
      return;
    }
    var ads = document.createElement("script");
    ads.setAttribute("id", domid);
    const script = data.script;
    for (const var1 in script) {
      ads.setAttribute(var1, script[var1]);
    }
    ads.onload = () => {
      this._cache[provider] = 1;
      this._callback[provider].forEach(({ success }) => {
        success();
      });
      this._callback[provider].length = 0;
    };
    ads.onerror = (err) => {
      this._cache[provider] = void 0;
      this._callback[provider].forEach(({ fail }) => {
        fail(err);
      });
      this._callback[provider].length = 0;
    };
    document.body.append(ads);
  }
}
const CHECK_RENDER_DELAY = 1e3;
const CHECK_RENDER_RETRY = 5;
const AD_PROVIDER = {
  GDT: "2",
  TUIA: "10035"
};
class AdRender {
  constructor(props2, trigger, rootRef, options) {
    this._pi = 0;
    this._pl = [];
    this._b = {};
    this._checkTimerCount = 0;
    this._currentChannel = null;
    this._tuiaData = null;
    this._checkTimer = null;
    this._adpid = props2.adpid;
    this._adpidWidescreen = props2.adpidWidescreen;
    this._widescreenWidth = props2.widescreenWidth;
    this._trigger = trigger;
    this._rootRef = rootRef;
    this._currentAdpid = this._adpid;
    this._hasCustomTuiaMaterial = options.hasCustomTuiaMaterial;
    this._setCustomTuiaVisible = options.setCustomTuiaVisible;
  }
  renderTuiaFromCustomMaterial() {
    if (!this._tuiaData) {
      return;
    }
    this._renderTuia(this._tuiaData);
  }
  get isWidescreen() {
    return this._rootRef.value && this._rootRef.value.clientWidth > this._widescreenWidth;
  }
  load(adpid) {
    this._currentAdpid = adpid || (this.isWidescreen ? this._adpidWidescreen : this._adpid);
    this._reset();
    AdConfig.instance.get(
      this._currentAdpid,
      (b, a) => {
        this._b = b;
        this._pl = a;
        this._renderAd();
      },
      (err) => {
        this._trigger("error", {}, err);
      }
    );
  }
  dispose() {
    this._clearCheckTimer();
    if (this._rootRef.value) {
      this._rootRef.value.innerHTML = "";
    }
  }
  _renderAd() {
    if (this._pi > this._pl.length - 1) {
      return;
    }
    const data = this._pl[this._pi];
    if (!data) {
      this._renderNext();
      return;
    }
    const providerId = String(data.a1);
    const providerConfig = this._b[providerId];
    if (!providerConfig) {
      this._renderNext();
      return;
    }
    const script = providerConfig.script || providerConfig.s;
    this._currentChannel = providerId;
    const id = this._randomId();
    this._createView(id);
    if (providerId === AD_PROVIDER.GDT) {
      window.TencentGDT = window.TencentGDT || [];
      AdScript.instance.load(
        { provider: providerId, script },
        () => {
          this._renderGdt(id, data);
        },
        (err) => {
          this._trigger("error", {}, err);
          this._renderNext();
        }
      );
      return;
    }
    if (providerId === AD_PROVIDER.TUIA) {
      AdScript.instance.load(
        { provider: providerId, script },
        () => {
          this._renderTuiaMaterial(id, data);
        },
        (err) => {
          this._trigger("error", {}, err);
          this._renderNext();
        }
      );
      return;
    }
    this._renderNext();
  }
  _createView(id) {
    if (!this._rootRef.value) {
      return null;
    }
    var adView = document.createElement("div");
    adView.setAttribute("id", id);
    adView.setAttribute("class", id);
    this._rootRef.value.innerHTML = "";
    this._rootRef.value.append(adView);
    return adView;
  }
  _renderGdt(id, data) {
    window.TencentGDT.push({
      placement_id: data.a3,
      app_id: data.a2,
      type: "native",
      count: 1,
      onComplete: (res) => {
        if (res && res.constructor === Array && res.length > 0) {
          window.TencentGDT.NATIVE.renderAd(res[0], id);
          this._trigger("load", {}, {});
        } else {
          this._trigger(
            "error",
            {},
            res || { errMsg: "No advertisement" }
          );
          this._renderNext();
        }
      }
    });
    this._startCheckTimer();
  }
  _renderTuiaMaterial(id, data) {
    const adView = document.getElementById(id);
    if (!adView) {
      this._trigger("error", {}, { errMsg: "Invalid ad container" });
      this._renderNext();
      return;
    }
    this._tuiaData = data;
    if (this._hasCustomTuiaMaterial()) {
      adView.innerHTML = "";
      let resolved = false;
      this._setCustomTuiaVisible(true, (hasContent2) => {
        if (resolved)
          return;
        resolved = true;
        if (hasContent2) {
          this.report(40, this._currentChannel || void 0);
          this._trigger("load", {}, {});
        } else {
          this._renderTuiaDefaultMaterial(adView, data);
        }
      });
      return;
    }
    this._renderTuiaDefaultMaterial(adView, data);
  }
  _renderTuiaDefaultMaterial(adView, data) {
    this._setCustomTuiaVisible(false);
    const materialSrc = this._getRandomTuiaMaterial(data == null ? void 0 : data.imgs, data == null ? void 0 : data.img);
    if (!materialSrc) {
      this._trigger("error", {}, {
        errMsg: "Invalid tuia material imgs/img"
      });
      this._renderNext();
      return;
    }
    const img = document.createElement("img");
    img.src = materialSrc;
    img.onerror = () => {
      this._trigger("error", {}, { errMsg: "Tuia material load fail" });
      this._renderNext();
    };
    img.alt = "ad";
    img.setAttribute("draggable", "false");
    img.style.width = "100%";
    img.style.height = "auto";
    img.style.display = "block";
    img.style.cursor = "pointer";
    img.onclick = () => {
      this._renderTuia(data);
    };
    adView.innerHTML = "";
    adView.append(img);
    this.report(40, this._currentChannel || void 0);
    this._trigger("load", {}, {});
  }
  _getRandomTuiaMaterial(imgs, img) {
    if (Array.isArray(imgs)) {
      const list2 = imgs.filter((item) => typeof item === "string" && item);
      if (list2.length) {
        const index2 = Math.floor(Math.random() * list2.length);
        return list2[index2];
      }
    }
    if (typeof img === "string") {
      return img;
    }
    return "";
  }
  _renderTuia(data) {
    this._setCustomTuiaVisible(false);
    const tuia = window.TuiaSDKLite;
    if (!tuia || typeof tuia.execute !== "function") {
      this._trigger("error", {}, { errMsg: "Invalid TuiaSDKLite" });
      this._renderNext();
      return;
    }
    tuia.execute({
      data: {
        pid: data.a3,
        fail_message: "ad load fail",
        product_name: document.title || location.hostname
      },
      success: (res) => {
        this._trigger("load", {}, res || {});
      },
      fail: (err) => {
        this._trigger(
          "error",
          {},
          err || { errMsg: "TuiaSDKLite execute fail" }
        );
        this._renderNext();
      }
    });
  }
  _renderAdView(provider, data) {
    var randomId = this._randomId();
    var adView = document.createElement("div");
    adView.setAttribute("class", randomId);
    this._rootRef.value.innerHTML = "";
    this._rootRef.value.append(adView);
    const scriptPath = provider.s || provider.script;
    if (!scriptPath || typeof scriptPath !== "string") {
      this._trigger("error", {}, { errMsg: "Invalid provider script" });
      this._renderNext();
      return;
    }
    try {
      let bindThis = window;
      const fn = scriptPath.split(".").reduce((total, currentValue) => {
        bindThis = total;
        return total[currentValue];
      }, window);
      fn.bind(bindThis)(data.a2, randomId, 2);
    } catch (err) {
      this._trigger("error", {}, err);
      this._renderNext();
      return;
    }
    this._startCheckTimer();
  }
  _renderNext() {
    if (this._pi >= this._pl.length - 1) {
      return;
    }
    this._pi++;
    this._renderAd();
  }
  _checkRender() {
    if (!this._rootRef.value) {
      return false;
    }
    var hasContent2 = this._rootRef.value.children.length > 0 && this._rootRef.value.clientHeight > 40;
    if (hasContent2) {
      this.report(40, this._currentChannel || void 0);
    }
    return hasContent2;
  }
  _startCheckTimer() {
    this._clearCheckTimer();
    this._checkTimer = setInterval(() => {
      this._checkTimerCount++;
      if (this._checkTimerCount >= CHECK_RENDER_RETRY) {
        this._clearCheckTimer();
        this._renderNext();
        return;
      }
      if (this._checkRender()) {
        this._clearCheckTimer();
      }
    }, CHECK_RENDER_DELAY);
  }
  _clearCheckTimer() {
    this._checkTimerCount = 0;
    if (this._checkTimer != null) {
      window.clearInterval(this._checkTimer);
      this._checkTimer = null;
    }
  }
  report(type, currentChannel) {
    const compilerVersion = typeof __uniConfig !== "undefined" ? __uniConfig.compilerVersion ?? "" : "";
    const reportData = {
      h: compilerVersion,
      a: this._currentAdpid,
      at: type
    };
    if (currentChannel) {
      reportData.t = currentChannel;
    }
    AdReport.instance.get(reportData);
  }
  _randomId() {
    var result = "";
    for (let i = 0; i < 4; i++) {
      result += (65536 * (1 + Math.random()) | 0).toString(16).substring(1);
    }
    return "_u" + result;
  }
  _reset() {
    this._b = {};
    this._pl = [];
    this._pi = 0;
    this._tuiaData = null;
    this._setCustomTuiaVisible(false);
    this._clearCheckTimer();
    if (this._rootRef.value) {
      this._rootRef.value.innerHTML = "";
    }
  }
}
const DEFAULT_WIDESCREEN_WIDTH = 750;
const adProps = {
  adpid: {
    type: String,
    default: ""
  },
  adpidWidescreen: {
    type: String,
    default: ""
  },
  widescreenWidth: {
    type: Number,
    default: DEFAULT_WIDESCREEN_WIDTH
  }
};
function useAd(props2, emit2, hasCustomTuiaMaterial) {
  const rootRef = ref(null);
  const customTuiaVisible = ref(
    false
  );
  const { $excludeAttrs, $listeners } = useAttrs({
    excludeListeners: true
  });
  const trigger = useCustomEvent(rootRef, emit2);
  const ad = new AdRender(props2, trigger, rootRef, {
    hasCustomTuiaMaterial,
    setCustomTuiaVisible: (visible, onRendered) => {
      customTuiaVisible.value = visible ? onRendered : false;
    }
  });
  watch(
    () => props2.adpid,
    (val) => {
      ad.load(val);
    }
  );
  watch(
    () => props2.adpidWidescreen,
    (val) => {
      ad.load(val);
    }
  );
  onMounted(() => {
    const compilerVersion = typeof __uniConfig !== "undefined" ? __uniConfig.compilerVersion ?? "" : "";
    ad.load(null);
    AdReport.instance.get({
      h: compilerVersion,
      a: props2.adpid,
      at: -3,
      ic: AdConfig.IC,
      is: AdConfig.IS
    });
  });
  onBeforeUnmount(() => {
    ad.dispose();
  });
  return { rootRef, customTuiaVisible, $excludeAttrs, $listeners, ad };
}
const uniTagName = { value: "AD" };
const indexVapor = /* @__PURE__ */ defineBuiltInComponent({
  inheritAttrs: false,
  name: "Ad",
  props: adProps,
  setup(props2, { emit: emit2, slots }) {
    const { rootRef, customTuiaVisible, $excludeAttrs, $listeners, ad } = useAd(
      props2,
      emit2,
      // Vapor 插槽会直接创建节点，只判断是否声明，不为探测而提前执行插槽。
      () => Boolean(slots.default)
    );
    let pendingMaterial;
    const confirmMaterial = () => {
      const pending = pendingMaterial;
      pendingMaterial = void 0;
      if (pending && rootRef.value && customTuiaVisible.value === pending.onRendered) {
        pending.onRendered(pending.hasContent);
      }
    };
    const renderCustomMaterial = () => {
      var _a;
      const onRendered = customTuiaVisible.value;
      if (typeof onRendered !== "function")
        return null;
      const content = (_a = slots.default) == null ? void 0 : _a.call(slots);
      pendingMaterial = {
        onRendered,
        hasContent: Boolean(content) && (!Array.isArray(content) || content.length > 0)
      };
      queuePostFlushCb(confirmMaterial);
      return content;
    };
    const root = (openBlock(), createBlock("div", mergeProps({
      "uni-ad": "",
      "uni-view": ""
    }, $listeners.value, $excludeAttrs.value, {
      adpid: props2.adpid,
      adpidWidescreen: props2.adpidWidescreen,
      widescreenWidth: props2.widescreenWidth
    }), [createVNode("div", {
      ref: rootRef,
      class: "uni-ad-container"
    }, null, 512), customTuiaVisible.value ? (openBlock(), createBlock("div", {
      key: 0,
      class: "uni-ad-custom-material"
    }, [normalizeVNode(() => renderCustomMaterial())])) : normalizeVNode(() => null)], 16));
    initUniElement(root, uniTagName);
    return root;
  }
});
const index$5 = /* @__PURE__ */ defineUnsupportedComponent("ad-content-page");
const index$4 = /* @__PURE__ */ defineUnsupportedComponent("ad-draw");
const index$3 = /* @__PURE__ */ defineUnsupportedComponent("camera");
const index$2 = /* @__PURE__ */ defineUnsupportedComponent("live-player");
const index$1 = /* @__PURE__ */ defineUnsupportedComponent("live-pusher");
function set(target, key, val) {
  return target[key] = val;
}
function $callMethod(method, ...args) {
  const fn = this[method];
  if (fn) {
    return fn(...args);
  }
  console.error(`method ${method} not found`);
  return null;
}
function createErrorHandler(app) {
  const userErrorHandler = app.config.errorHandler;
  return function errorHandler(err, instance, info) {
    if (userErrorHandler) {
      userErrorHandler(err, instance, info);
    }
    const appInstance = app._instance;
    if (!appInstance || !appInstance.proxy) {
      throw err;
    }
    if (appInstance[ON_ERROR]) {
      {
        invokeHook(appInstance.proxy, ON_ERROR, err);
      }
    } else {
      logError(err, info, instance == null ? void 0 : instance.$, false);
    }
  };
}
function mergeAsArray(to, from) {
  return to ? [...new Set([].concat(to, from))] : from;
}
function initOptionMergeStrategies(optionMergeStrategies) {
  UniLifecycleHooks.forEach((name) => {
    optionMergeStrategies[name] = mergeAsArray;
  });
}
let realAtob;
const b64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
const b64re = /^(?:[A-Za-z\d+/]{4})*?(?:[A-Za-z\d+/]{2}(?:==)?|[A-Za-z\d+/]{3}=?)?$/;
if (typeof atob !== "function") {
  realAtob = function(str) {
    str = String(str).replace(/[\t\n\f\r ]+/g, "");
    if (!b64re.test(str)) {
      throw new Error(
        "Failed to execute 'atob' on 'Window': The string to be decoded is not correctly encoded."
      );
    }
    str += "==".slice(2 - (str.length & 3));
    var bitmap;
    var result = "";
    var r1;
    var r2;
    var i = 0;
    for (; i < str.length; ) {
      bitmap = b64.indexOf(str.charAt(i++)) << 18 | b64.indexOf(str.charAt(i++)) << 12 | (r1 = b64.indexOf(str.charAt(i++))) << 6 | (r2 = b64.indexOf(str.charAt(i++)));
      result += r1 === 64 ? String.fromCharCode(bitmap >> 16 & 255) : r2 === 64 ? String.fromCharCode(bitmap >> 16 & 255, bitmap >> 8 & 255) : String.fromCharCode(
        bitmap >> 16 & 255,
        bitmap >> 8 & 255,
        bitmap & 255
      );
    }
    return result;
  };
} else {
  realAtob = atob;
}
function b64DecodeUnicode(str) {
  return decodeURIComponent(
    realAtob(str).split("").map(function(c) {
      return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
    }).join("")
  );
}
function getCurrentUserInfo() {
  const token = uni.getStorageSync("uni_id_token") || "";
  const tokenArr = token.split(".");
  if (!token || tokenArr.length !== 3) {
    return {
      uid: null,
      role: [],
      permission: [],
      tokenExpired: 0
    };
  }
  let userInfo;
  try {
    userInfo = JSON.parse(b64DecodeUnicode(tokenArr[1]));
  } catch (error) {
    throw new Error("获取当前用户信息出错，详细错误信息为：" + error.message);
  }
  userInfo.tokenExpired = userInfo.exp * 1e3;
  delete userInfo.exp;
  delete userInfo.iat;
  return userInfo;
}
function uniIdMixin(globalProperties) {
  globalProperties.uniIDHasRole = function(roleId) {
    const { role } = getCurrentUserInfo();
    return role.indexOf(roleId) > -1;
  };
  globalProperties.uniIDHasPermission = function(permissionId) {
    const { permission } = getCurrentUserInfo();
    return this.uniIDHasRole("admin") || permission.indexOf(permissionId) > -1;
  };
  globalProperties.uniIDTokenValid = function() {
    const { tokenExpired } = getCurrentUserInfo();
    return tokenExpired > Date.now();
  };
}
function initApp(app) {
  const appConfig = app.config;
  appConfig.errorHandler = invokeCreateErrorHandler(app, createErrorHandler);
  initOptionMergeStrategies(appConfig.optionMergeStrategies);
  const globalProperties = appConfig.globalProperties;
  {
    if (__UNI_FEATURE_UNI_CLOUD__) {
      uniIdMixin(globalProperties);
    }
  }
  {
    globalProperties.$set = set;
    globalProperties.$callMethod = $callMethod;
  }
  {
    invokeCreateVueAppHook(app);
  }
}
function initRouter(app) {
  const router = createRouter(createRouterOptions());
  router.beforeEach((to, from) => {
  });
  app.router = router;
  app.use(router);
}
const scrollBehavior = (to, from, savedPosition) => {
  {
    return false;
  }
};
function createRouterOptions() {
  return {
    history: initHistory(),
    strict: !!__uniConfig.router.strict,
    routes: __uniRoutes,
    scrollBehavior
  };
}
function initHistory() {
  let { routerBase } = __uniConfig.router;
  if (routerBase === "/") {
    routerBase = "";
  }
  {
    return createMemoryHistory(routerBase);
  }
}
const index = {
  install(app) {
    initApp(app);
    if ((process.env.NODE_ENV !== "production" || false) && !app.config.warnHandler) {
      app.config.warnHandler = warnHandler;
    }
    if (__UNI_FEATURE_PAGES__) {
      initRouter(app);
    }
  }
};
function warnHandler(msg, instance, trace) {
  if (instance) {
    const internalInstance = "$" in instance ? instance.$ : instance;
    const name = internalInstance.type.name;
    if ("PageMetaHead" === name) {
      return;
    }
    const parent = internalInstance.parent;
    if (parent && parent.type.name === "PageMeta") {
      return;
    }
  }
  const warnArgs = [`[Vue warn]: ${msg}`];
  if (trace.length) {
    warnArgs.push(`
`, trace);
  }
  console.warn(...warnArgs);
}
const UniViewJSBridge$1 = /* @__PURE__ */ extend(ViewJSBridge, {
  publishHandler(event, args, pageId) {
    UniServiceJSBridge.subscribeHandler(event, args, pageId);
  }
});
const request = /* @__PURE__ */ defineTaskApi(
  API_REQUEST,
  ({
    url,
    data,
    header = {},
    method,
    dataType: dataType2,
    responseType,
    enableChunked,
    withCredentials,
    timeout = __uniConfig.networkTimeout.request,
    // @ts-expect-error 内部isUTS参数
    isUTS
  }, { resolve, reject }) => {
    {
      timeout = timeout == null ? __uniConfig.networkTimeout.request : timeout;
    }
    let body = null;
    const contentType = normalizeContentType(header);
    if (method !== "GET") {
      if (isString(data) || data instanceof ArrayBuffer) {
        body = data;
      } else {
        if (contentType === "json") {
          try {
            body = JSON.stringify(data);
          } catch (error) {
            body = data.toString();
          }
        } else if (contentType === "urlencoded") {
          const bodyArray = [];
          for (const key in data) {
            if (hasOwn(data, key)) {
              bodyArray.push(
                encodeURIComponent(key) + "=" + encodeURIComponent(data[key])
              );
            }
          }
          body = bodyArray.join("&");
        } else {
          body = data.toString();
        }
      }
    }
    let requestTask;
    if (!enableChunked) {
      const xhr = new XMLHttpRequest();
      requestTask = new RequestTask(xhr);
      xhr.open(method, url);
      for (const key in header) {
        if (hasOwn(header, key)) {
          xhr.setRequestHeader(key, header[key]);
        }
      }
      const timer = setTimeout(function() {
        xhr.onload = xhr.onabort = xhr.onerror = null;
        requestTask.abort();
        reject("timeout", { errCode: 5 });
      }, timeout);
      xhr.responseType = responseType;
      xhr.onload = function() {
        clearTimeout(timer);
        const statusCode = xhr.status;
        let res = responseType === "text" ? xhr.responseText : xhr.response;
        if (responseType === "text") {
          res = parseResponseText(res, responseType, dataType2, isUTS);
        }
        resolve({
          data: res,
          statusCode,
          header: parseHeaders(xhr.getAllResponseHeaders()),
          cookies: []
        });
      };
      xhr.onabort = function() {
        clearTimeout(timer);
        reject("abort", { errCode: 600003 });
      };
      xhr.onerror = function() {
        clearTimeout(timer);
        reject(void 0, { errCode: 5 });
      };
      xhr.withCredentials = withCredentials;
      xhr.send(body);
    } else {
      if (typeof window.fetch === void 0 || typeof window.AbortController === void 0) {
        throw new Error(
          "fetch or AbortController is not supported in this environment"
        );
      }
      const controller = new AbortController();
      const signal = controller.signal;
      requestTask = new RequestTask(controller);
      const fetchOptions = {
        method,
        headers: header,
        body,
        signal,
        credentials: withCredentials ? "include" : "same-origin"
      };
      const timer = setTimeout(function() {
        requestTask.abort();
        reject("timeout", { errCode: 5 });
      }, timeout);
      fetchOptions.signal.addEventListener("abort", function() {
        clearTimeout(timer);
        reject("abort", { errCode: 600003 });
      });
      window.fetch(url, fetchOptions).then(
        (response) => {
          const statusCode = response.status;
          const header2 = response.headers;
          const body2 = response.body;
          const headerObj = {};
          header2.forEach((value, key) => {
            headerObj[key] = value;
          });
          const cookies = cookiesParse(headerObj);
          requestTask._emitter.emit("headersReceived", {
            header: headerObj,
            statusCode,
            cookies
          });
          if (!body2) {
            resolve({
              data: "",
              statusCode,
              header: headerObj,
              cookies
            });
            return;
          }
          const reader = body2.getReader();
          const bodyBuffers = [];
          const streamReaderRead = () => {
            reader.read().then(({ done, value }) => {
              if (done) {
                const result = concatArrayBuffers(bodyBuffers);
                let res = responseType === "text" ? new TextDecoder().decode(result) : result;
                if (responseType === "text") {
                  res = parseResponseText(res, responseType, dataType2, isUTS);
                }
                resolve({
                  data: res,
                  statusCode,
                  header: headerObj,
                  cookies
                });
                return;
              }
              const chunk = value;
              bodyBuffers.push(chunk);
              requestTask._emitter.emit("chunkReceived", {
                data: chunk
              });
              streamReaderRead();
            });
          };
          streamReaderRead();
        },
        (error) => {
          reject(error, { errCode: 5 });
        }
      );
    }
    return requestTask;
  },
  RequestProtocol,
  RequestOptions
);
const cookiesParse = (header) => {
  let cookiesStr = header["Set-Cookie"] || header["set-cookie"];
  let cookiesArr = [];
  if (!cookiesStr) {
    return [];
  }
  if (cookiesStr[0] === "[" && cookiesStr[cookiesStr.length - 1] === "]") {
    cookiesStr = cookiesStr.slice(1, -1);
  }
  const handleCookiesArr = cookiesStr.split(";");
  for (let i = 0; i < handleCookiesArr.length; i++) {
    if (handleCookiesArr[i].indexOf("Expires=") !== -1 || handleCookiesArr[i].indexOf("expires=") !== -1) {
      cookiesArr.push(handleCookiesArr[i].replace(",", ""));
    } else {
      cookiesArr.push(handleCookiesArr[i]);
    }
  }
  cookiesArr = cookiesArr.join(";").split(",");
  return cookiesArr;
};
function concatArrayBuffers(buffers) {
  const totalLength = buffers.reduce((acc, buf) => acc + buf.byteLength, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  for (const buffer of buffers) {
    result.set(new Uint8Array(buffer), offset);
    offset += buffer.byteLength;
  }
  return result.buffer;
}
function normalizeContentType(header) {
  const name = Object.keys(header).find(
    (name2) => name2.toLowerCase() === "content-type"
  );
  if (!name) {
    return;
  }
  const contentType = header[name];
  if (name !== "Content-Type") {
    header["Content-Type"] = header[name];
    delete header[name];
  }
  if (!contentType) {
    return "string";
  }
  if (contentType.indexOf("application/json") === 0) {
    return "json";
  } else if (contentType.indexOf("application/x-www-form-urlencoded") === 0) {
    return "urlencoded";
  }
  return "string";
}
class RequestTask {
  constructor(controller) {
    this._requestOnChunkReceiveCallbackId = 0;
    this._requestOnChunkReceiveCallbacks = /* @__PURE__ */ new Map();
    this._requestOnHeadersReceiveCallbackId = 0;
    this._requestOnHeadersReceiveCallbacks = /* @__PURE__ */ new Map();
    this._emitter = new Emitter();
    this._controller = controller;
  }
  abort() {
    if (this._controller) {
      this._controller.abort();
      delete this._controller;
    }
  }
  onHeadersReceived(callback) {
    this._emitter.on("headersReceived", callback);
    this._requestOnHeadersReceiveCallbackId++;
    this._requestOnHeadersReceiveCallbacks.set(
      this._requestOnHeadersReceiveCallbackId,
      callback
    );
    return this._requestOnHeadersReceiveCallbackId;
  }
  offHeadersReceived(callback) {
    if (callback == null) {
      this._emitter.off("headersReceived");
      return;
    }
    if (typeof callback === "function") {
      this._requestOnHeadersReceiveCallbacks.forEach((cb, id) => {
        if (cb === callback) {
          this._requestOnHeadersReceiveCallbacks.delete(id);
          this._emitter.off("headersReceived", callback);
        }
      });
      return;
    }
    const callbackFn = this._requestOnHeadersReceiveCallbacks.get(callback);
    if (!callbackFn) {
      return;
    }
    this._requestOnHeadersReceiveCallbacks.delete(callback);
    this._emitter.off("headersReceived", callbackFn);
  }
  onChunkReceived(callback) {
    this._emitter.on("chunkReceived", callback);
    this._requestOnChunkReceiveCallbackId++;
    this._requestOnChunkReceiveCallbacks.set(
      this._requestOnChunkReceiveCallbackId,
      callback
    );
    return this._requestOnChunkReceiveCallbackId;
  }
  offChunkReceived(callback) {
    if (callback == null) {
      this._emitter.off("chunkReceived");
      return;
    }
    if (typeof callback === "function") {
      this._requestOnChunkReceiveCallbacks.forEach((cb, id) => {
        if (cb === callback) {
          this._requestOnChunkReceiveCallbacks.delete(id);
          this._emitter.off("chunkReceived", callback);
        }
      });
      return;
    }
    const callbackFn = this._requestOnChunkReceiveCallbacks.get(callback);
    if (!callbackFn) {
      return;
    }
    this._requestOnChunkReceiveCallbacks.delete(callback);
    this._emitter.off("chunkReceived", callbackFn);
  }
}
function parseHeaders(headers) {
  const headersObject = {};
  headers.split(LINEFEED).forEach((header) => {
    const find = header.match(/(\S+\s*):\s*(.*)/);
    if (!find || find.length !== 3) {
      return;
    }
    headersObject[find[1]] = find[2];
  });
  return headersObject;
}
function parseResponseText(responseText, responseType, dataType2, isUTS) {
  let res = responseText;
  if (responseType === "text" && dataType2 === "json") {
    try {
      if (isUTS) {
        res = UTS.JSON.parse(res) || res;
      } else {
        res = JSON.parse(res);
      }
    } catch (error) {
    }
  }
  return res;
}
const STORAGE_KEYS = "uni-storage-keys";
function parseValue(value, isUTS) {
  const types = ["object", "string", "number", "boolean", "undefined"];
  try {
    const object = isString(value) ? JSON.parse(value) : value;
    const type = object.type;
    if (types.indexOf(type) >= 0) {
      const keys = Object.keys(object);
      if (keys.length === 2 && "data" in object) {
        if (typeof object.data === type) {
          if (type === "object" && isUTS) {
            return UTS.JSON.parse(JSON.stringify(object.data));
          }
          return object.data;
        }
        if (type === "object" && /^\d{4}-\d{2}-\d{2}T\d{2}\:\d{2}\:\d{2}\.\d{3}Z$/.test(object.data)) {
          return new Date(object.data);
        }
      } else if (keys.length === 1) {
        return "";
      }
    }
  } catch (error) {
  }
}
const setStorageSync = /* @__PURE__ */ defineSyncApi(
  API_SET_STORAGE_SYNC,
  (key, data) => {
    const type = typeof data;
    const value = type === "string" ? data : JSON.stringify({
      type,
      data
    });
    localStorage.setItem(key, value);
  },
  SetStorageSyncProtocol
);
const setStorage = /* @__PURE__ */ defineAsyncApi(
  API_SET_STORAGE,
  ({ key, data }, { resolve, reject }) => {
    try {
      setStorageSync(key, data);
      resolve();
    } catch (error) {
      reject(error.message);
    }
  },
  SetStorageProtocol
);
function getStorageOrigin(key, isUTS) {
  const value = localStorage && localStorage.getItem(key);
  if (!isString(value)) {
    throw new Error("data not found");
  }
  let data = value;
  try {
    const object = JSON.parse(value);
    const result = parseValue(object, isUTS);
    if (result !== void 0) {
      data = result;
    }
  } catch (error) {
  }
  return data;
}
const getStorageSync = /* @__PURE__ */ defineSyncApi(
  API_GET_STORAGE_SYNC,
  // @ts-expect-error 内部isUTS参数
  (key, isUTS) => {
    try {
      return getStorageOrigin(key, isUTS);
    } catch (error) {
      return "";
    }
  },
  GetStorageSyncProtocol
);
const getStorage = /* @__PURE__ */ defineAsyncApi(
  API_GET_STORAGE,
  // @ts-expect-error 内部isUTS参数
  ({ key, isUTS }, { resolve, reject }) => {
    try {
      const data = getStorageOrigin(key, isUTS);
      resolve({
        data
      });
    } catch (error) {
      reject(error.message);
    }
  },
  GetStorageProtocol
);
const removeStorageSync = /* @__PURE__ */ defineSyncApi(
  API_REMOVE_STORAGE,
  (key) => {
    if (localStorage) {
      localStorage.removeItem(key);
    }
  },
  RemoveStorageSyncProtocol
);
const removeStorage = /* @__PURE__ */ defineAsyncApi(
  API_REMOVE_STORAGE,
  ({ key }, { resolve }) => {
    removeStorageSync(key);
    resolve();
  },
  RemoveStorageProtocol
);
const clearStorageSync = /* @__PURE__ */ defineSyncApi(
  "clearStorageSync",
  () => {
    if (localStorage) {
      localStorage.clear();
    }
  }
);
const clearStorage = /* @__PURE__ */ defineAsyncApi(
  "clearStorage",
  (_, { resolve }) => {
    clearStorageSync();
    resolve();
  }
);
const getStorageInfoSync = /* @__PURE__ */ defineSyncApi(
  "getStorageInfoSync",
  () => {
    const length = localStorage && localStorage.length || 0;
    const keys = [];
    let currentSize = 0;
    for (let index2 = 0; index2 < length; index2++) {
      const key = localStorage.key(index2);
      const value = localStorage.getItem(key) || "";
      currentSize += key.length + value.length;
      if (key !== STORAGE_KEYS) {
        keys.push(key);
      }
    }
    return {
      keys,
      currentSize: Math.ceil(currentSize * 2 / 1024),
      limitSize: Number.MAX_VALUE
    };
  }
);
const getStorageInfo = /* @__PURE__ */ defineAsyncApi(
  "getStorageInfo",
  (_, { resolve }) => {
    resolve(getStorageInfoSync());
  }
);
let browserInfo;
function initBrowserInfo() {
  {
    return browserInfo = {};
  }
}
const getDeviceInfo = /* @__PURE__ */ defineSyncApi(
  "getDeviceInfo",
  () => {
    initBrowserInfo();
    const {
      deviceBrand,
      deviceModel,
      brand,
      model,
      platform,
      system,
      deviceOrientation,
      deviceType,
      osname,
      osversion
    } = browserInfo;
    return extend({
      brand,
      deviceBrand,
      deviceModel,
      devicePixelRatio: 1,
      deviceId: Date.now() + "" + Math.floor(Math.random() * 1e7),
      deviceOrientation,
      deviceType,
      model,
      osName: osname ? osname.toLowerCase() : void 0,
      osVersion: osversion,
      platform,
      system
    });
  }
);
const getAppBaseInfo = /* @__PURE__ */ defineSyncApi(
  "getAppBaseInfo",
  () => {
    initBrowserInfo();
    const { theme, language, browserName, browserVersion } = browserInfo;
    return extend(
      {
        appId: __uniConfig.appId,
        appName: __uniConfig.appName,
        appVersion: __uniConfig.appVersion,
        appVersionCode: __uniConfig.appVersionCode,
        appLanguage: getLocale ? getLocale() : language,
        enableDebug: false,
        hostSDKVersion: void 0,
        hostPackageName: void 0,
        hostFontSizeSetting: void 0,
        hostName: browserName,
        hostVersion: browserVersion,
        hostTheme: theme,
        hostLanguage: language,
        isUniAppX: true,
        language,
        SDKVersion: "",
        theme,
        uniPlatform: "web",
        uniCompileVersion: __uniConfig.compilerVersion,
        uniCompilerVersion: __uniConfig.compilerVersion,
        uniRuntimeVersion: __uniConfig.compilerVersion,
        version: ""
      },
      {
        uniCompilerVersionCode: parseFloat(__uniConfig.compilerVersion),
        uniRuntimeVersionCode: parseFloat(__uniConfig.compilerVersion),
        uniRuntimeVersion: __uniConfig.compilerVersion
      }
    );
  }
);
const getSystemInfoSync = /* @__PURE__ */ defineSyncApi(
  "getSystemInfoSync",
  () => {
    {
      return {
        deviceId: Date.now() + "" + Math.floor(Math.random() * 1e7),
        platform: "nodejs"
      };
    }
  }
);
function setNavigationBar(pageMeta, type, args, resolve, reject) {
  if (!pageMeta) {
    return reject("page not found");
  }
  const { navigationBar } = pageMeta;
  switch (type) {
    case API_SET_NAVIGATION_BAR_COLOR:
      const { frontColor, backgroundColor, animation } = args;
      const { duration, timingFunc } = animation;
      if (frontColor) {
        navigationBar.titleColor = frontColor === "#000000" ? "#000000" : "#ffffff";
      }
      if (backgroundColor) {
        navigationBar.backgroundColor = backgroundColor;
      }
      navigationBar.duration = duration + "ms";
      navigationBar.timingFunc = timingFunc;
      break;
    case API_SHOW_NAVIGATION_BAR_LOADING:
      navigationBar.loading = true;
      break;
    case API_HIDE_NAVIGATION_BAR_LOADING:
      navigationBar.loading = false;
      break;
    case API_SET_NAVIGATION_BAR_TITLE:
      const { title } = args;
      navigationBar.titleText = title;
      {
        updateDocumentTitle(args.title);
      }
      break;
  }
  resolve();
}
const setNavigationBarTitle = /* @__PURE__ */ defineAsyncApi(
  API_SET_NAVIGATION_BAR_TITLE,
  (args, { resolve, reject }) => {
    setNavigationBar(
      getCurrentPageMeta(),
      API_SET_NAVIGATION_BAR_TITLE,
      args,
      resolve,
      reject
    );
  },
  SetNavigationBarTitleProtocol
);
require("localstorage-polyfill");
global.XMLHttpRequest = require("xmlhttprequest").XMLHttpRequest;
const api = /* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  clearStorage,
  clearStorageSync,
  getAppBaseInfo,
  getDeviceInfo,
  getStorage,
  getStorageInfo,
  getStorageInfoSync,
  getStorageSync,
  getSystemInfoSync,
  removeStorage,
  removeStorageSync,
  request,
  setNavigationBarTitle,
  setStorage,
  setStorageSync
}, Symbol.toStringTag, { value: "Module" });
const uni$1 = api;
const UniServiceJSBridge$1 = /* @__PURE__ */ extend(ServiceJSBridge, {
  publishHandler(event, args, pageId) {
    UniViewJSBridge.subscribeHandler(event, args, pageId);
  }
});
export {
  indexVapor as Ad,
  index$5 as AdContentPage,
  index$4 as AdDraw,
  _sfc_main$t as AsyncErrorComponent,
  _sfc_main$u as AsyncLoadingComponent,
  _sfc_main$r as Button,
  index$3 as Camera,
  indexVapor$8 as Canvas,
  _sfc_main$q as Checkbox,
  _sfc_main$p as CheckboxGroup,
  indexVapor$6 as Editor,
  _sfc_main$o as FlowItem,
  _sfc_main$n as Form,
  indexVapor$5 as Icon,
  Input,
  _sfc_main$m as Label,
  LayoutComponent,
  _sfc_main$l as ListItem,
  _sfc_main$k as ListView,
  index$2 as LivePlayer,
  index$1 as LivePusher,
  _sfc_main$j as Loading,
  indexVapor$1 as Map,
  _sfc_main$i as MatchMedia,
  _sfc_main$h as MovableArea,
  _sfc_main$g as MovableView,
  _sfc_main$f as Navigator,
  PageComponent,
  _sfc_main$e as PageContainer,
  picker as Picker,
  _sfc_main$b as PickerView,
  _sfc_main$a as PickerViewColumn,
  _sfc_main$9 as Progress,
  _sfc_main$8 as Radio,
  _sfc_main$7 as RadioGroup,
  ResizeSensor,
  indexVapor$4 as RichText,
  __syscom_0 as ScrollView,
  _sfc_main$6 as Slider,
  _sfc_main$5 as StickyHeader,
  _sfc_main$4 as StickySection,
  _sfc_main$3 as Swiper,
  _sfc_main$2 as SwiperItem,
  _sfc_main$1 as Switch,
  indexVapor$7 as Textarea,
  UTS2 as UTS,
  UTSJSONObject2 as UTSJSONObject,
  UTSValueIterable2 as UTSValueIterable,
  UniButtonElement,
  UniButtonElement as UniButtonElementImpl,
  UniCanvasElement,
  UniCanvasElement as UniCanvasElementImpl,
  UniCheckboxElement,
  UniCheckboxElement as UniCheckboxElementImpl,
  UniCheckboxGroupElement,
  UniCheckboxGroupElement as UniCheckboxGroupElementImpl,
  UniCustomEvent$1 as UniCustomEvent,
  UniEditorElement,
  UniEditorElement as UniEditorElementImpl,
  UniElement2 as UniElement,
  UniElement2 as UniElementImpl,
  UniError2 as UniError,
  UniFormElement,
  UniFormElement as UniFormElementImpl,
  UniIconElement,
  UniIconElement as UniIconElementImpl,
  UniImageElement,
  UniImageElement as UniImageElementImpl,
  UniInputElement,
  UniInputElement as UniInputElementImpl,
  UniLabelElement,
  UniLabelElement as UniLabelElementImpl,
  UniLoadingElement,
  UniLoadingElement as UniLoadingElementImpl,
  UniMatchMediaElement,
  UniMatchMediaElement as UniMatchMediaElementImpl,
  UniMovableAreaElement,
  UniMovableAreaElement as UniMovableAreaElementImpl,
  UniMovableViewElement,
  UniMovableViewElement as UniMovableViewElementImpl,
  UniNavigatorElement,
  UniNavigatorElement as UniNavigatorElementImpl,
  UniPageContainerElement,
  UniPageContainerElement as UniPageContainerElementImpl,
  UniPickerElement,
  UniPickerElement as UniPickerElementImpl,
  UniPickerViewColumnElement,
  UniPickerViewColumnElement as UniPickerViewColumnElementImpl,
  UniPickerViewElement,
  UniPickerViewElement as UniPickerViewElementImpl,
  UniProgressElement,
  UniProgressElement as UniProgressElementImpl,
  UniRadioElement,
  UniRadioElement as UniRadioElementImpl,
  UniRadioGroupElement,
  UniRadioGroupElement as UniRadioGroupElementImpl,
  UniRichTextElement,
  UniRichTextElement as UniRichTextElementImpl,
  UniScrollViewElement,
  UniScrollViewElement as UniScrollViewElementImpl,
  UniServiceJSBridge$1 as UniServiceJSBridge,
  UniSliderElement,
  UniSliderElement as UniSliderElementImpl,
  UniSwiperElement,
  UniSwiperElement as UniSwiperElementImpl,
  UniSwiperItemElement,
  UniSwiperItemElement as UniSwiperItemElementImpl,
  UniSwitchElement,
  UniSwitchElement as UniSwitchElementImpl,
  UniTextElement,
  UniTextElement as UniTextElementImpl,
  UniTextareaElement,
  UniTextareaElement as UniTextareaElementImpl,
  UniViewElement,
  UniViewElement as UniViewElementImpl,
  UniViewJSBridge$1 as UniViewJSBridge,
  indexVapor$3 as Video,
  _sfc_main as Waterflow,
  indexVapor$2 as WebView,
  clearStorage,
  clearStorageSync,
  createVaporPageRouteComponent,
  getApp$1 as getApp,
  getAppBaseInfo,
  getCurrentPages$1 as getCurrentPages,
  getDeviceInfo,
  getRealPath,
  getStorage,
  getStorageInfo,
  getStorageInfoSync,
  getStorageSync,
  getSystemInfoSync,
  index as plugin,
  removeStorage,
  removeStorageSync,
  request,
  setNavigationBarTitle,
  setStorage,
  setStorageSync,
  setupApp,
  setupPage,
  setupWindow,
  uni$1 as uni,
  useI18n,
  useTabBar
};
