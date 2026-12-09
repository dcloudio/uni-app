function currentPageCaptureScreenshot(fullPage, callback) {
    var _a;
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    (_a = currentPage.vm) === null || _a === void 0 ? void 0 : _a.$viewToTempFilePath({
        wholeContent: fullPage,
        overwrite: true,
        success: (res) => {
            const fileManager = uni.getFileSystemManager();
            // @ts-expect-error
            fileManager.readFile({
                encoding: 'base64',
                filePath: res.tempFilePath,
                success(readFileRes) {
                    callback(readFileRes.data, '');
                },
                fail(err) {
                    callback('', `captureScreenshot fail: ${JSON.stringify(err)}`);
                },
            });
        },
        fail: (err) => {
            callback('', `captureScreenshot fail: ${JSON.stringify(err)}`);
        },
    });
}

/// <reference types="@dcloudio/uni-app-x/types/uni/global" />
function initRuntimeSocket(hosts, port, id) {
    if (hosts == '' || port == '' || id == '')
        return Promise.resolve(null);
    return hosts
        .split(',')
        .reduce((promise, host) => {
        return promise.then((socket) => {
            if (socket != null)
                return Promise.resolve(socket);
            return tryConnectSocket(host, port, id);
        });
    }, Promise.resolve(null));
}
const SOCKET_TIMEOUT = 500;
function tryConnectSocket(host, port, id) {
    return new Promise((resolve, reject) => {
        const socket = uni.connectSocket({
            url: `ws://${host}:${port}/${id}`,
            multiple: true, // 支付宝小程序 是否开启多实例
            fail() {
                resolve(null);
            },
        });
        const timer = setTimeout(() => {
            // @ts-expect-error
            socket.close({
                code: 1006,
                reason: 'connect timeout',
            });
            resolve(null);
        }, SOCKET_TIMEOUT);
        socket.onOpen((e) => {
            clearTimeout(timer);
            resolve(socket);
        });
        socket.onClose((e) => {
            clearTimeout(timer);
            resolve(null);
        });
        socket.onError((e) => {
            clearTimeout(timer);
            resolve(null);
        });
        // 接收 hx 消息，处理截屏请求
        socket.onMessage((result) => {
            const message = JSON.parse(result.data);
            if (message['type'] == 'screencap') {
                const id = message['id'];
                currentPageCaptureScreenshot(message.fullPage, (base64, error) => {
                    socket.send({
                        data: JSON.stringify({
                            id,
                            base64,
                            error,
                        }),
                    });
                });
            }
            resolve(null);
        });
    });
}

