'use strict';

var initMiniProgramPlugin = require('@dcloudio/uni-mp-vite');
var shared = require('@vue/shared');
var path = require('path');
var fs = require('fs');
var compilerCore = require('@vue/compiler-core');
var uniCliShared = require('@dcloudio/uni-cli-shared');
var uniShared = require('@dcloudio/uni-shared');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var initMiniProgramPlugin__default = /*#__PURE__*/_interopDefault(initMiniProgramPlugin);
var path__default = /*#__PURE__*/_interopDefault(path);
var fs__default = /*#__PURE__*/_interopDefault(fs);

var appid = "touristappid";
var component2 = true;
var enableAppxNg = true;
var axmlStrictCheck = false;
var enableDistFileMinify = false;
var enableParallelLoader = false;
var enableNodeModuleBabelTransform = true;
var format = 2;
var pluginResolution = {
};
var developOptions = {
	parallel: false,
	minify: false
};
var compileOptions = {
	component2: true,
	transpile: {
		script: {
			ignore: [
			]
		}
	}
};
var uploadExclude = [
];
var assetsInclude = [
];
var source = {
	appid: appid,
	component2: component2,
	enableAppxNg: enableAppxNg,
	axmlStrictCheck: axmlStrictCheck,
	enableDistFileMinify: enableDistFileMinify,
	enableParallelLoader: enableParallelLoader,
	enableNodeModuleBabelTransform: enableNodeModuleBabelTransform,
	format: format,
	pluginResolution: pluginResolution,
	developOptions: developOptions,
	compileOptions: compileOptions,
	uploadExclude: uploadExclude,
	assetsInclude: assetsInclude
};

function transformRef(node, context) {
    if (!uniCliShared.isUserComponent(node, context)) {
        return;
    }
    addVueRef(node, context);
}
function addVueRef(node, context) {
    // 仅配置了 ref 属性的，才需要增补 vue-ref
    const refProp = compilerCore.findProp(node, 'ref');
    if (!refProp) {
        return;
    }
    const dataRef = 'u-' +
        (context.inVFor
            ? uniCliShared.VUE_REF_IN_FOR
            : uniCliShared.VUE_REF);
    if (refProp.type === compilerCore.NodeTypes.ATTRIBUTE) {
        refProp.name = dataRef;
    }
    else {
        refProp.arg.content = dataRef;
    }
    const { props } = node;
    props.splice(props.indexOf(refProp), 0, uniCliShared.createAttributeNode('ref', '__r'));
}

const event = {
    format(name, { isCatch, isCapture, isComponent }) {
        if (!isComponent && name === 'click') {
            name = 'tap';
        }
        name = eventMap[name] || name;
        // 处理支付宝支持捕获 https://opendocs.alipay.com/mini/framework/events#%E4%BA%8B%E4%BB%B6%E7%9A%84%E6%8D%95%E8%8E%B7%E9%98%B6%E6%AE%B5
        return `${isCapture ? 'capture-' : ''}${isCatch ? 'catch' : 'on'}${shared.capitalize(uniShared.customizeEvent(name))}`;
    },
};
const eventMap = {
    touchstart: 'touchStart',
    touchmove: 'touchMove',
    touchend: 'touchEnd',
    touchcancel: 'touchCancel',
    longtap: 'longTap',
    longpress: 'longTap',
    transitionend: 'transitionEnd',
    animationstart: 'animationStart',
    animationiteration: 'animationIteration',
    animationend: 'animationEnd',
    firstappear: 'firstAppear',
    // map
    markertap: 'markerTap',
    callouttap: 'calloutTap',
    controltap: 'controlTap',
    regionchange: 'regionChange',
    paneltap: 'panelTap',
    // scroll-view
    scrolltoupper: 'scrollToUpper',
    scrolltolower: 'scrollToLower',
    // movable-view
    changeend: 'changeEnd',
    // video
    timeupdate: 'timeUpdate',
    waiting: 'loading',
    fullscreenchange: 'fullScreenChange',
    useraction: 'userAction',
    renderstart: 'renderStart',
    loadedmetadata: 'renderStart',
    // swiper
    animationfinish: 'animationEnd',
    chooseavatar: 'chooseAvatar',
    // page-container
    beforeenter: 'beforeEnter',
    afterenter: 'afterEnter',
    entercancelled: 'enterCancelled',
    beforeleave: 'beforeLeave',
    afterleave: 'afterLeave',
    leavecancelled: 'leaveCancelled',
    clickoverlay: 'clickOverlay',
};

