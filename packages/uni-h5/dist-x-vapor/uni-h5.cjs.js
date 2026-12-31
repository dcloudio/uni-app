"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const uniShared = require("@dcloudio/uni-shared");
const Vue = require("vue");
const shared = require("@vue/shared");
const vueRouter = require("vue-router");
const uniI18n = require("@dcloudio/uni-i18n");
const vapor = require("vue-router/experimental/vapor");
function _interopNamespaceDefault(e) {
  const n = Object.create(null, { [Symbol.toStringTag]: { value: "Module" } });
  if (e) {
    for (const k in e) {
      if (k !== "default") {
        const d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: () => e[k]
        });
      }
    }
  }
  n.default = e;
  return n;
}
const Vue__namespace = /* @__PURE__ */ _interopNamespaceDefault(Vue);
const realGlobal = uniShared.getGlobal();
realGlobal.UTS = uniShared.UTS;
realGlobal.UTSJSONObject = uniShared.UTSJSONObject;
realGlobal.UTSValueIterable = uniShared.UTSValueIterable;
realGlobal.UniError = uniShared.UniError;
function defineComponent(options) {
  const setup = options.setup;
  if (setup) {
    options.setup = (props2, context) => {
      const result = setup(props2, context);
      return typeof result === "function" ? result() : result;
    };
  }
  return Vue.defineVaporComponent(options);
}
function createUnsupportedRender$1(name) {
  const element = Vue.createPlainElement(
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
const defineRuntimeComponent = defineComponent;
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
    name: shared.capitalize(shared.camelize(name)),
    setup() {
      return createUnsupportedRender(name);
    }
  });
};
let UniElement$1 = class UniElement extends Object {
  getPage() {
    return uniShared.getUniElementPage(this);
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
  static get __uniElement() {
    return {};
  }
}
const canvasProps = {
  disableScroll: {
    type: [Boolean, String],
    default: false
  }
};
const _t0$f = Vue.template("<canvas uni-canvas class=uni-canvas-canvas>", 3);
const indexVapor$8 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Canvas",
  props: canvasProps,
  rootElement: {
    name: "uni-canvas",
    class: UniCanvasElement
  },
  setup() {
    const root = (() => {
      const _n0 = _t0$f();
      return _n0;
    })();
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
  static get __uniElement() {
    return {};
  }
}
const isEnableLocale = /* @__PURE__ */ uniShared.once(
  () => typeof __uniConfig !== "undefined" && __uniConfig.locales && !!Object.keys(__uniConfig.locales).length
);
let i18n;
function getLocaleMessage() {
  const locale = uni.getLocale();
  const locales = __uniConfig.locales;
  return locales[locale] || locales[__uniConfig.fallbackLocale] || locales.en || {};
}
function formatI18n(message) {
  if (uniI18n.isI18nStr(message, uniShared.I18N_JSON_DELIMITERS)) {
    return useI18n().f(message, getLocaleMessage(), uniShared.I18N_JSON_DELIMITERS);
  }
  return message;
}
function resolveJsonObj(jsonObj, names) {
  if (names.length === 1) {
    if (jsonObj) {
      const _isI18nStr = (value2) => shared.isString(value2) && uniI18n.isI18nStr(value2, uniShared.I18N_JSON_DELIMITERS);
      const _name = names[0];
      let filterJsonObj = [];
      if (shared.isArray(jsonObj) && (filterJsonObj = jsonObj.filter((item) => _isI18nStr(item[_name]))).length) {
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
  if (shared.isArray(jsonObj)) {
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
        locale = uniShared.getEnvLocale();
      }
    }
    i18n = uniI18n.initVueI18n(locale);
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
function normalizeMessages(module2, keys, values) {
  return keys.reduce((res, name, index2) => {
    res[module2 + name] = values[index2];
    return res;
  }, {});
}
const initI18nAsyncMsgsOnce = /* @__PURE__ */ uniShared.once(() => {
  const name = "uni.async.";
  const keys = ["error"];
  if (__UNI_FEATURE_I18N_EN__) {
    useI18n().add(
      uniI18n.LOCALE_EN,
      normalizeMessages(name, keys, [
        "The connection timed out, click the screen to try again."
      ]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ES__) {
    useI18n().add(
      uniI18n.LOCALE_ES,
      normalizeMessages(name, keys, [
        "Se agotó el tiempo de conexión, haga clic en la pantalla para volver a intentarlo."
      ]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_FR__) {
    useI18n().add(
      uniI18n.LOCALE_FR,
      normalizeMessages(name, keys, [
        "La connexion a expiré, cliquez sur l'écran pour réessayer."
      ]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANS__) {
    useI18n().add(
      uniI18n.LOCALE_ZH_HANS,
      normalizeMessages(name, keys, ["连接服务器超时，点击屏幕重试"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANT__) {
    useI18n().add(
      uniI18n.LOCALE_ZH_HANT,
      normalizeMessages(name, keys, ["連接服務器超時，點擊屏幕重試"]),
      false
    );
  }
});
const initI18nVideoMsgsOnce = /* @__PURE__ */ uniShared.once(() => {
  const name = "uni.video.";
  const keys = ["danmu", "volume"];
  if (__UNI_FEATURE_I18N_EN__) {
    useI18n().add(
      uniI18n.LOCALE_EN,
      normalizeMessages(name, keys, ["Danmu", "Volume"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ES__) {
    useI18n().add(
      uniI18n.LOCALE_ES,
      normalizeMessages(name, keys, ["Danmu", "Volumen"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_FR__) {
    useI18n().add(
      uniI18n.LOCALE_FR,
      normalizeMessages(name, keys, ["Danmu", "Le Volume"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANS__) {
    useI18n().add(
      uniI18n.LOCALE_ZH_HANS,
      normalizeMessages(name, keys, ["弹幕", "音量"]),
      false
    );
  }
  if (__UNI_FEATURE_I18N_ZH_HANT__) {
    useI18n().add(
      uniI18n.LOCALE_ZH_HANT,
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
  const emitter = new uniShared.Emitter();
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
    subscribe(event, callback, once = false) {
      emitter[once ? "once" : "on"](`${subscribeNamespace}.${event}`, callback);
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
const ViewJSBridge = /* @__PURE__ */ shared.extend(
  /* @__PURE__ */ initBridge("service"),
  {
    invokeServiceMethod
  }
);
function getDefaultExportFromCjs(x) {
  return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
}
var attrs = ["top", "left", "right", "bottom"];
var inited;
var elementComputedStyle = {};
var support;
function getSupport() {
  if (!("CSS" in window) || typeof CSS.supports != "function") {
    support = "";
  } else if (CSS.supports("top: env(safe-area-inset-top)")) {
    support = "env";
  } else if (CSS.supports("top: constant(safe-area-inset-top)")) {
    support = "constant";
  } else {
    support = "";
  }
  return support;
}
function init() {
  support = typeof support === "string" ? support : getSupport();
  if (!support) {
    attrs.forEach(function(attr2) {
      elementComputedStyle[attr2] = 0;
    });
    return;
  }
  function setStyle(el, style) {
    var elStyle = el.style;
    Object.keys(style).forEach(function(key) {
      var val = style[key];
      elStyle[key] = val;
    });
  }
  var cbs = [];
  function parentReady(callback) {
    if (callback) {
      cbs.push(callback);
    } else {
      cbs.forEach(function(cb) {
        cb();
      });
    }
  }
  var passiveEvents = false;
  try {
    var opts = Object.defineProperty({}, "passive", {
      get: function() {
        passiveEvents = { passive: true };
      }
    });
    window.addEventListener("test", null, opts);
  } catch (e) {
  }
  function addChild(parent, attr2) {
    var a1 = document.createElement("div");
    var a2 = document.createElement("div");
    var a1Children = document.createElement("div");
    var a2Children = document.createElement("div");
    var W = 100;
    var MAX = 1e4;
    var aStyle = {
      position: "absolute",
      width: W + "px",
      height: "200px",
      boxSizing: "border-box",
      overflow: "hidden",
      paddingBottom: support + "(safe-area-inset-" + attr2 + ")"
    };
    setStyle(a1, aStyle);
    setStyle(a2, aStyle);
    setStyle(a1Children, {
      transition: "0s",
      animation: "none",
      width: "400px",
      height: "400px"
    });
    setStyle(a2Children, {
      transition: "0s",
      animation: "none",
      width: "250%",
      height: "250%"
    });
    a1.appendChild(a1Children);
    a2.appendChild(a2Children);
    parent.appendChild(a1);
    parent.appendChild(a2);
    parentReady(function() {
      a1.scrollTop = a2.scrollTop = MAX;
      var a1LastScrollTop = a1.scrollTop;
      var a2LastScrollTop = a2.scrollTop;
      function onScroll() {
        if (this.scrollTop === (this === a1 ? a1LastScrollTop : a2LastScrollTop)) {
          return;
        }
        a1.scrollTop = a2.scrollTop = MAX;
        a1LastScrollTop = a1.scrollTop;
        a2LastScrollTop = a2.scrollTop;
        attrChange(attr2);
      }
      a1.addEventListener("scroll", onScroll, passiveEvents);
      a2.addEventListener("scroll", onScroll, passiveEvents);
    });
    var computedStyle = getComputedStyle(a1);
    Object.defineProperty(elementComputedStyle, attr2, {
      configurable: true,
      get: function() {
        return parseFloat(computedStyle.paddingBottom);
      }
    });
  }
  var parentDiv = document.createElement("div");
  setStyle(parentDiv, {
    position: "absolute",
    left: "0",
    top: "0",
    width: "0",
    height: "0",
    zIndex: "-1",
    overflow: "hidden",
    visibility: "hidden"
  });
  attrs.forEach(function(key) {
    addChild(parentDiv, key);
  });
  document.body.appendChild(parentDiv);
  parentReady();
  inited = true;
}
function getAttr(attr2) {
  if (!inited) {
    init();
  }
  return elementComputedStyle[attr2];
}
var changeAttrs = [];
function attrChange(attr2) {
  if (!changeAttrs.length) {
    setTimeout(function() {
      var style = {};
      changeAttrs.forEach(function(attr3) {
        style[attr3] = elementComputedStyle[attr3];
      });
      changeAttrs.length = 0;
      callbacks.forEach(function(callback) {
        callback(style);
      });
    }, 0);
  }
  changeAttrs.push(attr2);
}
var callbacks = [];
function onChange(callback) {
  if (!getSupport()) {
    return;
  }
  if (!inited) {
    init();
  }
  if (typeof callback === "function") {
    callbacks.push(callback);
  }
}
function offChange(callback) {
  var index2 = callbacks.indexOf(callback);
  if (index2 >= 0) {
    callbacks.splice(index2, 1);
  }
}
var safeAreaInsets = {
  get support() {
    return (typeof support === "string" ? support : getSupport()).length != 0;
  },
  get top() {
    return getAttr("top");
  },
  get left() {
    return getAttr("left");
  },
  get right() {
    return getAttr("right");
  },
  get bottom() {
    return getAttr("bottom");
  },
  onChange,
  offChange
};
var out = safeAreaInsets;
const safeAreaInsets$1 = /* @__PURE__ */ getDefaultExportFromCjs(out);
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
  svgIcon = Vue.template('<svg viewBox="0 0 32 32"><path></path></svg>', 0, 1);
  return svgIcon();
};
function createSvgIcon(path, color = "#000", size = 27, stroke = false) {
  const svg = svgIcon();
  Vue.setAttr(svg, "width", size, true);
  Vue.setAttr(svg, "height", size, true);
  Vue.setAttr(svg.firstChild, "d", path, true);
  Vue.setAttr(svg.firstChild, "fill", stroke ? "none" : color, true);
  if (stroke) {
    Vue.setAttr(svg.firstChild, "stroke", color, true);
    Vue.setAttr(svg.firstChild, "stroke-width", 2, true);
    Vue.setAttr(svg.firstChild, "stroke-linecap", "round", true);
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
    const { $pageInstance } = Vue.getCurrentInstance();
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
  const res = shared.extend({ id }, globalStyle, pageMeta);
  PAGE_META_KEYS.forEach((name) => {
    res[name] = shared.extend({}, globalStyle[name], pageMeta[name]);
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
  const titleColor = uniShared.normalizeStyles(
    meta.navigationBar,
    __uniConfig.themeConfig,
    themeMode
  ).titleColor;
  return {
    id,
    path: uniShared.addLeadingSlash(route),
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
  if (shared.isString(vm)) {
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
  if (name === uniShared.ON_BACK_PRESS) {
    return hooks && uniShared.invokeArrayFnsWithResults(hooks, args).some((ret) => ret === true);
  }
  return hooks && uniShared.invokeArrayFns(hooks, args);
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
  return uniShared.addLeadingSlash(fromRouteArray.concat(toRouteArray).join("/"));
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
const ServiceJSBridge = /* @__PURE__ */ shared.extend(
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
  const locale = Vue.ref(useI18n().getLocale());
  Object.defineProperty(appVm2, "$watchLocale", {
    configurable: true,
    value(callback) {
      const scope = appVm2.$.scope;
      return scope.run(
        () => (
          // 先更新翻译器语言，再让读取 $locale 的组件刷新，避免显示上一种语言。
          Vue.watch(locale, callback, { flush: "sync" })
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
  options.globalData = shared.extend(options.globalData || {}, defaultGlobalData);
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
function useCustomEvent(ref, emit2) {
  return (name, evt, detail) => {
    if (ref.value) {
      emit2(name, normalizeCustomEvent(name, evt, ref.value, detail || {}));
    }
  };
}
function normalizeCustomEvent(name, domEvt, el, detail) {
  const target = uniShared.normalizeTarget(el);
  return {
    type: domEvt.__evName || detail.type || name,
    timeStamp: domEvt.timeStamp || 0,
    target,
    currentTarget: target,
    detail
  };
}
function useUserAction() {
  const state = Vue.reactive({
    /**
     * 是否用户激活
     */
    userAction: false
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
    const isApple = Vue.computed(
      () => String(navigator.vendor).indexOf("Apple") === 0
    );
    el.addEventListener("focus", () => {
      clearTimeout(resetTimer);
      document.addEventListener("click", iosHideKeyboard, false);
    });
    const onKeyboardHide = () => {
      document.removeEventListener("click", iosHideKeyboard, false);
      if (isApple.value) {
        document.documentElement.scrollTo(
          document.documentElement.scrollLeft,
          document.documentElement.scrollTop
        );
      }
    };
    el.addEventListener("blur", () => {
      if (isApple.value) {
        el.blur();
      }
      onKeyboardHide();
    });
  }
  Vue.watch(
    () => elRef.value,
    (el) => el && initKeyboard(el)
  );
}
function useVaporFormField(props2, state) {
  const form = Vue.inject("UNI_FORM_CTX", null);
  if (!form)
    return;
  const initialValue = state.value;
  const getValue = () => state.value;
  const reset = () => {
    state.value = initialValue;
  };
  Vue.watch(
    () => props2.name,
    (name, oldName) => {
      if (oldName)
        form.unregisterField(oldName);
      if (name)
        form.registerField({ name, getValue, reset });
    },
    { immediate: true, flush: "sync" }
  );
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
const props$9 = /* @__PURE__ */ shared.extend(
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
  const fieldRef = Vue.ref(null);
  const trigger = useCustomEvent(rootRef, emit2);
  const selectionStart = Vue.computed(() => {
    const selectionStart2 = Number(props2.selectionStart);
    return isNaN(selectionStart2) ? -1 : selectionStart2;
  });
  const selectionEnd = Vue.computed(() => {
    const selectionEnd2 = Number(props2.selectionEnd);
    return isNaN(selectionEnd2) ? -1 : selectionEnd2;
  });
  const cursor = Vue.computed(() => {
    const cursor2 = Number(props2.cursor);
    return isNaN(cursor2) ? -1 : cursor2;
  });
  const maxlength = Vue.computed(() => {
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
  const state = Vue.reactive({
    value,
    valueOrigin: value,
    maxlength,
    focus: props2.focus,
    composing: false,
    selectionStart,
    selectionEnd,
    cursor
  });
  Vue.watch(
    () => state.focus,
    (val) => emit2("update:focus", val)
  );
  Vue.watch(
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
  Vue.watch(() => props2.modelValue, valueChangeFn);
  Vue.watch(() => props2.value, valueChangeFn);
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
  return { triggerInput, commitModelValue };
}
function useAutoFocus(props2, fieldRef) {
  useUserAction();
  const needFocus = Vue.computed(() => props2.autoFocus || props2.focus);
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
  Vue.watch(
    () => props2.focus,
    (value) => {
      if (value) {
        focus();
      } else {
        blur();
      }
    }
  );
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
      if (shared.isFunction(beforeInput) && beforeInput(event, state) === false) {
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
  Vue.watch([() => state.selectionStart, () => state.selectionEnd], checkSelection);
  Vue.watch(() => state.cursor, checkCursor);
  Vue.watch(() => fieldRef.value, initField);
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
uniShared.once(() => {
});
const props$8 = /* @__PURE__ */ shared.extend({}, props$9, {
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
    const cache = Vue.ref(
      typeof value !== "undefined" && value !== null ? value.toLocaleString() : ""
    );
    Vue.watch(
      () => props2.modelValue,
      (value2) => {
        cache.value = typeof value2 !== "undefined" && value2 !== null ? value2.toLocaleString() : "";
      }
    );
    Vue.watch(
      () => props2.value,
      (value2) => {
        cache.value = typeof value2 !== "undefined" && value2 !== null ? value2.toLocaleString() : "";
      }
    );
    return cache;
  } else {
    return Vue.ref("");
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
  const type = Vue.computed(() => {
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
  const autocomplete = Vue.computed(() => {
    const camelizeIndex = AUTOCOMPLETES.indexOf(props2.textContentType);
    const kebabCaseIndex = AUTOCOMPLETES.indexOf(
      shared.hyphenate(props2.textContentType)
    );
    const index2 = camelizeIndex !== -1 ? camelizeIndex : kebabCaseIndex !== -1 ? kebabCaseIndex : 0;
    return AUTOCOMPLETES[index2];
  });
  const inputmode = Vue.computed(() => {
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
  const rootRef = Vue.ref(null);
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
  Vue.watch(
    () => state.value,
    (value) => {
      if (props2.type === "number" && !(cache.value === "-" && value === "")) {
        cache.value = value.toString();
      }
    }
  );
  Vue.watch(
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
  const step = Vue.computed(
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
const createComponent = (type, ...args) => {
  if (type === Vue.Fragment) {
    const slots = args[1];
    return slots ? typeof slots === "function" ? slots() : typeof slots.default === "function" ? slots.default() : [] : [];
  }
  return Vue__namespace.createComponentWithFallback(
    createProxyComponent(Vue__namespace.resolveDynamicComponent(type)),
    ...args
  );
};
const proxyCache = /* @__PURE__ */ new WeakMap();
function createProxyComponent(type, normalizeNode2) {
  if (typeof type === "function") {
    const existing = proxyCache.get(type);
    if (existing)
      return existing;
    const i = Vue__namespace.currentInstance || Vue.getCurrentInstance();
    const proxy = new Proxy(type, {
      apply(target, ctx, args) {
        if (typeof target.__setup === "function") {
          target.__setup.apply(ctx, args);
        }
        const node = Reflect.apply(target, ctx, args);
        return node;
      },
      get(target, p, receiver) {
        const result = Reflect.get(target, p, receiver);
        if (p === "__vapor" && result === void 0 && i && i.appContext.vapor) {
          return true;
        }
        return result;
      }
    });
    proxyCache.set(type, proxy);
    return proxy;
  }
  return type;
}
function createFragment(nodes, anchor = document.createTextNode("")) {
  const frag = new Vue__namespace.VaporFragment(nodes);
  frag.anchor = anchor;
  return frag;
}
function normalizeBlock(node, anchor, processFunction = false) {
  if (node instanceof Node || Vue__namespace.isFragment(node)) {
    return node;
  } else if (Vue__namespace.isVaporComponent(node)) {
    return createFragment(node, anchor);
  } else if (Array.isArray(node)) {
    return createFragment(
      node.map((i) => normalizeBlock(i, void 0, processFunction)),
      anchor
    );
  } else if (processFunction && typeof node === "function") {
    return resolveValues([node], anchor, true)[0];
  } else {
    const result = node == null || typeof node === "boolean" ? "" : String(node);
    if (anchor) {
      anchor.textContent = result;
      return anchor;
    } else {
      return document.createTextNode(result);
    }
  }
}
function resolveValue(current, value, anchor, processFunction = false) {
  anchor = anchor || (current instanceof Node && current.nodeType === 3 ? current : void 0);
  const node = normalizeBlock(value, anchor, processFunction);
  if (current) {
    if (Vue__namespace.isFragment(current)) {
      if (current.anchor && current.anchor.parentNode) {
        Vue__namespace.remove(current.nodes, current.anchor.parentNode);
        Vue__namespace.insert(node, current.anchor.parentNode, current.anchor);
        if (!anchor)
          current.anchor.parentNode.removeChild(current.anchor);
        if (current.scope)
          current.scope.stop();
      }
    } else if (current instanceof Node) {
      if (current.nodeType === 3 && (!(node instanceof Node) || node.nodeType !== 3)) {
        current.textContent = "";
      }
      if (Vue__namespace.isFragment(node) && current.parentNode) {
        Vue__namespace.insert(node, current.parentNode, current);
        if (!anchor || current.nodeType !== 3) {
          current.parentNode.removeChild(current);
        }
      } else if (node instanceof Node) {
        if (current.nodeType === 3 && node.nodeType === 3) {
          current.textContent = node.textContent;
          return current;
        } else if (current.parentNode) {
          current.parentNode.replaceChild(node, current);
        }
      }
    }
  }
  return node;
}
function resolveValues(values = [], _anchor, processFunction = false) {
  const nodes = [];
  const scopes = [];
  for (const [index2, value] of values.entries()) {
    const anchor = index2 === values.length - 1 ? _anchor : void 0;
    if (typeof value === "function") {
      Vue__namespace.renderEffect(() => {
        if (scopes[index2])
          scopes[index2].stop();
        scopes[index2] = new Vue.EffectScope();
        nodes[index2] = scopes[index2].run(
          () => resolveValue(nodes[index2], value(), anchor, processFunction)
        );
      });
    } else {
      nodes[index2] = resolveValue(nodes[index2], value, anchor, processFunction);
    }
  }
  return nodes;
}
function setNodes(anchor, ...values) {
  const resolvedValues = resolveValues(values, anchor);
  if (anchor.parentNode)
    Vue__namespace.insert(resolvedValues, anchor.parentNode, anchor);
}
function createNodes(...values) {
  return resolveValues(values);
}
const _t0$e = Vue.template("<input>", 1);
const _t1$7 = Vue.template("<div> ", 1);
const vaporProps$1 = /* @__PURE__ */ shared.extend({}, props$8, {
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
    const showPlaceholder = Vue.computed(() => !!props2.placeholder && !state.value.length && cache.value !== "-" && !cache.value.includes("."));
    const readonly = Vue.computed(() => !!props2.disabled && fixDisabledColor);
    const isSearch = Vue.computed(() => props2.confirmType === "search");
    const onFieldInput = Vue.withModifiers(onInput, ["stop"]);
    if (fixDisabledColor) {
      Vue.watch(readonly, (disabled) => {
        var _a;
        if (disabled)
          (_a = fieldRef.value) == null ? void 0 : _a.blur();
      }, { flush: "post" });
    }
    const nativeAttrs = Vue.computed(() => {
      const attrs2 = shared.extend({}, context.attrs);
      const protectedAttrs = {
        disabled: !!props2.disabled,
        form: isSearch.value,
        readonly: readonly.value,
        tabindex: readonly.value
      };
      for (const [key, value] of Object.entries(attrs2)) {
        const name = key.replace(/^[.^]/, "").toLowerCase();
        if (!shared.hasOwn(protectedAttrs, name))
          continue;
        delete attrs2[key];
        if (!protectedAttrs[name] && !(name === "form" && key.startsWith("."))) {
          attrs2[name] = value;
        }
      }
      if (props2.cursorColor) {
        const style = shared.normalizeStyle([attrs2.style]);
        delete style["caret-color"];
        style.caretColor = props2.cursorColor;
        attrs2.style = style;
      }
      return attrs2;
    });
    const serverValue = { value: state.value };
    function renderField() {
      const field = (() => {
        const _setTemplateRef = Vue.createTemplateRefSetter();
        const _n0 = _t0$e();
        Vue.on(_n0, "input", (event) => {
          if (!readonly.value)
            onFieldInput(event);
        });
        Vue.on(_n0, "focus", (event) => {
          if (readonly.value)
            event.target.blur();
        });
        Vue.on(_n0, "keyup", (event) => {
          if (readonly.value)
            return;
          if (!wrapped && event.key === "Enter") {
            event.stopImmediatePropagation();
          }
          onKeyUpEnter(event);
        });
        Vue.renderEffect(() => {
          Vue.setDynamicProps(_n0, [
            {
              "uni-input": wrapped ? void 0 : "",
              "uni-view": wrapped ? void 0 : "",
              "uni-disabled": !wrapped && props2.disabled ? "" : void 0
            },
            serverValue,
            {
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
            },
            wrapped ? {} : nativeAttrs.value
          ]);
          _setTemplateRef(_n0, fieldRef);
        });
        return _n0;
      })();
      return field;
    }
    function renderPlaceholder() {
      return (() => {
        const _n0 = _t1$7();
        const _x0 = Vue.txt(_n0);
        setNodes(_x0, () => props2.placeholder);
        Vue.renderEffect(() => {
          Vue.setStyle(_n0, props2.placeholderStyle);
          Vue.setClass(_n0, ["uni-input-placeholder", props2.placeholderClass]);
        });
        return _n0;
      })();
    }
    function renderWrapper() {
      const placeholder = showPlaceholder.value ? renderPlaceholder() : null;
      return (() => {
        const _n0 = _t1$7();
        const _x0 = Vue.txt(_n0);
        setNodes(_x0, () => renderField(), () => placeholder);
        Vue.renderEffect(() => Vue.setDynamicProps(_n0, [{
          "uni-input": "",
          "uni-view": "",
          "uni-disabled": props2.disabled ? "" : void 0
        }, context.attrs]));
        return _n0;
      })();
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
  const rootRef = Vue.ref(null);
  const reset = useResizeSensorReset(rootRef);
  const update = useResizeSensorUpdate(rootRef, emit2, reset);
  return { rootRef, update };
}
function useResizeSensorUpdate(rootRef, emit2, reset) {
  const size = Vue.reactive({ width: -1, height: -1 });
  Vue.watch(
    () => shared.extend({}, size),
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
const _t0$d = Vue.template("<div uni-resize-sensor><div><div></div></div><div><div>", 1);
const ResizeSensor = /* @__PURE__ */ defineBuiltInComponent({
  name: "ResizeSensor",
  props: resizeSensorProps,
  emits: ["resize"],
  setup(props2, { emit: emit2 }) {
    const { rootRef, update } = useResizeSensor(props2, emit2);
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n2 = _t0$d();
      const _n0 = Vue.child(_n2);
      const _n1 = Vue.next(_n0);
      Vue.on(_n0, "scroll", update);
      Vue.on(_n1, "scroll", update);
      Vue.renderEffect(() => _setTemplateRef(_n2, rootRef));
      return _n2;
    })();
    return root;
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
  static get __uniElement() {
    return {};
  }
}
const uniTagName$7 = { value: "TEXTAREA" };
const descriptors = /* @__PURE__ */ (() => ({
  focus: Object.getOwnPropertyDescriptor(
    UniTextareaElement.prototype,
    "focus"
  )
}))();
function setValue(value) {
  this.querySelector("textarea").value = value;
}
function initTextareaElement(root, state) {
  Vue.initUniElement(root, uniTagName$7);
  if (root.localName === "textarea")
    return;
  Object.defineProperties(root, descriptors);
  Object.defineProperty(root, "value", {
    get: () => state.value,
    set: setValue
  });
}
const props$7 = /* @__PURE__ */ shared.extend({}, props$9, {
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
const emits$1 = ["confirm", "change", "linechange", ...emit];
function useTextarea(props2, { emit: emit2, expose }) {
  const rootRef = Vue.ref(null);
  const wrapperRef = Vue.ref(null);
  const { fieldRef, state, fixDisabledColor, trigger } = useField(
    props2,
    rootRef,
    emit2
  );
  const valueCompute = Vue.computed(() => state.value.split(uniShared.LINEFEED));
  const isDone = Vue.computed(() => ConfirmTypes.includes(props2.confirmType));
  const heightRef = Vue.ref(0);
  const lineRef = Vue.ref(null);
  Vue.watch(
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
  Vue.watch(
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
  function onChange2(event) {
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
    onChange: onChange2,
    onKeyDownEnter,
    onKeyUpEnter
  };
}
const _t0$c = Vue.template("<textarea> ", 1);
const _t1$6 = Vue.template("<div> ", 1);
const _t2$4 = Vue.template("<div class=uni-textarea-line> ", 1);
const _t3$4 = Vue.template("<div>", 1);
const linechangeListener = Function;
const vaporProps = /* @__PURE__ */ shared.extend({}, props$7, {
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
  setup(props2, context) {
    const { rootRef, wrapperRef: heightTargetRef, fieldRef, state, fixDisabledColor, valueCompute, lineRef, onResize: onResize2, onChange: onChange2, onKeyDownEnter, onKeyUpEnter } = useTextarea(props2, context);
    const customPlaceholder = !!(props2.placeholderClass || props2.placeholderStyle);
    const measure = !!(props2.autoHeight || props2.onLinechange || props2.onLinechangeOnce);
    const wrapped = customPlaceholder || measure;
    const showPlaceholder = Vue.computed(() => !!props2.placeholder && !state.value.length);
    const readonly = Vue.computed(() => !!props2.disabled && fixDisabledColor);
    const isSearch = Vue.computed(() => props2.confirmType === "search");
    if (fixDisabledColor) {
      Vue.watch(readonly, (disabled) => {
        var _a;
        if (disabled)
          (_a = fieldRef.value) == null ? void 0 : _a.blur();
      }, { flush: "post" });
    }
    const nativeAttrs = Vue.computed(() => {
      const attrs2 = shared.extend({}, context.attrs);
      const protectedAttrs = {
        disabled: !!props2.disabled,
        form: isSearch.value,
        readonly: readonly.value,
        tabindex: readonly.value
      };
      for (const [key, value] of Object.entries(attrs2)) {
        const name = key.replace(/^[.^]/, "").toLowerCase();
        if (!shared.hasOwn(protectedAttrs, name))
          continue;
        delete attrs2[key];
        if (!protectedAttrs[name] && !(name === "form" && key.startsWith("."))) {
          attrs2[name] = value;
        }
      }
      if (props2.cursorColor) {
        const style = shared.normalizeStyle([attrs2.style]);
        delete style["caret-color"];
        style.caretColor = props2.cursorColor;
        attrs2.style = style;
      }
      return attrs2;
    });
    function renderField() {
      const field = (() => {
        const _setTemplateRef = Vue.createTemplateRefSetter();
        const _n0 = _t0$c();
        Vue.on(_n0, "focus", (event) => {
          if (readonly.value)
            event.target.blur();
        });
        Vue.on(_n0, "keydown", (event) => {
          if (!readonly.value)
            onKeyDownEnter(event);
        });
        Vue.on(_n0, "keyup", (event) => {
          if (!readonly.value)
            onKeyUpEnter(event);
        });
        Vue.on(_n0, "change", (event) => {
          if (!readonly.value)
            onChange2(event);
        });
        const _x0 = Vue.txt(_n0);
        setNodes(_x0, () => state.value);
        Vue.renderEffect(() => {
          Vue.setDynamicProps(_n0, [{
            "uni-textarea": wrapped ? void 0 : "",
            "uni-view": wrapped ? void 0 : "",
            "uni-disabled": !wrapped && props2.disabled ? "" : void 0,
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
          }, wrapped ? {} : nativeAttrs.value]);
          _setTemplateRef(_n0, fieldRef);
        });
        return _n0;
      })();
      return field;
    }
    function renderPlaceholder() {
      return (() => {
        const _n0 = _t1$6();
        const _x0 = Vue.txt(_n0);
        setNodes(_x0, () => props2.placeholder);
        Vue.renderEffect(() => {
          Vue.setStyle(_n0, props2.placeholderStyle);
          Vue.setClass(_n0, ["uni-textarea-placeholder", props2.placeholderClass]);
        });
        return _n0;
      })();
    }
    function renderLine() {
      return (() => {
        const _setTemplateRef = Vue.createTemplateRefSetter();
        const _n0 = _t2$4();
        Vue.renderEffect(() => _setTemplateRef(_n0, lineRef));
        return _n0;
      })();
    }
    function measureLine(value) {
      return value.trim() ? value : ".";
    }
    function renderCompute() {
      const compute = (() => {
        const _n0 = _t3$4();
        Vue.renderEffect(() => Vue.setClassName(_n0, 1 | (props2.autoHeight ? 2 : 0), [" uni-textarea-compute", " uni-textarea-compute-auto-height"]));
        return _n0;
      })();
      Vue.setInsertionState(compute);
      Vue.createFor(() => valueCompute.value, (item) => (() => {
        const _n0 = _t1$6();
        const _x0 = Vue.txt(_n0);
        setNodes(_x0, () => measureLine(item.value));
        return _n0;
      })());
      Vue.setInsertionState(compute, 1);
      Vue.createComponent(ResizeSensor, {
        initial: true,
        onResize: onResize2
      });
      return compute;
    }
    function renderWrapper() {
      const attrs2 = () => shared.extend({
        "uni-textarea": "",
        "uni-view": "",
        "uni-disabled": props2.disabled ? "" : void 0,
        "auto-height": measure ? props2.autoHeight : void 0
      }, context.attrs);
      return (() => {
        const _n0 = _t3$4();
        Vue.renderEffect(() => Vue.setDynamicProps(_n0, [attrs2()]));
        return _n0;
      })();
    }
    const root = wrapped ? renderWrapper() : renderField();
    if (wrapped) {
      Vue.setInsertionState(root);
      const field = renderField();
      Vue.insert(field, root);
      if (measure) {
        heightTargetRef.value = field;
        Vue.setInsertionState(root, 1);
        Vue.insert(renderLine(), root);
        Vue.setInsertionState(root, 2);
        Vue.insert(renderCompute(), root);
      }
      if (customPlaceholder) {
        Vue.setInsertionState(root, measure ? 3 : 1);
        Vue.createIf(() => showPlaceholder.value, renderPlaceholder);
      }
    }
    initTextareaElement(root, state);
    rootRef.value = root;
    return root;
  }
});
function useSubscribe(callback, name, multiple, pageId) {
  const instance = Vue.getCurrentInstance();
  instance.proxy;
  pageId = pageId == null ? useCurrentPageId() : pageId;
}
let index$6 = 0;
function useContextInfo(_id) {
  useCurrentPageId();
  const instance = Vue.getCurrentInstance();
  const vm = instance.proxy;
  const type = vm.$options.name.toLowerCase();
  const id = vm.id || `context${index$6++}`;
  return `${type}.${id}`;
}
function entries(obj) {
  return Object.keys(obj).map((key) => [key, obj[key]]);
}
const DEFAULT_EXCLUDE_KEYS = ["class", "style"];
const LISTENER_PREFIX = /^on[A-Z]+/;
const useAttrs = (params = {}) => {
  const { excludeListeners = false, excludeKeys = [] } = params;
  const instance = Vue.getCurrentInstance();
  const attrs2 = Vue.shallowRef({});
  const listeners = Vue.shallowRef({});
  const excludeAttrs = Vue.shallowRef({});
  const allExcludeKeys = excludeKeys.concat(DEFAULT_EXCLUDE_KEYS);
  if (!instance.vapor) {
    instance.attrs = Vue.reactive(instance.attrs);
  }
  Vue.watchEffect(() => {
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
    attrs2.value = res.attrs;
    listeners.value = res.listeners;
    excludeAttrs.value = res.exclude;
  });
  return { $attrs: attrs2, $listeners: listeners, $excludeAttrs: excludeAttrs };
};
let UniCustomEvent$1 = class UniCustomEvent extends CustomEvent {
};
const pageMetaKey = PolySymbol(process.env.NODE_ENV !== "production" ? "UniPageMeta" : "upm");
function usePageMeta() {
  return Vue.inject(pageMetaKey);
}
function providePageMeta(id) {
  const pageMeta = initPageMeta(id);
  Vue.provide(pageMetaKey, pageMeta);
  return pageMeta;
}
function usePageRoute() {
  if (__UNI_FEATURE_PAGES__) {
    return vueRouter.useRoute();
  }
  const url = location.href;
  const searchPos = url.indexOf("?");
  const hashPos = url.indexOf("#", searchPos > -1 ? searchPos : 0);
  let query = {};
  if (searchPos > -1) {
    query = uniShared.parseQuery(
      url.slice(searchPos + 1, hashPos > -1 ? hashPos : url.length)
    );
  }
  const { meta } = __uniRoutes[0];
  const path = uniShared.addLeadingSlash(meta.route);
  return {
    meta,
    query,
    path,
    matched: [{ path }]
  };
}
function initPageMeta(id) {
  if (__UNI_FEATURE_PAGES__) {
    return Vue.reactive(
      normalizePageMeta(
        JSON.parse(
          JSON.stringify(
            initRouteMeta(
              vueRouter.useRoute().meta,
              id
            )
          )
        )
      )
    );
  }
  return Vue.reactive(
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
        shared.extend(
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
        pullToRefresh.offset += uniShared.NAVBAR_HEIGHT + 0;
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
      !shared.hasOwn(data, key)
    );
    if (shared.isString(errMsg)) {
      onFail(name, errMsg);
    }
  }
}
function validateProtocols(name, args, protocol, onFail) {
  if (!protocol) {
    return;
  }
  if (!shared.isArray(protocol)) {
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
  if (!shared.isPlainObject(prop)) {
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
    const types = shared.isArray(type) ? type : [type];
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
const isSimpleType = /* @__PURE__ */ shared.makeMap(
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
    valid = shared.isObject(value);
  } else if (expectedType === "Array") {
    valid = shared.isArray(value);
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
  let message = `Invalid args: type check failed for args "${name}". Expected ${expectedTypes.map(shared.capitalize).join(", ")}`;
  const expectedType = expectedTypes[0];
  const receivedType = shared.toRawType(value);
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
    if (shared.isFunction(fn)) {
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
  if (!shared.isPlainObject(args)) {
    args = {};
  }
  const { success, fail, complete } = getApiCallbacks(args);
  const hasSuccess = shared.isFunction(success);
  const hasFail = shared.isFunction(fail);
  const hasComplete = shared.isFunction(complete);
  const callbackId = invokeCallbackId++;
  addInvokeCallback(callbackId, name, (res) => {
    res = res || {};
    res.errMsg = normalizeErrMsg(res.errMsg, name);
    shared.isFunction(beforeAll) && beforeAll(res);
    if (res.errMsg === name + ":ok") {
      shared.isFunction(beforeSuccess) && beforeSuccess(res, args);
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
      if (shared.isPromise(res)) {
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
    if (!shared.isArray(hooks)) {
      return;
    }
    const oldCallback = options[name];
    options[name] = function callbackInterceptor(res) {
      queue(hooks, res, options).then((res2) => {
        return shared.isFunction(oldCallback) && oldCallback(res2) || res2;
      });
    };
  });
  return options;
}
function wrapperReturnValue(method, returnValue) {
  const returnValueHooks = [];
  if (shared.isArray(globalInterceptors.returnValue)) {
    returnValueHooks.push(...globalInterceptors.returnValue);
  }
  const interceptor = scopedInterceptors[method];
  if (interceptor && shared.isArray(interceptor.returnValue)) {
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
    if (shared.isArray(interceptor.invoke)) {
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
  if (shared.isPlainObject(args) && [API_SUCCESS, API_FAIL, API_COMPLETE].find(
    (cb) => shared.isFunction(args[cb])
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
        invokeApi(name, fn, shared.extend({}, args), rest)
      );
    }
    return wrapperReturnValue(
      name,
      handlePromise(
        new Promise((resolve, reject) => {
          invokeApi(
            name,
            fn,
            shared.extend({}, args, { success: resolve, fail: reject }),
            rest
          );
        })
      )
    );
  };
}
function normalizeFormatApiParams(args) {
  const params = args[0];
  if (shared.isPlainObject(params)) {
    return params;
  }
  const normalizedParams = {};
  args[0] = normalizedParams;
  return normalizedParams;
}
function formatApiArgs(args, options) {
  const rawParams = args[0];
  if (!options || !options.formatArgs || !shared.isPlainObject(options.formatArgs) && shared.isPlainObject(rawParams)) {
    return;
  }
  const params = normalizeFormatApiParams(args);
  const formatArgs = options.formatArgs;
  const keys = Object.keys(formatArgs);
  for (let i = 0; i < keys.length; i++) {
    const name = keys[i];
    const formatterOrDefaultValue = formatArgs[name];
    if (shared.isFunction(formatterOrDefaultValue)) {
      const errMsg = formatterOrDefaultValue(params[name], params);
      if (shared.isString(errMsg)) {
        return errMsg;
      }
    } else {
      if (!shared.hasOwn(params, name)) {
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
  return invokeCallback(id, shared.extend(res || {}, result));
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
  let res = shared.extend({ errMsg: apiErrMsg }, errRes);
  {
    if (typeof UniError !== "undefined") {
      const errOptions = shared.extend({}, errRes);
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
    if (shared.isString(errMsg2)) {
      return errMsg2;
    }
  }
  const errMsg = formatApiArgs(args, options);
  if (errMsg) {
    return errMsg;
  }
}
function parseErrMsg(errMsg) {
  if (!errMsg || shared.isString(errMsg)) {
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
    if (shared.hasOwn(data, key)) {
      let v = data[key];
      if (typeof v === "undefined" || v === null) {
        v = "";
      } else if (shared.isPlainObject(v)) {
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
      if (params.method === HTTP_METHODS[0] && shared.isPlainObject(params.data) && Object.keys(params.data).length) {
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
    return shared.isString(__uniConfig.darkmode) ? __uniConfig.darkmode : "light";
  try {
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  } catch (error) {
    return "light";
  }
}
function onThemeChange(callback) {
  if (__uniConfig.darkmode) {
    UniServiceJSBridge.on(uniShared.ON_THEME_CHANGE, callback);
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
  const styles = uniShared.normalizeStyles(pageStyle, __uniConfig.themeConfig, mode);
  const { titleColor } = getNavigationBar(pageStyle);
  if (styles !== pageStyle && typeof titleColor === "string") {
    const color = titleColor.startsWith("@") ? (_a = __uniConfig.themeConfig[mode]) == null ? void 0 : _a[titleColor.slice(1)] : titleColor;
    const navigationBar = getNavigationBar(styles);
    if (color === "white" && mode === "dark") {
      navigationBar.titleColor = NAVIGATION_BAR_TITLE_COLOR_DARK_WHITE;
    } else if (color === "black" || color === "white") {
      navigationBar.titleColor = uniShared.normalizeTitleColor(color);
    } else if (typeof color === "string" && !color.startsWith("@")) {
      navigationBar.titleColor = color;
    }
  }
  return styles;
}
function useTheme(pageStyle, onThemeChangeCallback) {
  const isReactivity = Vue.isReactive(pageStyle);
  const reactivePageStyle = isReactivity ? Vue.reactive(parseTheme(pageStyle)) : parseTheme(pageStyle);
  if (__uniConfig.darkmode && isReactivity) {
    Vue.watch(pageStyle, (value) => {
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
    _tabBar = Vue.reactive(initTabBarI18n(tabBar));
    _tabBarStyle = useTheme(_tabBar, updateTabBarStyle);
  }
  return _tabBarStyle;
}
const envMethod = /* @__PURE__ */ (() => "env")();
function normalizeWindowBottom(windowBottom) {
  return envMethod ? `calc(${windowBottom}px + ${envMethod}(safe-area-inset-bottom))` : `${windowBottom}px`;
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
    return safeAreaInsets$1.top;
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
      onReachBottomDistance: pageMeta.onReachBottomDistance || uniShared.ON_REACH_BOTTOM_DISTANCE,
      backgroundColorContent: pageMeta.backgroundColorContent
    } : {};
    if (!scriptLang || scriptLang === "uts") {
      return new uniShared.UTSJSONObject(pageStyle);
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
          pageMeta.navigationBar.titleColor = isTextStyle ? uniShared.normalizeTitleColor(textStyle) : textStyle;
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
      route: (route == null ? void 0 : route.path) ? uniShared.removeLeadingSlash(route == null ? void 0 : route.path) : "",
      // 忽略类型，不同环境UTSJSONObject表示不同类型
      options: isUTS ? new uniShared.UTSJSONObject((route == null ? void 0 : route.query) || {}) : (route == null ? void 0 : route.query) || {},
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
  const route = vueRouter.useRoute();
  const routeKey = Vue.computed(
    () => normalizeRouteKey("/" + route.meta.route, getStateId())
  );
  const isTabBar = Vue.computed(() => route.meta.isTabBar);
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
      Vue.nextTick(() => pruneCurrentPages());
    }
  });
}
function addBase(filePath) {
  const { base: baseUrl } = __uniConfig.router;
  if (uniShared.addLeadingSlash(filePath).indexOf(baseUrl) === 0) {
    return uniShared.addLeadingSlash(filePath);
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
  if (uniShared.SCHEME_RE.test(filePath) || uniShared.DATA_RE.test(filePath) || filePath.indexOf("blob:") === 0) {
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
const _t0$b = Vue.template("<div class=uni-tabbar><div class=uni-tabbar-border></div> </div>");
const _t1$5 = Vue.template("<div class=uni-placeholder>");
const _t2$3 = Vue.template("<div class=uni-tabbar__iconfont> ");
const _t3$3 = Vue.template("<div>");
const _t4$3 = Vue.template("<img>");
const _t5$1 = Vue.template("<div class=uni-tabbar__label> ");
const _t6$1 = Vue.template("<div> ");
const _t7$1 = Vue.template("<div class=uni-tabbar__item> <div class=uni-tabbar__bd>", 1);
const _t8$1 = Vue.template("<div class=uni-tabbar__mid>", 1);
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
    const visibleList = Vue.ref([]);
    const tabBar = useTabBar();
    useVisibleList(tabBar, visibleList);
    useTabBarCssVar(tabBar);
    const onSwitchTab = useSwitchTab(vueRouter.useRoute(), tabBar, visibleList);
    const {
      style,
      borderStyle,
      placeholderStyle
    } = useTabBarStyle(tabBar);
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
    return () => (() => {
      const _n4 = Vue.createPlainElement("uni-tabbar", () => ({
        class: "uni-tabbar-" + tabBar.position
      }), () => {
        const _n2 = _t0$b();
        const _n0 = Vue.child(_n2);
        const _n1 = Vue.next(_n0, true);
        const _n3 = _t1$5();
        setNodes(_n1, () => Vue.createFor(() => visibleList.value, (item, index2) => (() => {
          const _n02 = _t7$1();
          const _n12 = Vue.child(_n02, true);
          const _n29 = Vue.next(_n12);
          Vue.on(_n02, "click", ($event) => onSwitchTab(item.value, index2.value));
          setNodes(_n12, () => __UNI_FEATURE_TABBAR_MIDBUTTON__ && (() => {
            const _n03 = Vue.createIf(() => isMidButton(item.value), () => {
              const _n7 = _t8$1();
              Vue.renderEffect(() => Vue.setStyle(_n7, getMidButtonStyle(item.value)));
              Vue.setInsertionState(_n7);
              Vue.createIf(() => getIconPath(item.value, index2.value) ? 0 : 1, (_branch) => {
                if (_branch) {
                  const _n6 = createNodes(null);
                  return _n6;
                } else {
                  const _n42 = _t4$3();
                  Vue.renderEffect(() => {
                    Vue.setStyle(_n42, {
                      width: getMidButton(item.value).iconWidth,
                      height: getMidButton(item.value).iconWidth
                    });
                    Vue.setProp(_n42, "src", getRealPath(getIconPath(item.value, index2.value)));
                  });
                  return _n42;
                }
              }, 10, 0, 2);
              return _n7;
            });
            return _n03;
          })());
          Vue.renderEffect(() => {
            Vue.setStyle(_n02, getItemStyle(item.value));
            Vue.setStyle(_n29, {
              height: tabBar.height
            });
          });
          Vue.setInsertionState(_n29);
          Vue.createIf(() => getIconfontText(item.value, index2.value) ? 0 : 1, (_branch2) => {
            if (_branch2) {
              return Vue.createIf(() => getIconPath(item.value, index2.value) ? 0 : 1, (_branch3) => {
                if (_branch3) {
                  const _n18 = createNodes(null);
                  return _n18;
                } else {
                  const _n16 = _t3$3();
                  Vue.renderEffect(() => {
                    Vue.setClass(_n16, getIconClass(item.value));
                    Vue.setStyle(_n16, getIconStyle());
                  });
                  Vue.setInsertionState(_n16);
                  Vue.createIf(() => item.value.type !== "midButton" ? 0 : 1, (_branch4) => {
                    if (_branch4) {
                      const _n15 = createNodes(null);
                      return _n15;
                    } else {
                      const _n13 = _t4$3();
                      Vue.renderEffect(() => Vue.setProp(_n13, "src", getRealPath(getIconPath(item.value, index2.value))));
                      return _n13;
                    }
                  }, 26, 0, 2);
                  return _n16;
                }
              }, 34);
            } else {
              const _n9 = _t3$3();
              Vue.renderEffect(() => {
                Vue.setClass(_n9, getIconClass(item.value));
                Vue.setStyle(_n9, getIconStyle());
              });
              Vue.setInsertionState(_n9);
              Vue.createIf(() => item.value.type !== "midButton" ? 0 : 1, (_branch5) => {
                if (_branch5) {
                  const _n8 = createNodes(null);
                  return _n8;
                } else {
                  const _n6 = _t2$3();
                  const _x6 = Vue.txt(_n6);
                  setNodes(_x6, () => getIconfontText(item.value, index2.value));
                  Vue.renderEffect(() => Vue.setStyle(_n6, getIconfontStyle(item.value, index2.value)));
                  return _n6;
                }
              }, 10, 0, 2);
              return _n9;
            }
          }, 18);
          Vue.setInsertionState(_n29, 1);
          Vue.createIf(() => item.value.text ? 0 : 1, (_branch6) => {
            if (_branch6) {
              const _n23 = createNodes(null);
              return _n23;
            } else {
              const _n21 = _t5$1();
              const _x21 = Vue.txt(_n21);
              setNodes(_x21, () => item.value.text);
              Vue.renderEffect(() => Vue.setStyle(_n21, getLabelStyle(item.value, index2.value)));
              return _n21;
            }
          }, 42, 0, 2);
          Vue.setInsertionState(_n29, 2);
          Vue.createIf(() => item.value.redDot ? 0 : 1, (_branch7) => {
            if (_branch7) {
              const _n28 = createNodes(null);
              return _n28;
            } else {
              const _n26 = _t6$1();
              const _x26 = Vue.txt(_n26);
              setNodes(_x26, () => item.value.badge);
              Vue.renderEffect(() => Vue.setClass(_n26, ["uni-tabbar__reddot", item.value.badge ? "uni-tabbar__badge" : ""]));
              return _n26;
            }
          }, 50, 0, 2);
          return _n02;
        })(), (item, index2) => isRenderedMidButton(item) ? "midButton" : index2, 8));
        Vue.renderEffect(() => {
          Vue.setStyle(_n2, style.value);
          Vue.setStyle(_n0, borderStyle.value);
          Vue.setStyle(_n3, placeholderStyle.value);
        });
        return [_n2, _n3];
      }, 1);
      return _n4;
    })();
  }
});
function useTabBarCssVar(tabBar) {
  Vue.watch(() => tabBar.shown, (value) => {
    updatePageCssVar({
      "--window-bottom": normalizeWindowBottom(value ? parseInt(tabBar.height) : 0)
    });
  });
}
function useVisibleList(tabBar, visibleList) {
  const internalMidButton = __UNI_FEATURE_TABBAR_MIDBUTTON__ ? Vue.ref(shared.extend({
    type: "midButton"
  }, tabBar.midButton)) : void 0;
  function setVisibleList() {
    let tempList = [];
    tempList = tabBar.list.filter((item) => item.visible !== false);
    if (__UNI_FEATURE_TABBAR_MIDBUTTON__ && tabBar.midButton) {
      internalMidButton.value = shared.extend({}, _middleButton, internalMidButton.value, tabBar.midButton);
      tempList = tempList.filter((item) => !isMidButton(item));
      if (tempList.length % 2 === 0) {
        tempList.splice(Math.floor(tempList.length / 2), 0, internalMidButton.value);
      }
    }
    visibleList.value = tempList;
  }
  Vue.watchEffect(setVisibleList);
}
function useSwitchTab(route, tabBar, visibleList) {
  Vue.watchEffect(() => {
    const meta = route.meta;
    if (meta.isTabBar) {
      const pagePath = meta.route;
      const index2 = visibleList.value.findIndex((item) => item.pagePath === pagePath);
      tabBar.selectedIndex = index2;
    }
  });
  return (tabBarItem, index2) => {
    const {
      type
    } = tabBarItem;
    if (__UNI_FEATURE_TABBAR_MIDBUTTON__ && type === "midButton") {
      return UniServiceJSBridge.invokeOnCallback(API_ON_TAB_BAR_MID_BUTTON_TAP);
    }
    const {
      pagePath,
      text
    } = tabBarItem;
    let url = uniShared.addLeadingSlash(pagePath);
    if (url === __uniRoutes[0].alias) {
      url = "/";
    }
    if (route.path !== url) {
      uni.switchTab({
        from: "tabBar",
        url,
        tabBarText: text
      });
    } else {
      invokeHook("onTabItemTap", {
        index: index2,
        text,
        pagePath
      });
    }
  };
}
function useTabBarStyle(tabBar) {
  const style = Vue.computed(() => {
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
  const borderStyle = Vue.computed(() => {
    const {
      borderStyle: borderStyle2,
      borderColor
    } = tabBar;
    if (borderColor && shared.isString(borderColor)) {
      return {
        backgroundColor: borderColor
      };
    }
    return {
      // 主题解析后的 rgba 可直接使用，未解析的变量仍按原有规则回退。
      backgroundColor: BORDER_COLORS[borderStyle2] || (shared.isString(borderStyle2) && borderStyle2.startsWith("rgba(") ? borderStyle2 : BORDER_COLORS["black"])
    };
  });
  const placeholderStyle = Vue.computed(() => {
    return {
      height: tabBar.height
    };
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
  const {
    width,
    height,
    backgroundImage
  } = getMidButton(item);
  return {
    width,
    height,
    backgroundImage: backgroundImage ? "url('" + getRealPath(backgroundImage) + "')" : "none"
  };
}
function getIconClass(item) {
  return "uni-tabbar__icon" + (item.text ? " uni-tabbar__icon__diff" : "");
}
const _t0$a = Vue.template("<div class=uni-top-window></div>");
const _t1$4 = Vue.template("<div class=uni-top-window--placeholder>");
const _t2$2 = Vue.template("<div class=uni-mask>");
const _t3$2 = Vue.template("<div class=uni-left-window>");
const _t4$2 = Vue.template("<div class=uni-right-window>");
const LayoutComponent = /* @__PURE__ */ defineSystemComponent({
  name: "Layout",
  setup() {
    const rootRef = Vue.ref(null);
    const FirstPageComponent = !__UNI_FEATURE_PAGES__ && __uniRoutes[0].component;
    const keepAliveRoute = __UNI_FEATURE_PAGES__ ? useKeepAliveRoute() : void 0;
    const routeKey = keepAliveRoute == null ? void 0 : keepAliveRoute.routeKey;
    const isTabBar = keepAliveRoute == null ? void 0 : keepAliveRoute.isTabBar;
    const routeCache2 = keepAliveRoute == null ? void 0 : keepAliveRoute.routeCache;
    const route = __UNI_FEATURE_PAGES__ ? vueRouter.useRoute() : void 0;
    const {
      layoutState,
      windowState
    } = useState();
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
        return (() => {
          const _n0 = Vue.createIf(() => route == null ? void 0 : route.meta.route, () => {
            const _n2 = createComponent(vapor.RouterView, () => ({
              type: Vue.unref(isTabBar) ? "tabBar" : ""
            }), (slotProps) => (() => {
              const _n02 = createComponent(Vue.VaporKeepAlive, () => ({
                "match-by": "key",
                cache: Vue.unref(routeCache2)
              }), () => Vue.createDynamicComponent(() => slotProps.Component, null, null, 33, () => Vue.unref(routeKey)), 1);
              return _n02;
            })(), 1);
            return _n2;
          });
          return _n0;
        })();
      }
      return (() => {
        const _n0 = createComponent(FirstPageComponent, null, null, 1);
        return _n0;
      })();
    }
    function renderTabBar() {
      if (__UNI_FEATURE_TABBAR__) {
        return (() => {
          const _n0 = createComponent(TabBar, null, null, 1);
          Vue.applyVShow(_n0, () => Vue.unref(showTabBar));
          return _n0;
        })();
      }
    }
    function renderLayout() {
      if (__UNI_FEATURE_RESPONSIVE__) {
        return (() => {
          const _n0 = createNodes(() => __UNI_FEATURE_TOPWINDOW__ && TopWindow && (() => {
            const _setTemplateRef = Vue.createTemplateRefSetter();
            const _n02 = Vue.createPlainElement("uni-top-window", null, () => {
              const _n2 = _t0$a();
              Vue.renderEffect(() => Vue.setStyle(_n2, layoutState.topWindowStyle));
              Vue.setInsertionState(_n2);
              const _n1 = createComponent(TopWindow, () => Vue.mergeProps({
                "navigation-bar-title-text": layoutState.navigationBarTitleText
              }, windowState.value), null, 8);
              const _n3 = _t1$4();
              Vue.renderEffect(() => {
                _setTemplateRef(_n1, topWindowRef);
                Vue.setStyle(_n3, {
                  height: layoutState.topWindowHeight + "px"
                });
              });
              return [_n2, _n3];
            }, 1);
            Vue.applyVShow(_n02, () => layoutState.showTopWindow || layoutState.apiShowTopWindow);
            return _n02;
          })());
          const _n6 = Vue.createPlainElement("uni-content", null, () => {
            const _n3 = Vue.createPlainElement("uni-main", null, Vue.extend(() => {
              const _n1 = createNodes(() => renderPage(), () => renderTabBar());
              return _n1;
            }, {
              _: 1
            }));
            const _n4 = createNodes(() => __UNI_FEATURE_LEFTWINDOW__ && LeftWindow && (() => {
              const _setTemplateRef = Vue.createTemplateRefSetter();
              const _n02 = Vue.createPlainElement("uni-left-window", () => ({
                "data-show": layoutState.apiShowLeftWindow || void 0,
                style: layoutState.leftWindowStyle
              }), () => {
                const _n1 = Vue.createIf(() => layoutState.apiShowLeftWindow ? 0 : 1, (_branch) => {
                  if (_branch) {
                    const _n5 = createNodes(null);
                    return _n5;
                  } else {
                    const _n32 = _t2$2();
                    Vue.on(_n32, "click", () => layoutState.apiShowLeftWindow = false);
                    return _n32;
                  }
                }, 10, 0, 2);
                const _n7 = _t3$2();
                Vue.setInsertionState(_n7);
                const _n62 = createComponent(LeftWindow, () => windowState.value, null, 8);
                Vue.renderEffect(() => _setTemplateRef(_n62, leftWindowRef));
                return [_n1, _n7];
              }, 1);
              Vue.applyVShow(_n02, () => layoutState.showLeftWindow || layoutState.apiShowLeftWindow);
              return _n02;
            })(), () => __UNI_FEATURE_RIGHTWINDOW__ && RightWindow && (() => {
              const _setTemplateRef = Vue.createTemplateRefSetter();
              const _n02 = Vue.createPlainElement("uni-right-window", () => ({
                "data-show": layoutState.apiShowRightWindow || void 0,
                style: layoutState.rightWindowStyle
              }), () => {
                const _n1 = Vue.createIf(() => layoutState.apiShowRightWindow ? 0 : 1, (_branch2) => {
                  if (_branch2) {
                    const _n5 = createNodes(null);
                    return _n5;
                  } else {
                    const _n32 = _t2$2();
                    Vue.on(_n32, "click", () => layoutState.apiShowRightWindow = false);
                    return _n32;
                  }
                }, 10, 0, 2);
                const _n7 = _t4$2();
                Vue.setInsertionState(_n7);
                const _n62 = createComponent(RightWindow, () => windowState.value, null, 8);
                Vue.renderEffect(() => _setTemplateRef(_n62, rightWindowRef));
                return [_n1, _n7];
              }, 1);
              Vue.applyVShow(_n02, () => layoutState.showRightWindow || layoutState.apiShowRightWindow);
              return _n02;
            })());
            return [_n3, _n4];
          });
          return [_n0, _n6];
        })();
      }
      return (() => {
        const _n0 = createNodes(() => renderPage(), () => renderTabBar());
        return _n0;
      })();
    }
    return () => (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n1 = Vue.createPlainElement("uni-app", () => ({
        class: clazz.value
      }), Vue.extend(() => {
        const _n0 = createNodes(() => renderLayout());
        return _n0;
      }, {
        _: 1
      }), 1);
      Vue.renderEffect(() => _setTemplateRef(_n1, rootRef));
      return _n1;
    })();
  }
});
function useAppClass(showTabBar) {
  const showMaxWidth = Vue.ref(false);
  return Vue.computed(() => {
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
    const maxWidth = parseInt(String((shared.hasOwn(meta, "maxWidth") ? meta.maxWidth : __uniConfig.globalStyle.maxWidth) || Number.MAX_SAFE_INTEGER));
    let showMaxWidth = false;
    if (windowWidth > maxWidth) {
      showMaxWidth = true;
    } else {
      showMaxWidth = false;
    }
    if (showMaxWidth && maxWidth) {
      layoutState.marginWidth = (windowWidth - maxWidth) / 2;
      Vue.nextTick(() => {
        const rootEl = rootRef.value;
        if (rootEl) {
          rootEl.setAttribute("style", "max-width:" + maxWidth + "px;margin:0 auto;");
        }
      });
    } else {
      layoutState.marginWidth = 0;
      Vue.nextTick(() => {
        const rootEl = rootRef.value;
        if (rootEl) {
          rootEl.removeAttribute("style");
        }
      });
    }
  }
  Vue.watch([() => route.path], checkMaxWidth);
}
function useState() {
  const route = usePageRoute();
  if (!__UNI_FEATURE_RESPONSIVE__) {
    const layoutState2 = Vue.reactive({
      marginWidth: 0,
      leftWindowWidth: 0,
      rightWindowWidth: 0
    });
    Vue.watch(() => layoutState2.marginWidth, (value) => updateCssVar({
      "--window-margin": value + "px"
    }));
    Vue.watch(() => layoutState2.leftWindowWidth + layoutState2.marginWidth, (value) => {
      updateCssVar({
        "--window-left": value + "px"
      });
    });
    Vue.watch(() => layoutState2.rightWindowWidth + layoutState2.marginWidth, (value) => {
      updateCssVar({
        "--window-right": value + "px"
      });
    });
    return {
      layoutState: layoutState2,
      windowState: Vue.computed(() => ({}))
    };
  }
  const topWindowMediaQuery = Vue.ref(false);
  const leftWindowMediaQuery = Vue.ref(false);
  const rightWindowMediaQuery = Vue.ref(false);
  const showTopWindow = Vue.computed(() => __UNI_FEATURE_TOPWINDOW__ && route.meta.topWindow !== false && topWindowMediaQuery.value);
  const showLeftWindow = Vue.computed(() => __UNI_FEATURE_LEFTWINDOW__ && route.meta.leftWindow !== false && leftWindowMediaQuery.value);
  const showRightWindow = Vue.computed(() => __UNI_FEATURE_RIGHTWINDOW__ && route.meta.rightWindow !== false && rightWindowMediaQuery.value);
  const layoutState = Vue.reactive({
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
  const props2 = ["topWindow", "leftWindow", "rightWindow"];
  props2.forEach((prop) => {
    var _a;
    const matchMedia = (_a = __uniConfig[prop]) == null ? void 0 : _a.matchMedia;
    if (matchMedia && shared.hasOwn(matchMedia, "minWidth")) {
      matchMedia.minWidth;
    }
    const matches = initMediaQuery();
    layoutState[`${prop}MediaQuery`] = matches;
  });
  Vue.watch(() => layoutState.topWindowHeight, (value) => updateCssVar({
    "--top-window-height": value + "px"
  }));
  Vue.watch(() => layoutState.marginWidth, (value) => updateCssVar({
    "--window-margin": value + "px"
  }));
  Vue.watch(() => (layoutState.showLeftWindow && !layoutState.apiShowLeftWindow ? layoutState.leftWindowWidth : 0) + layoutState.marginWidth, (value) => {
    updateCssVar({
      "--window-left": value + "px"
    });
  });
  Vue.watch(() => (layoutState.showRightWindow && !layoutState.apiShowRightWindow ? layoutState.rightWindowWidth : 0) + layoutState.marginWidth, (value) => {
    updateCssVar({
      "--window-right": value + "px"
    });
  });
  UniServiceJSBridge.on(uniShared.ON_NAVIGATION_BAR_CHANGE, (navigationBar) => {
    layoutState.navigationBarTitleText = navigationBar.titleText;
  });
  const windowState = Vue.computed(() => ({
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
  const showTabBar = Vue.computed(() => route.meta.isTabBar && tabBar.shown);
  return showTabBar;
}
function useTopWindow(layoutState) {
  const {
    component,
    style
  } = __uniConfig.topWindow;
  const windowRef = Vue.ref(null);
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
  Vue.watch(() => windowRef.value, () => {
    updateWindow();
  });
  Vue.watch(() => layoutState.showTopWindow || layoutState.apiShowTopWindow, () => Vue.nextTick(updateWindow));
  Vue.watch(() => layoutState.topWindowStyle, () => Vue.nextTick(updateWindow));
  layoutState.topWindowStyle = style;
  return {
    component,
    windowRef
  };
}
function useLeftWindow(layoutState) {
  const {
    component,
    style
  } = __uniConfig.leftWindow;
  const windowRef = Vue.ref(null);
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
  Vue.watch(() => windowRef.value, () => {
    updateWindow();
  });
  Vue.watch(() => layoutState.showLeftWindow || layoutState.apiShowLeftWindow, () => Vue.nextTick(updateWindow));
  Vue.watch(() => layoutState.leftWindowStyle, () => Vue.nextTick(updateWindow));
  layoutState.leftWindowStyle = style;
  return {
    component,
    windowRef
  };
}
function useRightWindow(layoutState) {
  const {
    component,
    style
  } = __uniConfig.rightWindow;
  const windowRef = Vue.ref(null);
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
  Vue.watch(() => windowRef.value, () => {
    updateWindow();
  });
  Vue.watch(() => layoutState.showRightWindow || layoutState.apiShowRightWindow, () => Vue.nextTick(updateWindow));
  Vue.watch(() => layoutState.rightWindowStyle, () => Vue.nextTick(updateWindow));
  layoutState.rightWindowStyle = style;
  return {
    component,
    windowRef
  };
}
const t0$u = Vue.template("<div class=uni-async-loading><i class=uni-loading>", 3);
const _sfc_main$u = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "AsyncLoading",
    __reserved: true,
    compatConfig: { MODE: 3 }
  },
  __name: "asyncLoading",
  setup(__props) {
    const n0 = t0$u();
    return n0;
  }
});
const t0$t = Vue.template("<div class=uni-async-error> ", 1);
const _sfc_main$t = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "AsyncError",
    __reserved: true,
    compatConfig: { MODE: 3 }
  },
  __name: "asyncError",
  props: ["error"],
  setup(__props) {
    initI18nAsyncMsgsOnce();
    const { t } = useI18n();
    function reload() {
      window.location.reload();
    }
    const n0 = t0$t();
    const x0 = Vue.txt(n0);
    Vue.on(n0, "click", reload);
    Vue.renderEffect(() => Vue.setText(x0, Vue.toDisplayString(Vue.unref(t)("uni.async.error"))));
    return n0;
  }
});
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
  $uniApp = process.env.NODE_ENV !== "production" ? uniShared.createUniAppMethodWarningProxy(uniApp) : uniApp;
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
function wrapperComponentSetup(comp, { type, clone, init: init2, setup, before, options }) {
  if (clone) {
    comp = shared.extend({}, comp);
  }
  before && before(comp);
  const oldSetup = comp.setup;
  comp.setup = (props2, ctx) => {
    const instance = Vue.getCurrentInstance();
    init2(instance.proxy);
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
      __UNI_FEATURE_PAGES__ ? vueRouter.useRouter() : void 0;
      const query = uniShared.decodedQuery(route.query);
      instance.__pageQuery = query;
      {
        const pageInstance = getPageInstanceByChild(instance);
        if (isDialogPageInstance(pageInstance)) {
          const dialogQuery = uniShared.decodedQuery(
            uniShared.parseQuery(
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
      const render = () => {
        return Vue.createComponent(
          LayoutComponent,
          null,
          null,
          1
          /* SINGLE_ROOT */
        );
      };
      comp2.setup = (props2, ctx) => {
        const res = setup && setup(props2, ctx);
        if (shared.isPromise(res)) {
          return res.then((value) => value || shared.EMPTY_OBJ);
        }
        return shared.isFunction(res) ? render : res;
      };
      comp2.render = render;
    }
  });
}
function updateDocumentTitle(title) {
  {
    const ssrContext = getApp$1().$vm.$.appContext.provides[Vue.ssrContextKey];
    if (ssrContext) {
      ssrContext[uniShared.UNI_SSR_TITLE] = title;
    }
  }
  UniServiceJSBridge.emit(uniShared.ON_NAVIGATION_BAR_CHANGE, { titleText: title });
}
function useDocumentTitle(pageMeta) {
  function update() {
    updateDocumentTitle(pageMeta.navigationBar.titleText);
  }
  Vue.watchEffect(update);
}
const dialogPageRenderer = /* @__PURE__ */ Vue.shallowRef();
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
  Vue.computed(() => hexToRgba(backgroundColor));
}
let NavigationBarLoading;
const _t0$9 = Vue.template("<i class=uni-icon-font> ", 1);
const _t1$3 = Vue.template("<img class=uni-page-head__title_image>");
const _t2$1 = Vue.template("<div class=uni-page-head-bd><div class=uni-page-head__title>", 1);
const _t3$1 = Vue.template("<div class=uni-page-head-search><div><div class=uni-page-head-search-icon> </div> </div>", 1);
const _t4$1 = Vue.template("<div><div class=uni-page-head-hd> </div> <div class=uni-page-head-ft> </div></div>");
const _t5 = Vue.template('<div class=uni-page-head-btn><svg width=26 height=26 viewBox="0 0 32 32"><path fill=none stroke-width=2 stroke-linecap=round>', 1);
const _t6 = Vue.template('<svg viewBox="0 0 32 32"><path>', false, 1);
const _t7 = Vue.template("<span><i class=uni-btn-icon></i> ");
const _t8 = Vue.template("<i class=uni-btn-icon>");
const _t9 = Vue.template("<div>", 1);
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
  const font = ICON_FONTS[type];
  return font ? (() => {
    const _n0 = _t0$9();
    const _x0 = Vue.txt(_n0);
    setNodes(_x0, () => font);
    Vue.renderEffect(() => Vue.setStyle(_n0, {
      color,
      fontSize: typeof size === "number" ? size + "px" : size
    }));
    return _n0;
  })() : null;
}
const PageHead = /* @__PURE__ */ defineSystemComponent({
  name: "PageHead",
  setup() {
    const headRef = Vue.ref(null);
    const pageMeta = usePageMeta();
    const navigationBar = useTheme(pageMeta.navigationBar, () => {
      const _navigationBar = parseTheme(pageMeta.navigationBar);
      navigationBar.backgroundColor = _navigationBar.backgroundColor;
      navigationBar.titleColor = _navigationBar.titleColor;
    });
    const {
      clazz,
      style
    } = usePageHead(navigationBar);
    const buttons = __UNI_FEATURE_NAVIGATIONBAR_BUTTONS__ && usePageHeadButtons(pageMeta);
    const searchInput = __UNI_FEATURE_NAVIGATIONBAR_SEARCHINPUT__ && navigationBar.searchInput && usePageHeadSearchInput(pageMeta);
    const searchFocus = searchInput && searchInput.focus;
    const searchText = searchInput && searchInput.text;
    const searchComposing = searchInput && searchInput.composing;
    const searchOnClick = searchInput && searchInput.onClick;
    const searchOnFocus = searchInput && searchInput.onFocus;
    const searchOnBlur = searchInput && searchInput.onBlur;
    const searchOnInput = searchInput && searchInput.onInput;
    const searchOnConfirm = searchInput && searchInput.onConfirm;
    __UNI_FEATURE_NAVIGATIONBAR_TRANSPARENT__ && navigationBar.type === "transparent" && usePageHeadTransparent(headRef, pageMeta);
    function renderTitle() {
      return (() => {
        const _n8 = _t2$1();
        const _n7 = Vue.child(_n8);
        Vue.renderEffect(() => Vue.setStyle(_n7, {
          fontSize: navigationBar.titleSize,
          opacity: navigationBar.type === "transparent" ? 0 : 1
        }));
        Vue.setInsertionState(_n7);
        Vue.createIf(() => navigationBar.loading ? 0 : 1, (_branch) => {
          if (_branch) {
            return Vue.createIf(() => navigationBar.titleImage ? 0 : 1, (_branch2) => {
              if (_branch2) {
                const _n6 = createNodes(() => navigationBar.titleText);
                return _n6;
              } else {
                const _n4 = _t1$3();
                Vue.renderEffect(() => Vue.setProp(_n4, "src", navigationBar.titleImage));
                return _n4;
              }
            }, 18);
          } else {
            const _n2 = createComponent(NavigationBarLoading, {
              style: "display: inline-block; width: 20px; height: 20px; margin-top: 7px;"
            });
            return _n2;
          }
        }, 10);
        return _n8;
      })();
    }
    function renderTitleOrSearch() {
      if (__UNI_FEATURE_NAVIGATIONBAR_SEARCHINPUT__) {
        return navigationBar.searchInput ? (() => {
          const _n8 = _t3$1();
          const _n2 = Vue.child(_n8);
          const _n0 = Vue.child(_n2);
          const _n1 = Vue.next(_n0, true);
          const _x0 = Vue.txt(_n0);
          setNodes(_x0, () => createPageHeadIconTsx("search", navigationBar.searchInput.placeholderColor, 20));
          setNodes(_n1, () => !(Vue.unref(searchText) || Vue.unref(searchComposing)) && (() => {
            const _n02 = createNodes(() => navigationBar.searchInput.placeholder);
            return _n02;
          })());
          Vue.renderEffect(() => {
            Vue.setStyle(_n8, {
              borderRadius: navigationBar.searchInput.borderRadius,
              backgroundColor: navigationBar.searchInput.backgroundColor
            });
            Vue.setStyle(_n2, {
              color: navigationBar.searchInput.placeholderColor
            });
            Vue.setClass(_n2, ["uni-page-head-search-placeholder", `uni-page-head-search-placeholder-${Vue.unref(searchFocus) || Vue.unref(searchText) ? "left" : navigationBar.searchInput.align}`]);
          });
          Vue.setInsertionState(_n8, 1);
          Vue.createIf(() => navigationBar.searchInput.disabled ? 0 : 1, (_branch3) => {
            if (_branch3) {
              const _n7 = createComponent(Input, () => ({
                focus: navigationBar.searchInput.autoFocus,
                style: {
                  color: navigationBar.searchInput.color
                },
                "placeholder-style": "color: " + navigationBar.searchInput.placeholderColor,
                class: "uni-page-head-search-input",
                "confirm-type": "search",
                onConfirm: searchOnConfirm,
                onInput: searchOnInput,
                onBlur: searchOnBlur,
                onFocus: searchOnFocus
              }));
              return _n7;
            } else {
              const _n5 = createComponent(Input, () => ({
                disabled: true,
                style: {
                  color: navigationBar.searchInput.color
                },
                "placeholder-style": "color: " + navigationBar.searchInput.placeholderColor,
                class: "uni-page-head-search-input",
                "confirm-type": "search",
                onClick: searchOnClick
              }));
              return _n5;
            }
          }, 10);
          return _n8;
        })() : renderTitle();
      }
      return renderTitle();
    }
    return () => (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n5 = Vue.createPlainElement("uni-page-head", () => ({
        "uni-page-head-type": navigationBar.type || "default"
      }), () => {
        const _n3 = _t4$1();
        const _n0 = Vue.child(_n3);
        const _n1 = Vue.next(_n0, true);
        const _n2 = Vue.next(_n1);
        const _x0 = Vue.txt(_n0);
        setNodes(_x0, () => __UNI_FEATURE_PAGES__ && !pageMeta.isQuit && (() => {
          const _n02 = _t5();
          const _n12 = Vue.child(Vue.child(_n02));
          Vue.on(_n02, "click", onPageHeadBackButton);
          Vue.renderEffect(() => {
            Vue.setAttr(_n12, "d", ICON_PATH_BACK, true);
            Vue.setAttr(_n12, "stroke", navigationBar.type === "transparent" ? "#fff" : navigationBar.titleColor, true);
          });
          return _n02;
        })(), () => __UNI_FEATURE_NAVIGATIONBAR_BUTTONS__ && buttons && (() => {
          const _n02 = createNodes(() => Vue.createFor(() => buttons.left, (button) => (() => {
            const _n03 = _t9();
            Vue.on(_n03, "click", button.value.onClick);
            Vue.renderEffect(() => {
              Vue.setClass(_n03, button.value.btnClass);
              Vue.setStyle(_n03, button.value.btnStyle);
              Vue.setAttr(_n03, "badge-text", button.value.badgeText);
            });
            Vue.setInsertionState(_n03);
            Vue.createIf(() => button.value.btnIconPath ? 0 : 1, (_branch4) => {
              if (_branch4) {
                return Vue.createIf(() => button.value.btnIconType && ICON_FONTS[button.value.btnIconType] ? 0 : 1, (_branch5) => {
                  if (_branch5) {
                    return Vue.createIf(() => button.value.btnSelect ? 0 : 1, (_branch6) => {
                      if (_branch6) {
                        const _n122 = _t8();
                        Vue.renderEffect(() => {
                          Vue.setStyle(_n122, button.value.iconStyle);
                          Vue.setHtml(_n122, button.value.btnText);
                        });
                        return _n122;
                      } else {
                        const _n10 = _t7();
                        const _n8 = Vue.child(_n10);
                        const _n9 = Vue.next(_n8, true);
                        setNodes(_n9, () => createPageHeadIconTsx("select", "currentColor", 14));
                        Vue.renderEffect(() => {
                          Vue.setStyle(_n10, button.value.iconStyle);
                          Vue.setHtml(_n8, button.value.btnText);
                        });
                        return _n10;
                      }
                    }, 26);
                  } else {
                    const _n6 = createNodes(() => createPageHeadIconTsx(button.value.btnIconType, button.value.iconStyle.color || "currentColor", button.value.iconStyle.fontSize || 27));
                    return _n6;
                  }
                }, 18, 0, 1);
              } else {
                const _n42 = _t6();
                const _n32 = Vue.child(_n42);
                Vue.renderEffect(() => {
                  Vue.setAttr(_n42, "width", getSvgSize(button.value.iconStyle.fontSize), true);
                  Vue.setAttr(_n42, "height", getSvgSize(button.value.iconStyle.fontSize), true);
                  Vue.setAttr(_n32, "d", button.value.btnIconPath, true);
                  Vue.setAttr(_n32, "fill", getSvgColor(button.value.iconStyle.color), true);
                });
                return _n42;
              }
            }, 10);
            return _n03;
          })(), (button, index2) => index2, 8));
          return _n02;
        })());
        setNodes(_n1, () => renderTitleOrSearch());
        const _x2 = Vue.txt(_n2);
        setNodes(_x2, () => __UNI_FEATURE_NAVIGATIONBAR_BUTTONS__ && buttons && (() => {
          const _n02 = createNodes(() => Vue.createFor(() => buttons.right, (button) => (() => {
            const _n03 = _t9();
            Vue.on(_n03, "click", button.value.onClick);
            Vue.renderEffect(() => {
              Vue.setClass(_n03, button.value.btnClass);
              Vue.setStyle(_n03, button.value.btnStyle);
              Vue.setAttr(_n03, "badge-text", button.value.badgeText);
            });
            Vue.setInsertionState(_n03);
            Vue.createIf(() => button.value.btnIconPath ? 0 : 1, (_branch7) => {
              if (_branch7) {
                return Vue.createIf(() => button.value.btnIconType && ICON_FONTS[button.value.btnIconType] ? 0 : 1, (_branch8) => {
                  if (_branch8) {
                    return Vue.createIf(() => button.value.btnSelect ? 0 : 1, (_branch9) => {
                      if (_branch9) {
                        const _n122 = _t8();
                        Vue.renderEffect(() => {
                          Vue.setStyle(_n122, button.value.iconStyle);
                          Vue.setHtml(_n122, button.value.btnText);
                        });
                        return _n122;
                      } else {
                        const _n10 = _t7();
                        const _n8 = Vue.child(_n10);
                        const _n9 = Vue.next(_n8, true);
                        setNodes(_n9, () => createPageHeadIconTsx("select", "currentColor", 14));
                        Vue.renderEffect(() => {
                          Vue.setStyle(_n10, button.value.iconStyle);
                          Vue.setHtml(_n8, button.value.btnText);
                        });
                        return _n10;
                      }
                    }, 26);
                  } else {
                    const _n6 = createNodes(() => createPageHeadIconTsx(button.value.btnIconType, button.value.iconStyle.color || "currentColor", button.value.iconStyle.fontSize || 27));
                    return _n6;
                  }
                }, 18, 0, 1);
              } else {
                const _n42 = _t6();
                const _n32 = Vue.child(_n42);
                Vue.renderEffect(() => {
                  Vue.setAttr(_n42, "width", getSvgSize(button.value.iconStyle.fontSize), true);
                  Vue.setAttr(_n42, "height", getSvgSize(button.value.iconStyle.fontSize), true);
                  Vue.setAttr(_n32, "d", button.value.btnIconPath, true);
                  Vue.setAttr(_n32, "fill", getSvgColor(button.value.iconStyle.color), true);
                });
                return _n42;
              }
            }, 10);
            return _n03;
          })(), (button, index2) => index2, 8));
          return _n02;
        })());
        const _n4 = createNodes(() => navigationBar.type !== "transparent" && navigationBar.type !== "float" && (() => {
          const _n02 = _t9();
          Vue.renderEffect(() => Vue.setClassName(_n02, 1 | (navigationBar.titlePenetrate ? 2 : 0), [" uni-placeholder", " uni-placeholder-titlePenetrate"]));
          return _n02;
        })());
        Vue.renderEffect(() => {
          Vue.setClass(_n3, clazz.value);
          Vue.setStyle(_n3, style.value);
          _setTemplateRef(_n3, headRef);
        });
        return [_n3, _n4];
      }, 1);
      return _n5;
    })();
  }
});
function getSvgSize(size) {
  return size == null ? 27 : size;
}
function getSvgColor(color) {
  return color == null ? "#000" : color;
}
function onPageHeadBackButton() {
  if (getCurrentPages().length === 1) {
    uni.reLaunch({
      url: "/"
    });
  } else {
    uni.navigateBack({
      from: "backbutton",
      success() {
      }
    });
  }
}
function usePageHead(navigationBar) {
  const clazz = Vue.computed(() => {
    const {
      type,
      titlePenetrate,
      shadowColorType
    } = navigationBar;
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
  const style = Vue.computed(() => {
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
function usePageHeadButtons({
  id,
  navigationBar
}) {
  const left = [];
  const right = [];
  const {
    buttons
  } = navigationBar;
  if (shared.isArray(buttons)) {
    const {
      type
    } = navigationBar;
    const isTransparent = type === "transparent";
    const fonts = /* @__PURE__ */ Object.create(null);
    buttons.forEach((btn, index2) => {
      if (btn.fontSrc && !btn.fontFamily) {
        const fontSrc = getRealPath(btn.fontSrc);
        let fontFamily = fonts[fontSrc];
        if (!fontFamily) {
          fontFamily = `font${Date.now()}`;
          fonts[fontSrc] = fontFamily;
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
      invokeHook(pageId, uniShared.ON_NAVIGATION_BAR_BUTTON_TAP, shared.extend({
        index: index2
      }, btn));
    },
    btnSelect: btn.select
  }, {
    get(target, key, receiver) {
      if (["btnText"].includes(key)) {
        return btn.fontSrc && btn.fontFamily ? btn.text.replace("\\u", "&#x") : btn.text;
      } else {
        return Reflect.get(target, key, receiver);
      }
    }
  });
}
function usePageHeadSearchInput({
  id,
  navigationBar: {
    searchInput
  }
}) {
  const focus = Vue.ref(false);
  const text = Vue.ref("");
  const composing = Vue.ref(false);
  const {
    disabled
  } = searchInput;
  if (disabled) {
    const onClick = () => {
      invokeHook(id, uniShared.ON_NAVIGATION_BAR_SEARCH_INPUT_CLICKED);
    };
    return {
      focus,
      text,
      composing,
      onClick
    };
  }
  const onFocus = () => {
    focus.value = true;
    invokeHook(id, uniShared.ON_NAVIGATION_BAR_SEARCH_INPUT_FOCUS_CHANGED, {
      focus: true
    });
  };
  const onBlur = () => {
    focus.value = false;
    invokeHook(id, uniShared.ON_NAVIGATION_BAR_SEARCH_INPUT_FOCUS_CHANGED, {
      focus: false
    });
  };
  const onInput = (evt) => {
    text.value = evt.detail.value;
    invokeHook(id, uniShared.ON_NAVIGATION_BAR_SEARCH_INPUT_CHANGED, {
      text: text.value
    });
  };
  const onConfirm = (evt) => {
    invokeHook(id, uniShared.ON_NAVIGATION_BAR_SEARCH_INPUT_CONFIRMED, {
      text: text.value
    });
  };
  return {
    focus,
    text,
    composing,
    onFocus,
    onBlur,
    onInput,
    onConfirm
  };
}
const t0$s = Vue.template('<uni-page-refresh><div class=uni-page-refresh><div class=uni-page-refresh-inner><svg class=uni-page-refresh__icon width=24 height=24 viewBox="0 0 24 24"><path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"></path><path d="M0 0h24v24H0z" fill=none></svg><svg class=uni-page-refresh__spinner width=24 height=24 viewBox="25 25 50 50"><circle class=uni-page-refresh__path cx=50 cy=50 r=20 fill=none stroke-width=4 stroke-miterlimit=10>', 1);
const _sfc_main$s = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{ name: "PageRefresh" },
  __name: "component",
  setup(__props) {
    const { pullToRefresh } = usePageMeta();
    const offset = pullToRefresh.offset;
    const color = pullToRefresh.color;
    const n3 = t0$s();
    const n2 = Vue.child(n3);
    const n0 = Vue.child(Vue.child(n2));
    const n1 = Vue.child(Vue.next(n0));
    Vue.renderEffect(() => {
      const _color = Vue.unref(color);
      Vue.setStyle(n2, { "margin-top": Vue.unref(offset) + "px" });
      Vue.setAttr(n0, "fill", _color, true);
      Vue.setAttr(n1, "stroke", _color, true);
    });
    return n3;
  }
});
function useBackgroundColorContent(pageMeta, pageBody) {
  function update() {
    {
      return;
    }
  }
  onThemeChange(update);
  Vue.watchEffect(update);
}
function usePageBody(meta, renderPage, options = {}) {
  const pageMeta = __UNI_FEATURE_PULL_DOWN_REFRESH__ ? meta : null;
  const refreshRef = Vue.ref(null);
  Vue.ref(null);
  useBackgroundColorContent();
  function setBodyRef(element) {
    {
      return;
    }
  }
  const _pageRefresh = null;
  const pageRefresh = Vue.ref(null);
  Vue.watch(() => pageMeta == null ? void 0 : pageMeta.enablePullDownRefresh, () => {
    pageRefresh.value = (pageMeta == null ? void 0 : pageMeta.enablePullDownRefresh) ? _pageRefresh : null;
  }, {
    immediate: true
  });
  return () => (() => {
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const _n0 = createNodes(() => __UNI_FEATURE_PULL_DOWN_REFRESH__ && !!pageMeta && !!pageMeta.enablePullDownRefresh && (() => {
      const _setTemplateRef2 = Vue.createTemplateRefSetter();
      const _n02 = createComponent(_sfc_main$s, () => {
        var _a, _b;
        return {
          "data-type": (_a = options.attrs) == null ? void 0 : _a["data-type"],
          style: ((_b = options.attrs) == null ? void 0 : _b["data-type"]) ? options.attrs.style : void 0
        };
      }, null, 1);
      Vue.renderEffect(() => _setTemplateRef2(_n02, refreshRef));
      return _n02;
    })());
    const _n2 = Vue.createPlainElement("uni-page-body", () => {
      var _a;
      return Vue.mergeProps(options.attrs, {
        "data-page": meta.route,
        "data-page-id": meta.id,
        style: [(_a = options.attrs) == null ? void 0 : _a.style, options.style, {
          overflowY: meta.disableScroll ? "hidden" : void 0
        }]
      }, pageRefresh.value);
    }, Vue.extend(() => {
      const _n1 = createNodes(() => renderPage());
      return _n1;
    }, {
      _: 1
    }), 8);
    Vue.renderEffect(() => _setTemplateRef(_n2, setBodyRef));
    return [_n0, _n2];
  })();
}
const PageComponent = /* @__PURE__ */ defineSystemComponent({
  name: "Page",
  inheritAttrs: false,
  setup() {
    var _a;
    const pageStyle = {};
    let pageMeta = providePageMeta(getStateId());
    const navigationBar = pageMeta.navigationBar;
    const currentInstance = Vue.getCurrentInstance();
    const pageBody = Vue.shallowRef(null);
    Object.defineProperty(currentInstance, "__pageBodyEl", {
      configurable: true,
      get: () => pageBody.value
    });
    const attrs2 = currentInstance.attrs;
    const routeComponent = currentInstance.type;
    const PageComponent2 = routeComponent.__uniPageComponent;
    const pageProps = usePageRoute().query;
    useDocumentTitle(pageMeta);
    currentInstance.$dialogPages = Vue.ref([]);
    currentInstance.$systemDialogPages = Vue.ref([]);
    if (isDialogPageInstance(currentInstance)) {
      pageMeta.route = attrs2.route;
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
      if (attrs2["data-type"] === SYSTEM_DIALOG_TAG) {
        pageMeta.navigationBar.titleText = "";
      }
      const parentInstance = Vue.inject("parentInstance");
      if (currentInstance && parentInstance) {
        currentInstance.$parentInstance = parentInstance;
        assignDialogPage(currentInstance, parentInstance, currentInstance);
      }
    } else {
      Vue.provide("parentInstance", currentInstance);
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
    const renderPageBody = usePageBody(pageMeta, () => (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n0 = createComponent(PageComponent2, () => pageProps, null, 9);
      _setTemplateRef(_n0, "page");
      return _n0;
    })(), {
      attrs: attrs2,
      style: pageStyle,
      onElement(element) {
        pageBody.value = element;
      }
    });
    return () => (() => {
      const _n0 = createNodes(() => __UNI_FEATURE_NAVIGATIONBAR__ && (() => {
        const _setTemplateRef = Vue.createTemplateRefSetter();
        const _n02 = Vue.createIf(() => !isDialogPageInstance(currentInstance) && navigationBar.style !== "custom", () => {
          const _n2 = createComponent(PageHead, null, null, 1);
          _setTemplateRef(_n2, "pageHead");
          return _n2;
        });
        return _n02;
      })(), () => renderPageBody(), () => {
        var _a2;
        return (_a2 = dialogPageRenderer.value) == null ? void 0 : _a2.call(dialogPageRenderer, currentInstance);
      });
      return _n0;
    })();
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
  if (shared.isArray(page.styles) && page.styles.length > 0) {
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
    meta: shared.extend(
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
        var text = index2 < 0 ? html : html.substring(0, index2);
        html = index2 < 0 ? "" : html.substring(index2);
        if (handler.chars) {
          handler.chars(text);
        }
      }
    } else {
      html = html.replace(
        new RegExp("([\\s\\S]*?)</" + stack.last() + "[^>]*>"),
        function(all, text2) {
          text2 = text2.replace(
            /<!--([\s\S]*?)-->|<!\[CDATA\[([\s\S]*?)]]>/g,
            "$1$2"
          );
          if (handler.chars) {
            handler.chars(text2);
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
      var attrs2 = [];
      rest.replace(attr, function(match2, name) {
        var value = arguments[2] ? arguments[2] : arguments[3] ? arguments[3] : arguments[4] ? arguments[4] : fillAttrs[name] ? name : "";
        attrs2.push({
          name,
          value,
          escaped: value.replace(/(^|[^\\])"/g, '$1\\"')
          // "
        });
      });
      if (handler.start) {
        handler.start(tagName, attrs2, unary);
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
function useQuill(props2, rootRef, trigger) {
  Vue.watch(
    () => props2.readOnly,
    (value) => {
    }
  );
  Vue.watch(
    () => props2.placeholder,
    (value) => {
    }
  );
  Vue.watch(
    () => props2.type,
    (value) => {
    }
  );
  useContextInfo();
  useSubscribe();
}
const editorProps = /* @__PURE__ */ shared.extend({}, props$a, {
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
  const rootRef = Vue.ref(null);
  useQuill(props2);
  useKeyboard(props2, rootRef);
  return rootRef;
}
const _t0$8 = Vue.template("<div uni-editor uni-view class=ql-container>", 1);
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
    const rootRef = useEditor(props2);
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n0 = _t0$8();
      Vue.renderEffect(() => {
        Vue.setProp(_n0, "id", props2.id);
        _setTemplateRef(_n0, rootRef);
      });
      return _n0;
    })();
    Vue.initUniElement(root, uniTagName$6);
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
    c: uniShared.PRIMARY_COLOR
  },
  success_no_circle: {
    f: ICON_FONT_SUCCESS_NO_CIRCLE,
    c: uniShared.PRIMARY_COLOR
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
    c: uniShared.PRIMARY_COLOR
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
  return Vue.computed(
    () => ICONS[props2.type]
  );
}
const _t0$7 = Vue.template("<i class=uni-icon-font> ");
const _t1$2 = Vue.template("<div uni-icon uni-view>", 1);
class UniIconElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniIconElement && value instanceof UniViewElement && value.hasAttribute("uni-icon") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$5 = {
  value: "ICON"
};
const indexVapor$5 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Icon",
  props: iconProps,
  rootElement: {
    name: "uni-icon",
    class: UniIconElement
  },
  setup(props2) {
    const path = useIcon(props2);
    const root = (() => {
      const _n7 = _t1$2();
      Vue.renderEffect(() => {
        Vue.setClass(_n7, `uni-icon-${props2.type}`);
        Vue.setStyle(_n7, props2.color ? {
          color: props2.color
        } : void 0);
      });
      Vue.setInsertionState(_n7);
      Vue.createIf(() => {
        var _a;
        return ((_a = path.value) == null ? void 0 : _a.f) ? 0 : 1;
      }, (_branch) => {
        if (_branch) {
          return Vue.createIf(() => {
            var _a;
            return ((_a = path.value) == null ? void 0 : _a.d) ? 0 : 1;
          }, (_branch2) => {
            if (_branch2) {
              const _n6 = createNodes(null);
              return _n6;
            } else {
              const _n4 = createNodes(() => createSvgIconVNode(path.value.d, props2.color || path.value.c, rpx2px(props2.size)));
              return _n4;
            }
          }, 18, 0, 1);
        } else {
          const _n2 = _t0$7();
          const _x2 = Vue.txt(_n2);
          setNodes(_x2, () => path.value.f);
          Vue.renderEffect(() => Vue.setStyle(_n2, {
            fontSize: rpx2px(props2.size) + "px"
          }));
          return _n2;
        }
      }, 10);
      return _n7;
    })();
    Vue.initUniElement(root, uniTagName$5);
    return root;
  }
});
function removeDOCTYPE(html) {
  return html.replace(/<\?xml.*\?>\n/, "").replace(/<!doctype.*>\n/, "").replace(/<!DOCTYPE.*>\n/, "");
}
function parseAttrs(attrs2) {
  return attrs2.reduce(function(pre, attr2) {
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
    start: function(tag, attrs2, unary) {
      const node = {
        name: tag
      };
      if (attrs2.length !== 0) {
        node.attrs = parseAttrs(attrs2);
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
    chars: function(text) {
      const node = {
        type: "text",
        text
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
    comment: function(text) {
      const node = {
        node: "comment",
        text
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
      if (shared.hasOwn(CHARS, stage) && CHARS[stage]) {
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
  if (tagName === "img" && name === "src" && shared.isString(value)) {
    return getRealPath(value);
  }
  return value;
}
function normalizeAttrs(tagName, attrs2) {
  if (!shared.isPlainObject(attrs2))
    return;
  const normalizedAttrs = {};
  Object.keys(attrs2).forEach((name) => {
    normalizedAttrs[name] = normalizeValue(tagName, name, attrs2[name]);
  });
  return normalizedAttrs;
}
const createText = /* @__PURE__ */ Vue.template(" ");
function nodeType(node) {
  if (!shared.isPlainObject(node))
    return "";
  if ((!shared.hasOwn(node, "type") || node.type === "text") && shared.isString(node.text) && node.text !== "") {
    return "#text";
  }
  return (!shared.hasOwn(node, "type") || node.type === "node") && shared.isString(node.name) && node.name ? node.name : "";
}
function hasContent(attrs2) {
  return attrs2 && (attrs2.innerHTML != null || attrs2.textContent != null || attrs2[".innerHTML"] != null || attrs2[".textContent"] != null);
}
function nodeKey(node) {
  if (!shared.isPlainObject(node == null ? void 0 : node.attrs))
    return;
  const key = node.attrs.key;
  if (key == null || node.type === "text")
    return;
  if (!shared.hasOwn(node, "type") && shared.isString(node.text) && node.text !== "")
    return;
  return key;
}
function nodeList2Block(source, scopeId, triggerItemClick, namespace = () => shared.Namespaces.HTML) {
  let previous = [];
  let hadUnkeyed = false;
  let renderedTypes;
  const unkeyedTypes = /* @__PURE__ */ new WeakMap();
  function unkeyedType(node) {
    if (!shared.isPlainObject(node))
      return "";
    let type = unkeyedTypes.get(node);
    if (!type)
      unkeyedTypes.set(node, type = Vue.computed(() => nodeType(node)));
    return type.value;
  }
  const keyedSource = Vue.computed(() => {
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
        type: key != null ? hadUnkeyed ? nodeType(Vue.toRaw(node)) : "" : unkeyedType(node),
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
  return Vue.createFor(
    () => keyedSource.value.nodes,
    (item) => Vue.createKeyedFragment(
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
          const text = createText();
          Vue.renderEffect(() => Vue.setText(text, decodeEntities(item.value.text)));
          return text;
        }
        const ns = name === "svg" ? shared.Namespaces.SVG : name === "math" ? shared.Namespaces.MATH_ML : namespace();
        const element = Vue.createPlainElement(name, null, null, 0, false, ns);
        let childScope;
        let children;
        Vue.renderEffect(() => {
          var _a;
          const node = item.value;
          const attrs2 = normalizeAttrs(name.toLowerCase(), node.attrs);
          const content = hasContent(attrs2);
          if (content && childScope) {
            childScope.stop();
            Vue.remove(children, element);
            children = void 0;
            childScope = void 0;
          }
          Vue.setDynamicProps(
            element,
            [
              shared.extend(
                scopeId ? { [scopeId]: "" } : {},
                processClickEvent(node, triggerItemClick),
                attrs2
              )
            ],
            void 0,
            ns === shared.Namespaces.SVG
          );
          if (!content && !childScope && ((_a = node.children) == null ? void 0 : _a.length)) {
            childScope = Vue.effectScope();
            children = childScope.run(
              () => nodeList2Block(
                () => item.value.children || [],
                scopeId,
                triggerItemClick,
                () => {
                  var _a2, _b;
                  return ns === shared.Namespaces.SVG && name === "foreignObject" || ns === shared.Namespaces.MATH_ML && name === "annotation-xml" && ((_b = (_a2 = item.value.attrs) == null ? void 0 : _a2.encoding) == null ? void 0 : _b.includes("html")) ? shared.Namespaces.HTML : ns;
                }
              )
            );
            Vue.insert(children, element);
          }
        });
        if (element.tagName === "SELECT" && "_value" in element) {
          Vue.setValue(element, element._value);
        }
        return element;
      }
    ),
    (_node, index2) => keyedSource.value.keys[index2]
  );
}
function renderRichText(props2, rootRef, triggerItemClick) {
  const vm = Vue.getCurrentInstance();
  const nodes = Vue.computed(
    () => shared.isString(props2.nodes) ? parseHtml(props2.nodes) : props2.nodes
  );
  const root = Vue.createPlainElement(
    "div",
    () => ({
      selectable: props2.userSelect || props2.selectable ? true : null
    }),
    {
      default: () => Vue.createPlainElement("div", null, {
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
    const rootRef = Vue.ref(null);
    const trigger = useCustomEvent(rootRef, emit2);
    function triggerItemClick(e, detail = {}) {
      trigger("itemclick", e, detail);
    }
    const result = renderRichText(props2, rootRef, triggerItemClick);
    Vue.initUniElement(result, uniTagName$4);
    return result;
  }
});
class UniScrollViewElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniScrollViewElement && value instanceof UniViewElement && value.hasAttribute("uni-scroll-view") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
  static get __uniElement() {
    return {};
  }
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
function useScrollView(props2, { emit: emit2, expose }) {
  const rootRef = Vue.ref(null);
  const controller = Vue.reactive({
    scrollEnabled: true,
    showScrollbar: props2.showScrollbar !== false,
    pagingEnabled: false,
    scrollTo: contextScrollTo,
    scrollIntoView: scrollIntoViewSelector
  });
  const scrollX = Vue.computed(
    () => props2.direction === "horizontal" || props2.direction === "all"
  );
  const scrollY = Vue.computed(
    () => props2.direction === "vertical" || props2.direction === "all"
  );
  const rootStyle = Vue.computed(
    () => `overflow-x:${controller.scrollEnabled && scrollX.value ? "auto" : "hidden"};overflow-y:${controller.scrollEnabled && scrollY.value ? "auto" : "hidden"};scroll-behavior:${props2.scrollWithAnimation ? "smooth" : "auto"};`
  );
  const scrollBarClassName = Vue.computed(
    () => controller.showScrollbar ? "" : "uni-scroll-view-scrollbar-hidden"
  );
  let initialPositionPending = true;
  let pagingInputTimer;
  function clearPagingInput() {
    if (pagingInputTimer !== void 0)
      clearTimeout(pagingInputTimer);
    pagingInputTimer = void 0;
  }
  function resetPaging() {
    clearPagingInput();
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
    root.scrollTop;
    root.scrollLeft;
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
  Vue.watch(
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
  Vue.watch(() => props2.scrollIntoView, scrollIntoView, { flush: "post" });
  Vue.watch(
    () => props2.showScrollbar,
    (value) => {
      controller.showScrollbar = value !== false;
    }
  );
  Vue.watch(
    () => [controller.scrollEnabled, controller.pagingEnabled, props2.direction],
    () => {
      resetPaging();
    },
    { flush: "sync" }
  );
  expose({ $getMain: () => rootRef.value });
  return { rootRef, rootStyle, scrollBarClassName };
}
const _t0$6 = Vue.template("<div uni-scroll-view uni-view> ", 1);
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
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n0 = _t0$6();
      const _x0 = Vue.txt(_n0);
      setNodes(_x0, () => slots.default && slots.default());
      Vue.renderEffect(() => {
        Vue.setStyle(_n0, rootStyle.value);
        Vue.setClass(_n0, scrollBarClassName.value);
        _setTemplateRef(_n0, rootRef);
      });
      return _n0;
    })();
    return root;
  }
});
const FORM_KEY = "UNI_FORM_CTX";
const LABEL_KEY = "UNI_LABEL_CTX";
const RADIO_GROUP_KEY = "UNI_RADIO_GROUP_CTX";
const CHECKBOX_GROUP_KEY = "UNI_CHECKBOX_GROUP_CTX";
const PICKER_VIEW_KEY = "UNI_PICKER_VIEW_CTX";
const labelTargets = /* @__PURE__ */ new Map();
function findLabelTarget(id) {
  if (id.length === 0)
    return null;
  const targets = labelTargets.get(id);
  if (targets == null || targets.length === 0)
    return null;
  return targets[targets.length - 1];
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
function subscribeLabelTargets(listener) {
  labelTargetListeners.add(listener);
  return () => {
    labelTargetListeners.delete(listener);
  };
}
function createLabelHoverState() {
  const sources = /* @__PURE__ */ new Set();
  const isLabelHovered = Vue.ref(false);
  function setLabelHovered(source, hovered) {
    if (hovered)
      sources.add(source);
    else
      sources.delete(source);
    isLabelHovered.value = sources.size > 0;
  }
  return { isLabelHovered, setLabelHovered };
}
function createSpaceKeyHandlers(isDisabled) {
  let spacePressed = false;
  function handleKeydown(event) {
    if (event.key !== " " || event.target !== event.currentTarget || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      spacePressed = !isDisabled();
    }
  }
  function handleKeyup(event) {
    var _a;
    if (event.key !== " " || event.target !== event.currentTarget) {
      return;
    }
    const shouldActivate = spacePressed;
    spacePressed = false;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    event.preventDefault();
    if (shouldActivate && !isDisabled()) {
      (_a = event.currentTarget) == null ? void 0 : _a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    }
  }
  function handleBlur() {
    spacePressed = false;
  }
  return { handleKeydown, handleKeyup, handleBlur };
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
  static get __uniElement() {
    return { vm: true, init() {
      Object.defineProperty(this, "_value", { value: "", writable: true, enumerable: true, configurable: true });
    } };
  }
}
const t0$r = Vue.template('<div uni-button uni-view style="display: flex;justify-content: center;flex-direction: row;align-items: center" role=button><!><span uni-text>', 1);
const t1$d = Vue.template("<span uni-button uni-text role=button>", 1);
const _uniButtonElement = { value: "BUTTON" };
const DEFAULT_BUTTON_HOVER_CLASS_NAME = "button-hover";
const _sfc_main$r = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "button",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniButtonElement, "button")
    },
    externalClasses: ["hover-class", "loading-class", "loading-text-class"]
  },
  __name: "button",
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
  setup(__props, { expose: __expose, emit: __emit }) {
    const emit2 = __emit;
    const props2 = __props;
    const mouseHoverEnabled = Vue.computed(() => {
      const hoverClass = props2.hoverClass == null ? DEFAULT_BUTTON_HOVER_CLASS_NAME : `${props2.hoverClass}`.replace(/^\^+/, "");
      return !props2.disabled && !props2.loading && hoverClass === DEFAULT_BUTTON_HOVER_CLASS_NAME;
    });
    const spaceKeys = createSpaceKeyHandlers(() => props2.disabled);
    const pressedKeys = Vue.reactive(/* @__PURE__ */ new Set());
    const keyboardHoverClass = Vue.computed(
      () => pressedKeys.size > 0 && !props2.disabled && hoverClasses.value !== "none" ? hoverClasses.value : ""
    );
    function handleKeydown(event) {
      var _a;
      const key = event.key;
      if (key !== "Enter" && key !== " " || event.target !== event.currentTarget || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)
        return;
      if (!props2.disabled && !event.repeat)
        pressedKeys.add(key);
      if (key === " ") {
        spaceKeys.handleKeydown(event);
        return;
      }
      event.preventDefault();
      if (!props2.disabled && !event.repeat) {
        (_a = event.currentTarget) == null ? void 0 : _a.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      }
    }
    function handleKeyup(event) {
      if (event.target === event.currentTarget)
        pressedKeys.delete(event.key);
      spaceKeys.handleKeyup(event);
    }
    function handleBlur() {
      spaceKeys.handleBlur();
      pressedKeys.clear();
    }
    Vue.watch(() => pressedKeys.size > 0, (pressed, _, onCleanup) => {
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
    Vue.watch(() => props2.disabled, (disabled) => {
      if (disabled)
        handleBlur();
    });
    const loadingRootRef = Vue.ref(null);
    Vue.watch(() => props2.loading && !props2.disabled, (_loading, wasLoading) => {
      const element = wasLoading ? loadingRootRef.value : textRef.value;
      if (element == null || document.activeElement !== element) {
        return;
      }
      handleBlur();
      Vue.nextTick(() => {
        if (!props2.disabled && document.activeElement === document.body) {
          const element2 = props2.loading && !props2.disabled ? loadingRootRef.value : textRef.value;
          if (element2 instanceof Object) {
            element2.focus();
          }
        }
      });
    });
    const textRef = Vue.ref(null);
    const buttonType = Vue.computed(() => {
      return props2.type == null ? "default" : props2.type;
    });
    const loadingTextStyle = Vue.computed(() => {
      let style = "font-size:inherit;line-height:inherit;font-weight:inherit;text-align:inherit;";
      if (props2.loadingTextClass == null) {
        style += "color:inherit;";
      }
      return style;
    });
    const formCtx = Vue.inject(FORM_KEY, null);
    const enableTransition = Vue.ref(false);
    const hoverClasses = Vue.computed(() => {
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
    const checkFormAndSubmitOrReset = (event) => {
      if (props2.formType != "submit" && props2.formType != "reset") {
        return;
      }
      if (formCtx == null) {
        return;
      }
      if (props2.formType == "submit") {
        formCtx.submit(event);
      } else if (props2.formType == "reset") {
        formCtx.reset(event);
      }
    };
    const handleTap = (event) => {
      if (props2.disabled) {
        return;
      }
      emit2("click", event);
      checkFormAndSubmitOrReset(event);
    };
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
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const _component_loading = _sfc_main$j;
    const n0 = Vue.createIf(
      () => __props.loading && !__props.disabled ? 0 : 1,
      (_i) => {
        if (_i === 0) {
          const n2 = t0$r();
          const n6 = Vue.child(n2);
          const n5 = Vue.next(n6);
          Vue.initUniElement(n2, _uniButtonElement);
          Vue.renderEffect(() => {
            const _disabled = __props.disabled;
            const _buttonType = Vue.unref(buttonType);
            const _size = __props.size;
            const _plain = __props.plain;
            Vue.setHover(n2, _disabled ? "none" : Vue.unref(hoverClasses), __props.hoverStopPropagation, __props.hoverStartTime, __props.hoverStayTime, "", 15);
            Vue.setClass(n2, ["uni-button", Vue.unref(classes)(
              [_buttonType == "default", "uni-button-type-default_view"],
              [_buttonType == "primary", "uni-button-type-primary_view"],
              [_buttonType == "warn", "uni-button-type-warn_view"],
              [_disabled, "uni-button-disabled"],
              [_size == "mini", "uni-button-size-mini"],
              [Vue.unref(enableTransition), "transition-enabled"],
              [_buttonType == "default", "uni-button-type-default_text"],
              [_buttonType == "primary", "uni-button-type-primary_text"],
              [_buttonType == "warn", "uni-button-type-warn_text"],
              [_plain && __props.loading, "uni-button-text-plain"],
              [_plain, "uni-button-view-plain"],
              [_size == "mini", "uni-button-text-size-mini"],
              [_size == "default", "uni-button-text-size-default"],
              Vue.unref(keyboardHoverClass)
            )]);
            Vue.setProp(n2, "tabindex", _disabled ? -1 : 0);
            Vue.setAttr(n2, "aria-disabled", _disabled);
            Vue.setAttr(n2, "data-mouse-hover", Vue.unref(mouseHoverEnabled));
          });
          Vue.setInsertionState(n2, n6);
          Vue.withComponentId("0ed9fc4c", () => Vue.createComponentWithFallback(_component_loading, () => ({ class: ["uni-button-loading-icon", Vue.unref(classes)(
            [Vue.unref(buttonType) == "default", "uni-loading-default"],
            [__props.plain && Vue.unref(buttonType) == "primary", "uni-loading-plain-primary"],
            [__props.plain && Vue.unref(buttonType) == "warn", "uni-loading-plain-warn"],
            __props.loadingClass || "uni-button-loading-color-inherit"
          )] })));
          Vue.renderEffect(() => {
            Vue.setClass(n5, ["uni-button-loading-text", __props.loadingTextClass || ""]);
            Vue.setStyle(n5, Vue.unref(loadingTextStyle));
          });
          Vue.setInsertionState(n5);
          Vue.createSlot(
            "default",
            null,
            null,
            256
            /* TEXT_MODE */
          );
          _setTemplateRef(n5, textRef, null, "textRef");
          Vue.on(n2, "keydown", handleKeydown);
          Vue.on(n2, "keyup", handleKeyup);
          Vue.on(n2, "blur", handleBlur);
          Vue.on(n2, "click", handleTap);
          _setTemplateRef(n2, loadingRootRef, null, "loadingRootRef");
          return n2;
        }
        const n8 = t1$d();
        Vue.initUniElement(n8, _uniButtonElement);
        Vue.renderEffect(() => {
          const _disabled = __props.disabled;
          const _buttonType = Vue.unref(buttonType);
          const _size = __props.size;
          const _plain = __props.plain;
          Vue.setHover(n8, _disabled ? "none" : Vue.unref(hoverClasses), __props.hoverStopPropagation, __props.hoverStartTime, __props.hoverStayTime, "", 15);
          Vue.setClass(n8, ["uni-button uni-button-text", Vue.unref(classes)(
            [_buttonType == "default", "uni-button-type-default_view"],
            [_buttonType == "primary", "uni-button-type-primary_view"],
            [_buttonType == "warn", "uni-button-type-warn_view"],
            [_disabled, "uni-button-disabled"],
            [_size == "mini", "uni-button-size-mini"],
            [Vue.unref(enableTransition), "transition-enabled"],
            [_buttonType == "default", "uni-button-type-default_text"],
            [_buttonType == "primary", "uni-button-type-primary_text"],
            [_buttonType == "warn", "uni-button-type-warn_text"],
            [_plain && __props.loading, "uni-button-text-plain"],
            [_plain, "uni-button-view-plain"],
            [_size == "mini", "uni-button-text-size-mini"],
            [_size == "default", "uni-button-text-size-default"],
            Vue.unref(keyboardHoverClass)
          )]);
          Vue.setProp(n8, "tabindex", _disabled ? -1 : 0);
          Vue.setAttr(n8, "aria-disabled", _disabled);
          Vue.setAttr(n8, "data-mouse-hover", Vue.unref(mouseHoverEnabled));
        });
        Vue.setInsertionState(n8);
        Vue.createSlot(
          "default",
          null,
          null,
          256
          /* TEXT_MODE */
        );
        Vue.on(n8, "keydown", handleKeydown);
        Vue.on(n8, "keyup", handleKeyup);
        Vue.on(n8, "blur", handleBlur);
        Vue.on(n8, "click", handleTap);
        _setTemplateRef(n8, textRef, null, "textRef");
        return n8;
      },
      10
      /* CHAIN, KEYED_INDEX_0 */
    );
    return n0;
  }
});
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
  static get __uniElement() {
    return { vm: true, init() {
      Object.defineProperty(this, "_checked", { value: false, writable: true, enumerable: true, configurable: true });
    } };
  }
}
const t0$q = Vue.template("<span uni-checkbox uni-text role=checkbox> ", 1);
const t1$c = Vue.template("<span uni-text>");
const t2$2 = Vue.template("<div uni-checkbox uni-view class=uni-checkbox role=checkbox><span uni-text> </span>", 1);
const _uniCheckboxElement = { value: "CHECKBOX" };
const fontUnicode$1 = "";
const _sfc_main$q = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "checkbox",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniCheckboxElement, "checkbox")
    },
    externalClasses: ["icon-class", "checkbox-class", "checkbox-active-class"]
  },
  __name: "checkbox",
  props: {
    color: { default: "", type: String },
    disabled: { type: Boolean, default: false },
    checked: { type: Boolean, default: false },
    value: { default: "", type: String },
    iconClass: { default: "", type: null },
    checkboxClass: { default: "", type: null },
    checkboxActiveClass: { default: "", type: null }
  },
  setup(__props, { expose: __expose }) {
    var _a, _b;
    const props2 = __props;
    const { handleKeydown, handleKeyup, handleBlur } = createSpaceKeyHandlers(() => props2.disabled);
    const { isLabelHovered, setLabelHovered } = createLabelHoverState();
    const attrs2 = Vue.useAttrs();
    attrs2.id;
    const slots = Vue.useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) == "string";
    const hasDefaultSlot = slots["default"] != null;
    (_b = Vue.getCurrentInstance()) == null ? void 0 : _b.proxy;
    const group = Vue.inject(CHECKBOX_GROUP_KEY, null);
    const localChecked = Vue.ref(props2.checked);
    const isChecked = Vue.computed(() => (group == null ? void 0 : group.modelChecked(toStringOrEmpty(props2.value))) ?? localChecked.value);
    const activeStyle = Vue.computed(() => {
      if (isChecked.value && !props2.disabled && props2.color) {
        return { color: props2.color };
      }
      return {};
    });
    Vue.inject(LABEL_KEY, null);
    const setChecked = (checked, syncGroup) => {
      if (isChecked.value == checked) {
        return;
      }
      localChecked.value = checked;
      if (group != null) {
        group.toggle(toStringOrEmpty(props2.value), checked, false);
      }
    };
    Vue.watch(() => props2.checked, (value) => {
      if ((group == null ? void 0 : group.modelChecked(toStringOrEmpty(props2.value))) === void 0)
        setChecked(value);
    });
    const handleTap = () => {
      if (props2.disabled) {
        return;
      }
      const checked = !isChecked.value;
      localChecked.value = checked;
      if (group != null) {
        group.toggle(toStringOrEmpty(props2.value), checked, true);
      }
    };
    __expose({
      getCheckboxChecked: () => {
        return isChecked.value;
      },
      setCheckboxChecked: (checked) => {
        setChecked(checked);
      }
    });
    const n0 = Vue.createIf(
      () => !hasDefaultSlot ? 0 : 1,
      (_i) => {
        if (_i === 0) {
          const n2 = t0$q();
          const x2 = Vue.txt(n2);
          Vue.initUniElement(n2, _uniCheckboxElement);
          Vue.on(n2, "keydown", (e) => Vue.unref(handleKeydown)(e));
          Vue.on(n2, "keyup", (e) => Vue.unref(handleKeyup)(e));
          Vue.on(n2, "blur", (e) => Vue.unref(handleBlur)(e));
          Vue.on(n2, "click", Vue.withModifiers(handleTap, ["stop"]));
          Vue.renderEffect(() => {
            const _isChecked = Vue.unref(isChecked);
            const _disabled = __props.disabled;
            Vue.setClass(n2, ["uni-checkbox-view uni-checkbox-icon", Vue.unref(classes)(
              [_isChecked, "uni-checkbox-active"],
              [_disabled, "uni-checkbox-disabled"],
              [Vue.unref(isLabelHovered), "uni-checkbox-hover"],
              [!_disabled && _isChecked, __props.checkboxActiveClass],
              [!_disabled && !_isChecked, __props.checkboxClass],
              [!_disabled, __props.iconClass]
            )]);
            Vue.setStyle(n2, Vue.unref(activeStyle));
            Vue.setProp(n2, "tabindex", _disabled ? -1 : 0);
            Vue.setAttr(n2, "aria-checked", _isChecked);
            Vue.setAttr(n2, "aria-disabled", _disabled);
            Vue.setText(x2, Vue.normalizeUniText(Vue.toDisplayString(_isChecked ? fontUnicode$1 : "")));
          });
          return n2;
        }
        const n4 = t2$2();
        const n5 = Vue.child(n4);
        Vue.initUniElement(n4, _uniCheckboxElement);
        const x5 = Vue.txt(n5);
        Vue.renderEffect(() => {
          const _disabled = __props.disabled;
          const _isChecked = Vue.unref(isChecked);
          Vue.setProp(n4, "tabindex", _disabled ? -1 : 0);
          Vue.setAttr(n4, "aria-checked", _isChecked);
          Vue.setAttr(n4, "aria-disabled", _disabled);
          Vue.setClass(n5, ["uni-checkbox-view uni-checkbox-icon", Vue.unref(classes)(
            [_isChecked, "uni-checkbox-active"],
            [_disabled, "uni-checkbox-disabled"],
            [Vue.unref(isLabelHovered), "uni-checkbox-hover"],
            [!_disabled && _isChecked, __props.checkboxActiveClass],
            [!_disabled && !_isChecked, __props.checkboxClass],
            [!_disabled, __props.iconClass]
          )]);
          Vue.setStyle(n5, Vue.unref(activeStyle));
          Vue.setText(x5, Vue.normalizeUniText(Vue.toDisplayString(_isChecked ? fontUnicode$1 : "")));
        });
        Vue.setInsertionState(n4, 1);
        Vue.createIf(
          () => isStringSlot ? 0 : 1,
          (_i1) => {
            if (_i1 === 0) {
              const n9 = t1$c();
              Vue.setInsertionState(n9);
              Vue.createSlot(
                "default",
                null,
                null,
                256
                /* TEXT_MODE */
              );
              return n9;
            }
            const n11 = Vue.createSlot();
            return n11;
          },
          26
          /* CHAIN, KEYED_INDEX_2 */
        );
        Vue.on(n4, "keydown", (e) => Vue.unref(handleKeydown)(e));
        Vue.on(n4, "keyup", (e) => Vue.unref(handleKeyup)(e));
        Vue.on(n4, "blur", (e) => Vue.unref(handleBlur)(e));
        Vue.on(n4, "click", Vue.withModifiers(handleTap, ["stop"]));
        return n4;
      },
      10
      /* CHAIN, KEYED_INDEX_0 */
    );
    return n0;
  }
});
class UniCheckboxGroupElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$p = Vue.template("<div uni-checkbox-group uni-view class=uni-form-checkbox-group>", 1);
const _uniCheckboxGroupElement = { value: "CHECKBOX-GROUP" };
const _sfc_main$p = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "checkbox-group",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniCheckboxGroupElement, "checkbox-group")
    }
  },
  __name: "checkbox-group",
  props: {
    modelValue: { type: Array },
    name: { default: "", type: String }
  },
  emits: ["update:modelValue", "change"],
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
    const selectedValues = Vue.ref([]);
    const values = Vue.computed(() => props2.modelValue ?? selectedValues.value);
    const initialSelected = Vue.ref([]);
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
    Vue.watch(() => props2.modelValue, (next, previous) => {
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
    Vue.provide(CHECKBOX_GROUP_KEY, ctx);
    Vue.inject(FORM_KEY, null);
    const n0 = t0$p();
    Vue.initUniElement(n0, _uniCheckboxGroupElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    return n0;
  }
});
class UniFlowItemElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
class UniWaterflowElement extends UniScrollViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$o = Vue.template('<div uni-flow-item uni-view class=uni-flow-item style="position: absolute; top: 0; left: 0; width: 0px">', 1);
const _uniFlowItemElement = { value: "FLOW-ITEM" };
const _sfc_main$o = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "flow-item",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniFlowItemElement, "flow-item")
    }
  },
  __name: "flow-item",
  props: {
    itemKey: { type: [String, Number], required: true },
    itemHeight: { type: Number, default: 0 }
  },
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const waterflow = Vue.inject("__uni_recycle_waterflow");
    const element = Vue.ref(null);
    const itemKeyRef = Vue.computed(() => String(props2.itemKey));
    let registeredKey;
    let recycled = false;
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
    Vue.provide("__uni_recycle_state_key_ref", itemKeyRef);
    Vue.provide("__uni_recycle_hooks", recycleHooks);
    const observer = new UniResizeObserver(() => measure());
    function unregister() {
      if (registeredKey !== void 0 && waterflow.itemInstanceMap.get(registeredKey) === item) {
        waterflow.itemInstanceMap.delete(registeredKey);
      }
      registeredKey = void 0;
    }
    function measure() {
      if (recycled || !element.value || !element.value.isConnected)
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
      Vue.nextTick(() => {
        if (recycled || !element.value)
          return;
        observer.observe(element.value);
        measure();
      });
    }
    Vue.watch(
      () => props2.itemKey,
      () => measure(),
      { flush: "post" }
    );
    __expose({ recycleHooks });
    const n0 = t0$o();
    Vue.initUniElement(n0, _uniFlowItemElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.setStaticTemplateRef(n0, element, "element");
    return n0;
  }
});
class UniFormElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$n = Vue.template("<div uni-form uni-view class=uni-form>", 1);
const _uniFormElement = { value: "FORM" };
const _sfc_main$n = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "form",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniFormElement, "form")
    }
  },
  __name: "form",
  props: {
    disabled: { type: Boolean, default: false }
  },
  emits: ["submit", "reset"],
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
    Vue.provide(FORM_KEY, ctx);
    __expose({ submit, reset });
    const n0 = t0$n();
    Vue.initUniElement(n0, _uniFormElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    return n0;
  }
});
class UniLabelElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$m = Vue.template("<div uni-label uni-view>", 1);
const _uniLabelElement = { value: "LABEL" };
const _sfc_main$m = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "label",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniLabelElement, "label")
    }
  },
  __name: "label",
  props: {
    disabled: { type: Boolean, default: false },
    for: { default: "", type: String }
  },
  setup(__props) {
    const props2 = __props;
    const children = [];
    function register(child) {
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
    const ctx = { register, unregister };
    Vue.provide(LABEL_KEY, ctx);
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
    const hoverTarget = Vue.shallowRef(null);
    const cursorClass = Vue.computed(() => {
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
    function handleMouseover(event) {
      const target = event.target;
      mouseInside = !children.some((child) => {
        var _a, _b;
        return (_b = (_a = child.getElement) == null ? void 0 : _a.call(child)) == null ? void 0 : _b.contains(target);
      });
      syncLabelHover();
    }
    function handleMouseleave() {
      mouseInside = false;
      syncLabelHover();
    }
    Vue.watch(() => [props2.for, props2.disabled], syncLabelHover);
    subscribeLabelTargets(syncLabelHover);
    const handleTap = (event) => {
      var _a;
      const eventTarget = event.target;
      const element = (eventTarget == null ? void 0 : eventTarget.nodeType) === 1 ? eventTarget : eventTarget == null ? void 0 : eventTarget.parentElement;
      if (element == null ? void 0 : element.closest("uni-button, [uni-button], .uni-button")) {
        return;
      }
      const classList = ((_a = event.target) == null ? void 0 : _a.classList) ? event.target.classList : [];
      for (let i = 0; i < classList.length; i++) {
        if (/^uni-(checkbox|radio|switch)/.test(classList[i])) {
          return;
        }
      }
      if (props2.disabled) {
        return;
      }
      const target = findTarget();
      if (target == null)
        return;
      if (target.getDisabled && target.getDisabled())
        return;
      target.activate(event);
    };
    const n0 = t0$m();
    Vue.initUniElement(n0, _uniLabelElement);
    Vue.renderEffect(() => {
      Vue.setClass(n0, ["uni-label-root", Vue.unref(cursorClass)]);
      Vue.setAttr(n0, "aria-disabled", __props.disabled);
    });
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.on(n0, "mouseover", handleMouseover, {
      capture: true
    });
    Vue.on(n0, "mouseleave", handleMouseleave);
    Vue.on(n0, "click", handleTap);
    return n0;
  }
});
class UniListItemElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
class UniStickySectionElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
class UniStickyHeaderElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
class UniListViewElement extends UniScrollViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$l = Vue.template('<div uni-list-item uni-view class=uni-list-item style="position: absolute; top: 0; left: 0; width: 100%">', 1);
const _uniListItemElement = { value: "LIST-ITEM" };
const _sfc_main$l = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "list-item",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniListItemElement, "list-item")
    }
  },
  __name: "list-item",
  props: {
    itemKey: { type: [String, Number], required: true }
  },
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const container = Vue.inject("__uni_recycle_container");
    const sectionId = Vue.inject("__uni_recycle_section_id", 0);
    const element = Vue.ref(null);
    const itemKeyRef = Vue.computed(() => `${sectionId}:${props2.itemKey}`);
    let registeredKey;
    let recycled = false;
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
    Vue.provide("__uni_recycle_state_key_ref", itemKeyRef);
    Vue.provide("__uni_recycle_hooks", recycleHooks);
    const observer = new ResizeObserver(() => measure());
    function unregister() {
      if (registeredKey !== void 0 && container.store.itemInstanceMap.get(registeredKey) === item) {
        container.store.itemInstanceMap.delete(registeredKey);
      }
      registeredKey = void 0;
    }
    function measure() {
      if (recycled || !element.value || !element.value.isConnected)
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
      Vue.nextTick(() => {
        if (recycled || !element.value)
          return;
        observer.observe(element.value);
        measure();
      });
    }
    Vue.watch(
      () => props2.itemKey,
      () => measure(),
      { flush: "post" }
    );
    __expose({ recycleHooks });
    const n0 = t0$l();
    Vue.initUniElement(n0, _uniListItemElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.setStaticTemplateRef(n0, element, "element");
    return n0;
  }
});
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
const t0$k = Vue.template('<div uni-view style="overflow-anchor: none">');
const t1$b = Vue.template('<div uni-view style="position: relative; overflow: visible; overflow-anchor: none"><div uni-view style="width: 1px; flex-shrink: 0;"></div>');
const _uniListViewElement = { value: "LIST-VIEW" };
const cachedSizeMultiplier = 4;
const _sfc_main$k = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "list-view",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniListViewElement, "list-view")
    }
  },
  __name: "list-view",
  props: {
    scrollIntoView: { type: String, default: "" },
    scrollAnchoring: { type: [Boolean, String], default: false },
    initialScrollBottom: { type: [Boolean, String], default: false }
  },
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const scrollElement = Vue.ref(null);
    const headerElement = Vue.ref(null);
    const bodyElement = Vue.ref(null);
    const placeholderElement = Vue.ref(null);
    const renderRange = Vue.ref([0, 0]);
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
    Vue.provide("__uni_recycle_view_instance", Vue.getCurrentInstance());
    Vue.provide("__uni_recycle_state_map", /* @__PURE__ */ new Map());
    Vue.provide("__uni_recycle_list", {
      sectionMap,
      queueLayout,
      syncDefaultItemSize
    });
    Vue.provide("__uni_recycle_container", {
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
      Vue.nextTick(() => {
        queued = false;
        if (scrollElement.value)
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
    new ResizeObserver((entries2) => {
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
      if (scrollElement.value)
        updateRenderList();
    });
    new MutationObserver(queueLayout);
    Vue.watch(
      () => props2.scrollIntoView,
      (id) => {
        pendingScrollId = id;
        scrollTarget = void 0;
        queueLayout();
      }
    );
    Vue.watch(() => props2.scrollAnchoring, (enabled) => {
      if (!enabled && (scrollAnchor == null ? void 0 : scrollAnchor.edge) === "top") {
        scrollAnchor = void 0;
        scrollOffset = realScrollOffset;
        queueLayout();
      }
    });
    Vue.watch(() => props2.initialScrollBottom, (enabled) => {
      if (!enabled && (scrollAnchor == null ? void 0 : scrollAnchor.edge) === "bottom") {
        scrollAnchor = void 0;
        scrollOffset = realScrollOffset;
      }
      queueLayout();
    });
    __expose({ renderRange, updateList, updateListIds, updateRenderInfo });
    const n9 = Vue.withComponentId("34459316", () => Vue.createComponent(
      __syscom_0,
      { onScroll },
      {
        "refresher": Vue.markNonStableSlot((_slotProps, _uniTextMode) => {
          const n7 = Vue.createSlot("refresher", null, null, 4 | (_uniTextMode ? 256 : 0));
          return n7;
        }),
        "default": () => {
          const n1 = t0$k();
          Vue.setInsertionState(n1);
          Vue.createSlot("header");
          const n4 = t1$b();
          const n2 = Vue.child(n4);
          Vue.setStaticTemplateRef(n1, headerElement, "headerElement");
          Vue.setStaticTemplateRef(n2, placeholderElement, "placeholderElement");
          Vue.setInsertionState(n4, 1);
          Vue.createSlot();
          const n6 = t0$k();
          Vue.setStaticTemplateRef(n4, bodyElement, "bodyElement");
          Vue.setInsertionState(n6);
          Vue.createSlot("footer");
          return [n1, n4, n6];
        }
      },
      1
      /* SINGLE_ROOT */
    ));
    Vue.setStaticTemplateRef(n9, scrollElement, "scrollElement");
    const _uniListViewRoot = Vue.getBlockFirstNode(n9);
    if (_uniListViewRoot && _uniListViewRoot.nodeType === 1) {
      _uniListViewRoot.setAttribute("uni-list-view", "");
      Vue.initUniElement(_uniListViewRoot, _uniListViewElement);
    }
    return n9;
  }
});
class UniLoadingElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
function useLoadingStyle(targetElement, bold) {
  const minSide = Vue.ref(16);
  const loadingSize = Vue.computed(() => `${minSide.value}px`);
  const loadingBorderWidth = Vue.computed(() => `${minSide.value / 16 * (bold.value ? 2 : 1)}px`);
  return {
    width: loadingSize,
    height: loadingSize,
    borderWidth: loadingBorderWidth
  };
}
const t0$j = Vue.template('<div uni-loading uni-view data-v-212d40c7 class="default __uni_loading_container__" style="display: flex;"><div uni-view data-v-212d40c7>', 257);
const _uniLoadingElement = { value: "LOADING" };
Vue.enableScopeId();
const _sfc_main$j = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "loading",
    styleIsolation: "app-and-page",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniLoadingElement, "loading")
    }
  },
  __name: "loading",
  props: {
    paused: { type: Boolean, default: false },
    bold: { type: Boolean, default: false },
    iosSpinner: { type: Boolean, default: false }
  },
  setup(__props) {
    const props2 = __props;
    const LoadingRef = Vue.ref(null);
    const loadingStyle = Vue.reactive(useLoadingStyle(LoadingRef, Vue.computed(() => props2.bold)));
    const n0 = t0$j();
    const n1 = Vue.child(n0);
    Vue.initUniElement(n0, _uniLoadingElement);
    Vue.setStaticTemplateRef(n0, LoadingRef, "LoadingRef");
    Vue.renderEffect(() => {
      Vue.setClass(n1, props2.paused ? "__uni-loading__ __loading-4-3__ __uni-loading__paused" : "__uni-loading__ __loading-4-3__", false, true);
      Vue.setStyle(n1, loadingStyle);
    });
    return n0;
  }
});
class UniMatchMediaElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const createLifeCycleHook = (lifecycle, flag = 0) => (hook, target = Vue.getCurrentInstance()) => {
  if (Vue.isInSSRComponentSetup)
    return;
  Vue.injectHook(lifecycle, hook, target);
};
const onLoad = /* @__PURE__ */ createLifeCycleHook(
  uniShared.ON_LOAD,
  2
  /* HookFlags.PAGE */
);
const onReady = /* @__PURE__ */ createLifeCycleHook(
  uniShared.ON_READY,
  2
  /* HookFlags.PAGE */
);
const onUnload = /* @__PURE__ */ createLifeCycleHook(
  uniShared.ON_UNLOAD,
  2
  /* HookFlags.PAGE */
);
const onResize = /* @__PURE__ */ createLifeCycleHook(
  uniShared.ON_RESIZE,
  2
  /* HookFlags.PAGE */
);
const onBackPress = /* @__PURE__ */ createLifeCycleHook(
  uniShared.ON_BACK_PRESS,
  2
  /* HookFlags.PAGE */
);
const t0$i = Vue.template("<div uni-match-media uni-view>", 1);
const _uniMatchMediaElement = { value: "MATCH-MEDIA" };
const _sfc_main$i = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "match-media",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniMatchMediaElement, "match-media")
    }
  },
  __name: "match-media",
  props: {
    orientation: { type: String },
    width: { default: "", type: [String, Number] },
    minWidth: { default: "", type: [String, Number] },
    maxWidth: { default: "", type: [String, Number] },
    height: { default: "", type: [String, Number] },
    minHeight: { default: "", type: [String, Number] },
    maxHeight: { default: "", type: [String, Number] }
  },
  setup(__props) {
    const RE_MQ_FEATURE = /^(min|max)?([A-Z]?[a-z]+)(?:([A-Z])([a-z]+))?$/;
    const props2 = __props;
    const show = Vue.ref(false);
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
    Vue.watch(props2, () => {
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
    const n0 = t0$i();
    Vue.initUniElement(n0, _uniMatchMediaElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.applyVShow(n0, () => Vue.unref(show));
    return n0;
  }
});
const MOVABLE_AREA_KEY = "UNI_MOVABLE_AREA";
class UniMovableAreaElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.tagName = "MOVABLE-AREA";
    this.nodeName = "MOVABLE-AREA";
  }
  static get __uniElement() {
    return {};
  }
}
const t0$h = Vue.template("<div uni-movable-area uni-view class=uni-movable-area>", 1);
const _uniMovableAreaElement = { value: "MOVABLE-AREA" };
const _sfc_main$h = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "movable-area",
    rootElement: {
      name: "uni-movable-area-element",
      class: /* @__PURE__ */ Vue.initUniElementType(UniMovableAreaElement, "movable-area")
    }
  },
  __name: "movable-area",
  props: {
    scaleArea: { type: Boolean, default: false }
  },
  setup(__props) {
    const props2 = __props;
    const rootRef = Vue.ref(null);
    const children = /* @__PURE__ */ new Map();
    let measuredThisBatch = false;
    let width = 0;
    let height = 0;
    let pinchDistance = 0;
    let firstId = -1;
    let secondId = -1;
    const scalingChildren = /* @__PURE__ */ new Set();
    let disposed = false;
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
    function register(child) {
      const element = child.element;
      if (element == null || children.has(element))
        return;
      if (!measuredThisBatch) {
        measuredThisBatch = true;
        Vue.nextTick(() => {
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
    function findChild(target) {
      let node = target;
      while (node != null && node != rootRef.value) {
        const child = children.get(node);
        if (child != null)
          return child;
        node = node.parentElement;
      }
      return null;
    }
    function endScale() {
      for (const child of scalingChildren)
        child.endScale();
      scalingChildren.clear();
      pinchDistance = 0;
      firstId = -1;
      secondId = -1;
    }
    function onTouchStart(event) {
      if (event.touches.length != 2 || pinchDistance > 0)
        return;
      const first = event.touches[0];
      const second = event.touches[1];
      const dx = first.clientX - second.clientX;
      const dy = first.clientY - second.clientY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance <= 0)
        return;
      if (props2.scaleArea) {
        for (const child of children.values()) {
          if (child.beginScale())
            scalingChildren.add(child);
        }
      } else {
        const child = findChild(first.target);
        if (child == null || child != findChild(second.target))
          return;
        if (child.beginScale())
          scalingChildren.add(child);
      }
      if (scalingChildren.size == 0)
        return;
      firstId = first.identifier;
      secondId = second.identifier;
      pinchDistance = distance;
      event.stopPropagation();
    }
    function onTouchMove(event) {
      if (pinchDistance <= 0)
        return;
      let x1 = 0;
      let y1 = 0;
      let x2 = 0;
      let y2 = 0;
      let found = 0;
      for (let i = 0; i < event.touches.length; i++) {
        const touch = event.touches[i];
        if (touch.identifier == firstId) {
          x1 = touch.clientX;
          y1 = touch.clientY;
          found++;
        }
        if (touch.identifier == secondId) {
          x2 = touch.clientX;
          y2 = touch.clientY;
          found++;
        }
      }
      if (found != 2)
        return;
      event.stopPropagation();
      event.preventDefault();
      const dx = x1 - x2;
      const dy = y1 - y2;
      const ratio = Math.sqrt(dx * dx + dy * dy) / pinchDistance;
      for (const child of scalingChildren)
        child.setScale(ratio);
    }
    function onTouchEnd(event) {
      if (pinchDistance <= 0)
        return;
      for (let i = 0; i < event.changedTouches.length; i++) {
        const id = event.changedTouches[i].identifier;
        if (id == firstId || id == secondId) {
          endScale();
          return;
        }
      }
    }
    function onTouchCancel() {
      endScale();
    }
    const context = {
      element: () => rootRef.value,
      size: () => ({ width, height }),
      register,
      unregister
    };
    Vue.provide(MOVABLE_AREA_KEY, context);
    Vue.watch(() => props2.scaleArea, () => {
      endScale();
    });
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t0$h();
    Vue.initUniElement(n0, _uniMovableAreaElement);
    Vue.renderEffect(() => Vue.setStyle(n0, { touchAction: props2.scaleArea ? "none" : "auto" }));
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.on(n0, "touchstart", onTouchStart);
    Vue.on(n0, "touchmove", onTouchMove);
    Vue.on(n0, "touchend", onTouchEnd);
    Vue.on(n0, "touchcancel", onTouchCancel);
    _setTemplateRef(n0, rootRef, null, "rootRef");
    return n0;
  }
});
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
  const text = value.trim().toLowerCase();
  if (text.endsWith("rpx") || text.endsWith("upx"))
    return finite(parseFloat(text), 0) * rpxRatio;
  if (text.endsWith("px"))
    return finite(parseFloat(text), 0);
  return finite(Number(text), 0);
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
  static get __uniElement() {
    return {};
  }
}
const t0$g = Vue.template("<div uni-movable-view uni-view class=uni-movable-view>", 1);
const _uniMovableViewElement = { value: "MOVABLE-VIEW" };
const _sfc_main$g = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "movable-view",
    rootElement: {
      name: "uni-movable-view-element",
      class: /* @__PURE__ */ Vue.initUniElementType(UniMovableViewElement, "movable-view")
    }
  },
  __name: "movable-view",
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
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    const emit2 = __emit;
    const rootRef = Vue.ref(null);
    Vue.inject(MOVABLE_AREA_KEY, null);
    let touchId = -1;
    let pointerId = -1;
    const touchAction = Vue.computed(() => {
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
    function onTouchStart(event) {
      if (event.touches.length != 1) {
        controller.end(Date.now(), true);
        touchId = -1;
        return;
      }
      const touch = event.touches[0];
      if (controller.begin(touch.clientX, touch.clientY, Date.now()))
        touchId = touch.identifier;
    }
    function onTouchMove(event) {
      if (controller.scaling || event.touches.length != 1)
        return;
      for (let i = 0; i < event.touches.length; i++) {
        const touch = event.touches[i];
        if (touch.identifier == touchId && controller.drag(touch.clientX, touch.clientY, Date.now())) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
    }
    function onTouchEnd(event) {
      for (let i = 0; i < event.changedTouches.length; i++) {
        const touch = event.changedTouches[i];
        if (touch.identifier == touchId) {
          controller.drag(touch.clientX, touch.clientY, Date.now());
          controller.end(Date.now());
          touchId = -1;
          return;
        }
      }
    }
    function onTouchCancel() {
      controller.end(Date.now(), true);
      touchId = -1;
    }
    function releasePointer() {
      const id = pointerId;
      pointerId = -1;
      window.removeEventListener("blur", onPointerCancel);
      const element = rootRef.value;
      if (id >= 0 && (element == null ? void 0 : element.hasPointerCapture(id)))
        element.releasePointerCapture(id);
    }
    function onPointerDown(event) {
      if (event.pointerType != "mouse" || event.button != 0 || pointerId >= 0)
        return;
      if (!controller.begin(event.clientX, event.clientY, Date.now()))
        return;
      pointerId = event.pointerId;
      rootRef.value.setPointerCapture(pointerId);
      window.addEventListener("blur", onPointerCancel);
      event.preventDefault();
      event.stopPropagation();
    }
    function onPointerMove(event) {
      if (event.pointerId != pointerId)
        return;
      if (controller.drag(event.clientX, event.clientY, Date.now())) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    function onPointerUp(event) {
      if (event.pointerId != pointerId)
        return;
      controller.drag(event.clientX, event.clientY, Date.now());
      releasePointer();
      controller.end(Date.now());
      event.stopPropagation();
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
    Vue.watch(() => [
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
    Vue.watch(() => [props2.inertia, props2.damping, props2.friction], () => {
      controller.options = getOptions();
    });
    Vue.watch(() => [props2.x, props2.y, props2.scaleValue], (values, previous) => {
      if (!controller.ready)
        return;
      controller.options = getOptions();
      const ratio = getRpxRatio();
      const x = controller.canX() && values[0] != previous[0] ? toPixels(props2.x, ratio) : controller.targetX;
      const y = controller.canY() && values[1] != previous[1] ? toPixels(props2.y, ratio) : controller.targetY;
      const scale = props2.scale && values[2] != previous[2] ? Number(props2.scaleValue) : controller.targetScale;
      controller.moveTo(x, y, scale);
    });
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t0$g();
    Vue.initUniElement(n0, _uniMovableViewElement);
    Vue.renderEffect(() => Vue.setStyle(n0, { touchAction: Vue.unref(touchAction) }));
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.on(n0, "touchstart", onTouchStart);
    Vue.on(n0, "touchmove", onTouchMove);
    Vue.on(n0, "touchend", onTouchEnd);
    Vue.on(n0, "touchcancel", onTouchCancel);
    Vue.on(n0, "pointerdown", onPointerDown);
    Vue.on(n0, "pointermove", onPointerMove);
    Vue.on(n0, "pointerup", onPointerUp);
    Vue.on(n0, "pointercancel", onPointerCancel);
    Vue.on(n0, "lostpointercapture", onPointerCancel);
    Vue.on(n0, "dragstart", Vue.withModifiers(() => {
    }, ["prevent"]));
    _setTemplateRef(n0, rootRef, null, "rootRef");
    return n0;
  }
});
class UniNavigatorElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$f = Vue.template('<span uni-navigator uni-text style="cursor: pointer;">', 1);
const t1$a = Vue.template('<div uni-navigator uni-view style="cursor: pointer;">', 1);
const _uniNavigatorElement = { value: "NAVIGATOR" };
const _sfc_main$f = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "navigator",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniNavigatorElement, "navigator")
    }
  },
  __name: "navigator",
  props: {
    openType: { default: "navigate", type: String },
    url: { default: "", type: String },
    animationType: { default: "", type: String },
    animationDuration: { default: 300, type: Number },
    delta: { default: 1, type: Number }
  },
  setup(__props) {
    var _a;
    const props2 = __props;
    const slots = Vue.useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) === "string";
    const handleTap = () => {
      const url = props2.url;
      const openType = props2.openType;
      const onFail = (res) => {
        console.error(res.errMsg);
      };
      switch (openType) {
        case "navigate":
          uni.navigateTo({
            url,
            animationType: props2.animationType || "pop-in",
            animationDuration: props2.animationDuration,
            fail: onFail
          });
          break;
        case "navigateBack":
          uni.navigateBack({
            delta: props2.delta,
            animationType: props2.animationType || "pop-out",
            animationDuration: props2.animationDuration,
            fail: onFail
          });
          break;
        case "redirect":
          uni.redirectTo({
            url,
            fail: onFail
          });
          break;
        case "reLaunch":
          uni.reLaunch({
            url,
            fail: onFail
          });
          break;
        case "switchTab":
          uni.switchTab({
            url,
            fail: onFail
          });
          break;
        default:
          console.log("<navigator/> openType attribute invalid");
          break;
      }
    };
    const n0 = Vue.createIf(
      () => isStringSlot ? 0 : 1,
      (_i) => {
        if (_i === 0) {
          const n2 = t0$f();
          Vue.initUniElement(n2, _uniNavigatorElement);
          Vue.setInsertionState(n2);
          Vue.createSlot(
            "default",
            null,
            null,
            256
            /* TEXT_MODE */
          );
          Vue.on(n2, "click", handleTap);
          return n2;
        }
        const n5 = t1$a();
        Vue.initUniElement(n5, _uniNavigatorElement);
        Vue.setInsertionState(n5);
        Vue.createSlot();
        Vue.on(n5, "click", handleTap);
        return n5;
      },
      10
      /* CHAIN, KEYED_INDEX_0 */
    );
    return n0;
  }
});
class UniVueElement extends Object {
}
class UniPageContainerElement extends UniVueElement {
  static get __uniElement() {
    return {};
  }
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
const t0$e = Vue.template("<div uni-view class=uni-page-container-overlay>");
const t1$9 = Vue.template("<div uni-view>");
const MAX_SLIDER_DISTANCE = 100;
const MIN_SLIDER_VELOCITY = 0.3;
const _sfc_main$e = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "page-container",
    rootElement: {
      class: UniPageContainerElement
    }
  },
  __name: "page-container",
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
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    const emits2 = __emit;
    const showPageContainer = Vue.ref(false);
    const isAnimating = Vue.ref(false);
    const transitionTimer = Vue.ref(null);
    const isEntered = Vue.ref(false);
    const instanceId = Vue.ref(0);
    const transitionType = Vue.ref(null);
    let transitionVersion = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let isDragging = false;
    const translateValue = Vue.ref(0);
    const isSlideClosing = Vue.ref(false);
    const isSlideLeaving = Vue.ref(false);
    const overlayStyleMap = Vue.computed(() => {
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
    const innerStyleMap = Vue.computed(() => {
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
    const popupClasses = Vue.computed(() => {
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
      Vue.nextTick(() => {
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
      Vue.nextTick(() => {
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
    Vue.watch(() => props2.show, (newVal) => {
      if (newVal && (!showPageContainer.value || transitionType.value == "leave")) {
        openContainer();
      } else if (!newVal && showPageContainer.value && transitionType.value != "leave") {
        closeContainer();
      }
    });
    function onClickOverlay(event) {
      if (isAnimating.value) {
        return;
      }
      emits2("clickoverlay", event);
      Vue.nextTick(() => {
        closeContainer();
      });
    }
    function onTouchStart(e) {
      if (!props2.closeOnSlideDown) {
        return;
      }
      if (e.touches.length > 0) {
        const { clientX, clientY } = e.touches[0];
        touchStartX = clientX;
        touchStartY = clientY;
        touchStartTime = Date.now();
        isDragging = false;
      }
    }
    function onTouchMove(e) {
      if (!props2.closeOnSlideDown) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (e.touches.length > 0) {
        const { clientX, clientY } = e.touches[0];
        const deltaX = clientX - touchStartX;
        const deltaY = clientY - touchStartY;
        let shouldDrag = false;
        let dragValue = 0;
        switch (props2.position) {
          case "bottom":
            if (deltaY > 0) {
              shouldDrag = true;
              dragValue = deltaY;
            }
            break;
          case "top":
            if (deltaY < 0) {
              shouldDrag = true;
              dragValue = deltaY;
            }
            break;
          case "left":
            if (deltaX < 0) {
              shouldDrag = true;
              dragValue = deltaX;
            }
            break;
          case "right":
            if (deltaX > 0) {
              shouldDrag = true;
              dragValue = deltaX;
            }
            break;
        }
        if (shouldDrag) {
          isDragging = true;
          translateValue.value = dragValue;
          e.preventDefault();
          e.stopPropagation();
        }
      }
    }
    function onTouchEnd() {
      if (!props2.closeOnSlideDown) {
        return;
      }
      if (isDragging) {
        const deltaTime = Date.now() - touchStartTime;
        const velocity = Math.abs(translateValue.value) / deltaTime;
        const shouldClose = Math.abs(translateValue.value) > MAX_SLIDER_DISTANCE || velocity > MIN_SLIDER_VELOCITY;
        if (shouldClose) {
          resetDragState();
          closeContainer();
        } else {
          resetDragState();
        }
      }
    }
    function onTouchCancel() {
      if (!props2.closeOnSlideDown) {
        return;
      }
      if (isDragging) {
        resetDragState();
      }
    }
    function closeTopContainer() {
      if (showPageContainer.value && pageContainerManager.isTop(instanceId.value)) {
        closeContainer();
        return true;
      }
      return false;
    }
    onBackPress(() => closeTopContainer());
    const n0 = Vue.createIf(() => __props.overlay && Vue.unref(showPageContainer), () => {
      const n2 = t0$e();
      Vue.on(n2, "click", onClickOverlay);
      Vue.on(n2, "touchmove", Vue.withModifiers(() => {
      }, ["prevent", "stop"]));
      Vue.renderEffect(() => Vue.setStyle(n2, [Vue.unref(overlayStyleMap), __props.overlayStyle]));
      return n2;
    });
    const n3 = Vue.createIf(() => Vue.unref(showPageContainer), () => {
      const n6 = t1$9();
      Vue.renderEffect(() => {
        Vue.setClass(n6, ["uni-page-container-popup", Vue.unref(popupClasses)]);
        Vue.setStyle(n6, [Vue.unref(innerStyleMap), __props.customStyle]);
      });
      Vue.setInsertionState(n6);
      Vue.createSlot();
      Vue.on(n6, "touchstart", onTouchStart);
      Vue.on(n6, "touchmove", onTouchMove);
      Vue.on(n6, "touchend", onTouchEnd);
      Vue.on(n6, "touchcancel", onTouchCancel);
      return n6;
    });
    return [n0, n3];
  }
});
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
  static get __uniElement() {
    return { vm: true, init() {
      Object.defineProperty(this, "_value", { value: "", writable: true, enumerable: true, configurable: true });
    } };
  }
}
const t0$d = Vue.template("<span uni-picker uni-text role=button aria-haspopup=dialog>", 1);
const t1$8 = Vue.template("<div uni-picker uni-view role=button aria-haspopup=dialog>", 1);
const _uniPickerElement = { value: "PICKER" };
const OPEN_LOCK_DURATION = 300;
const _sfc_main$d = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "picker",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniPickerElement, "picker")
    }
  },
  __name: "picker",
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
  setup(__props, { expose: __expose, emit: __emit }) {
    var _a, _b;
    const uuid = `${Date.now()}${Math.floor(Math.random() * 1e7)}`;
    const baseEventName = `uni_picker_${uuid}`;
    const readyEventName = `${baseEventName}_ready`;
    const optionsEventName = `${baseEventName}_options`;
    const selectorChangeEventName = `${baseEventName}_selector_change`;
    const cancelEventName = `${baseEventName}_cancel_change`;
    const multiSelectorChangeEventName = `${baseEventName}_multiSelector_change`;
    const timeChangeEventName = `${baseEventName}_time_change`;
    const columnChangeEventName = `${baseEventName}_column_change`;
    const props2 = __props;
    const emit2 = __emit;
    Vue.inject(FORM_KEY, null);
    Vue.inject(LABEL_KEY, null);
    const slots = Vue.useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) == "string";
    const attrs2 = Vue.useAttrs();
    attrs2.id;
    (_b = Vue.getCurrentInstance()) == null ? void 0 : _b.proxy;
    const valueProp = Vue.computed(() => props2.modelValue ?? props2.value);
    const innerValue = Vue.ref(valueProp.value);
    const isOpening = Vue.ref(false);
    Vue.watch(valueProp, (value) => {
      innerValue.value = value;
      if (props2.mode == "multiSelector") {
        uni.$emit(optionsEventName, {
          range: props2.range,
          rangeKey: props2.rangeKey,
          multiSelectorValue: value ?? []
        });
      }
    }, { deep: true });
    function handleClick() {
      if (props2.disabled) {
        return;
      }
      if (isOpening.value) {
        return;
      }
      isOpening.value = true;
      uni.openDialogPage({
        url: `uni:picker?readyEventName=${readyEventName}&optionsEventName=${optionsEventName}&cancelEventName=${cancelEventName}&selectorChangeEventName=${selectorChangeEventName}&multiSelectorChangeEventName=${multiSelectorChangeEventName}&timeChangeEventName=${timeChangeEventName}&columnChangeEventName=${columnChangeEventName}`,
        success() {
          setTimeout(() => {
            isOpening.value = false;
          }, OPEN_LOCK_DURATION);
        },
        fail() {
          isOpening.value = false;
          uni.$off(readyEventName);
          uni.$off(optionsEventName);
        }
      });
    }
    function handleKeydown(event) {
      if (props2.disabled || event.target !== event.currentTarget || event.defaultPrevented || event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)
        return;
      if (event.key !== "Enter" && event.key !== "ArrowDown")
        return;
      event.preventDefault();
      if (event.repeat || isOpening.value)
        return;
      handleClick();
    }
    function copyValue(value) {
      return Array.isArray(value) ? value.slice() : value;
    }
    function updateValue(value) {
      innerValue.value = copyValue(value);
      emit2("update:modelValue", copyValue(value));
      emit2("update:value", copyValue(value));
      if (props2.modelValue != null) {
        Vue.nextTick(() => {
          innerValue.value = valueProp.value;
        });
      }
    }
    __expose({
      getPickerValue: () => innerValue.value,
      setPickerValue: updateValue
    });
    const n0 = Vue.createIf(
      () => isStringSlot ? 0 : 1,
      (_i) => {
        if (_i === 0) {
          const n2 = t0$d();
          Vue.initUniElement(n2, _uniPickerElement);
          Vue.renderEffect(() => {
            const _disabled = __props.disabled;
            Vue.setClass(n2, ["uni-picker-trigger", Vue.unref(classes)([_disabled, "uni-picker-trigger--disabled"])]);
            Vue.setAttr(n2, "aria-disabled", _disabled);
            Vue.setProp(n2, "tabindex", _disabled ? null : 0);
          });
          Vue.setInsertionState(n2);
          Vue.createSlot(
            "default",
            null,
            null,
            256
            /* TEXT_MODE */
          );
          Vue.on(n2, "click", handleClick);
          Vue.on(n2, "keydown", handleKeydown);
          return n2;
        }
        const n5 = t1$8();
        Vue.initUniElement(n5, _uniPickerElement);
        Vue.renderEffect(() => {
          const _disabled = __props.disabled;
          Vue.setClass(n5, ["uni-picker-trigger", Vue.unref(classes)([_disabled, "uni-picker-trigger--disabled"])]);
          Vue.setAttr(n5, "aria-disabled", _disabled);
          Vue.setProp(n5, "tabindex", _disabled ? null : 0);
        });
        Vue.setInsertionState(n5);
        Vue.createSlot();
        Vue.on(n5, "click", handleClick);
        Vue.on(n5, "keydown", handleKeydown);
        return n5;
      },
      10
      /* CHAIN, KEYED_INDEX_0 */
    );
    return n0;
  }
});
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
const t0$c = Vue.template("<div uni-view data-v-212d40c7 class=uni-picker__select-item role=option tabindex=-1><span uni-text data-v-212d40c7 class=uni-picker__select-text> ");
const t1$7 = Vue.template("<div uni-view data-v-212d40c7 class=uni-picker__select role=listbox>");
const t2$1 = Vue.template("<div uni-view data-v-212d40c7 class=uni-picker__header-btn><span uni-text data-v-212d40c7 class=uni-picker__header-btn-cancel hover-class=uni-press-bg hover-stay-time=70 hover-start-time=20> </span><span uni-text data-v-212d40c7 class=uni-picker__header-btn-ok hover-class=uni-press-bg hover-stay-time=70 hover-start-time=20> ");
const t3 = Vue.template("<span uni-text data-v-212d40c7 class=uni-picker__view-item> ");
const t4 = Vue.template("<div uni-view data-v-212d40c7 class=uni-picker__view>");
const t5 = Vue.template("<div uni-view data-v-212d40c7><div uni-view data-v-212d40c7></div><div uni-view data-v-212d40c7 role=dialog tabindex=-1>", 1);
Vue.enableScopeId();
const SELECT_MAX_HEIGHT = 200;
const _sfc_main$c = /* @__PURE__ */ Vue.defineVaporComponent({
  __name: "picker",
  setup(__props) {
    const show = Vue.ref(false);
    const readyEventName = Vue.ref("");
    const optionsEventName = Vue.ref("");
    const cancelEventName = Vue.ref("");
    const selectorChangeEventName = Vue.ref("");
    const multiSelectorChangeEventName = Vue.ref("");
    const timeChangeEventName = Vue.ref("");
    const columnChangeEventName = Vue.ref("");
    const mode = Vue.ref("selector");
    const range = Vue.ref([]);
    const rangeKey = Vue.ref("");
    const value = Vue.ref([]);
    const eventValue = Vue.ref([]);
    const prevMultiValue = Vue.ref([]);
    const selected = Vue.reactive({
      year: (/* @__PURE__ */ new Date()).getFullYear(),
      month: (/* @__PURE__ */ new Date()).getMonth() + 1,
      day: (/* @__PURE__ */ new Date()).getDate()
    });
    const years = Vue.ref([]);
    const months = Vue.ref(Array.from({ length: 12 }, (_, i) => i + 1));
    const days = Vue.ref([]);
    const hours = Vue.ref([]);
    const minutes = Vue.ref([]);
    const fields = Vue.ref("day");
    const start = Vue.ref([]);
    const end = Vue.ref([]);
    const yearRange = Vue.ref([]);
    const monthRange = Vue.ref([]);
    const dayRange = Vue.ref([]);
    const timer = Vue.ref(0);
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
    const language = Vue.ref("zh-Hans");
    const instance = Vue.getCurrentInstance();
    const wheelItemHeight = Vue.ref(44);
    const mouseQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    function updateWheelHeight() {
      wheelItemHeight.value = mouseQuery.matches ? 32 : 44;
    }
    const popover = Vue.ref(null);
    const selectorType = Vue.ref("select");
    const windowWidth = Vue.ref(0);
    const windowHeight = Vue.ref(0);
    let trigger = document.activeElement;
    let openedByKeyboard = false;
    const containerRef = Vue.ref(null);
    const selectRef = Vue.ref(null);
    const selectHeight = Vue.ref(SELECT_MAX_HEIGHT);
    Vue.watch(selectRef, (list) => {
      if (list)
        selectHeight.value = Math.min(SELECT_MAX_HEIGHT, list.scrollHeight);
    }, { flush: "post" });
    let layoutFrame = null;
    let closing = false;
    let closedByEscape = false;
    const isDesktop = Vue.computed(() => windowWidth.value >= 500 && windowHeight.value >= 500);
    const isYearOnly = Vue.computed(() => mode.value == "date" && fields.value == "year");
    const isSelect = Vue.computed(() => isDesktop.value && selectorType.value == "select" && (mode.value == "selector" || isYearOnly.value));
    const selectItems = Vue.computed(() => isYearOnly.value ? years.value : range.value);
    const popupStyle = Vue.computed(() => {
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
    const selectItem = (index2) => {
      if (isYearOnly.value)
        selected.year = years.value[index2];
      eventValue.value = [index2];
      confirm();
    };
    function restoreFocus() {
      var _a;
      if (trigger instanceof Object && trigger.isConnected && trigger.tabIndex >= 0 && (document.activeElement === document.body || ((_a = containerRef.value) == null ? void 0 : _a.contains(document.activeElement)))) {
        trigger.focus({ preventScroll: true });
        if (closedByEscape && document.activeElement === trigger) {
          const element = trigger;
          element.setAttribute("data-picker-escape", "");
          element.addEventListener("blur", () => element.removeAttribute("data-picker-escape"), { once: true });
        }
      }
    }
    function handlePopupKeydown(event) {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey)
        return;
      const key = event.key;
      if (key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (closing)
          return;
        closedByEscape = true;
        close();
        return;
      }
      if (closing || event.shiftKey && key !== "Tab")
        return;
      const select = isSelect.value;
      const previous = select ? "ArrowUp" : "ArrowLeft";
      const next = select ? "ArrowDown" : "ArrowRight";
      if (key !== previous && key !== next && key !== "Enter" && key !== "Tab")
        return;
      const panel = event.currentTarget;
      const items = Array.from(panel.querySelectorAll(select ? ".uni-picker__select-item" : ".picker-view-column"));
      const index2 = items.indexOf(event.target);
      const step = key === previous || event.shiftKey ? -1 : 1;
      if (key === "Tab" && (select || !items[index2 + step])) {
        restoreFocus();
        trigger = null;
        panel.inert = true;
        close();
        return;
      }
      event.preventDefault();
      if (key === "Enter") {
        if (event.repeat)
          return;
        if (!select)
          confirm();
        else if (index2 >= 0)
          selectItem(index2);
        return;
      }
      const target = items[index2 < 0 ? 0 : index2 + step];
      target == null ? void 0 : target.focus({ preventScroll: true });
      if (select)
        target == null ? void 0 : target.scrollIntoView({ block: "nearest" });
    }
    Vue.watch(isSelect, (select) => {
      if (!select)
        value.value = eventValue.value.slice();
    });
    Vue.watch([show, isSelect], (_, [wasShown]) => {
      if (!show.value)
        return;
      Vue.nextTick(() => {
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
    const selectedDate = Vue.computed(() => {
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
    const panelColor = Vue.computed(() => {
      if (isDesktop.value)
        return "var(--uni-dropdown-bg)";
      return "var(--uni-sheet-bg)";
    });
    const maskTopStyle = Vue.computed(() => `background-image: linear-gradient(to bottom, ${panelColor.value}, transparent);`);
    const maskBottomStyle = Vue.computed(() => `background-image: linear-gradient(to bottom, transparent, ${panelColor.value});`);
    const indicatorStyle = Vue.computed(() => `height: ${wheelItemHeight.value}px; background-color: transparent; border-top-width: 1px; border-bottom-width: 1px;`);
    const cancelText = Vue.computed(() => {
      return i18nHandle("cancel", "取消");
    });
    const confirmText = Vue.computed(() => {
      return i18nHandle("confirm", "确定");
    });
    const yearText = Vue.computed(() => {
      return i18nHandle("year", "年");
    });
    const monthText = Vue.computed(() => {
      return i18nHandle("month", "月");
    });
    const dayText = Vue.computed(() => {
      return i18nHandle("day", "日");
    });
    const monthsText = Vue.computed(() => {
      let monthsList = months.value;
      let i18months = i18nHandle("months", i18nText["zh-Hans"]["months"]);
      let arr = [];
      monthsList.forEach((v) => {
        let index2 = v - 1;
        arr.push(i18months[index2].toString().padStart(2, "0"));
      });
      return arr;
    });
    const confirm = () => {
      if (closing)
        return;
      const val = eventValue.value;
      const modeValue = mode.value;
      switch (modeValue) {
        case "selector":
          uni.$emit(selectorChangeEventName.value, val[0]);
          break;
        case "multiSelector":
          uni.$emit(multiSelectorChangeEventName.value, val);
          break;
        case "time":
          const h = hours.value[val[0]];
          const m = minutes.value[val[1]];
          uni.$emit(timeChangeEventName.value, `${h}:${m}`);
          break;
        case "date":
          uni.$emit(timeChangeEventName.value, selectedDate.value);
          break;
      }
      closeDialog();
    };
    const close = () => {
      if (closing)
        return;
      uni.$emit(cancelEventName.value);
      closeDialog();
    };
    const closeDialog = () => {
      closing = true;
      show.value = false;
      clearTimeout(timer.value);
      timer.value = setTimeout(() => {
        var _a;
        const dialogPages = (_a = instance == null ? void 0 : instance.proxy) == null ? void 0 : _a.$page;
        uni.closeDialogPage({
          dialogPage: dialogPages
        });
      }, 250);
    };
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
        let h = parseInt(hours.value[h_idx]);
        let m = parseInt(minutes.value[m_idx]);
        let sh = parseInt(start.value[0]);
        let eh = parseInt(end.value[0]);
        const adjusted = adjustTime(h, m);
        h = adjusted.h;
        m = adjusted.m;
        const hStr = h.toString().padStart(2, "0");
        const mStr = m.toString().padStart(2, "0");
        const newHIdx = hours.value.findIndex((e2) => e2 == hStr);
        let newMIdx = minutes.value.findIndex((e2) => e2 == mStr);
        if (h == sh || h == eh) {
          const newMinutes = getMinutes(h);
          if (minutes.value.length !== newMinutes.length) {
            const originalMinute = minutes.value[newMIdx];
            newMIdx = newMinutes.findIndex((m2) => m2 === originalMinute);
            newMIdx = Math.max(0, newMIdx);
            minutes.value = newMinutes;
          }
        } else {
          if (minutes.value.length != 60) {
            const nowMinutes = minutes.value[newMIdx];
            minutes.value = getMinutes(h);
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
    const adjustTime = (h, m) => {
      var _a, _b;
      if (!((_a = start.value) == null ? void 0 : _a.length) || !((_b = end.value) == null ? void 0 : _b.length))
        return { h, m };
      const startHour = parseInt(start.value[0]);
      const startMinute = parseInt(start.value[1]);
      const endHour = parseInt(end.value[0]);
      const endMinute = parseInt(end.value[1]);
      const current = h * 60 + m;
      const startTotal = startHour * 60 + startMinute;
      const endTotal = endHour * 60 + endMinute;
      if (current < startTotal) {
        return { h: startHour, m: startMinute };
      } else if (current > endTotal) {
        return { h: endHour, m: endMinute };
      } else {
        if (h == startHour && m < startMinute)
          return { h, m: startMinute };
        if (h == endHour && m > endMinute)
          return { h, m: endMinute };
        return { h, m };
      }
    };
    const initTimeValue = (timeValue) => {
      let h = parseInt(timeValue[0]);
      let m = parseInt(timeValue[1]);
      const adjusted = adjustTime(h, m);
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
    Vue.initUniPageHooks();
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const _component_picker_view_column = _sfc_main$a;
    const _component_picker_view = _sfc_main$b;
    const n57 = t5();
    const n0 = Vue.child(n57);
    const n56 = Vue.next(n0);
    Vue.on(n0, "click", close);
    Vue.renderEffect(() => {
      const _isDesktop = Vue.unref(isDesktop);
      const _show = Vue.unref(show);
      Vue.setClass(n57, _isDesktop ? "uni-picker__container uni-picker__container--desktop" : "uni-picker__container", false, true);
      Vue.setStyle(n57, { "--uni-picker-wheel-height": Vue.unref(wheelItemHeight) + "px" });
      Vue.setClass(n0, _show ? "uni-picker__mask picker__ani-show" : "uni-picker__mask", false, true);
      Vue.setClass(n56, ["uni-picker__inner-box", [_show ? "picker__ani-box-show" : "", { "uni-picker__inner-box--desktop": _isDesktop, "uni-picker__inner-box--select": Vue.unref(isSelect) }]]);
      Vue.setStyle(n56, Vue.unref(popupStyle).content);
    });
    Vue.setInsertionState(n56);
    Vue.createIf(() => Vue.unref(isSelect) ? 0 : 1, (_i) => {
      if (_i === 0) {
        const n7 = t1$7();
        Vue.setInsertionState(n7);
        Vue.createFor(
          () => Vue.unref(selectItems),
          (_for_item0, _for_key0) => {
            const n6 = t0$c();
            const n5 = Vue.child(n6);
            const x5 = Vue.txt(n5);
            Vue.on(n6, "click", () => selectItem(_for_key0.value));
            Vue.renderEffect(() => {
              const _item = _for_item0.value;
              const _rangeKey = Vue.unref(rangeKey);
              Vue.setAttr(n6, "aria-selected", Vue.unref(eventValue)[0] == _for_key0.value);
              Vue.setText(x5, Vue.normalizeUniText(Vue.toDisplayString(Vue.unref(isYearOnly) ? _item + Vue.unref(yearText) : _rangeKey ? _item[_rangeKey] : _item)));
            });
            return n6;
          },
          (item, selectorIdx) => selectorIdx,
          9
          /* FAST_REMOVE, IS_SINGLE_NODE */
        );
        _setTemplateRef(n7, selectRef, null, "selectRef");
        return n7;
      }
      const n11 = t2$1();
      const n9 = Vue.child(n11);
      const n10 = Vue.next(n9);
      const n55 = t4();
      const x9 = Vue.txt(n9);
      Vue.on(n9, "click", close);
      Vue.setHover(n9, "uni-press-bg", false, "20", "70", "uni-picker__header-btn-cancel");
      const x10 = Vue.txt(n10);
      Vue.on(n10, "click", confirm);
      Vue.setHover(n10, "uni-press-bg", false, "20", "70", "uni-picker__header-btn-ok");
      Vue.on(n11, "click", Vue.withModifiers(() => {
      }, ["stop"]));
      Vue.renderEffect(() => {
        Vue.setText(x9, Vue.normalizeUniText(Vue.toDisplayString(Vue.unref(cancelText))));
        Vue.setText(x10, Vue.normalizeUniText(Vue.toDisplayString(Vue.unref(confirmText))));
      });
      Vue.setInsertionState(n55);
      const _p = { "flex": "1" };
      Vue.withComponentId("3bf719c3", () => Vue.createComponentWithFallback(_component_picker_view, () => ({
        style: _p,
        onChange: handleChange,
        "mask-top-style": Vue.unref(maskTopStyle),
        "mask-bottom-style": Vue.unref(maskBottomStyle),
        indicatorStyle: Vue.unref(indicatorStyle),
        value: Vue.unref(value)
      }), Vue.markNonStableSlot(() => {
        const n12 = Vue.createIf(
          () => Vue.unref(mode) == "selector",
          () => {
            const n17 = Vue.withComponentId("3bf7216a", () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
              const n14 = Vue.createFor(
                () => Vue.unref(range),
                (_for_item0, _for_key0) => {
                  const n16 = t3();
                  const x16 = Vue.txt(n16);
                  Vue.renderEffect(() => {
                    const _rangeKey = Vue.unref(rangeKey);
                    const _item = _for_item0.value;
                    Vue.setText(x16, Vue.normalizeUniText(Vue.toDisplayString(_rangeKey ? _item[_rangeKey] : _item)));
                  });
                  return n16;
                },
                (item, selectorIdx) => selectorIdx,
                40
                /* IS_SINGLE_NODE, SLOT_ROOT */
              );
              return n14;
            })));
            return n17;
          },
          4
          /* SLOT_ROOT */
        );
        const n18 = Vue.createIf(
          () => Vue.unref(mode) == "multiSelector",
          () => {
            const n20 = Vue.createFor(
              () => Vue.unref(range),
              (_for_item0, _for_key0) => {
                const n25 = Vue.withComponentId("3bf77eff-" + _for_key0.value, () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
                  const n22 = Vue.createFor(
                    () => _for_item0.value,
                    (_for_item1, _for_key1) => {
                      const n24 = t3();
                      const x24 = Vue.txt(n24);
                      Vue.renderEffect(() => {
                        const _rangeKey = Vue.unref(rangeKey);
                        const _column = _for_item1.value;
                        Vue.setText(x24, Vue.normalizeUniText(Vue.toDisplayString(_rangeKey ? _column[_rangeKey] : _column)));
                      });
                      return n24;
                    },
                    (column, colIdx) => colIdx,
                    40
                    /* IS_SINGLE_NODE, SLOT_ROOT */
                  );
                  return n22;
                })));
                return n25;
              },
              (item, multiIdx) => multiIdx,
              162
              /* IS_COMPONENT, SLOT_ROOT, SHARED_SCOPE */
            );
            return n20;
          },
          4
          /* SLOT_ROOT */
        );
        const n26 = Vue.createIf(() => Vue.unref(mode) == "time", () => {
          const n31 = Vue.withComponentId("3bf78a66", () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
            const n28 = Vue.createFor(
              () => Vue.unref(hours),
              (_for_item0, _for_key0) => {
                const n30 = t3();
                const x30 = Vue.txt(n30);
                Vue.renderEffect(() => Vue.setText(x30, Vue.normalizeUniText(Vue.toDisplayString(_for_item0.value))));
                return n30;
              },
              (h, hIdx) => h,
              40
              /* IS_SINGLE_NODE, SLOT_ROOT */
            );
            return n28;
          })));
          const n35 = Vue.withComponentId("3bf78edb", () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
            const n32 = Vue.createFor(
              () => Vue.unref(minutes),
              (_for_item0, _for_key0) => {
                const n34 = t3();
                const x34 = Vue.txt(n34);
                Vue.renderEffect(() => Vue.setText(x34, Vue.normalizeUniText(Vue.toDisplayString(_for_item0.value))));
                return n34;
              },
              (m, mIdx) => m,
              40
              /* IS_SINGLE_NODE, SLOT_ROOT */
            );
            return n32;
          })));
          return [n31, n35];
        }, 4, 0, 1);
        const n36 = Vue.createIf(() => Vue.unref(mode) == "date", () => {
          const n41 = Vue.withComponentId("3bf79908", () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
            const n38 = Vue.createFor(
              () => Vue.unref(years),
              (_for_item0) => {
                const n40 = t3();
                const x40 = Vue.txt(n40);
                Vue.renderEffect(() => Vue.setText(x40, Vue.normalizeUniText(Vue.toDisplayString(_for_item0.value) + Vue.toDisplayString(Vue.unref(yearText)))));
                return n40;
              },
              (year) => year,
              40
              /* IS_SINGLE_NODE, SLOT_ROOT */
            );
            return n38;
          })));
          const n42 = Vue.createIf(() => Vue.unref(fields) != "year", () => {
            const n47 = Vue.withComponentId("3bf79da0", () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
              const n44 = Vue.createFor(
                () => Vue.unref(monthsText),
                (_for_item0) => {
                  const n46 = t3();
                  const x46 = Vue.txt(n46);
                  Vue.renderEffect(() => Vue.setText(x46, Vue.normalizeUniText(Vue.toDisplayString(formatSingle(_for_item0.value)) + Vue.toDisplayString(Vue.unref(monthText)))));
                  return n46;
                },
                (month) => month,
                40
                /* IS_SINGLE_NODE, SLOT_ROOT */
              );
              return n44;
            })));
            return n47;
          });
          const n48 = Vue.createIf(() => Vue.unref(fields) == "day", () => {
            const n53 = Vue.withComponentId("3bf7f41b", () => Vue.createComponentWithFallback(_component_picker_view_column, null, Vue.markNonStableSlot(() => {
              const n50 = Vue.createFor(
                () => Vue.unref(days),
                (_for_item0) => {
                  const n52 = t3();
                  const x52 = Vue.txt(n52);
                  Vue.renderEffect(() => Vue.setText(x52, Vue.normalizeUniText(Vue.toDisplayString(formatSingle(_for_item0.value)) + Vue.toDisplayString(Vue.unref(dayText)))));
                  return n52;
                },
                (day) => day,
                40
                /* IS_SINGLE_NODE, SLOT_ROOT */
              );
              return n50;
            })));
            return n53;
          });
          return [n41, n42, n48];
        }, 4, 0, 1);
        return [n12, n18, n26, n36];
      })));
      return [n11, n55];
    }, 10, 0, 2);
    Vue.on(n56, "keydown", handlePopupKeydown);
    _setTemplateRef(n57, containerRef, null, "containerRef");
    return n57;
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
const UniPickerPage = /* @__PURE__ */ _export_sfc(_sfc_main$c, [["styles", [_style_0]]]);
const registerPickerOnce = /* @__PURE__ */ uniShared.once(() => {
  registerSystemRoute("uni:picker", UniPickerPage);
});
const picker = /* @__PURE__ */ shared.extend({}, _sfc_main$d, {
  setup: (props2, context) => {
    registerPickerOnce();
    return _sfc_main$d.setup(props2, context);
  }
});
class UniPickerViewElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$b = Vue.template("<div uni-picker-view uni-view class=uni-picker-view>", 1);
const _uniPickerViewElement = { value: "PICKER-VIEW" };
const _sfc_main$b = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "picker-view",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniPickerViewElement, "picker-view")
    },
    externalClasses: ["mask-class", "indicator-class"]
  },
  __name: "picker-view",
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
    const itemHeight = Vue.computed(() => parseIndicatorHeight(props2.indicatorStyle));
    const pickViewRef = Vue.ref(null);
    const offsetHeight = Vue.ref(100);
    const containerPaddingPx = Vue.computed(() => (offsetHeight.value - itemHeight.value) / 2 + "px");
    const innerValue = Vue.ref([]);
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
    const valueProp = Vue.computed(() => props2.modelValue ?? props2.value);
    Vue.watch(valueProp, (newValue) => {
      syncFromProp(normalizeValue2(newValue));
    }, { deep: true });
    Vue.watch(itemHeight, () => {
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
        Vue.nextTick(syncControlledValue);
    }
    async function onColumnIndexChange(col, index2) {
      const curr = innerValue.value.slice();
      if (curr[col] !== index2) {
        curr[col] = index2;
        innerValue.value = curr;
        const controlled = props2.modelValue != null;
        emitModelValue(curr);
        if (controlled)
          await Vue.nextTick();
        emit2("change", new UniPickerViewChangeEvent(curr));
      }
    }
    Vue.provide(PICKER_VIEW_KEY, {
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
    Vue.inject(FORM_KEY, null);
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t0$b();
    Vue.initUniElement(n0, _uniPickerViewElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    _setTemplateRef(n0, pickViewRef, null, "pickViewRef");
    return n0;
  }
});
class UniPickerViewColumnElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$a = Vue.template("<div uni-view>");
const t1$6 = Vue.template("<div uni-picker-view-column uni-view class=picker-view-column tabindex=0><!><div uni-view></div><div uni-view></div><div uni-view>", 1);
const _uniPickerViewColumnElement = { value: "PICKER-VIEW-COLUMN" };
const EPSILON = 1;
const _sfc_main$a = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "picker-view-column",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniPickerViewColumnElement, "picker-view-column")
    }
  },
  __name: "picker-view-column",
  setup(__props) {
    const ctx = Vue.inject(PICKER_VIEW_KEY);
    const itemHeight = Vue.computed(() => ctx ? ctx.itemHeight() : 50);
    const containerPaddingPx = Vue.computed(() => ctx ? ctx.containerPaddingPx() : "50%");
    const maskClass = Vue.computed(() => ctx ? ctx.maskClass() : "");
    const indicatorClass = Vue.computed(() => ctx ? ctx.indicatorClass() : "");
    const maskTopStyle = Vue.computed(() => (ctx == null ? void 0 : ctx.maskTopStyle()) ?? "");
    const maskBottomStyle = Vue.computed(() => (ctx == null ? void 0 : ctx.maskBottomStyle()) ?? "");
    const maskStyle = Vue.computed(() => (ctx == null ? void 0 : ctx.maskStyle()) ?? "");
    const indicatorStyle = Vue.computed(() => (ctx == null ? void 0 : ctx.indicatorStyle()) ?? "");
    const selectedIndex = Vue.ref(0);
    const isScrolling = Vue.ref(false);
    const scrollViewRef = Vue.ref(null);
    const rootRef = Vue.ref(null);
    const contentRef = Vue.ref(null);
    const scrollWithAnimation = Vue.ref(false);
    let keyboardTargetIndex = null;
    function clearKeyboardTarget() {
      keyboardTargetIndex = null;
    }
    function handleKeydown(event) {
      var _a;
      if (event.target !== event.currentTarget || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.key !== "ArrowUp" && event.key !== "ArrowDown") {
        return;
      }
      event.preventDefault();
      const itemCount = ((_a = contentRef.value) == null ? void 0 : _a.children.length) ?? 0;
      if (itemCount === 0 || scrollViewRef.value == null) {
        return;
      }
      const step = event.key === "ArrowUp" ? -1 : 1;
      const currentIndex = (ctx == null ? void 0 : ctx.getColumnIndex(columnIndex)) ?? selectedIndex.value;
      const targetIndex = Math.max(0, Math.min(itemCount - 1, currentIndex + step));
      if (targetIndex === currentIndex) {
        return;
      }
      keyboardTargetIndex = targetIndex;
      if (event.repeat) {
        selectedIndex.value = targetIndex;
        scrollViewRef.value.scrollTo({ top: targetIndex * itemHeight.value, behavior: "instant" });
      } else {
        setScrollTop(targetIndex);
      }
      ctx == null ? void 0 : ctx.onColumnIndexChange(columnIndex, targetIndex);
    }
    let isAdjusting = false;
    let columnIndex = -1;
    function setScrollTop(idx) {
      var _a;
      if (idx < 0) {
        idx = 0;
      }
      if (keyboardTargetIndex != null && keyboardTargetIndex !== idx) {
        clearKeyboardTarget();
      }
      selectedIndex.value = idx;
      const scrollTop = Math.max(0, idx * itemHeight.value);
      (_a = scrollViewRef.value) == null ? void 0 : _a.scrollTo(0, scrollTop);
    }
    function onScroll() {
      if (!isScrolling.value) {
        isScrolling.value = true;
      }
    }
    function onScrollEnd(e) {
      var _a;
      isScrolling.value = false;
      if (isAdjusting) {
        return;
      }
      const top = Math.max(e.detail.scrollTop, 0);
      if (keyboardTargetIndex != null) {
        const itemCount = ((_a = contentRef.value) == null ? void 0 : _a.children.length) ?? 0;
        if (keyboardTargetIndex < itemCount) {
          if (Math.abs(top - keyboardTargetIndex * itemHeight.value) > EPSILON) {
            setScrollTop(keyboardTargetIndex);
          } else {
            clearKeyboardTarget();
          }
          return;
        }
        clearKeyboardTarget();
      }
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
    function handleClick(e) {
      var _a, _b;
      if (!rootRef.value || !scrollViewRef.value || isScrolling.value) {
        return;
      }
      const { top, height } = rootRef.value.getBoundingClientRect();
      const y = e.clientY - top;
      let containerPadding = 0;
      const paddingStr = containerPaddingPx.value;
      if (paddingStr.includes("%")) {
        containerPadding = parseFloat(paddingStr) / 100 * height;
      } else {
        containerPadding = parseFloat(paddingStr);
      }
      const currentScrollTop = scrollViewRef.value.scrollTop;
      const actualY = y + currentScrollTop - containerPadding;
      const targetIndex = Math.floor(actualY / itemHeight.value);
      const itemCount = (_b = (_a = contentRef.value) == null ? void 0 : _a.children) == null ? void 0 : _b.length;
      const isIndexValid = targetIndex >= 0 && (itemCount ? targetIndex < itemCount : true);
      if (isIndexValid && targetIndex !== selectedIndex.value) {
        setScrollTop(targetIndex);
        ctx == null ? void 0 : ctx.onColumnIndexChange(columnIndex, targetIndex);
      }
    }
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t1$6();
    const n7 = Vue.child(n0);
    const n4 = Vue.next(n7);
    const n5 = Vue.next(n4);
    const n6 = Vue.next(n5);
    Vue.initUniElement(n0, _uniPickerViewColumnElement);
    Vue.setInsertionState(n0, n7);
    const n3 = Vue.withComponentId("8e57cce2", () => Vue.createComponent(__syscom_0, () => ({
      class: "picker-view-scroll",
      direction: "vertical",
      "show-scrollbar": false,
      "scroll-with-animation": Vue.unref(scrollWithAnimation),
      onScrollend: onScrollEnd,
      onScroll
    }), () => {
      const n2 = t0$a();
      Vue.renderEffect(() => {
        const _containerPaddingPx = Vue.unref(containerPaddingPx);
        Vue.setStyle(n2, { "padding-top": _containerPaddingPx, "padding-bottom": _containerPaddingPx });
      });
      Vue.setInsertionState(n2);
      Vue.createSlot();
      _setTemplateRef(n2, contentRef, null, "contentRef");
      return n2;
    }));
    _setTemplateRef(n3, scrollViewRef, null, "scrollViewRef");
    Vue.on(n0, "keydown", handleKeydown);
    Vue.on(n0, "mousedown", clearKeyboardTarget);
    Vue.on(n0, "touchstart", clearKeyboardTarget);
    Vue.on(n0, "wheel", clearKeyboardTarget);
    Vue.on(n0, "click", handleClick);
    _setTemplateRef(n0, rootRef, null, "rootRef");
    Vue.renderEffect(() => {
      const _maskClass = Vue.unref(maskClass);
      const _maskStyle = Vue.unref(maskStyle);
      Vue.setClass(n4, ["uni-picker-view-mask uni-picker-view-mask-top", _maskClass]);
      Vue.setStyle(n4, [_maskStyle, Vue.unref(maskTopStyle)]);
      Vue.setClass(n5, ["uni-picker-view-indicator", Vue.unref(indicatorClass)]);
      Vue.setStyle(n5, Vue.unref(indicatorStyle));
      Vue.setClass(n6, ["uni-picker-view-mask uni-picker-view-mask-bottom", _maskClass]);
      Vue.setStyle(n6, [_maskStyle, Vue.unref(maskBottomStyle)]);
    });
    return n0;
  }
});
class UniProgressElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$9 = Vue.template("<span uni-text class=uni-progress-value> ");
const t1$5 = Vue.template("<div uni-progress uni-view class=uni-progress><div uni-view class=uni-progress-background><div uni-view class=uni-progress-fill></div></div>", 1);
const _uniProgressElement = { value: "PROGRESS" };
const _sfc_main$9 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "progress",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniProgressElement, "progress")
    }
  },
  __name: "progress",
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
    const fillRef = Vue.ref(null);
    let _timerId = 0;
    let _rafId = 0;
    let _lastPercent = 0;
    let _startPercent = 0;
    let _targetPercent = 0;
    let _startTime = 0;
    const percentText = Vue.ref("0%");
    const backgroundStyle = Vue.computed(() => {
      return {
        "background-color": props2.backgroundColor,
        "height": props2.strokeWidth + "px",
        "border-radius": props2.borderRadius + "px"
      };
    });
    const foregroundStyle = Vue.computed(() => {
      if (props2.activeColor) {
        return { "background-color": props2.activeColor };
      }
      return {};
    });
    const fontStyle = Vue.computed(() => {
      return {
        "font-size": props2.fontSize + "px"
      };
    });
    Vue.watch(() => props2.percent, () => {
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
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t1$5();
    const n2 = Vue.child(n0);
    const n1 = Vue.child(n2);
    Vue.initUniElement(n0, _uniProgressElement);
    _setTemplateRef(n1, fillRef, null, "fillRef");
    Vue.renderEffect(() => {
      Vue.setStyle(n2, Vue.unref(backgroundStyle));
      Vue.setStyle(n1, Vue.unref(foregroundStyle));
    });
    Vue.setInsertionState(n0, 1);
    Vue.createIf(() => __props.showInfo, () => {
      const n5 = t0$9();
      const x5 = Vue.txt(n5);
      Vue.renderEffect(() => {
        Vue.setStyle(n5, Vue.unref(fontStyle));
        Vue.setText(x5, Vue.normalizeUniText(Vue.toDisplayString(Vue.unref(percentText))));
      });
      return n5;
    });
    return n0;
  }
});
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
  static get __uniElement() {
    return { vm: true, init() {
      Object.defineProperty(this, "_checked", { value: false, writable: true, enumerable: true, configurable: true });
    } };
  }
}
const t0$8 = Vue.template("<span uni-radio uni-text role=radio> ", 1);
const t1$4 = Vue.template("<span uni-text>");
const t2 = Vue.template("<div uni-radio uni-view class=uni-radio role=radio><span uni-text> </span>", 1);
const _uniRadioElement = { value: "RADIO" };
const fontUnicode = "";
const _sfc_main$8 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "radio",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniRadioElement, "radio")
    },
    externalClasses: ["icon-class", "radio-class", "radio-active-class"]
  },
  __name: "radio",
  props: {
    color: { default: "", type: String },
    disabled: { type: Boolean, default: false },
    checked: { type: Boolean, default: false },
    value: { default: "", type: String },
    iconClass: { default: "", type: null },
    radioClass: { default: "", type: null },
    radioActiveClass: { default: "", type: null }
  },
  setup(__props, { expose: __expose }) {
    var _a, _b;
    const props2 = __props;
    const { handleKeydown, handleKeyup, handleBlur } = createSpaceKeyHandlers(() => props2.disabled);
    const { isLabelHovered, setLabelHovered } = createLabelHoverState();
    const attrs2 = Vue.useAttrs();
    attrs2.id;
    const slots = Vue.useSlots();
    const isStringSlot = ((_a = slots["default"]) == null ? void 0 : _a["returnType"]) == "string";
    const hasDefaultSlot = slots["default"] != null;
    (_b = Vue.getCurrentInstance()) == null ? void 0 : _b.proxy;
    const isChecked = Vue.ref(false);
    const activeStyle = Vue.computed(() => {
      if (isChecked.value && !props2.disabled && props2.color) {
        return {
          "background-color": props2.color,
          "border-color": props2.color
        };
      }
      return {};
    });
    const groupCtx = Vue.inject(RADIO_GROUP_KEY, null);
    Vue.inject(LABEL_KEY, null);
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
      Vue.watch(() => groupCtx.selectedValue.value == toStringOrEmpty(props2.value), (checked) => {
        setChecked(checked, false);
      }, { immediate: true });
      Vue.watch(() => props2.value, (next, previous) => {
        groupCtx.renameOption(toStringOrEmpty(previous), toStringOrEmpty(next));
      });
      Vue.watch(() => props2.checked, (checked) => {
        groupCtx.queueOptionChecked(toStringOrEmpty(props2.value), checked);
      });
    } else {
      Vue.watch(() => props2.checked, (value) => {
        setChecked(value, false);
      }, { immediate: true });
    }
    const handleTap = () => {
      if (props2.disabled || isChecked.value) {
        return;
      }
      if (groupCtx != null) {
        groupCtx.change(toStringOrEmpty(props2.value));
      } else {
        setChecked(true, false);
      }
    };
    __expose({
      getRadioChecked: () => {
        return isChecked.value;
      },
      setRadioChecked: (checked) => {
        setChecked(checked, true, true);
      }
    });
    const n0 = Vue.createIf(
      () => !hasDefaultSlot ? 0 : 1,
      (_i) => {
        if (_i === 0) {
          const n2 = t0$8();
          const x2 = Vue.txt(n2);
          Vue.initUniElement(n2, _uniRadioElement);
          Vue.on(n2, "keydown", (e) => Vue.unref(handleKeydown)(e));
          Vue.on(n2, "keyup", (e) => Vue.unref(handleKeyup)(e));
          Vue.on(n2, "blur", (e) => Vue.unref(handleBlur)(e));
          Vue.on(n2, "click", Vue.withModifiers(handleTap, ["stop"]));
          Vue.renderEffect(() => {
            const _disabled = __props.disabled;
            const _isChecked = Vue.unref(isChecked);
            Vue.setClass(n2, ["uni-radio-view uni-radio-icon", Vue.unref(classes)(
              [_disabled, "uni-radio-disabled"],
              [Vue.unref(isLabelHovered), "uni-radio-hover"],
              [!_disabled && _isChecked, "uni-radio-active"],
              [!_disabled && _isChecked, __props.radioActiveClass],
              [!_disabled && !_isChecked, __props.radioClass],
              [!_disabled, __props.iconClass]
            )]);
            Vue.setStyle(n2, Vue.unref(activeStyle));
            Vue.setProp(n2, "tabindex", _disabled ? -1 : 0);
            Vue.setAttr(n2, "aria-checked", _isChecked);
            Vue.setAttr(n2, "aria-disabled", _disabled);
            Vue.setText(x2, Vue.normalizeUniText(Vue.toDisplayString(_isChecked ? fontUnicode : "")));
          });
          return n2;
        }
        const n4 = t2();
        const n5 = Vue.child(n4);
        Vue.initUniElement(n4, _uniRadioElement);
        const x5 = Vue.txt(n5);
        Vue.renderEffect(() => {
          const _disabled = __props.disabled;
          const _isChecked = Vue.unref(isChecked);
          Vue.setProp(n4, "tabindex", _disabled ? -1 : 0);
          Vue.setAttr(n4, "aria-checked", _isChecked);
          Vue.setAttr(n4, "aria-disabled", _disabled);
          Vue.setClass(n5, ["uni-radio-view uni-radio-icon", Vue.unref(classes)(
            [_disabled, "uni-radio-disabled"],
            [Vue.unref(isLabelHovered), "uni-radio-hover"],
            [!_disabled && _isChecked, "uni-radio-active"],
            [!_disabled && _isChecked, __props.radioActiveClass],
            [!_disabled && !_isChecked, __props.radioClass],
            [!_disabled, __props.iconClass]
          )]);
          Vue.setStyle(n5, Vue.unref(activeStyle));
          Vue.setText(x5, Vue.normalizeUniText(Vue.toDisplayString(_isChecked ? fontUnicode : "")));
        });
        Vue.setInsertionState(n4, 1);
        Vue.createIf(
          () => isStringSlot ? 0 : 1,
          (_i1) => {
            if (_i1 === 0) {
              const n9 = t1$4();
              Vue.setInsertionState(n9);
              Vue.createSlot(
                "default",
                null,
                null,
                256
                /* TEXT_MODE */
              );
              return n9;
            }
            const n11 = Vue.createSlot();
            return n11;
          },
          26
          /* CHAIN, KEYED_INDEX_2 */
        );
        Vue.on(n4, "keydown", (e) => Vue.unref(handleKeydown)(e));
        Vue.on(n4, "keyup", (e) => Vue.unref(handleKeyup)(e));
        Vue.on(n4, "blur", (e) => Vue.unref(handleBlur)(e));
        Vue.on(n4, "click", Vue.withModifiers(handleTap, ["stop"]));
        return n4;
      },
      10
      /* CHAIN, KEYED_INDEX_0 */
    );
    return n0;
  }
});
class UniRadioGroupElement extends UniViewElement {
  static get __uniElement() {
    return {};
  }
}
const t0$7 = Vue.template("<div uni-radio-group uni-view class=uni-form-radio-group role=radiogroup>", 1);
const _uniRadioGroupElement = { value: "RADIO-GROUP" };
const _sfc_main$7 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "radio-group",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniRadioGroupElement, "radio-group")
    }
  },
  __name: "radio-group",
  props: {
    modelValue: { type: [String, null] },
    name: { default: "", type: String }
  },
  emits: ["update:modelValue", "change"],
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
    const localValue = Vue.ref(null);
    const selectedValue = Vue.computed(() => props2.modelValue === void 0 ? localValue.value : props2.modelValue);
    const initialValue = Vue.ref(null);
    Vue.watch(() => props2.modelValue, (next, previous) => {
      if (next === void 0 && previous !== void 0)
        localValue.value = previous;
    });
    const renamedOptions = Vue.reactive(/* @__PURE__ */ new Map());
    const pendingChecked = Vue.reactive(/* @__PURE__ */ new Map());
    Vue.watch(() => renamedOptions.size + pendingChecked.size, () => {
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
        await Vue.nextTick();
      emit2("change", new UniRadioGroupChangeEvent(toStringOrEmpty(val)));
    }
    function handleKeydown(event) {
      const direction = event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : 0;
      if (direction === 0 || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
      const target = event.target;
      const group = event.currentTarget;
      if (!(target instanceof Object) || !(group instanceof Object) || !target.matches('[role="radio"]') || target.closest('[role="radiogroup"]') !== group) {
        return;
      }
      const radios = Array.from(group.querySelectorAll('[role="radio"]')).filter(
        (radio) => radio.getAttribute("aria-disabled") !== "true" && radio.closest('[role="radiogroup"]') === group
      );
      const index2 = radios.indexOf(target);
      if (index2 < 0) {
        return;
      }
      event.preventDefault();
      const next = radios[(index2 + direction + radios.length) % radios.length];
      if (next !== target) {
        next.focus();
        next.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      }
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
    Vue.provide(RADIO_GROUP_KEY, ctx);
    Vue.inject(FORM_KEY, null);
    const n0 = t0$7();
    Vue.initUniElement(n0, _uniRadioGroupElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.on(n0, "keydown", handleKeydown);
    return n0;
  }
});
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
  static get __uniElement() {
    return { vm: true };
  }
}
const t0$6 = Vue.template("<span uni-text> ");
const t1$3 = Vue.template("<div uni-slider uni-view class=uni-slider><div uni-view><div uni-view><div uni-view></div></div><div uni-view class=uni-slider-handle-wrapper><div uni-view role=slider aria-orientation=horizontal></div></div></div>", 1);
const _uniSliderElement = { value: "SLIDER" };
const TOUCH_THRESHOLD = 4;
const _sfc_main$6 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "slider",
    externalClasses: ["track-class", "track-active-class", "thumb-class", "value-class"],
    rootElement: {
      name: "uni-slider-element",
      class: /* @__PURE__ */ Vue.initUniElementType(UniSliderElement, "slider")
    }
  },
  __name: "slider",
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
  setup(__props, { expose: __expose, emit: __emit }) {
    const emit2 = __emit;
    const props2 = __props;
    const containerRef = Vue.ref(null);
    const backgroundRef = Vue.ref(null);
    const fillRef = Vue.ref(null);
    const handleRef = Vue.ref(null);
    const thumbRef = Vue.ref(null);
    const showValueRef = Vue.ref(null);
    function setColor(element, color) {
      if (element == null)
        return;
      if (color.length > 0) {
        element.style.setProperty("background-color", color);
      } else {
        element.style.removeProperty("background-color");
      }
    }
    Vue.watchEffect(() => {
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
    const propValue = Vue.computed(() => props2.modelValue ?? props2.value);
    const initialValue = propValue.value;
    let lastModelValue = initialValue;
    let lastValueModel = props2.value;
    const currentValue = Vue.ref(initialValue);
    const isDragging = Vue.ref(false);
    let hasPendingValue = false;
    let trackTravelWidth = 0;
    let trackLeft = 0;
    let rafId = 0;
    let ticking = false;
    let cachedDecimalPlaces = -1;
    let cachedStep = props2.step;
    let lastValue = 0;
    const thumbTranslateX = Vue.ref(0);
    const trackActiveScaleX = Vue.ref(0);
    const effectiveMax = Vue.computed(() => {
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
    function cacheTrackGeometry(clientX, clientY) {
      trackTravelWidth = 0;
      trackLeft = 0;
      thumbOffsetX = 0;
      const containerEl = containerRef.value;
      if (containerEl != null) {
        const rect = containerEl.getBoundingClientRect();
        trackTravelWidth = rect.width;
        trackLeft = rect.left;
      }
      const thumbEl = thumbRef.value;
      if (thumbEl != null) {
        const rect = thumbEl.getBoundingClientRect();
        const thumbWidth = rect.width;
        trackTravelWidth -= thumbWidth;
        thumbOffsetX = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom ? clientX - rect.left : thumbWidth / 2;
      }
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
    function handleThumbClick(e) {
      if (e.detail == 0)
        focusThumb();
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
    function handlePointerDown(e) {
      if (props2.disabled == true || activePointerId != -1 || !e.isPrimary || e.button != 0) {
        return;
      }
      e.stopPropagation();
      lastValue = currentValue.value;
      isDragging.value = true;
      touchStartX = e.clientX;
      touchStartY = e.clientY;
      pointerClientX = e.clientX;
      _activeStatus = e.pointerType == "mouse" ? 1 : 0;
      activePointerId = e.pointerId;
      const thumbEl = thumbRef.value;
      pointerStartFocus = (thumbEl == null ? void 0 : thumbEl.ownerDocument.activeElement) ?? null;
      pointerTarget = e.currentTarget;
      pointerTarget.setPointerCapture(e.pointerId);
      window.addEventListener("blur", handleWindowBlur);
      cacheTrackGeometry(e.clientX, e.clientY);
      if (e.pointerType == "mouse") {
        e.preventDefault();
        focusThumb();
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
    function handleLostPointerCapture(e) {
      if (e.pointerId == activePointerId) {
        e.stopPropagation();
        window.addEventListener("pointermove", handlePointerMove, true);
        window.addEventListener("pointerup", handlePointerUp, true);
        window.addEventListener("pointercancel", handlePointerCancel, true);
      }
    }
    function handleWebTouchStart(e) {
      e.stopPropagation();
    }
    function handleWebTouchMove(e) {
      e.stopPropagation();
    }
    function handleWebTouchEnd(e) {
      e.stopPropagation();
    }
    function handleWebTouchCancel(e) {
      e.stopPropagation();
    }
    const sliderKeys = ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "Home", "End", "PageUp", "PageDown"];
    const pressedSliderKeys = /* @__PURE__ */ new Set();
    function handleThumbBlur() {
      pressedSliderKeys.clear();
      if (activePointerId == -1)
        resetInteractionState();
    }
    function handleWindowBlur() {
      pressedSliderKeys.clear();
      resetInteractionState();
    }
    function getKeyboardDecimalPlaces(value) {
      const parts = value.toString().split("e");
      const fraction = parts[0].split(".")[1] ?? "";
      return Math.max(0, fraction.length - Number(parts[1] ?? "0"));
    }
    function ownsKeyboardEvent(e) {
      const element = thumbRef.value;
      return !props2.disabled && element != null && e.target === element && e.currentTarget === element && element.ownerDocument.activeElement === element && !e.defaultPrevented && !e.isComposing && !e.altKey && !e.ctrlKey && !e.metaKey && sliderKeys.includes(e.key);
    }
    function handleKeyUp(e) {
      const handled = pressedSliderKeys.delete(e.key);
      const element = thumbRef.value;
      if (handled && element != null && e.target === element && e.currentTarget === element)
        e.stopPropagation();
    }
    function handleKeyDown(e) {
      if (!ownsKeyboardEvent(e))
        return;
      pressedSliderKeys.add(e.key);
      e.preventDefault();
      e.stopPropagation();
      if (isDragging.value || !Number.isFinite(props2.step) || props2.step <= 0)
        return;
      const min = Number.isFinite(props2.min) ? props2.min : 0;
      let newValue = currentValue.value;
      if (e.key == "ArrowLeft" || e.key == "ArrowDown") {
        newValue -= props2.step;
      } else if (e.key == "ArrowRight" || e.key == "ArrowUp") {
        newValue += props2.step;
      } else if (e.key == "PageUp") {
        newValue += props2.step * 10;
      } else if (e.key == "PageDown") {
        newValue -= props2.step * 10;
      } else if (e.key == "Home") {
        newValue = min;
      } else if (e.key == "End") {
        newValue = effectiveMax.value;
      }
      newValue = min + Math.round((newValue - min) / props2.step) * props2.step;
      const precision = Math.min(100, Math.max(getKeyboardDecimalPlaces(min), getKeyboardDecimalPlaces(props2.step)));
      newValue = parseFloat(newValue.toFixed(precision));
      newValue = Math.max(min, Math.min(newValue, effectiveMax.value));
      if (newValue === currentValue.value)
        return;
      const value = updateModelValue(newValue);
      emit2("change", new UniSliderChangeEvent(value));
    }
    renderVisuals(currentValue.value);
    Vue.watch(() => props2.modelValue, (value) => {
      lastModelValue = value ?? props2.value;
    });
    Vue.watch(() => props2.value, (value) => {
      lastValueModel = value;
    });
    Vue.watch(propValue, (newValue) => {
      if (isDragging.value) {
        hasPendingValue = true;
        return;
      }
      hasPendingValue = false;
      renderVisuals(newValue);
    });
    Vue.watch(isDragging, (dragging) => {
      if (!dragging && hasPendingValue) {
        hasPendingValue = false;
        renderVisuals(propValue.value);
      }
    });
    __expose({
      renderVisuals,
      getCurrentValue: () => currentValue.value
    });
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t1$3();
    const n5 = Vue.child(n0);
    const n2 = Vue.child(n5);
    const n1 = Vue.child(n2);
    const n4 = Vue.next(n2);
    const n3 = Vue.child(n4);
    Vue.initUniElement(n0, _uniSliderElement);
    _setTemplateRef(n1, fillRef, null, "fillRef");
    _setTemplateRef(n2, backgroundRef, null, "backgroundRef");
    Vue.on(n3, "keydown", handleKeyDown);
    Vue.on(n3, "keyup", handleKeyUp);
    Vue.on(n3, "blur", handleThumbBlur);
    Vue.on(n3, "click", handleThumbClick);
    _setTemplateRef(n3, thumbRef, null, "thumbRef");
    _setTemplateRef(n4, handleRef, null, "handleRef");
    Vue.on(n5, "pointerdown", handlePointerDown);
    Vue.on(n5, "pointermove", handlePointerMove);
    Vue.on(n5, "pointerup", handlePointerUp);
    Vue.on(n5, "pointercancel", handlePointerCancel);
    Vue.on(n5, "lostpointercapture", handleLostPointerCapture);
    Vue.on(n5, "touchstart", handleWebTouchStart);
    Vue.on(n5, "touchmove", handleWebTouchMove);
    Vue.on(n5, "touchend", handleWebTouchEnd);
    Vue.on(n5, "touchcancel", handleWebTouchCancel);
    _setTemplateRef(n5, containerRef, null, "containerRef");
    Vue.renderEffect(() => {
      const _props = props2;
      const _thumbTranslateX = Vue.unref(thumbTranslateX);
      const _props_disabled = _props.disabled;
      Vue.setClass(n5, _props_disabled ? "uni-slider-track uni-slider-track-disabled" : "uni-slider-track", false, true);
      Vue.setClass(n2, ["uni-slider-track-bg", _props.trackClass]);
      Vue.setClass(n1, ["uni-slider-track-fill", [_props_disabled ? "uni-slider-track-fill-disabled" : "", _props.trackActiveClass]]);
      Vue.setStyle(n1, { transform: `scaleX(${Vue.unref(trackActiveScaleX)})` });
      Vue.setStyle(n4, ["overflow: visible; align-self: flex-start;z-index: 2;", { width: "100%", transform: `translateX(${_thumbTranslateX}%)` }]);
      Vue.setProp(n3, "tabindex", _props_disabled ? -1 : 0);
      Vue.setAttr(n3, "aria-disabled", _props_disabled);
      Vue.setAttr(n3, "aria-valuenow", Vue.unref(currentValue));
      Vue.setAttr(n3, "aria-valuemin", Number.isFinite(_props.min) ? _props.min : 0);
      Vue.setAttr(n3, "aria-valuemax", Vue.unref(effectiveMax));
      Vue.setClass(n3, ["uni-slider-handle", _props.thumbClass]);
      Vue.setStyle(n3, { transform: `translateX(-${_thumbTranslateX}%)` });
    });
    Vue.setInsertionState(n0, 1);
    Vue.createIf(() => props2.showValue, () => {
      const n8 = t0$6();
      const x8 = Vue.txt(n8);
      _setTemplateRef(n8, showValueRef, null, "showValueRef");
      Vue.renderEffect(() => {
        Vue.setClass(n8, ["uni-slider-value", props2.valueClass]);
        Vue.setText(x8, Vue.normalizeUniText(Vue.toDisplayString(Vue.unref(currentValue))));
      });
      return n8;
    });
    return n0;
  }
});
const t0$5 = Vue.template('<div uni-sticky-header uni-view class=uni-sticky-header style="position: sticky; top: 0; width: 100%; z-index: 1">', 1);
const _uniStickyHeaderElement = { value: "STICKY-HEADER" };
const _sfc_main$5 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "sticky-header",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniStickyHeaderElement, "sticky-header")
    }
  },
  __name: "sticky-header",
  setup(__props) {
    const element = Vue.ref(null);
    const { section, updateHeaderSize } = Vue.inject("__uni_recycle_section");
    new UniResizeObserver((entries2) => {
      if (element.value && element.value.isConnected) {
        updateHeaderSize(getObservedBorderBoxHeight(entries2[entries2.length - 1]));
      }
    });
    const n0 = t0$5();
    Vue.initUniElement(n0, _uniStickyHeaderElement);
    Vue.setInsertionState(n0);
    Vue.createSlot();
    Vue.setStaticTemplateRef(n0, element, "element");
    return n0;
  }
});
const t0$4 = Vue.template('<div uni-sticky-section uni-view class=uni-sticky-section style="position: relative; overflow: visible"><!><div uni-view style="width: 1px; flex-shrink: 0;">', 1);
const _uniStickySectionElement = { value: "STICKY-SECTION" };
const _sfc_main$4 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "sticky-section",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniStickySectionElement, "sticky-section")
    }
  },
  __name: "sticky-section",
  props: {
    preload: { type: Boolean, default: false }
  },
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const instance = Vue.getCurrentInstance();
    const sectionId = instance.uid;
    const listView = Vue.inject("__uni_recycle_list");
    const element = Vue.ref(null);
    const placeholderElement = Vue.ref(null);
    const renderRange = Vue.ref([0, 0]);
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
    Vue.provide("__uni_recycle_view_instance", instance);
    Vue.provide("__uni_recycle_section_id", sectionId);
    Vue.provide("__uni_recycle_section", { section, updateHeaderSize });
    Vue.provide("__uni_recycle_container", {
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
    Vue.watch(
      () => props2.preload,
      () => listView.queueLayout()
    );
    __expose({ renderRange, updateList, updateListIds, updateRenderInfo });
    const n0 = t0$4();
    const n3 = Vue.child(n0);
    const n2 = Vue.next(n3);
    Vue.initUniElement(n0, _uniStickySectionElement);
    Vue.setInsertionState(n0, n3);
    Vue.createSlot();
    Vue.setStaticTemplateRef(n2, placeholderElement, "placeholderElement");
    Vue.setStaticTemplateRef(n0, element, "element");
    return n0;
  }
});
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
  static get __uniElement() {
    return {};
  }
}
const t0$3 = Vue.template("<div uni-view tabindex=0>");
const t1$2 = Vue.template("<div uni-swiper uni-view class=uni-swiper-wrapper><div uni-view></div><div uni-view>", 1);
const _uniSwiperElement = { value: "SWIPER" };
const DIRECTION_LOCK_THRESHOLD = 5;
const _sfc_main$3 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "swiper",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniSwiperElement, "swiper")
    },
    externalClasses: ["indicator-class", "indicator-active-class"]
  },
  __name: "swiper",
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
  setup(__props, { emit: __emit }) {
    const props2 = __props;
    const emit2 = __emit;
    const wrapper = Vue.ref(null);
    const currentIndex = Vue.ref(0);
    const sliderCount = Vue.ref(0);
    const animating = Vue.ref(false);
    const autoPlayTimer = Vue.ref(0);
    Vue.getCurrentInstance();
    let translate_value = 0;
    let touchStartX = 0, touchStartY = 0, touchStartTime = 0, dragging = false, touchMoving = false, activeTouchId = -1, touchStartTranslate = 0, gestureStartTranslate = 0, prevMargin = parsePxRpx(props2.previousMargin), nextMargin = parsePxRpx(props2.nextMargin), sliderItemSize = 0, firstSliderPosition = "start", lastSliderPosition = "end", maxTranslate = 0, minTranslate = 0, animationFrameId = 0, animationStartTranslate = 0, animationTargetTranslate = 0, lastAnimationTranslate = 0, animationStartTime = 0, animationSource = "", sequenceStartTranslate = 0, touchDirectionLocked = false, touchDirection = "", touchInterruptedAnimation = false;
    const slots = Vue.useSlots();
    const hasCustomIndicator = Vue.computed(() => {
      return slots["indicator"] != null;
    });
    Vue.computed(() => {
      return (prevMargin > 0 || nextMargin > 0) && sliderCount.value > 2;
    });
    const mergeStyle = (isActive) => {
      let style = props2.indicatorStyle;
      if (isActive && props2.indicatorActiveStyle.length > 0) {
        style = style.length > 0 ? style + "; " + props2.indicatorActiveStyle : props2.indicatorActiveStyle;
      }
      return style;
    };
    function findTouchByIdentifier(touches, identifier) {
      for (let i = 0; i < touches.length; i++) {
        const touch = touches[i];
        if (touch.identifier == identifier) {
          return touch;
        }
      }
      return null;
    }
    function getStartTouch(e) {
      if (e.changedTouches.length > 0) {
        return e.changedTouches[0];
      }
      if (e.touches.length > 0) {
        return e.touches[0];
      }
      return null;
    }
    function getActiveTouch(e) {
      if (activeTouchId < 0) {
        return null;
      }
      let touch = findTouchByIdentifier(e.changedTouches, activeTouchId);
      if (touch != null) {
        return touch;
      }
      return findTouchByIdentifier(e.touches, activeTouchId);
    }
    function handoffActiveTouch(touch) {
      activeTouchId = touch.id;
      touchStartX = touch.pageX;
      touchStartY = touch.pageY;
      touchStartTranslate = translate_value;
    }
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
        dispatchTransitionEvent(animationTargetTranslate - sequenceStartTranslate);
        emit2("animationfinish", new UniSwiperAnimationFinishEvent(currentIndex.value, animationSource, getItemIdByIndex(currentIndex.value)));
        animating.value = false;
        stopAnimationFrame();
        resetSlidersPosition();
        Vue.nextTick(() => {
        });
        sequenceStartTranslate = translate_value;
        animationSource = "";
        return;
      }
      const easedProgress = getEasingProgress(timeProgress);
      const currentAnimationTranslate = animationStartTranslate + (animationTargetTranslate - animationStartTranslate) * easedProgress;
      translate_value = currentAnimationTranslate;
      lastAnimationTranslate = currentAnimationTranslate;
      const totalTranslateChange = currentAnimationTranslate - sequenceStartTranslate;
      dispatchTransitionEvent(totalTranslateChange);
      animationFrameId = requestAnimationFrame(animateSlide);
    }
    function isStartToEndSlide(targetIndex, direction) {
      return currentIndex.value == 0 && targetIndex == sliderCount.value - 1 && direction == -1;
    }
    function isEndToStartSlide(targetIndex, direction) {
      return currentIndex.value == sliderCount.value - 1 && targetIndex == 0 && direction == 1;
    }
    function isSupportCircular() {
      return props2.circular && (sliderCount.value > 2 || sliderCount.value == 2 && prevMargin == 0 && nextMargin == 0);
    }
    let resetSlidersPosition = () => {
    };
    function adjustSliderPosition(targetIndex, direction) {
      if (!isSupportCircular())
        return;
      return;
    }
    resetSlidersPosition = () => {
      return;
    };
    function getItemIdByIndex(index2) {
      return null;
    }
    function slideTo(targetIndex, source, direction) {
      if (targetIndex < 0 || targetIndex >= sliderCount.value)
        return;
      if (animating.value || dragging) {
        animating.value = false;
        stopAnimationFrame();
        dragging = false;
        touchMoving = false;
        touchDirectionLocked = false;
        touchDirection = "";
        touchInterruptedAnimation = false;
        if (isSupportCircular()) {
          firstSliderPosition = "start";
          lastSliderPosition = "end";
        }
        translate_value = getInterruptedTranslate();
      }
      stopAnimationFrame();
      const oldTranslate = translate_value;
      adjustSliderPosition();
      const translateDelta = translate_value - oldTranslate;
      sequenceStartTranslate += translateDelta;
      animationStartTranslate = translate_value;
      lastAnimationTranslate = animationStartTranslate;
      animationStartTime = Date.now();
      animationSource = source;
      if (props2.circular && isStartToEndSlide(targetIndex, direction)) {
        animationTargetTranslate = 1 * sliderItemSize;
      } else if (props2.circular && isEndToStartSlide(targetIndex, direction)) {
        animationTargetTranslate = sliderCount.value * sliderItemSize * -1;
      } else {
        animationTargetTranslate = targetIndex * sliderItemSize * -1;
      }
      if (targetIndex != currentIndex.value) {
        currentIndex.value = targetIndex;
        emit2("change", new UniSwiperChangeEvent(targetIndex, source, getItemIdByIndex()));
      }
      animating.value = true;
      animationFrameId = requestAnimationFrame(animateSlide);
    }
    function startAutoPlay() {
      if (!props2.autoplay || sliderCount.value <= 1)
        return;
      stopAutoPlay();
      autoPlayTimer.value = setInterval(() => {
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
    const handleIndicatorClick = (index2) => {
      const direction = getSlideDirection(index2);
      slideTo(index2, "click", direction);
    };
    function getTouchMoveMaxTranslate() {
      if (isSupportCircular() && lastSliderPosition == "start") {
        return sliderItemSize;
      }
      return maxTranslate;
    }
    function getTouchMoveMinTranslate() {
      if (isSupportCircular() && firstSliderPosition == "end") {
        return -(sliderCount.value * sliderItemSize);
      }
      return minTranslate;
    }
    function fixIndex(index2) {
      if (index2 < 0) {
        return props2.circular ? sliderCount.value - 1 : 0;
      } else if (index2 >= sliderCount.value) {
        return props2.circular ? 0 : sliderCount.value - 1;
      }
      return index2;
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
    const handleSwipeStart = (startTouch) => {
      stopAutoPlay();
      const wasAnimating = animating.value;
      touchInterruptedAnimation = wasAnimating;
      if (animating.value) {
        animating.value = false;
        stopAnimationFrame();
        if (isSupportCircular()) {
          firstSliderPosition = "start";
          lastSliderPosition = "end";
        }
        translate_value = getInterruptedTranslate();
      }
      const oldTranslate = translate_value;
      resetSlidersPosition();
      const translateDelta = translate_value - oldTranslate;
      handoffActiveTouch(startTouch);
      touchStartTime = Date.now();
      gestureStartTranslate = translate_value;
      dragging = true;
      touchMoving = false;
      touchDirectionLocked = false;
      touchDirection = "";
      if (!wasAnimating) {
        sequenceStartTranslate = translate_value;
        startTouch.pageX;
        startTouch.pageY;
      } else {
        sequenceStartTranslate += translateDelta;
      }
    };
    const onTouchStart = (e) => {
      if (props2.disableTouch)
        return;
      e.stopPropagation();
      const startTouch = getStartTouch(e);
      if (startTouch == null)
        return;
      if (dragging && activeTouchId >= 0 && findTouchByIdentifier(e.touches, activeTouchId) != null) {
        return;
      }
      handleSwipeStart({
        id: startTouch.identifier,
        pageX: startTouch.pageX,
        pageY: startTouch.pageY
      });
    };
    const handleSwipeMove = (e, t) => {
      touchMoving = true;
      const dx = t.pageX - touchStartX;
      const dy = t.pageY - touchStartY;
      const delta = props2.vertical ? dy : dx;
      const currentTranslate = touchStartTranslate + delta;
      const overallDelta = currentTranslate - touchStartTranslate;
      const overallDirection = overallDelta > 0 ? -1 : 1;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (!touchDirectionLocked) {
        const totalDistance = Math.sqrt(dx * dx + dy * dy);
        if (totalDistance >= DIRECTION_LOCK_THRESHOLD) {
          const angle = Math.atan2(absDy, absDx) * 180 / Math.PI;
          if (!props2.vertical) {
            if (angle < 30) {
              touchDirection = "horizontal";
            } else if (angle > 45) {
              touchDirection = "vertical";
            } else {
              touchDirection = "vertical";
            }
          } else {
            if (angle > 60) {
              touchDirection = "vertical";
            } else if (angle < 45) {
              touchDirection = "horizontal";
            } else {
              touchDirection = "horizontal";
            }
          }
          touchDirectionLocked = true;
        }
      }
      if (touchDirectionLocked) {
        if (!props2.vertical) {
          if (touchDirection === "horizontal") {
            e.preventDefault();
          } else {
            return;
          }
        } else {
          if (touchDirection === "vertical") {
            const canSwipe = isSupportCircular() || delta > 0 && currentIndex.value > 0 || delta < 0 && currentIndex.value < sliderCount.value - 1;
            if (!canSwipe) {
              return;
            }
          } else {
            return;
          }
        }
      } else {
        return;
      }
      if (isSupportCircular()) {
        const visualIndex = Math.round(-touchStartTranslate / sliderItemSize);
        fixIndex(visualIndex + overallDirection);
        adjustSliderPosition();
      }
      const touchMoveMaxTranslate = getTouchMoveMaxTranslate();
      const touchMoveMinTranslate = getTouchMoveMinTranslate();
      const atBoundary = !props2.circular && props2.disableBounce && sliderCount.value > 0 && (currentTranslate > maxTranslate && delta > 0 || currentTranslate < minTranslate && delta < 0);
      if (!atBoundary) {
        e.preventDefault();
      }
      if (delta != 0) {
        const totalTranslateChange = currentTranslate - sequenceStartTranslate;
        dispatchTransitionEvent(totalTranslateChange);
      }
      if (props2.disableBounce) {
        if (currentTranslate > touchMoveMaxTranslate) {
          translate_value = touchMoveMaxTranslate;
          return;
        }
        if (currentTranslate < touchMoveMinTranslate) {
          translate_value = touchMoveMinTranslate;
          return;
        }
      } else {
        if (currentTranslate > touchMoveMaxTranslate) {
          const overScroll = currentTranslate - touchMoveMaxTranslate;
          translate_value = touchMoveMaxTranslate + overScroll * 0.3;
          return;
        }
        if (currentTranslate < touchMoveMinTranslate) {
          const overScroll = currentTranslate - touchMoveMinTranslate;
          translate_value = touchMoveMinTranslate + overScroll * 0.3;
          return;
        }
      }
      translate_value = currentTranslate;
    };
    const onTouchMove = (e) => {
      if (props2.disableTouch)
        return;
      e.stopPropagation();
      if (!dragging)
        return;
      const t = getActiveTouch(e);
      if (t == null)
        return;
      handleSwipeMove(e, {
        id: t.identifier,
        pageX: t.pageX,
        pageY: t.pageY
      });
    };
    const handleSwipeEnd = (remaining) => {
      if (remaining != null) {
        handoffActiveTouch(remaining);
        return;
      }
      dragging = false;
      activeTouchId = -1;
      if (!touchMoving) {
        if (touchInterruptedAnimation) {
          slideTo(currentIndex.value, "touch", 0);
        }
        touchMoving = false;
        startAutoPlay();
        return;
      }
      touchMoving = false;
      if (!touchDirectionLocked) {
        if (touchInterruptedAnimation) {
          slideTo(currentIndex.value, "touch", 0);
        }
        startAutoPlay();
        return;
      }
      const isDirectionMatched = !props2.vertical && touchDirection === "horizontal" || props2.vertical && touchDirection === "vertical";
      if (!isDirectionMatched) {
        if (touchInterruptedAnimation) {
          slideTo(currentIndex.value, "touch", 0);
        }
        startAutoPlay();
        return;
      }
      const dt = Date.now() - touchStartTime;
      const totalDelta = translate_value - gestureStartTranslate;
      const abs = Math.abs(totalDelta);
      const source = "touch";
      const direction = totalDelta < 0 ? 1 : totalDelta > 0 ? -1 : 0;
      const shouldChange = dt < 300 && abs > 30 || abs > 100;
      if (!shouldChange) {
        slideTo(currentIndex.value, source, direction);
        return;
      }
      let nextIndex = currentIndex.value;
      if (isSupportCircular()) {
        if (totalDelta > 0) {
          nextIndex = (currentIndex.value - 1 + sliderCount.value) % sliderCount.value;
        } else if (totalDelta < 0) {
          nextIndex = (currentIndex.value + 1) % sliderCount.value;
        }
      } else {
        if (!props2.disableBounce && (translate_value > maxTranslate || translate_value < minTranslate)) {
          if (translate_value > maxTranslate) {
            nextIndex = 0;
          } else if (translate_value < minTranslate) {
            nextIndex = sliderCount.value - 1;
          }
        } else {
          if (totalDelta > 0 && currentIndex.value > 0) {
            nextIndex = currentIndex.value - 1;
          } else if (totalDelta < 0 && currentIndex.value < sliderCount.value - 1) {
            nextIndex = currentIndex.value + 1;
          }
        }
      }
      slideTo(nextIndex, source, direction);
      startAutoPlay();
    };
    const onTouchEnd = (e) => {
      if (props2.disableTouch)
        return;
      e.stopPropagation();
      if (!dragging)
        return;
      const activeChangedTouch = activeTouchId >= 0 ? findTouchByIdentifier(e.changedTouches, activeTouchId) : null;
      if (activeChangedTouch == null) {
        return;
      }
      let remaining = null;
      if (e.touches.length > 0) {
        const touch = e.touches[0];
        remaining = {
          id: touch.identifier,
          pageX: touch.pageX,
          pageY: touch.pageY
        };
      }
      handleSwipeEnd(remaining);
    };
    const activePointers = /* @__PURE__ */ new Map();
    let capturedPointerId = -1;
    let capturedPointerTarget = null;
    let pointerListenersActive = false;
    function onWindowPointerMove(e) {
      onPointerMove(e);
    }
    function onWindowPointerUp(e) {
      onPointerUp(e);
    }
    function startPointerListeners() {
      if (pointerListenersActive)
        return;
      pointerListenersActive = true;
      window.addEventListener("pointermove", onWindowPointerMove);
      window.addEventListener("pointerup", onWindowPointerUp);
      window.addEventListener("pointercancel", onWindowPointerUp);
    }
    function stopPointerListeners() {
      if (!pointerListenersActive)
        return;
      pointerListenersActive = false;
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", onWindowPointerUp);
      window.removeEventListener("pointercancel", onWindowPointerUp);
    }
    function capturePointer(pointerId) {
      const target = wrapper.value;
      if (target != null && typeof target.setPointerCapture === "function") {
        try {
          target.setPointerCapture(pointerId);
          capturedPointerId = pointerId;
          capturedPointerTarget = target;
        } catch (err) {
        }
      }
    }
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
    const onIndicatorKeydown = (e) => {
      let targetIndex = -1;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        targetIndex = currentIndex.value - 1;
        if (targetIndex < 0 && props2.circular) {
          targetIndex = sliderCount.value - 1;
        }
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        targetIndex = currentIndex.value + 1;
        if (targetIndex >= sliderCount.value && props2.circular) {
          targetIndex = 0;
        }
      } else {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (targetIndex < 0 || targetIndex >= sliderCount.value || targetIndex == currentIndex.value)
        return;
      const direction = getSlideDirection(targetIndex);
      slideTo(targetIndex, "keyboard", direction);
    };
    const stopPointerEvent = (e) => {
      e.stopPropagation();
    };
    const stopPointerMoveEvent = (e) => {
      e.stopPropagation();
      e.preventDefault();
    };
    const onPointerDown = (e) => {
      if (props2.disableTouch)
        return;
      if (e.pointerType === "touch")
        return;
      if (e.pointerType === "mouse" && e.button !== 0)
        return;
      e.stopPropagation();
      const point = {
        id: e.pointerId,
        pageX: e.pageX,
        pageY: e.pageY
      };
      activePointers.set(e.pointerId, point);
      startPointerListeners();
      if (dragging && activeTouchId >= 0 && activePointers.has(activeTouchId)) {
        return;
      }
      handleSwipeStart(point);
    };
    const onPointerMove = (e) => {
      if (props2.disableTouch)
        return;
      if (e.pointerType === "touch")
        return;
      e.stopPropagation();
      const point = activePointers.get(e.pointerId);
      if (point != null) {
        point.pageX = e.pageX;
        point.pageY = e.pageY;
      }
      if (!dragging || e.pointerId !== activeTouchId)
        return;
      handleSwipeMove(e, {
        id: e.pointerId,
        pageX: e.pageX,
        pageY: e.pageY
      });
      if (capturedPointerId < 0 && touchDirectionLocked) {
        const activeDirection = props2.vertical ? "vertical" : "horizontal";
        if (touchDirection === activeDirection) {
          capturePointer(e.pointerId);
        }
      }
    };
    const onPointerUp = (e) => {
      if (props2.disableTouch)
        return;
      if (e.pointerType === "touch")
        return;
      e.stopPropagation();
      if (capturedPointerId === e.pointerId)
        releaseCapturedPointer();
      activePointers.delete(e.pointerId);
      if (activePointers.size === 0)
        stopPointerListeners();
      if (!dragging)
        return;
      if (activeTouchId < 0 || e.pointerId !== activeTouchId)
        return;
      let remaining = null;
      for (const point of activePointers.values()) {
        remaining = point;
        break;
      }
      handleSwipeEnd(remaining);
    };
    const handleSwiperItemMounted = () => {
      Vue.nextTick(() => {
      });
    };
    const handleSwiperItemUnMounted = () => {
      Vue.nextTick(() => {
      });
    };
    Vue.provide("handleSwiperItemMounted", handleSwiperItemMounted);
    Vue.provide("handleSwiperItemUnMounted", handleSwiperItemUnMounted);
    Vue.provide("autoHeight", props2.autoHeight);
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t1$2();
    const n2 = Vue.child(n0);
    const n9 = Vue.next(n2);
    Vue.initUniElement(n0, _uniSwiperElement);
    Vue.renderEffect(() => Vue.setClass(n2, __props.vertical ? "uni-swiper-container uni-swiper-container_vertical" : "uni-swiper-container uni-swiper-container_horizontal", false, true));
    Vue.setInsertionState(n2);
    Vue.createSlot();
    Vue.renderEffect(() => Vue.setClass(n9, __props.vertical ? "uni-swiper-indicator uni-swiper-indicator_vertical" : "uni-swiper-indicator uni-swiper-indicator_horizontal", false, true));
    Vue.setInsertionState(n9);
    Vue.createSlot("indicator");
    Vue.setInsertionState(n9, 1);
    Vue.createIf(() => __props.indicatorDots && !Vue.unref(hasCustomIndicator), () => {
      const n6 = Vue.createFor(
        () => Vue.unref(sliderCount),
        (_for_item0) => {
          const n8 = t0$3();
          Vue.on(n8, "touchstart", (e) => {
            e.stopPropagation();
          });
          Vue.on(n8, "touchmove", (e) => {
            e.stopPropagation();
            e.preventDefault();
          });
          Vue.on(n8, "touchend", (e) => {
            e.stopPropagation();
          });
          Vue.on(n8, "touchcancel", (e) => {
            e.stopPropagation();
          });
          Vue.on(n8, "pointerdown", stopPointerEvent);
          Vue.on(n8, "pointermove", stopPointerMoveEvent);
          Vue.on(n8, "pointerup", stopPointerEvent);
          Vue.on(n8, "pointercancel", stopPointerEvent);
          Vue.on(n8, "keydown", onIndicatorKeydown);
          Vue.on(n8, "click", () => handleIndicatorClick(_for_item0.value - 1));
          Vue.renderEffect(() => {
            const _currentIndex = Vue.unref(currentIndex);
            const _i = _for_item0.value;
            Vue.setClass(n8, ["uni-swiper-indicator-item", [
              __props.indicatorClass,
              { active: _currentIndex == _i - 1 },
              { [__props.indicatorActiveClass]: _currentIndex == _i - 1 }
            ]]);
            Vue.setStyle(n8, mergeStyle(_currentIndex == _i - 1));
          });
          return n8;
        },
        (i) => i,
        8
        /* IS_SINGLE_NODE */
      );
      return n6;
    });
    Vue.on(n0, "touchstart", onTouchStart);
    Vue.on(n0, "touchmove", onTouchMove);
    Vue.on(n0, "touchend", onTouchEnd);
    Vue.on(n0, "touchcancel", onTouchEnd);
    Vue.on(n0, "pointerdown", onPointerDown);
    _setTemplateRef(n0, wrapper, null, "wrapper");
    return n0;
  }
});
class UniSwiperItemElement extends UniViewElement {
  constructor() {
    super(...arguments);
    this.itemId = null;
  }
  static get __uniElement() {
    return { init() {
      Object.defineProperty(this, "itemId", { value: null, writable: true, enumerable: true, configurable: true });
    } };
  }
}
const t0$2 = Vue.template("<div uni-view class=uni-swiper-item-content>");
const t1$1 = Vue.template('<div uni-swiper-item uni-view class=uni-swiper-item style="position: absolute; visibility: hidden;">', 1);
const _uniSwiperItemElement = { value: "SWIPER-ITEM" };
const _sfc_main$2 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "swiper-item",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniSwiperItemElement, "swiper-item")
    }
  },
  __name: "swiper-item",
  props: {
    itemId: { default: null, type: String }
  },
  setup(__props) {
    const swiperItem = Vue.ref(null);
    const autoHeight = Vue.inject("autoHeight", false);
    Vue.inject("handleSwiperItemMounted");
    Vue.inject("handleSwiperItemUnMounted");
    const _setTemplateRef = Vue.createTemplateRefSetter();
    const n0 = t1$1();
    Vue.initUniElement(n0, _uniSwiperItemElement);
    Vue.setInsertionState(n0);
    Vue.createIf(
      () => Vue.unref(autoHeight) ? 0 : 1,
      (_i) => {
        if (_i === 0) {
          const n4 = t0$2();
          Vue.setInsertionState(n4);
          Vue.createSlot();
          return n4;
        }
        const n6 = Vue.createSlot();
        return n6;
      },
      10
      /* CHAIN, KEYED_INDEX_0 */
    );
    _setTemplateRef(n0, swiperItem, null, "swiperItem");
    return n0;
  }
});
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
  static get __uniElement() {
    return { vm: true, init() {
      Object.defineProperty(this, "_checked", { value: false, writable: true, enumerable: true, configurable: true });
    } };
  }
}
const t0$1 = Vue.template("<div uni-switch uni-view role=switch><div uni-view>", 1);
const _uniSwitchElement = { value: "SWITCH" };
const _sfc_main$1 = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "switch",
    // @ts-ignore
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniSwitchElement, "switch")
    },
    externalClasses: ["thumb-class", "thumb-active-class", "switch-active-class"]
  },
  __name: "switch",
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
  setup(__props, { expose: __expose, emit: __emit }) {
    var _a;
    const props2 = __props;
    const { handleKeydown, handleKeyup, handleBlur } = createSpaceKeyHandlers(() => props2.disabled);
    const { isLabelHovered, setLabelHovered } = createLabelHoverState();
    const attrs2 = Vue.useAttrs();
    attrs2.id;
    (_a = Vue.getCurrentInstance()) == null ? void 0 : _a.proxy;
    class UniSwitchChangeEvent extends UniCustomEvent$1 {
      constructor(value) {
        super("change", {
          detail: { value }
        });
      }
    }
    const emit2 = __emit;
    Vue.inject(FORM_KEY, null);
    Vue.inject(LABEL_KEY, null);
    const localChecked = Vue.ref(props2.checked);
    const isChecked = Vue.computed(() => props2.modelValue ?? localChecked.value);
    const activeStyle = Vue.computed(() => {
      if (isChecked.value && props2.color) {
        return { "background-color": props2.color };
      }
      return {};
    });
    Vue.ref(false);
    const enableTransition = Vue.ref(false);
    const setChecked = (checked) => {
      if (isChecked.value === checked)
        return;
      if (props2.modelValue == null)
        localChecked.value = checked;
      emit2("update:modelValue", checked);
      emit2("update:checked", checked);
    };
    Vue.watch(() => props2.modelValue, (value, previous) => {
      if (value == null && previous != null)
        localChecked.value = previous;
    }, { flush: "sync" });
    Vue.watch(() => props2.checked, (value) => {
      localChecked.value = value;
    });
    const handleTap = async () => {
      if (props2.disabled) {
        return;
      }
      const controlled = props2.modelValue != null;
      const checked = !isChecked.value;
      setChecked(checked);
      if (controlled)
        await Vue.nextTick();
      emit2("change", new UniSwitchChangeEvent(checked));
    };
    __expose({
      getSwitchChecked: () => {
        return isChecked.value;
      },
      setSwitchChecked: (checked) => {
        setChecked(checked);
      }
    });
    const n0 = t0$1();
    const n1 = Vue.child(n0);
    Vue.initUniElement(n0, _uniSwitchElement);
    Vue.on(n0, "keydown", (e) => Vue.unref(handleKeydown)(e));
    Vue.on(n0, "keyup", (e) => Vue.unref(handleKeyup)(e));
    Vue.on(n0, "blur", (e) => Vue.unref(handleBlur)(e));
    Vue.on(n0, "click", Vue.withModifiers(handleTap, ["stop"]));
    Vue.renderEffect(() => {
      const _classes = Vue.unref(classes);
      const _enableTransition = Vue.unref(enableTransition);
      const _disabled = __props.disabled;
      const _isChecked = Vue.unref(isChecked);
      Vue.setClass(n0, ["uni-switch", _classes(
        [_enableTransition, "transition-enabled"],
        [_disabled, "uni-switch-disabled"],
        [Vue.unref(isLabelHovered), "uni-switch-hover"],
        [_isChecked, "uni-switch-active"],
        [_isChecked, __props.switchActiveClass]
      )]);
      Vue.setStyle(n0, Vue.unref(activeStyle));
      Vue.setProp(n0, "tabindex", _disabled ? -1 : 0);
      Vue.setAttr(n0, "aria-checked", _isChecked);
      Vue.setAttr(n0, "aria-disabled", _disabled);
      Vue.setClass(n1, ["uni-switch-thumb", _classes(
        [_enableTransition, "thumb-transition-enabled"],
        [_isChecked, "uni-switch-active-thumb"],
        [_isChecked, __props.thumbActiveClass, __props.thumbClass]
      )]);
    });
    return n0;
  }
});
const t0 = Vue.template('<div uni-view style="position: relative; overflow-anchor: none"><!><div uni-view style="width: 1px; flex-shrink: 0;">');
const t1 = Vue.template('<div uni-view style="overflow-anchor: none">');
const _uniWaterflowElement = { value: "WATERFLOW" };
const defaultItemSize = 100;
const _sfc_main = /* @__PURE__ */ Vue.defineVaporComponent({
  ...{
    name: "waterflow",
    rootElement: {
      class: /* @__PURE__ */ Vue.initUniElementType(UniWaterflowElement, "waterflow")
    }
  },
  __name: "waterflow",
  props: {
    crossAxisCount: { type: [Number, String], default: 2 },
    mainAxisGap: { type: [Number, String], default: 0 },
    crossAxisGap: { type: [Number, String], default: 0 },
    maxCrossAxisExtent: { type: [Number, String], default: 0 },
    scrollIntoView: { type: String, default: "" }
  },
  setup(__props, { expose: __expose }) {
    const props2 = __props;
    const attrs2 = Vue.useAttrs();
    const realCrossAxisCount = Vue.computed(
      () => parseInt(String(props2.crossAxisCount))
    );
    const realMainAxisGap = Vue.computed(() => parseFloat(String(props2.mainAxisGap)));
    const realCrossAxisGap = Vue.computed(() => parseFloat(String(props2.crossAxisGap)));
    const realMaxCrossAxisExtent = Vue.computed(
      () => parseFloat(String(props2.maxCrossAxisExtent))
    );
    const scrollElement = Vue.ref(null);
    const placeholderElement = Vue.ref(null);
    const renderRange = Vue.ref([0, 0]);
    let list = [];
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
    Vue.provide("__uni_recycle_view_instance", Vue.getCurrentInstance());
    Vue.provide("__uni_recycle_state_map", /* @__PURE__ */ new Map());
    Vue.provide("__uni_recycle_waterflow", {
      itemInstanceMap,
      updateItemSize,
      getItemOffset,
      getItemCrossAxisSize: () => itemCrossAxisSize
    });
    function updateIdKeyMap() {
      if (listIds.length !== list.length)
        return;
      idKeyMap.clear();
      listIds.forEach((id, index2) => {
        if (id && list[index2].key)
          idKeyMap.set(id, list[index2].key);
      });
    }
    function updateList(keys) {
      const oldItems = keyItemMap;
      keyItemMap = /* @__PURE__ */ new Map();
      list = keys.map((key, index2) => {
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
        const item = list[i];
        const column = itemCrossAxisSize + crossGap > 0 ? Math.min(
          layoutCrossAxisCount - 1,
          Math.round(item.offsetX / (itemCrossAxisSize + crossGap))
        ) : 0;
        columns[column] = Math.max(
          columns[column],
          item.offsetY + realItemSize(item) + mainGap
        );
      }
      let maxEnd = start > 0 ? list[start - 1].maxEndOffset : 0;
      for (let i = start; i < list.length; i++) {
        const item = list[i];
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
        list.forEach((item) => {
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
      Vue.nextTick(() => {
        queued = false;
        if (scrollElement.value)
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
          const animation = attrs2["scroll-with-animation"];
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
      let high = list.length;
      while (low < high) {
        const mid = low + high >>> 1;
        if (list[mid].maxEndOffset < min)
          low = mid + 1;
        else
          high = mid;
      }
      const start = low;
      high = list.length;
      while (low < high) {
        const mid = low + high >>> 1;
        if (list[mid].offsetY <= max)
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
    new ResizeObserver((entries2) => {
      const entry = entries2[entries2.length - 1];
      size = entry.contentRect.height;
      if (containerCrossAxisSize !== entry.contentRect.width) {
        containerCrossAxisSize = entry.contentRect.width;
        updateCrossAxisMetrics();
      } else
        queueLayout();
    });
    Vue.watch(
      [
        realCrossAxisCount,
        realMainAxisGap,
        realCrossAxisGap,
        realMaxCrossAxisExtent
      ],
      updateCrossAxisMetrics
    );
    Vue.watch(
      () => props2.scrollIntoView,
      (id) => {
        pendingScrollId = id;
        scrollingToItemKey = void 0;
        queueLayout();
      }
    );
    __expose({ renderRange, updateList, updateListIds, updateRenderInfo });
    const n8 = Vue.withComponentId("2edab972", () => Vue.createComponent(
      __syscom_0,
      {
        onScroll,
        onScrollend: onScrollEnd
      },
      {
        "refresher": Vue.markNonStableSlot((_slotProps, _uniTextMode) => {
          const n4 = Vue.createSlot("refresher", null, null, 4 | (_uniTextMode ? 256 : 0));
          return n4;
        }),
        "default": () => {
          const n3 = t0();
          const n2 = Vue.child(n3);
          const n1 = Vue.next(n2);
          Vue.setInsertionState(n3, n2);
          Vue.createSlot();
          const n7 = t1();
          Vue.setStaticTemplateRef(n1, placeholderElement, "placeholderElement");
          Vue.setInsertionState(n7);
          Vue.createSlot("load-more");
          return [n3, n7];
        }
      },
      1
      /* SINGLE_ROOT */
    ));
    Vue.setStaticTemplateRef(n8, scrollElement, "scrollElement");
    const _uniWaterflowRoot = Vue.getBlockFirstNode(n8);
    if (_uniWaterflowRoot && _uniWaterflowRoot.nodeType === 1) {
      _uniWaterflowRoot.setAttribute("uni-waterflow", "");
      Vue.initUniElement(_uniWaterflowRoot, _uniWaterflowElement);
    }
    return n8;
  }
});
const _t0$5 = Vue.template("<div> <div class=uni-video-toast-draw></div>");
const _t1$1 = Vue.template('<div><video></video><div><div></div><div class=uni-video-current-time> </div><div><div></div></div><div class=uni-video-duration> </div><div></div><div></div></div><div style="z-index: 0;" class=uni-video-danmu></div> <!><div><span class=uni-video-toast-title-current-time> </span> </div><div class=uni-video-slots> ', 1);
const _t2 = Vue.template("<div class=uni-video-cover>", 1);
const _t3 = Vue.template('<div class="uni-video-cover-play-button uni-video-icon">', 1);
const _t4 = Vue.template('<span class="uni-video-icon uni-video-toast-icon">', 1);
function formatTime(val) {
  val = val > 0 && val < Infinity ? val : 0;
  const h = Math.floor(val / 3600);
  const m = Math.floor(val % 3600 / 60);
  const s = Math.floor(val % 3600 % 60);
  const hStr = (h < 10 ? "0" : "") + h;
  const mStr = (m < 10 ? "0" : "") + m;
  const sStr = (s < 10 ? "0" : "") + s;
  let str = mStr + ":" + sStr;
  if (hStr !== "00") {
    str = hStr + ":" + str;
  }
  return str;
}
function useGesture(props2, videoState, videoRef, fullscreenState) {
  const state = Vue.reactive({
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
  const state = Vue.reactive({
    fullscreen: false
  });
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
  return {
    state,
    onFullscreenChange,
    emitFullscreenChange,
    toggleFullscreen,
    requestFullScreen,
    exitFullScreen
  };
}
function useVideo(props2, attrs2, trigger) {
  const videoRef = Vue.ref(null);
  const src = Vue.computed(() => getRealPath(props2.src));
  const muted = Vue.computed(() => props2.muted === "true" || props2.muted === true);
  const state = Vue.reactive({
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
  Vue.watch(() => src.value, () => {
    state.playing = false;
    state.currentTime = 0;
  });
  Vue.watch(() => state.buffered, (buffered) => {
    trigger("progress", {}, {
      buffered
    });
  });
  Vue.watch(() => muted.value, (muted2) => {
    const video = videoRef.value;
    video.muted = muted2;
  });
  Vue.watch([() => state.duration, () => props2.duration], () => {
    let _duration = Number(props2.duration);
    isNaN(_duration) && (_duration = 0);
    state.currentDuration = _duration > 0 ? _duration : state.duration;
  });
  function onDurationChange({
    target
  }) {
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
  const progressRef = Vue.ref(null);
  const ballRef = Vue.ref(null);
  const centerPlayBtnShow = Vue.computed(() => props2.showCenterPlayBtn && !videoState.start);
  const controlsVisible = Vue.ref(true);
  const controlsShow = Vue.computed(() => !centerPlayBtnShow.value && props2.controls && controlsVisible.value);
  const state = Vue.reactive({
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
  Vue.watch(() => state.controlsShow && videoState.playing && !state.controlsTouching, (val) => {
    if (val) {
      autoHideStart();
    } else {
      autoHideEnd();
    }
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
  const danmuRef = Vue.ref(null);
  const state = Vue.reactive({
    enable: Boolean(props2.enableDanmu)
  });
  let danmuIndex = {
    time: 0,
    index: -1
  };
  const danmuList = shared.isArray(props2.danmuList) ? JSON.parse(JSON.stringify(props2.danmuList)) : [];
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
  useContextInfo();
  useSubscribe();
}
function useProgressing(videoState, gestureState, controlsState, autoHideEnd, autoHideStart) {
  const progressing = Vue.computed(() => gestureState.gestureType === "progress" || controlsState.touching && controlsState.seeking);
  Vue.watch(progressing, (val) => {
    videoState.pauseUpdatingCurrentTime = val;
    controlsState.controlsTouching = val;
    if (gestureState.gestureType === "progress" && val) {
      controlsState.controlsVisible = val;
    }
  });
  Vue.watch([() => videoState.currentTime, () => videoState.currentDuration], () => {
    if (videoState.currentDuration > 0) {
      videoState.progress = videoState.currentTime / videoState.currentDuration * 100;
    } else {
      videoState.progress = 0;
    }
    videoState.progress > 100 && (videoState.progress = 100);
  }, {
    immediate: true
  });
  Vue.watch(() => gestureState.currentTimeNew, (currentTimeNew) => {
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
const videoEmits = ["fullscreenchange", "progress", "loadedmetadata", "waiting", "error", "play", "pause", "ended", "timeupdate"];
function useVideoComponent(props2, {
  emit: emit2,
  attrs: attrs2,
  slots
}) {
  const rootRef = Vue.ref(null);
  const containerRef = Vue.ref(null);
  const trigger = useCustomEvent(rootRef, emit2);
  const {
    state: userActionState
  } = useUserAction();
  const {
    $attrs: videoAttrs
  } = useAttrs({
    excludeListeners: true
  });
  initI18nVideoMsgsOnce();
  const {
    videoRef,
    state: videoState,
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
  } = useVideo(props2, attrs2, trigger);
  const {
    state: danmuState,
    danmuRef,
    updateDanmu,
    toggleDanmu,
    sendDanmu
  } = useDanmu(props2, videoState);
  const {
    state: fullscreenState,
    onFullscreenChange,
    emitFullscreenChange,
    toggleFullscreen,
    requestFullScreen,
    exitFullScreen
  } = useFullscreen(trigger, containerRef, videoRef, userActionState, rootRef);
  const gesture = useGesture(props2, videoState, videoRef, fullscreenState);
  const {
    state: gestureState,
    onTouchstart,
    onTouchend,
    onTouchmove
  } = gesture;
  const {
    state: controlsState,
    progressRef,
    ballRef,
    clickProgress,
    toggleControls,
    autoHideEnd,
    autoHideStart
  } = useControls(props2, videoState, containerRef, gesture, seek);
  useContext();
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
        const _setTemplateRef = Vue.createTemplateRefSetter();
        const _n0 = _t1$1();
        const _n1 = Vue.child(_n0);
        const _n2 = Vue.next(_n1);
        const _n3 = Vue.child(_n2);
        const _n4 = Vue.next(_n3);
        const _n5 = Vue.next(_n4);
        const _n6 = Vue.child(_n5);
        const _n7 = Vue.next(_n5);
        const _n8 = Vue.next(_n7);
        const _n9 = Vue.next(_n8);
        const _n10 = Vue.next(_n2);
        const _n11 = Vue.next(_n10, true);
        const _n23 = Vue.next(_n11);
        const _n21 = Vue.next(_n23);
        const _n19 = Vue.child(_n21);
        const _n20 = Vue.next(_n19, true);
        const _n22 = Vue.next(_n21);
        Vue.on(_n0, "touchstart", onTouchstart);
        Vue.on(_n0, "touchend", onTouchend);
        Vue.on(_n0, "touchcancel", onTouchend);
        Vue.on(_n0, "touchmove", onTouchmove);
        Vue.on(
          _n0,
          // @ts-expect-error
          "fullscreenchange",
          Vue.withModifiers(onFullscreenChange, ["stop"])
        );
        Vue.on(_n0, "webkitfullscreenchange", Vue.withModifiers(($event) => onFullscreenChange($event, true), ["stop"]));
        Vue.on(_n1, "durationchange", onDurationChange);
        Vue.on(_n1, "loadedmetadata", onLoadedMetadata);
        Vue.on(_n1, "progress", onProgress);
        Vue.on(_n1, "waiting", onWaiting);
        Vue.on(_n1, "error", onVideoError);
        Vue.on(_n1, "play", onPlay);
        Vue.on(_n1, "pause", onPause);
        Vue.on(_n1, "ended", onEnded);
        Vue.on(_n1, "timeupdate", (event) => {
          onTimeUpdate(event);
          updateDanmu(event);
        });
        Vue.on(_n1, "webkitbeginfullscreen", () => emitFullscreenChange(true));
        Vue.on(_n1, "x5videoenterfullscreen", () => emitFullscreenChange(true));
        Vue.on(_n1, "webkitendfullscreen", () => emitFullscreenChange(false));
        Vue.on(_n1, "x5videoexitfullscreen", () => emitFullscreenChange(false));
        Vue.applyVShow(_n2, () => controlsState.controlsShow);
        Vue.on(_n2, "click", Vue.withModifiers(() => {
        }, ["stop"]));
        Vue.applyVShow(_n3, () => props2.showPlayBtn);
        Vue.on(_n3, "click", Vue.withModifiers(toggle, ["stop"]));
        Vue.applyVShow(_n4, () => props2.showProgress);
        const _x4 = Vue.txt(_n4);
        setNodes(_x4, () => formatTime(videoState.currentTime));
        Vue.on(_n5, "click", Vue.withModifiers(clickProgress, ["stop"]));
        Vue.applyVShow(_n5, () => props2.showProgress);
        Vue.on(_n6, "click", Vue.withModifiers(() => {
        }, ["stop"]));
        Vue.applyVShow(_n7, () => props2.showProgress);
        const _x7 = Vue.txt(_n7);
        setNodes(_x7, () => formatTime(videoState.currentDuration));
        Vue.applyVShow(_n8, () => props2.danmuBtn);
        Vue.on(_n8, "click", Vue.withModifiers(toggleDanmu, ["stop"]));
        Vue.applyVShow(_n9, () => props2.showFullscreenBtn);
        Vue.on(_n9, "click", Vue.withModifiers(() => toggleFullscreen(!fullscreenState.fullscreen), ["stop"]));
        Vue.applyVShow(_n10, () => videoState.start && danmuState.enable);
        setNodes(_n11, () => controlsState.centerPlayBtnShow && (() => {
          const _n02 = _t2();
          Vue.on(_n02, "click", Vue.withModifiers(() => {
          }, ["stop"]));
          return _n02;
        })(), () => controlsState.centerPlayBtnShow && (() => {
          const _n02 = _t3();
          Vue.on(_n02, "click", Vue.withModifiers(play, ["stop"]));
          return _n02;
        })());
        Vue.renderEffect(() => {
          Vue.setClassName(_n0, 1 | (props2.enableProgressGesture || props2.pageGesture || props2.vslideGesture ? 2 : 0), [" uni-video-container", " uni-video-container-seekable"]);
          Vue.setDynamicProps(_n1, [{
            style: {
              "object-fit": props2.objectFit
            },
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
          }]);
          _setTemplateRef(_n1, videoRef);
          Vue.setClassName(_n2, 1 | 2 | (!props2.showProgress ? 4 : 0), [" uni-video-bar", " uni-video-bar-full", " uni-video-bar-no-progress"]);
          Vue.setClassName(_n3, 1 | 2 | (!videoState.playing ? 4 : 0) | (videoState.playing ? 8 : 0), [" uni-video-icon", " uni-video-control-button", " uni-video-control-button-play", " uni-video-control-button-pause"]);
          Vue.setClassName(_n5, 1 | (progressing.value ? 2 : 0), [" uni-video-progress", " uni-video-progress-progressing"]);
          Vue.setStyle(_n5, {
            // 伪元素绘制播放和缓冲进度，圆点保留独立的拖动区域。
            "--uni-video-progress": videoState.progress + "%",
            "--uni-video-buffered": videoState.buffered + "%"
          });
          Vue.setStyle(_n6, {
            left: videoState.progress + "%"
          });
          Vue.setClassName(_n6, 1 | (progressing.value ? 2 : 0), [" uni-video-ball", " uni-video-ball-progressing"]);
          _setTemplateRef(_n6, ballRef);
          _setTemplateRef(_n5, progressRef);
          Vue.setClassName(_n8, 1 | 2 | (danmuState.enable ? 4 : 0), [" uni-video-icon", " uni-video-danmu-button", " uni-video-danmu-button-active"]);
          Vue.setClassName(_n9, 1 | 2 | (fullscreenState.fullscreen ? 4 : 0), [" uni-video-icon", " uni-video-fullscreen", " uni-video-type-fullscreen"]);
          _setTemplateRef(_n10, danmuRef);
        });
        Vue.setInsertionState(_n0, _n23);
        Vue.createIf(() => gestureState.gestureType === "volume" ? 0 : 1, (_branch) => {
          if (_branch) {
            const _n18 = createNodes(null);
            return _n18;
          } else {
            const _n16 = _t0$5();
            const _n14 = Vue.child(_n16, true);
            const _n15 = Vue.next(_n14);
            setNodes(_n14, () => !gestureState.toastThin && (() => {
              const _n52 = _t4();
              Vue.setInsertionState(_n52);
              Vue.createIf(() => gestureState.volumeNew > 0 ? 0 : 1, (_branch2) => {
                if (_branch2) {
                  const _n42 = createNodes("");
                  return _n42;
                } else {
                  const _n24 = createNodes("");
                  return _n24;
                }
              }, 10, 0, 3);
              return _n52;
            })());
            Vue.renderEffect(() => {
              Vue.setClassName(_n16, 1 | (gestureState.toastThin ? 2 : 0), [" uni-video-toast-container", " uni-video-toast-container-thin"]);
              Vue.setStyle(_n15, {
                width: `${gestureState.volumeNew * 100}%`
              });
            });
            return _n16;
          }
        }, 10, 0, 2);
        const _x19 = Vue.txt(_n19);
        setNodes(_x19, () => formatTime(gestureState.currentTimeNew));
        setNodes(_n20, " / ", () => formatTime(videoState.currentDuration));
        const _x22 = Vue.txt(_n22);
        setNodes(_x22, () => slots.default && slots.default());
        Vue.renderEffect(() => {
          Vue.setClassName(_n21, 1 | (progressing.value ? 2 : 0), [" uni-video-toast", " uni-video-toast-progress"]);
          _setTemplateRef(_n0, containerRef);
        });
        return _n0;
      })();
    }
  };
}
const _t0$4 = Vue.template("<div uni-video uni-view> ", 1);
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
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n0 = _t0$4();
      Vue.on(_n0, "click", toggleControls);
      const _x0 = Vue.txt(_n0);
      setNodes(_x0, () => render());
      Vue.renderEffect(() => {
        Vue.setProp(_n0, "id", props2.id);
        _setTemplateRef(_n0, rootRef);
      });
      return _n0;
    })();
    Object.assign(root, methods);
    Vue.initUniElement(root, uniTagName$3);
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
const initWebViewBridge = /* @__PURE__ */ uniShared.once(
  () => UniServiceJSBridge.on(uniShared.ON_WEB_INVOKE_APP_SERVICE, onWebInvokeAppService)
);
const webViewProps = {
  src: {
    type: String,
    default: ""
  }
};
const _t0$3 = Vue.template("<iframe uni-web-view uni-view class=uni-webview>", 1);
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
    const rootRef = Vue.ref(null);
    const trigger = useCustomEvent(rootRef, emit2);
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n0 = _t0$3();
      Vue.on(_n0, "load", (event) => trigger("load", event, {
        src: props2.src,
        url: props2.src
      }));
      Vue.renderEffect(() => {
        Vue.setProp(_n0, "src", getRealPath(props2.src));
        _setTemplateRef(_n0, rootRef);
      });
      return _n0;
    })();
    Vue.initUniElement(root, uniTagName$2);
    return root;
  }
});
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
    const onMapReady = Vue.inject("onMapReady");
    const updateMarkerLabelStyle = useMarkerLabelStyle(id);
    let marker;
    function removeMarkerCallout(callout) {
      if (getIsAMap()) {
        callout.removeAMapText();
      } else {
        callout.setMap(null);
      }
    }
    onMapReady((map, maps, trigger) => {
      function updateMarker(option) {
        const title = option.title;
        let position;
        if (getIsAMap()) {
          position = new maps.LngLat(option.longitude, option.latitude);
        } else if (getIsBMap()) {
          position = new maps.Point(option.longitude, option.latitude);
        } else {
          position = new maps.LatLng(option.latitude, option.longitude);
        }
        const img = new Image();
        let imgHeight = 0;
        img.onload = () => {
          const anchor = option.anchor || {};
          let icon;
          let w;
          let h;
          let top;
          let x = typeof anchor.x === "number" ? anchor.x : 0.5;
          let y = typeof anchor.y === "number" ? anchor.y : 1;
          if (option.iconPath && (option.width || option.height)) {
            w = option.width || img.width / img.height * option.height;
            h = option.height || img.height / img.width * option.width;
          } else {
            w = img.width / 2;
            h = img.height / 2;
          }
          imgHeight = h;
          top = h - (h - y * h);
          if ("MarkerImage" in maps) {
            icon = new maps.MarkerImage(img.src, null, null, new maps.Point(x * w, y * h), new maps.Size(w, h));
          } else if ("Icon" in maps) {
            icon = new maps.Icon({
              image: img.src,
              size: new maps.Size(w, h),
              imageSize: new maps.Size(w, h),
              imageOffset: new maps.Pixel(x * w, y * h)
            });
          } else {
            icon = {
              url: img.src,
              anchor: new maps.Point(x, y),
              size: new maps.Size(w, h)
            };
          }
          if (getIsBMap()) {
            marker = new maps.Marker(new maps.Point(position.lng, position.lat));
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
            if ("Label" in maps) {
              label = new maps.Label({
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
                callout = marker.callout = new maps.Callout(calloutStyle, callback);
              } else {
                callout = marker.callout = new maps.Callout(calloutStyle);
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
          marker = new maps.Marker({
            map,
            flat: true,
            autoRotation: false
          });
        }
        updateMarker(props3);
        const MapsEvent = maps.event || maps.Event;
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
      Vue.watch(props2, updateMarker);
    });
    if (id) {
      const addMapChidlContext = Vue.inject("addMapChidlContext");
      Vue.inject("removeMapChidlContext");
      const context = {
        id,
        translate(data) {
          onMapReady((map, maps, trigger) => {
            const destination = data.destination;
            const duration = data.duration;
            const autoRotate = !!data.autoRotate;
            let rotate = Number(data.rotate) || 0;
            let rotation = 0;
            if ("getRotation" in marker) {
              rotation = marker.getRotation();
            }
            const a = marker.getPosition();
            const b = new maps.LatLng(destination.latitude, destination.longitude);
            const distance = maps.geometry.spherical.computeDistanceBetween(a, b) / 1e3;
            const time = (typeof duration === "number" ? duration : 1e3) / (1e3 * 60 * 60);
            const speed = distance / time;
            const MapsEvent = maps.event || maps.Event;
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
              if (shared.isFunction(cb)) {
                cb();
              }
            });
            let lastRtate = 0;
            if (autoRotate) {
              if (marker.lastPosition) {
                lastRtate = maps.geometry.spherical.computeHeading(marker.lastPosition, a);
              }
              rotate = maps.geometry.spherical.computeHeading(a, b) - lastRtate;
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
    }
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
    const onMapReady = Vue.inject("onMapReady");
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
    onMapReady((map, maps) => {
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
            pointPosition = new maps.Point(point.longitude, point.latitude);
          } else {
            pointPosition = new maps.LatLng(point.latitude, point.longitude);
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
        if ("Color" in maps) {
          polylineOptions.strokeColor = new maps.Color(sr, sg, sb, sa);
          polylineBorderOptions.strokeColor = new maps.Color(br, bg, bb, ba);
        } else {
          polylineOptions.strokeColor = `rgb(${sr}, ${sg}, ${sb})`;
          polylineOptions.strokeOpacity = sa;
          polylineBorderOptions.strokeColor = `rgb(${br}, ${bg}, ${bb})`;
          polylineBorderOptions.strokeOpacity = ba;
        }
        if (borderWidth) {
          polylineBorder = new maps.Polyline(polylineBorderOptions);
        }
        if (getIsBMap()) {
          polyline = new maps.Polyline(polylineOptions.path, polylineOptions);
          map.addOverlay(polyline);
        } else {
          polyline = new maps.Polyline(polylineOptions);
        }
      }
      addPolyline(props2);
      Vue.watch(props2, updatePolyline);
    });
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
    const onMapReady = Vue.inject("onMapReady");
    let circle;
    function removeCircle() {
      if (circle) {
        circle.setMap(null);
      }
    }
    onMapReady((map, maps) => {
      function updateCircle(option) {
        removeCircle();
        addCircle(option);
      }
      function addCircle(option) {
        const center = getIsAMap() || getIsBMap() ? [option.longitude, option.latitude] : new maps.LatLng(option.latitude, option.longitude);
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
          if ("Color" in maps) {
            circleOptions.fillColor = new maps.Color(fr, fg, fb, fa);
            circleOptions.strokeColor = new maps.Color(sr, sg, sb, sa);
          } else {
            circleOptions.fillColor = `rgb(${fr}, ${fg}, ${fb})`;
            circleOptions.fillOpacity = fa;
            circleOptions.strokeColor = `rgb(${sr}, ${sg}, ${sb})`;
            circleOptions.strokeOpacity = sa;
          }
        }
        if (getIsBMap()) {
          let pt = new maps.Point(
            // @ts-expect-error
            circleOptions.center[0],
            // @ts-expect-error
            circleOptions.center[1]
          );
          circle = new maps.Circle(pt, circleOptions.radius, circleOptions);
          map.addOverlay(circle);
        } else {
          circle = new maps.Circle(circleOptions);
          if (getIsAMap()) {
            map.add(circle);
          }
        }
      }
      addCircle(props2);
      Vue.watch(props2, updateCircle);
    });
    return [];
  }
});
const _t0$2 = Vue.template("<div class=uni-map-control><img class=uni-map-control-icon>", 1);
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
    const imgPath = Vue.computed(() => getRealPath(props2.iconPath));
    const positionStyle = Vue.computed(() => {
      let positionStyle2 = `top:${props2.position.top || 0}px;left:${props2.position.left || 0}px;`;
      if (props2.position.width) {
        positionStyle2 += `width:${props2.position.width}px;`;
      }
      if (props2.position.height) {
        positionStyle2 += `height:${props2.position.height}px;`;
      }
      return positionStyle2;
    });
    const handleClick = ($event) => {
      if (props2.clickable) {
        props2.trigger("controltap", $event, { controlId: props2.id });
      }
    };
    return () => {
      return (() => {
        const _n1 = _t0$2();
        const _n0 = Vue.child(_n1);
        Vue.on(_n0, "click", handleClick);
        Vue.renderEffect(() => {
          Vue.setProp(_n0, "src", imgPath.value);
          Vue.setStyle(_n0, positionStyle.value);
        });
        return _n1;
      })();
    };
  }
});
const CONTEXT_ID = "MAP_LOCATION";
const MapLocation = /* @__PURE__ */ defineSystemComponent({
  name: "MapLocation",
  setup() {
    const state = Vue.reactive({
      latitude: 0,
      longitude: 0,
      rotate: 0
    });
    const hasLocation = Vue.ref(false);
    const renderMarker = () => (() => {
      const _n0 = createComponent(MapMarker, () => Vue.mergeProps({
        anchor: {
          x: 0.5,
          y: 0.5
        },
        width: "44",
        height: "44",
        iconPath: ICON_PATH_ORIGIN
      }, state), null, 9);
      return _n0;
    })();
    return Vue.createIf(() => hasLocation.value, renderMarker);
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
    const onMapReady = Vue.inject("onMapReady");
    onMapReady((map, maps, trigger) => {
      function drawPolygon() {
        const { points, strokeWidth, strokeColor, dashArray, fillColor, zIndex } = props2;
        const path = points.map((item) => {
          const { latitude, longitude } = item;
          if (getIsAMap()) {
            return [longitude, latitude];
          } else if (getIsBMap()) {
            return new maps.Point(longitude, latitude);
          } else {
            return new maps.LatLng(latitude, longitude);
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
        if (maps.Color) {
          polygonOptions.fillColor = new maps.Color(fcR, fcG, fcB, fcA);
          polygonOptions.strokeColor = new maps.Color(scR, scG, scB, scA);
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
          polygonIns = new maps.Polygon(polygonOptions.path, polygonOptions);
          map.addOverlay(polygonIns);
        } else {
          polygonIns = new maps.Polygon(polygonOptions);
        }
      }
      drawPolygon();
      Vue.watch(props2, drawPolygon);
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
  if (shared.isArray(points)) {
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
function getAMapPosition(maps, latitude, longitude) {
  return new maps.LngLat(longitude, latitude);
}
function getBMapPosition(maps, latitude, longitude) {
  return new maps.Point(longitude, latitude);
}
function getGoogleOrQQMapPosition(maps, latitude, longitude) {
  return new maps.LatLng(latitude, longitude);
}
function getMapPosition(maps, latitude, longitude) {
  if (getIsBMap()) {
    return getBMapPosition(maps, latitude, longitude);
  } else if (getIsAMap()) {
    return getAMapPosition(maps, latitude, longitude);
  } else {
    return getGoogleOrQQMapPosition(
      maps,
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
  const mapRef = Vue.ref(null);
  let maps;
  let map;
  const state = Vue.reactive({
    latitude: Number(props2.latitude),
    longitude: Number(props2.longitude),
    includePoints: getPoints(props2.includePoints)
  });
  function onMapReady(callback) {
  }
  let isBoundsReady;
  function onBoundsReady(callback) {
  }
  const contexts = {};
  function addMapChidlContext(context) {
    contexts[context.id] = context;
  }
  function removeMapChidlContext(context) {
    delete contexts[context.id];
  }
  Vue.watch(
    [() => props2.latitude, () => props2.longitude],
    ([latitudeVlaue, longitudeVlaue]) => {
      const latitude = Number(latitudeVlaue);
      const longitude = Number(longitudeVlaue);
      if (latitude !== state.latitude || longitude !== state.longitude) {
        state.latitude = latitude;
        state.longitude = longitude;
      }
    }
  );
  Vue.watch(
    () => props2.includePoints,
    (points) => {
      state.includePoints = getPoints(points);
    },
    {
      deep: true
    }
  );
  function updateBounds() {
    if (getIsAMap()) {
      const points = [];
      state.includePoints.forEach((point) => {
        points.push([point.longitude, point.latitude]);
      });
      const bounds = new maps.Bounds(...points);
      map.setBounds(bounds);
    } else if (getIsBMap())
      ;
    else {
      const bounds = new maps.LatLngBounds();
      state.includePoints.forEach(({ latitude, longitude }) => {
        const latLng = new maps.LatLng(
          latitude,
          longitude
        );
        bounds.extend(latLng);
      });
      map.fitBounds(bounds);
    }
  }
  try {
    const id = useContextInfo();
    useSubscribe(
      (type, data = {}) => {
        switch (type) {
          case "getCenterLocation":
            onMapReady(() => {
              const center = map.getCenter();
              uniShared.callOptions(data, {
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
                if (map)
                  ;
                onMapReady(() => {
                  uniShared.callOptions(data, `${type}:ok`);
                });
              } else {
                uniShared.callOptions(data, `${type}:fail`);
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
                  uniShared.callOptions(data, `${type}:fail ${error.message}`);
                }
                uniShared.callOptions(data, `${type}:ok`);
              } else {
                uniShared.callOptions(data, `${type}:fail not found`);
              }
            });
            break;
          case "includePoints":
            state.includePoints = getPoints(data.includePoints);
            if (isBoundsReady || getIsAMap()) {
              updateBounds();
            }
            onBoundsReady(() => {
              uniShared.callOptions(data, `${type}:ok`);
            });
            break;
          case "getRegion":
            onBoundsReady(() => {
              const latLngBounds = map.getBounds();
              const southwest = latLngBounds.getSouthWest();
              const northeast = latLngBounds.getNorthEast();
              uniShared.callOptions(data, {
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
              uniShared.callOptions(data, {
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
  Vue.provide("onMapReady", onMapReady);
  Vue.provide("addMapChidlContext", addMapChidlContext);
  Vue.provide("removeMapChidlContext", removeMapChidlContext);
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
const _t0$1 = Vue.template('<div uni-map uni-view><div style="width: 100%; height: 100%; position: relative; overflow: hidden"></div> <div style="position: absolute;top: 0;width: 100%;height: 100%;overflow: hidden;pointer-events: none;"> ', 1);
class UniMapElement extends UniViewElement {
  static [Symbol.hasInstance](value) {
    return this === UniMapElement && value instanceof UniViewElement && value.hasAttribute("uni-map") || Function.prototype[Symbol.hasInstance].call(this, value);
  }
}
const uniTagName$1 = {
  value: "MAP"
};
function renderOverlays(component, source, {
  getKey,
  trigger
} = {}) {
  return Vue.createFor(source, (item) => Vue.createComponent(component, () => trigger ? Object.assign({}, item.value, {
    trigger
  }) : item.value, null, 8), getKey, 2);
}
const indexVapor$1 = /* @__PURE__ */ defineBuiltInComponent({
  name: "Map",
  props: mapProps,
  emits: mapEmits,
  rootElement: {
    name: "uni-map",
    class: UniMapElement
  },
  setup(props2, {
    emit: emit2,
    slots
  }) {
    const rootRef = Vue.ref(null);
    const {
      mapRef,
      trigger
    } = useMap(props2, rootRef, emit2);
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n3 = _t0$1();
      const _n0 = Vue.child(_n3);
      const _n1 = Vue.next(_n0, true);
      const _n2 = Vue.next(_n1);
      setNodes(_n1, () => renderOverlays(MapMarker, () => props2.markers, {
        getKey: (item) => item.id
      }), () => renderOverlays(MapPolyline, () => props2.polyline), () => renderOverlays(MapCircle, () => props2.circles), () => renderOverlays(MapControl, () => props2.controls, {
        trigger
      }), () => props2.showLocation && (() => {
        const _n02 = createComponent(MapLocation, null, null, 0);
        return _n02;
      })(), () => renderOverlays(MapPolygon, () => props2.polygons));
      const _x2 = Vue.txt(_n2);
      setNodes(_x2, () => slots.default && slots.default());
      Vue.renderEffect(() => {
        Vue.setProp(_n3, "id", props2.id);
        _setTemplateRef(_n0, mapRef);
        _setTemplateRef(_n3, rootRef);
      });
      return _n3;
    })();
    Vue.initUniElement(root, uniTagName$1);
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
      const list = imgs.filter((item) => typeof item === "string" && item);
      if (list.length) {
        const index2 = Math.floor(Math.random() * list.length);
        return list[index2];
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
  const rootRef = Vue.ref(null);
  const customTuiaVisible = Vue.ref(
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
  Vue.watch(
    () => props2.adpid,
    (val) => {
      ad.load(val);
    }
  );
  Vue.watch(
    () => props2.adpidWidescreen,
    (val) => {
      ad.load(val);
    }
  );
  return { rootRef, customTuiaVisible, $excludeAttrs, $listeners, ad };
}
const _t0 = Vue.template("<div class=uni-ad-custom-material> ");
const _t1 = Vue.template("<div><div class=uni-ad-container></div>", 1);
const uniTagName = {
  value: "AD"
};
const indexVapor = /* @__PURE__ */ defineBuiltInComponent({
  inheritAttrs: false,
  name: "Ad",
  props: adProps,
  setup(props2, {
    emit: emit2,
    slots
  }) {
    const {
      rootRef,
      customTuiaVisible,
      $excludeAttrs,
      $listeners,
      ad
    } = useAd(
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
      Vue.queuePostFlushCb(confirmMaterial);
      return content;
    };
    const root = (() => {
      const _setTemplateRef = Vue.createTemplateRefSetter();
      const _n6 = _t1();
      const _n0 = Vue.child(_n6);
      Vue.on(_n0, "click", () => ad.report(41));
      Vue.renderEffect(() => {
        Vue.setDynamicProps(_n6, [{
          "uni-ad": "",
          "uni-view": ""
        }, $listeners.value, $excludeAttrs.value, {
          adpid: props2.adpid,
          adpidWidescreen: props2.adpidWidescreen,
          widescreenWidth: props2.widescreenWidth
        }]);
        _setTemplateRef(_n0, rootRef);
      });
      Vue.setInsertionState(_n6, 1);
      Vue.createIf(() => customTuiaVisible.value ? 0 : 1, (_branch) => {
        if (_branch) {
          const _n5 = createNodes(null);
          return _n5;
        } else {
          const _n3 = _t0();
          Vue.on(_n3, "click", () => ad.renderTuiaFromCustomMaterial());
          const _x3 = Vue.txt(_n3);
          setNodes(_x3, () => renderCustomMaterial());
          return _n3;
        }
      }, 10, 0, 2);
      return _n6;
    })();
    Vue.initUniElement(root, uniTagName);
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
    if (appInstance[uniShared.ON_ERROR]) {
      {
        invokeHook(appInstance.proxy, uniShared.ON_ERROR, err);
      }
    } else {
      Vue.logError(err, info, instance == null ? void 0 : instance.$, false);
    }
  };
}
function mergeAsArray(to, from) {
  return to ? [...new Set([].concat(to, from))] : from;
}
function initOptionMergeStrategies(optionMergeStrategies) {
  uniShared.UniLifecycleHooks.forEach((name) => {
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
  appConfig.errorHandler = uniShared.invokeCreateErrorHandler(app, createErrorHandler);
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
    uniShared.invokeCreateVueAppHook(app);
  }
}
function initRouter(app) {
  const router = vueRouter.createRouter(createRouterOptions());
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
    return vueRouter.createMemoryHistory(routerBase);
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
const UniViewJSBridge$1 = /* @__PURE__ */ shared.extend(ViewJSBridge, {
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
      if (shared.isString(data) || data instanceof ArrayBuffer) {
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
            if (shared.hasOwn(data, key)) {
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
        if (shared.hasOwn(header, key)) {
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
    this._emitter = new uniShared.Emitter();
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
  headers.split(uniShared.LINEFEED).forEach((header) => {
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
    const object = shared.isString(value) ? JSON.parse(value) : value;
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
  if (!shared.isString(value)) {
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
    return shared.extend({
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
    return shared.extend(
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
const UniServiceJSBridge$1 = /* @__PURE__ */ shared.extend(ServiceJSBridge, {
  publishHandler(event, args, pageId) {
    UniViewJSBridge.subscribeHandler(event, args, pageId);
  }
});
Object.defineProperty(exports, "UTS", {
  enumerable: true,
  get: () => uniShared.UTS
});
Object.defineProperty(exports, "UTSJSONObject", {
  enumerable: true,
  get: () => uniShared.UTSJSONObject
});
Object.defineProperty(exports, "UTSValueIterable", {
  enumerable: true,
  get: () => uniShared.UTSValueIterable
});
Object.defineProperty(exports, "UniError", {
  enumerable: true,
  get: () => uniShared.UniError
});
exports.Ad = indexVapor;
exports.AdContentPage = index$5;
exports.AdDraw = index$4;
exports.AsyncErrorComponent = _sfc_main$t;
exports.AsyncLoadingComponent = _sfc_main$u;
exports.Button = _sfc_main$r;
exports.Camera = index$3;
exports.Canvas = indexVapor$8;
exports.Checkbox = _sfc_main$q;
exports.CheckboxGroup = _sfc_main$p;
exports.Editor = indexVapor$6;
exports.FlowItem = _sfc_main$o;
exports.Form = _sfc_main$n;
exports.Icon = indexVapor$5;
exports.Input = Input;
exports.Label = _sfc_main$m;
exports.LayoutComponent = LayoutComponent;
exports.ListItem = _sfc_main$l;
exports.ListView = _sfc_main$k;
exports.LivePlayer = index$2;
exports.LivePusher = index$1;
exports.Loading = _sfc_main$j;
exports.Map = indexVapor$1;
exports.MatchMedia = _sfc_main$i;
exports.MovableArea = _sfc_main$h;
exports.MovableView = _sfc_main$g;
exports.Navigator = _sfc_main$f;
exports.PageComponent = PageComponent;
exports.PageContainer = _sfc_main$e;
exports.Picker = picker;
exports.PickerView = _sfc_main$b;
exports.PickerViewColumn = _sfc_main$a;
exports.Progress = _sfc_main$9;
exports.Radio = _sfc_main$8;
exports.RadioGroup = _sfc_main$7;
exports.ResizeSensor = ResizeSensor;
exports.RichText = indexVapor$4;
exports.ScrollView = __syscom_0;
exports.Slider = _sfc_main$6;
exports.StickyHeader = _sfc_main$5;
exports.StickySection = _sfc_main$4;
exports.Swiper = _sfc_main$3;
exports.SwiperItem = _sfc_main$2;
exports.Switch = _sfc_main$1;
exports.Textarea = indexVapor$7;
exports.UniButtonElement = UniButtonElement;
exports.UniButtonElementImpl = UniButtonElement;
exports.UniCanvasElement = UniCanvasElement;
exports.UniCanvasElementImpl = UniCanvasElement;
exports.UniCheckboxElement = UniCheckboxElement;
exports.UniCheckboxElementImpl = UniCheckboxElement;
exports.UniCheckboxGroupElement = UniCheckboxGroupElement;
exports.UniCheckboxGroupElementImpl = UniCheckboxGroupElement;
exports.UniCustomEvent = UniCustomEvent$1;
exports.UniEditorElement = UniEditorElement;
exports.UniEditorElementImpl = UniEditorElement;
exports.UniElement = UniElement2;
exports.UniElementImpl = UniElement2;
exports.UniFormElement = UniFormElement;
exports.UniFormElementImpl = UniFormElement;
exports.UniIconElement = UniIconElement;
exports.UniIconElementImpl = UniIconElement;
exports.UniImageElement = UniImageElement;
exports.UniImageElementImpl = UniImageElement;
exports.UniInputElement = UniInputElement;
exports.UniInputElementImpl = UniInputElement;
exports.UniLabelElement = UniLabelElement;
exports.UniLabelElementImpl = UniLabelElement;
exports.UniLoadingElement = UniLoadingElement;
exports.UniLoadingElementImpl = UniLoadingElement;
exports.UniMatchMediaElement = UniMatchMediaElement;
exports.UniMatchMediaElementImpl = UniMatchMediaElement;
exports.UniMovableAreaElement = UniMovableAreaElement;
exports.UniMovableAreaElementImpl = UniMovableAreaElement;
exports.UniMovableViewElement = UniMovableViewElement;
exports.UniMovableViewElementImpl = UniMovableViewElement;
exports.UniNavigatorElement = UniNavigatorElement;
exports.UniNavigatorElementImpl = UniNavigatorElement;
exports.UniPageContainerElement = UniPageContainerElement;
exports.UniPageContainerElementImpl = UniPageContainerElement;
exports.UniPickerElement = UniPickerElement;
exports.UniPickerElementImpl = UniPickerElement;
exports.UniPickerViewColumnElement = UniPickerViewColumnElement;
exports.UniPickerViewColumnElementImpl = UniPickerViewColumnElement;
exports.UniPickerViewElement = UniPickerViewElement;
exports.UniPickerViewElementImpl = UniPickerViewElement;
exports.UniProgressElement = UniProgressElement;
exports.UniProgressElementImpl = UniProgressElement;
exports.UniRadioElement = UniRadioElement;
exports.UniRadioElementImpl = UniRadioElement;
exports.UniRadioGroupElement = UniRadioGroupElement;
exports.UniRadioGroupElementImpl = UniRadioGroupElement;
exports.UniRichTextElement = UniRichTextElement;
exports.UniRichTextElementImpl = UniRichTextElement;
exports.UniScrollViewElement = UniScrollViewElement;
exports.UniScrollViewElementImpl = UniScrollViewElement;
exports.UniServiceJSBridge = UniServiceJSBridge$1;
exports.UniSliderElement = UniSliderElement;
exports.UniSliderElementImpl = UniSliderElement;
exports.UniSwiperElement = UniSwiperElement;
exports.UniSwiperElementImpl = UniSwiperElement;
exports.UniSwiperItemElement = UniSwiperItemElement;
exports.UniSwiperItemElementImpl = UniSwiperItemElement;
exports.UniSwitchElement = UniSwitchElement;
exports.UniSwitchElementImpl = UniSwitchElement;
exports.UniTextElement = UniTextElement;
exports.UniTextElementImpl = UniTextElement;
exports.UniTextareaElement = UniTextareaElement;
exports.UniTextareaElementImpl = UniTextareaElement;
exports.UniViewElement = UniViewElement;
exports.UniViewElementImpl = UniViewElement;
exports.UniViewJSBridge = UniViewJSBridge$1;
exports.Video = indexVapor$3;
exports.Waterflow = _sfc_main;
exports.WebView = indexVapor$2;
exports.clearStorage = clearStorage;
exports.clearStorageSync = clearStorageSync;
exports.createVaporPageRouteComponent = createVaporPageRouteComponent;
exports.getApp = getApp$1;
exports.getAppBaseInfo = getAppBaseInfo;
exports.getCurrentPages = getCurrentPages$1;
exports.getDeviceInfo = getDeviceInfo;
exports.getRealPath = getRealPath;
exports.getStorage = getStorage;
exports.getStorageInfo = getStorageInfo;
exports.getStorageInfoSync = getStorageInfoSync;
exports.getStorageSync = getStorageSync;
exports.getSystemInfoSync = getSystemInfoSync;
exports.plugin = index;
exports.removeStorage = removeStorage;
exports.removeStorageSync = removeStorageSync;
exports.request = request;
exports.setNavigationBarTitle = setNavigationBarTitle;
exports.setStorage = setStorage;
exports.setStorageSync = setStorageSync;
exports.setupApp = setupApp;
exports.setupPage = setupPage;
exports.setupWindow = setupWindow;
exports.uni = uni$1;
exports.useI18n = useI18n;
exports.useTabBar = useTabBar;