const EXCEPTION_BEGIN_MARK = '---BEGIN:EXCEPTION---';
const EXCEPTION_END_MARK = '---END:EXCEPTION---';
function getConsoleError(type, args) {
    if (type !== 'error' || args.length !== 1) {
        return;
    }
    const arg = args[0];
    if (typeof arg === 'string' && arg.startsWith(EXCEPTION_BEGIN_MARK)) {
        return arg.slice(EXCEPTION_BEGIN_MARK.length, -EXCEPTION_END_MARK.length);
    }
    if (arg instanceof Error) {
        return arg;
    }
}
function formatConsoleError(error) {
    if (error instanceof Error && error.stack) {
        if (error.message && !error.stack.includes(error.message)) {
            return error.message + '\n' + error.stack;
        }
        return error.stack;
    }
    if (typeof error === 'object' && error !== null) {
        try {
            return String(JSON.stringify(error));
        }
        catch (serializationError) {
            return String(serializationError);
        }
    }
    return String(error);
}
const FORMATTING_OBJECT = -1;
function formatConsoleArgs(args) {
    return formatArgs$1(args, false);
}
function formatArgs$1(args, isHarmony) {
    // 仅限制递归深度并处理循环/重复引用，保留属性、集合和字符串内容。
    // 大日志仍有同步格式化和传输开销，出现实际问题后再评估限额。
    const context = { isHarmony };
    return args.map((arg) => formatArg(arg, 0, context));
}
function formatArg(arg, depth, context) {
    if (depth >= 7) {
        return {
            type: 'object',
            value: '[Maximum depth reached]',
        };
    }
    const type = typeof arg;
    switch (type) {
        case 'string':
            return formatString(arg);
        case 'number':
            return formatNumber(arg);
        case 'boolean':
            return formatBoolean(arg);
        case 'object':
            return arg === null
                ? { type: 'null' }
                : formatObject(arg, depth, context);
        case 'undefined':
            return formatUndefined();
        case 'function':
            return formatFunction(arg);
        case 'symbol':
            if (context.isHarmony) {
                return formatUnknown('symbol', arg);
            }
            else {
                return formatSymbol(arg);
            }
        case 'bigint':
            return formatBigInt(arg);
    }
}
function formatFunction(value) {
    return {
        type: 'function',
        value: `function ${value.name}() {}`,
    };
}
function formatUndefined() {
    return {
        type: 'undefined',
    };
}
function formatBoolean(value) {
    return {
        type: 'boolean',
        value: String(value),
    };
}
function formatNumber(value) {
    return {
        type: 'number',
        value: String(value),
    };
}
function formatBigInt(value) {
    return {
        type: 'bigint',
        value: String(value),
    };
}
function formatString(value) {
    return {
        type: 'string',
        value,
    };
}
function formatSymbol(value) {
    return {
        type: 'symbol',
        value: value.description,
    };
}
function formatUnknown(type, value) {
    return {
        type,
        value: String(value),
    };
}
function formatObject(value, depth, context) {
    if (!context.references) {
        context.references = { depths: new Map(), changes: [] };
    }
    const { depths, changes } = context.references;
    const previousDepth = depths.get(value);
    if (previousDepth === FORMATTING_OBJECT) {
        return { type: 'object', value: '[Circular]' };
    }
    // 较浅的位置能展示更多属性，例如同一对象随后作为独立参数输出。
    if (previousDepth !== undefined && previousDepth <= depth) {
        return { type: 'object', value: '[Reference]' };
    }
    const checkpoint = changes.length;
    let expandedDepth = previousDepth;
    depths.set(value, FORMATTING_OBJECT);
    try {
        const result = formatObjectValue(value, depth, context);
        if (result.subType === undefined ||
            result.subType === 'array' ||
            result.subType === 'map' ||
            result.subType === 'set') {
            expandedDepth = depth;
            if (depth > 0) {
                changes.push([value, previousDepth]);
            }
        }
        return result;
    }
    catch (_a) {
        // 原生指针等对象可能无法读取；丢弃子树时同步撤销其引用记录。
        while (changes.length > checkpoint) {
            const [object, previousDepth] = changes.pop();
            if (previousDepth === undefined) {
                depths.delete(object);
            }
            else {
                depths.set(object, previousDepth);
            }
        }
        return { type: 'object', value: { properties: [] } };
    }
    finally {
        if (expandedDepth === undefined) {
            depths.delete(value);
        }
        else {
            depths.set(value, expandedDepth);
        }
        // 顶层参数已完成，后续参数回退时不再需要这些历史记录。
        if (depth === 0) {
            changes.length = 0;
        }
    }
}
function formatObjectValue(value, depth, context) {
    if (!context.isHarmony) {
        if (isComponentPublicInstance(value)) {
            return formatComponentPublicInstance(value, depth, context);
        }
        if (isComponentInternalInstance(value)) {
            return formatComponentInternalInstance(value, depth, context);
        }
        if (isUniElement(value)) {
            return formatUniElement(value, depth, context);
        }
        if (isCSSStyleDeclaration(value)) {
            return formatCSSStyleDeclaration(value, depth, context);
        }
    }
    if (Array.isArray(value)) {
        return {
            type: 'object',
            subType: 'array',
            value: {
                properties: value.map((v, i) => formatArrayElement(v, i, depth + 1, context)),
            },
        };
    }
    // Map/Set 统一用 entries 传输，按普通对象渲染的接收端会展示 entries 树。
    if (value instanceof Set) {
        return {
            type: 'object',
            subType: 'set',
            className: 'Set',
            description: `Set(${value.size})`,
            value: {
                entries: Array.from(value).map((v) => formatSetEntry(v, depth + 1, context)),
            },
        };
    }
    if (value instanceof Map) {
        return {
            type: 'object',
            subType: 'map',
            className: 'Map',
            description: `Map(${value.size})`,
            value: {
                entries: Array.from(value.entries()).map((v) => formatMapEntry(v, depth + 1, context)),
            },
        };
    }
    if (value instanceof Promise) {
        return {
            type: 'object',
            subType: 'promise',
            value: {
                properties: [],
            },
        };
    }
    if (value instanceof RegExp) {
        return {
            type: 'object',
            subType: 'regexp',
            value: String(value),
            className: 'Regexp',
        };
    }
    if (value instanceof Date) {
        return {
            type: 'object',
            subType: 'date',
            value: String(value),
            className: 'Date',
        };
    }
    if (value instanceof Error) {
        return {
            type: 'object',
            subType: 'error',
            value: value.message || String(value),
            className: value.name || 'Error',
        };
    }
    let className = undefined;
    if (!context.isHarmony) {
        const constructor = value.constructor;
        if (constructor) {
            // @ts-expect-error
            if (constructor.get$UTSMetadata$) {
                // @ts-expect-error
                className = constructor.get$UTSMetadata$().name;
            }
        }
    }
    let entries = Object.entries(value);
    if (isHarmonyBuilderParams(value)) {
        entries = entries.filter(([key]) => key !== 'modifier' && key !== 'nodeContent');
    }
    return {
        type: 'object',
        className,
        value: {
            properties: entries.map((entry) => formatObjectProperty(entry[0], entry[1], depth + 1, context)),
        },
    };
}
function isHarmonyBuilderParams(value) {
    return value.modifier && value.modifier._attribute && value.nodeContent;
}
function isComponentPublicInstance(value) {
    return value.$ && isComponentInternalInstance(value.$);
}
function isComponentInternalInstance(value) {
    return value.type && value.uid != null && value.appContext;
}
function formatComponentPublicInstance(value, depth, context) {
    return {
        type: 'object',
        className: 'ComponentPublicInstance',
        value: {
            properties: Object.entries(value.$.type).map(([name, value]) => formatObjectProperty(name, value, depth + 1, context)),
        },
    };
}
function formatComponentInternalInstance(value, depth, context) {
    return {
        type: 'object',
        className: 'ComponentInternalInstance',
        value: {
            properties: Object.entries(value.type).map(([name, value]) => formatObjectProperty(name, value, depth + 1, context)),
        },
    };
}
function isUniElement(value) {
    return value.style && value.tagName != null && value.nodeName != null;
}
function formatUniElement(value, depth, context) {
    return {
        type: 'object',
        // 非 x 没有 UniElement 的概念
        // className: 'UniElement',
        value: {
            properties: Object.entries(value)
                .filter(([name]) => [
                'id',
                'tagName',
                'nodeName',
                'dataset',
                'offsetTop',
                'offsetLeft',
                'style',
            ].includes(name))
                .map(([name, value]) => formatObjectProperty(name, value, depth + 1, context)),
        },
    };
}
function isCSSStyleDeclaration(value) {
    return (typeof value.getPropertyValue === 'function' &&
        typeof value.setProperty === 'function' &&
        value.$styles);
}
function formatCSSStyleDeclaration(style, depth, context) {
    return {
        type: 'object',
        value: {
            properties: Object.entries(style.$styles).map(([name, value]) => formatObjectProperty(name, value, depth + 1, context)),
        },
    };
}
function formatObjectProperty(name, value, depth, context) {
    const result = formatArg(value, depth, context);
    result.name = name;
    return result;
}
function formatArrayElement(value, index, depth, context) {
    const result = formatArg(value, depth, context);
    result.name = `${index}`;
    return result;
}
function formatSetEntry(value, depth, context) {
    return {
        value: formatArg(value, depth, context),
    };
}
function formatMapEntry(value, depth, context) {
    return {
        key: formatArg(value[0], depth, context),
        value: formatArg(value[1], depth, context),
    };
}