function transformOpenType(node) {
    var _a;
    if (node.type !== compilerCore.NodeTypes.ELEMENT || node.tag !== 'button') {
        return;
    }
    const openTypeProp = compilerCore.findProp(node, 'open-type');
    if (!openTypeProp) {
        return;
    }
    if (openTypeProp.type !== compilerCore.NodeTypes.ATTRIBUTE ||
        ((_a = openTypeProp.value) === null || _a === void 0 ? void 0 : _a.content) !== 'getPhoneNumber') {
        return;
    }
    openTypeProp.value.content = 'getAuthorize';
    const { props } = node;
    props.splice(props.indexOf(openTypeProp) + 1, 0, uniCliShared.createAttributeNode('scope', 'phoneNumber'));
    let getPhoneNumberMethodName = '';
    const getPhoneNumberPropIndex = props.findIndex((prop) => {
        if (prop.type === compilerCore.NodeTypes.DIRECTIVE && prop.name === 'on') {
            const { arg, exp } = prop;
            if ((arg === null || arg === void 0 ? void 0 : arg.type) === compilerCore.NodeTypes.SIMPLE_EXPRESSION &&
                (exp === null || exp === void 0 ? void 0 : exp.type) === compilerCore.NodeTypes.SIMPLE_EXPRESSION &&
                arg.isStatic &&
                arg.content === 'getphonenumber') {
                getPhoneNumberMethodName = exp.content;
                return true;
            }
        }
    });
    if (!getPhoneNumberMethodName) {
        return;
    }
    props.splice(getPhoneNumberPropIndex, 1);
    const method = compilerCore.isSimpleIdentifier(getPhoneNumberMethodName)
        ? getPhoneNumberMethodName
        : `$event => { ${getPhoneNumberMethodName} }`;
    props.push(uniCliShared.createOnDirectiveNode('getAuthorize', `$onAliGetAuthorize(${method},$event)`));
    props.push(uniCliShared.createOnDirectiveNode('error', `$onAliAuthError(${method},$event)`));
}

const transformMPBuiltInTagOptions = {
    propRename: {
        checkbox: {
            foreColor: 'color',
        },
        radio: {
            activeBackgroundColor: 'color',
        },
        slider: {
            activeBackgroundColor: 'active-color',
            foreColor: 'handle-color',
            blockColor: 'handle-color',
            blockSize: 'handle-size',
        },
        switch: {
            activeBackgroundColor: 'color',
        },
        canvas: {
            canvasId: 'id',
        },
        user: {
            canvasId: 'id',
        },
        picker: {
            headerText: 'title',
        },
        // 支付宝小程序不支持 text 的 user-select 属性 https://opendocs.alipay.com/mini/component/text?pathHash=f8422b38#%E5%B1%9E%E6%80%A7%E8%AF%B4%E6%98%8E
        text: {
            userSelect: 'selectable',
        },
    },
    propAdd: {
        canvas: [
            {
                name: 'type',
                value: '2d',
            },
        ],
    },
    tagRename: {
        'list-view': 'scroll-view',
        'list-item': 'view',
        'sticky-header': 'view',
        'sticky-section': 'view',
    },
    classAdd: {
        'sticky-header': 'uni-sticky-header',
        'sticky-section': 'uni-sticky-section',
    },
};
const transformMPBuiltInTag = uniCliShared.createMPBuiltInTagTransform(transformMPBuiltInTagOptions);

function transformLoading(node, context) {
    if (!uniCliShared.isElementNode(node)) {
        return;
    }
    /**
     * loading组件在easycom目录名为uniloading，
     * 不使用loading作为名称，是因为app平台内置了loading，easycom会覆盖内置loading
     * 不使用uni-loading作为名称，是因为uni-ui有同名组件
     */
    if (node.tag === 'loading') {
        uniCliShared.renameMPElement(node, 'uniloading');
        node.tagType = compilerCore.ElementTypes.COMPONENT;
    }
}