const CONSOLE_TYPES = ['log', 'warn', 'error', 'info', 'debug'];
const originalConsole = /*@__PURE__*/ CONSOLE_TYPES.reduce((methods, type) => {
    methods[type] = console[type].bind(console);
    return methods;
}, {});

let sendError = null;
// App.onError会监听到两类错误，一类是小程序自身抛出的，一类是 vue 的 errorHandler 触发的
// uni.onError 和 App.onError 会同时监听到错误(主要是App.onError监听之前的错误)，所以需要用 Set 来去重
// uni.onError 会在 App.onError 上边同时增加监听，因为要监听 vue 的errorHandler
// 目前 vue 的 errorHandler 仅会callHook('onError')，所以需要把uni.onError的也挂在 App.onError 上
const errorQueue = new Set();
const errorExtra = {};
function sendErrorMessages(errors) {
    if (sendError == null) {
        errors.forEach((error) => {
            errorQueue.add(error);
        });
        return;
    }
    const data = errors
        .map((err) => {
        if (typeof err === 'string') {
            return err;
        }
        const isPromiseRejection = err && 'promise' in err && 'reason' in err;
        const prefix = isPromiseRejection ? 'UnhandledPromiseRejection: ' : '';
        if (isPromiseRejection) {
            err = err.reason;
        }
        return prefix + formatConsoleError(err);
    })
        .filter(Boolean);
    if (data.length > 0) {
        sendError(JSON.stringify(Object.assign({
            type: 'error',
            data,
        }, errorExtra)));
    }
}
function setSendError(value, extra = {}) {
    sendError = value;
    Object.assign(errorExtra, extra);
    if (value != null && errorQueue.size > 0) {
        const errors = Array.from(errorQueue);
        errorQueue.clear();
        sendErrorMessages(errors);
    }
}
function initOnError() {
    function onError(error) {
        try {
            // 小红书小程序 socket.send 时，会报错，onError错误信息为：
            // Cannot create property 'errMsg' on string 'taskId'
            // 导致陷入死循环
            if (typeof PromiseRejectionEvent !== 'undefined' &&
                error instanceof PromiseRejectionEvent &&
                error.reason instanceof Error &&
                error.reason.message &&
                error.reason.message.includes(`Cannot create property 'errMsg' on string 'taskId`)) {
                return;
            }
            if (process.env.UNI_CONSOLE_KEEP_ORIGINAL) {
                originalConsole.error(error);
            }
            sendErrorMessages([error]);
        }
        catch (err) {
            originalConsole.error(err);
        }
    }
    if (typeof uni !== 'undefined') {
        if (typeof uni.onError === 'function') {
            uni.onError(onError);
        }
        if (typeof uni.onUnhandledRejection === 'function') {
            uni.onUnhandledRejection(onError);
        }
    }
    return function offError() {
        if (typeof uni !== 'undefined') {
            if (typeof uni.offError === 'function') {
                uni.offError(onError);
            }
            if (typeof uni.offUnhandledRejection === 'function') {
                uni.offUnhandledRejection(onError);
            }
        }
    };
}

const formatArgs = formatConsoleArgs;
function formatMessage(type, args) {
    const messageType = type === 'warn' ? 'warning' : type;
    try {
        return {
            type: messageType,
            args: formatArgs(args),
        };
    }
    catch (e) {
        // originalConsole.error(e)
    }
    return {
        type: messageType,
        args: [],
    };
}

let sendConsole = null;
const messageQueue = [];
const messageExtra = {};
function sendConsoleMessages(messages) {
    if (sendConsole == null) {
        messageQueue.push(...messages);
        return;
    }
    sendConsole(JSON.stringify(Object.assign({
        type: 'console',
        data: messages,
    }, messageExtra)));
}
function setSendConsole(value, extra = {}) {
    sendConsole = value;
    Object.assign(messageExtra, extra);
    if (value != null && messageQueue.length > 0) {
        const messages = messageQueue.slice();
        messageQueue.length = 0;
        sendConsoleMessages(messages);
    }
}
const atFileRegex = /^\s*at\s+[\w/./-]+:\d+$/;
function rewriteConsole() {
    {
        if (typeof UTSProxyObject === 'object' &&
            UTSProxyObject !== null &&
            typeof UTSProxyObject.invokeSync === 'function') {
            UTSProxyObject.invokeSync('__UniConsole', 'setSendConsoleMessages', [
                [sendConsoleMessages],
                [],
            ]);
        }
    }
    function wrapConsole(type) {
        return function (...args) {
            if (process.env.UNI_CONSOLE_KEEP_ORIGINAL) {
                const originalArgs = [...args];
                if (originalArgs.length) {
                    const maybeAtFile = originalArgs[originalArgs.length - 1];
                    // 移除最后的 at pages/index/index.uvue:6
                    if (typeof maybeAtFile === 'string' &&
                        atFileRegex.test(maybeAtFile)) {
                        originalArgs.pop();
                    }
                }
                originalConsole[type](...originalArgs);
            }
            const error = getConsoleError(type, args);
            if (error !== undefined) {
                sendErrorMessages([error]);
                return;
            }
            sendConsoleMessages([formatMessage(type, args)]);
        };
    }
    // 百度小程序不允许赋值，所以需要判断是否可写
    if (isConsoleWritable()) {
        CONSOLE_TYPES.forEach((type) => {
            console[type] = wrapConsole(type);
        });
        return function restoreConsole() {
            CONSOLE_TYPES.forEach((type) => {
                console[type] = originalConsole[type];
            });
        };
    }
    else {
        {
            if (typeof uni !== 'undefined' && uni.__f__) {
                const oldLog = uni.__f__;
                if (oldLog) {
                    // 重写 uni.__f__ 方法，这样的话，仅能打印开发者代码里的日志，其他没有被重写为__f__的日志将无法打印（比如uni-app框架、小程序框架等）
                    uni.__f__ = function (...args) {
                        const [type, filename, ...rest] = args;
                        // 原始日志移除 filename
                        oldLog(type, '', ...rest);
                        sendConsoleMessages([formatMessage(type, [...rest, filename])]);
                    };
                    return function restoreConsole() {
                        uni.__f__ = oldLog;
                    };
                }
            }
        }
    }
    return function restoreConsole() {
        {
            if (typeof UTSProxyObject === 'object' &&
                UTSProxyObject !== null &&
                typeof UTSProxyObject.invokeSync === 'function') {
                UTSProxyObject.invokeSync('__UniConsole', 'restoreConsole', [[], []]);
            }
        }
    };
}
function isConsoleWritable() {
    const value = console.log;
    const sym = Symbol();
    try {
        // @ts-expect-error
        console.log = sym;
    }
    catch (ex) {
        return false;
    }
    // @ts-expect-error
    const isWritable = console.log === sym;
    console.log = value;
    return isWritable;
}