const projectConfigFilename = 'mini.project.json';
const COMPONENTS_DIR = 'mycomponents';
const miniProgram = {
    event,
    class: {
        array: false,
    },
    slot: {
        $slots: false,
        // #34818：原生 fallback 依赖实际传入的节点，空包装也会占用插槽。
        // 原生 $slots 以 $default 表示普通默认槽，动态命名槽即使显示也可能缺失，因此这里不启用 checkForwardedSlots。
        // 支付宝 fallback 有 bug，当多个带默认 slot 组件嵌套使用时，所有的默认slot均会显示，如uni-file-picker(image)
        fallbackContent: true,
        dynamicSlotNames: true,
    },
    directive: 'a:',
    component: {
        // 只有组件支持 :host 选择器，还需开启 virtualHost: false (https://opendocs.alipay.com/mini/framework/component-template#%3Ahost%20%E9%80%89%E6%8B%A9%E5%99%A8)
        ':host': true,
        dir: COMPONENTS_DIR,
        getPropertySync: true,
    },
    filter: {
        lang: 'sjs',
        setStyle: true,
    },
};
const nodeTransforms = [
    transformRef,
    transformOpenType,
    // transformMatchMedia,
    uniCliShared.createTransformComponentLink(uniCliShared.COMPONENT_ON_LINK, compilerCore.NodeTypes.ATTRIBUTE),
    uniCliShared.transformTeleport,
];
if (process.env.UNI_APP_X === 'true') {
    nodeTransforms.push(transformMPBuiltInTag, uniCliShared.transformDirection, transformLoading);
}
const compilerOptions = {
    nodeTransforms,
};
const customElements = [
    'lifestyle',
    'life-follow',
    'contact-button',
    'spread',
    'error-view',
    'poster',
    'cashier',
    'ix-grid',
    'ix-native-grid',
    'ix-native-list',
    'mkt',
    'page-container',
    'page-meta',
    'root-portal',
    'share-element',
    'lottie',
    'join-group-chat',
    'subscribe-message',
    'mpaas-component',
    'match-media',
    'ad-feeds',
    'open-avatar',
    ...uniCliShared.getNativeTags(process.env.UNI_INPUT_DIR, process.env.UNI_PLATFORM),
];
const options = {
    cdn: 2,
    vite: {
        inject: {
            uni: [initMiniProgramPlugin.resolveMiniProgramRuntime(__dirname, 'uni.api.esm.js'), 'default'],
        },
        alias: {
            'uni-mp-runtime': initMiniProgramPlugin.resolveMiniProgramRuntime(__dirname, 'uni.mp.esm.js'),
        },
        copyOptions: {
            assets: uniCliShared.createCopyComponentDirs(COMPONENTS_DIR),
            targets: [
                ...(process.env.UNI_APP_X === 'true'
                    ? [uniCliShared.createMiniProgramUasmCopyTarget('mp-alipay')]
                    : []),
                ...(process.env.UNI_MP_PLUGIN ? [uniCliShared.copyMiniProgramPluginJson] : []),
                {
                    src: [
                        'customize-tab-bar',
                        'preload.json',
                        'sitemap.json',
                        ...uniCliShared.getMiniProgramAIPaths(process.env.UNI_INPUT_DIR, process.env.UNI_PLATFORM),
                    ],
                    get dest() {
                        return process.env.UNI_OUTPUT_DIR;
                    },
                },
                uniCliShared.createCopyPluginTarget(['ext.json']),
                ...uniCliShared.copyMiniProgramThemeJson(),
            ],
        },
    },
    global: 'my',
    json: {
        windowOptionsMap: {
            defaultTitle: 'navigationBarTitleText',
            navigationBarFrontColor: 'navigationBarTextStyle',
            pullRefresh: 'enablePullDownRefresh',
            // uni-app x 使用跨平台 bounces，支付宝产物仍输出 allowsBounceVertical。
            get allowsBounceVertical() {
                return process.env.UNI_APP_X === 'true'
                    ? ['bounces', 'allowsBounceVertical']
                    : 'allowsBounceVertical';
            },
            titleBarColor: 'navigationBarBackgroundColor',
            optionMenu: 'optionMenu',
            backgroundColor: ['backgroundColorContent', 'backgroundColor'], // https://opendocs.alipay.com/mini/framework/app-json?pathHash=1bcdd448#window
            usingComponents: 'usingComponents',
            navigationBarShadow: 'navigationBarShadow',
            titleImage: 'titleImage',
            transparentTitle: 'transparentTitle',
            titlePenetrate: 'titlePenetrate',
            onReachBottomDistance: 'onReachBottomDistance',
        },
        tabBarOptionsMap: {
            customize: 'customize',
            textColor: 'color',
            selectedColor: 'selectedColor',
            backgroundColor: 'backgroundColor',
            items: 'list',
            overlay: 'overlay',
        },
        tabBarItemOptionsMap: {
            pagePath: 'pagePath',
            name: 'text',
            icon: 'iconPath',
            activeIcon: 'selectedIconPath',
        },
        formatAppJson(appJson, manifestJson, pageJsons) {
            const { darkmode } = manifestJson[process.env.UNI_PLATFORM] || {};
            delete appJson.darkmode;
            if (typeof darkmode === 'boolean') {
                appJson.darkMode = darkmode;
            }
            if (process.env.UNI_APP_X !== 'true') {
                return;
            }
            [appJson.window, ...Object.values(pageJsons)].forEach((options) => {
                if (typeof (options === null || options === void 0 ? void 0 : options.allowsBounceVertical) === 'boolean') {
                    options.allowsBounceVertical = options.allowsBounceVertical
                        ? 'YES'
                        : 'NO';
                }
            });
            const workerPaths = Array.from(new Set([
                ...uniCliShared.resolveMiniProgramWorkerPaths(),
                ...uniCliShared.resolveMiniProgramUasmWorkerPaths('mp-alipay'),
            ]));
            if (workerPaths.length) {
                appJson.workers = workerPaths;
            }
        },
    },
    app: {
        darkmode: true,
        subpackages: true,
        independentSubpackages: true,
        plugins: true,
        usingComponents: true,
        workers: true,
        normalize(appJson) {
            // 支付宝小程序默认主包，分包 js 模块不共享，会导致 getCurrentInstance，setCurrentInstance 不一致
            appJson.subPackageBuildType = 'shared';
            return appJson;
        },
    },
    project: {
        filename: projectConfigFilename,
        config: ['mini.project.json', 'project.my.json'],
        source,
        normalize(projectJson) {
            var _a;
            const miniprogram = (_a = projectJson.condition) === null || _a === void 0 ? void 0 : _a.miniprogram;
            if (miniprogram && shared.isArray(miniprogram.list) && miniprogram.list.length) {
                const compileModeJson = {
                    modes: [],
                };
                compileModeJson.modes = miniprogram.list.map((item) => {
                    return {
                        title: item.name,
                        page: item.pathName,
                        pageQuery: item.query,
                    };
                });
                const miniIdeDir = path__default.default.join(process.env.UNI_OUTPUT_DIR, '.mini-ide');
                if (!fs__default.default.existsSync(miniIdeDir)) {
                    fs__default.default.mkdirSync(miniIdeDir, { recursive: true });
                    fs__default.default.writeFileSync(path__default.default.join(miniIdeDir, 'compileMode.json'), JSON.stringify(compileModeJson, null, 2));
                }
                delete projectJson.condition;
            }
            return projectJson;
        },
    },
    template: Object.assign(Object.assign({}, miniProgram), { customElements, filter: Object.assign(Object.assign({}, miniProgram.filter), { extname: '.sjs', lang: 'sjs', generate(filter, filename) {
                // TODO 标签内的 code 代码需要独立生成一个 sjs 文件
                // 暂不处理，让开发者自己全部使用 src 引入
                return `<import-sjs name="${filter.name}" from="${filename}.sjs"/>`;
            } }), extname: '.axml', compilerOptions }),
    style: {
        extname: '.acss',
    },
};

const uniMiniProgramAlipayPlugin = {
    name: 'uni:mp-alipay',
    config() {
        const buildOptions = {};
        if (process.env.NODE_ENV === 'production') {
            buildOptions.terserOptions = {
                compress: false,
                mangle: false,
            };
        }
        return {
            define: {
                __VUE_CREATED_DEFERRED__: false,
            },
            build: shared.extend({
                assetsInlineLimit: 0,
            }, buildOptions),
        };
    },
    // fix question/159362
    transform(code, id) {
        if (id.includes('@vue/shared') || id.includes('@vue\\shared')) {
            return {
                code: code.replace('//gs', '//g'),
                map: null,
            };
        }
    },
};
var index = [uniMiniProgramAlipayPlugin, ...initMiniProgramPlugin__default.default(options)];

module.exports = index;