const UNI_CONSOLE_RUNTIME_PROMISE = '__uni_console_runtime_promise__';
function initRuntimeSocketService() {
    const hosts = process.env.UNI_SOCKET_HOSTS;
    const port = process.env.UNI_SOCKET_PORT;
    const id = process.env.UNI_SOCKET_ID;
    if (!hosts || !port || !id)
        return Promise.resolve(false);
    const runtimeGlobal = getRuntimeGlobal();
    const existingPromise = runtimeGlobal === null || runtimeGlobal === void 0 ? void 0 : runtimeGlobal[UNI_CONSOLE_RUNTIME_PROMISE];
    if (existingPromise) {
        return existingPromise;
    }
    let runtimePromise = initRuntimeSocketServiceOnce(hosts, port, id);
    if (runtimeGlobal) {
        // 独立分包与主包可能各自打包一份 uni-console 运行时，用小程序全局对象避免重复建 socket、重复改写 console。
        runtimePromise = runtimePromise.then((success) => {
            if (!success &&
                runtimeGlobal[UNI_CONSOLE_RUNTIME_PROMISE] === runtimePromise) {
                delete runtimeGlobal[UNI_CONSOLE_RUNTIME_PROMISE];
            }
            return success;
        }, (error) => {
            if (runtimeGlobal[UNI_CONSOLE_RUNTIME_PROMISE] === runtimePromise) {
                delete runtimeGlobal[UNI_CONSOLE_RUNTIME_PROMISE];
            }
            throw error;
        });
        runtimeGlobal[UNI_CONSOLE_RUNTIME_PROMISE] = runtimePromise;
    }
    return runtimePromise;
}
function initRuntimeSocketServiceOnce(hosts, port, id) {
    // 百度小程序需要延迟初始化，不然会存在循环引用问题vendor.js
    const lazy = typeof swan !== 'undefined';
    // 重写需要同步，避免丢失早期日志信息
    let restoreError = lazy ? () => { } : initOnError();
    let restoreConsole = lazy ? () => { } : rewriteConsole();
    // 百度小程序需要异步初始化，不然调用 uni.connectSocket 会循环引入vendor.js
    return Promise.resolve().then(() => {
        if (lazy) {
            restoreError = initOnError();
            restoreConsole = rewriteConsole();
        }
        return initRuntimeSocket(hosts, port, id).then((socket) => {
            if (!socket) {
                restoreError();
                restoreConsole();
                originalConsole.error(wrapError('开发模式下日志通道建立 socket 连接失败。'));
                originalConsole.error(wrapError('如果是运行到真机，请确认手机与电脑处于同一网络。'));
                return false;
            }
            socket.onClose(() => {
                if (process.env.UNI_DEBUG) {
                    originalConsole.log(`uni-app:[${Date.now()}][socket]`, 'connect close and restore');
                }
                // @ts-expect-error
                {
                    originalConsole.error(wrapError('手机端日志通道 socket 连接已断开，请重启基座应用或重新运行。'));
                }
                restoreError();
                restoreConsole();
            });
            setSendConsole((data) => {
                if (process.env.UNI_DEBUG) {
                    originalConsole.log(`uni-app:[${Date.now()}][console]`, data);
                }
                socket.send({
                    data,
                });
            });
            setSendError((data) => {
                if (process.env.UNI_DEBUG) {
                    originalConsole.log(`uni-app:[${Date.now()}][error]`, data);
                }
                socket.send({
                    data,
                });
            });
            return true;
        });
    });
}
const ERROR_CHAR = '\u200C';
function wrapError(error) {
    return `${ERROR_CHAR}${error}${ERROR_CHAR}`;
}
function getRuntimeGlobal() {
    const miniProgramGlobal = getMiniProgramGlobal();
    if (miniProgramGlobal) {
        return miniProgramGlobal;
    }
    if (typeof globalThis !== 'undefined') {
        return globalThis;
    }
}
function getMiniProgramGlobal() {
    if (typeof wx !== 'undefined') {
        return wx;
    }
    else if (typeof my !== 'undefined') {
        return my;
    }
    else if (typeof tt !== 'undefined') {
        return tt;
    }
    else if (typeof swan !== 'undefined') {
        return swan;
    }
    else if (typeof qq !== 'undefined') {
        return qq;
    }
    else if (typeof ks !== 'undefined') {
        return ks;
    }
    else if (typeof jd !== 'undefined') {
        return jd;
    }
    else if (typeof xhs !== 'undefined') {
        return xhs;
    }
    else if (typeof has !== 'undefined') {
        return has;
    }
    else if (typeof qa !== 'undefined') {
        return qa;
    }
}
initRuntimeSocketService();

export { initRuntimeSocketService };
