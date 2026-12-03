(function () {
    'use strict';

    /******************************************************************************
    Copyright (c) Microsoft Corporation.

    Permission to use, copy, modify, and/or distribute this software for any
    purpose with or without fee is hereby granted.

    THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
    REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
    AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
    INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
    LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
    OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
    PERFORMANCE OF THIS SOFTWARE.
    ***************************************************************************** */
    /* global Reflect, Promise, SuppressedError, Symbol, Iterator */


    function __spreadArray(to, from, pack) {
        if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
            if (ar || !(i in from)) {
                if (!ar) ar = Array.prototype.slice.call(from, 0, i);
                ar[i] = from[i];
            }
        }
        return to.concat(ar || Array.prototype.slice.call(from));
    }

    typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
        var e = new Error(message);
        return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };

    var EXCEPTION_BEGIN_MARK = '---BEGIN:EXCEPTION---';
    var EXCEPTION_END_MARK = '---END:EXCEPTION---';
    function getConsoleError(type, args) {
        if (type !== 'error' || args.length !== 1) {
            return;
        }
        var arg = args[0];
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
    var FORMATTING_OBJECT = -1;
    function formatConsoleArgs(args) {
        return formatArgs$1(args, false);
    }
    function formatArgs$1(args, isHarmony) {
        // 仅限制递归深度并处理循环/重复引用，保留属性、集合和字符串内容。
        // 大日志仍有同步格式化和传输开销，出现实际问题后再评估限额。
        var context = { isHarmony: isHarmony };
        return args.map(function (arg) { return formatArg(arg, 0, context); });
    }
    function formatArg(arg, depth, context) {
        if (depth >= 7) {
            return {
                type: 'object',
                value: '[Maximum depth reached]',
            };
        }
        var type = typeof arg;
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
            value: "function ".concat(value.name, "() {}"),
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
            value: value,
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
            type: type,
            value: String(value),
        };
    }
    function formatObject(value, depth, context) {
        if (!context.references) {
            context.references = { depths: new Map(), changes: [] };
        }
        var _a = context.references, depths = _a.depths, changes = _a.changes;
        var previousDepth = depths.get(value);
        if (previousDepth === FORMATTING_OBJECT) {
            return { type: 'object', value: '[Circular]' };
        }
        // 较浅的位置能展示更多属性，例如同一对象随后作为独立参数输出。
        if (previousDepth !== undefined && previousDepth <= depth) {
            return { type: 'object', value: '[Reference]' };
        }
        var checkpoint = changes.length;
        var expandedDepth = previousDepth;
        depths.set(value, FORMATTING_OBJECT);
        try {
            var result = formatObjectValue(value, depth, context);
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
        catch (_b) {
            // 原生指针等对象可能无法读取；丢弃子树时同步撤销其引用记录。
            while (changes.length > checkpoint) {
                var _c = changes.pop(), object = _c[0], previousDepth_1 = _c[1];
                if (previousDepth_1 === undefined) {
                    depths.delete(object);
                }
                else {
                    depths.set(object, previousDepth_1);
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
                    properties: value.map(function (v, i) {
                        return formatArrayElement(v, i, depth + 1, context);
                    }),
                },
            };
        }
        // Map/Set 统一用 entries 传输，按普通对象渲染的接收端会展示 entries 树。
        if (value instanceof Set) {
            return {
                type: 'object',
                subType: 'set',
                className: 'Set',
                description: "Set(".concat(value.size, ")"),
                value: {
                    entries: Array.from(value).map(function (v) {
                        return formatSetEntry(v, depth + 1, context);
                    }),
                },
            };
        }
        if (value instanceof Map) {
            return {
                type: 'object',
                subType: 'map',
                className: 'Map',
                description: "Map(".concat(value.size, ")"),
                value: {
                    entries: Array.from(value.entries()).map(function (v) {
                        return formatMapEntry(v, depth + 1, context);
                    }),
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
        var className = undefined;
        if (!context.isHarmony) {
            var constructor = value.constructor;
            if (constructor) {
                // @ts-expect-error
                if (constructor.get$UTSMetadata$) {
                    // @ts-expect-error
                    className = constructor.get$UTSMetadata$().name;
                }
            }
        }
        var entries = Object.entries(value);
        if (isHarmonyBuilderParams(value)) {
            entries = entries.filter(function (_a) {
                var key = _a[0];
                return key !== 'modifier' && key !== 'nodeContent';
            });
        }
        return {
            type: 'object',
            className: className,
            value: {
                properties: entries.map(function (entry) {
                    return formatObjectProperty(entry[0], entry[1], depth + 1, context);
                }),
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
                properties: Object.entries(value.$.type).map(function (_a) {
                    var name = _a[0], value = _a[1];
                    return formatObjectProperty(name, value, depth + 1, context);
                }),
            },
        };
    }
    function formatComponentInternalInstance(value, depth, context) {
        return {
            type: 'object',
            className: 'ComponentInternalInstance',
            value: {
                properties: Object.entries(value.type).map(function (_a) {
                    var name = _a[0], value = _a[1];
                    return formatObjectProperty(name, value, depth + 1, context);
                }),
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
                    .filter(function (_a) {
                    var name = _a[0];
                    return [
                        'id',
                        'tagName',
                        'nodeName',
                        'dataset',
                        'offsetTop',
                        'offsetLeft',
                        'style',
                    ].includes(name);
                })
                    .map(function (_a) {
                    var name = _a[0], value = _a[1];
                    return formatObjectProperty(name, value, depth + 1, context);
                }),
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
                properties: Object.entries(style.$styles).map(function (_a) {
                    var name = _a[0], value = _a[1];
                    return formatObjectProperty(name, value, depth + 1, context);
                }),
            },
        };
    }
    function formatObjectProperty(name, value, depth, context) {
        var result = formatArg(value, depth, context);
        result.name = name;
        return result;
    }
    function formatArrayElement(value, index, depth, context) {
        var result = formatArg(value, depth, context);
        result.name = "".concat(index);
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

    var CONSOLE_TYPES = ['log', 'warn', 'error', 'info', 'debug'];
    var originalConsole = /*@__PURE__*/ CONSOLE_TYPES.reduce(function (methods, type) {
        methods[type] = console[type].bind(console);
        return methods;
    }, {});

    var sendError = null;
    // App.onError会监听到两类错误，一类是小程序自身抛出的，一类是 vue 的 errorHandler 触发的
    // uni.onError 和 App.onError 会同时监听到错误(主要是App.onError监听之前的错误)，所以需要用 Set 来去重
    // uni.onError 会在 App.onError 上边同时增加监听，因为要监听 vue 的errorHandler
    // 目前 vue 的 errorHandler 仅会callHook('onError')，所以需要把uni.onError的也挂在 App.onError 上
    var errorQueue = new Set();
    var errorExtra = {};
    function sendErrorMessages(errors) {
        if (sendError == null) {
            errors.forEach(function (error) {
                errorQueue.add(error);
            });
            return;
        }
        var data = errors
            .map(function (err) {
            if (typeof err === 'string') {
                return err;
            }
            var isPromiseRejection = err && 'promise' in err && 'reason' in err;
            var prefix = isPromiseRejection ? 'UnhandledPromiseRejection: ' : '';
            if (isPromiseRejection) {
                err = err.reason;
            }
            return prefix + formatConsoleError(err);
        })
            .filter(Boolean);
        if (data.length > 0) {
            sendError(JSON.stringify(Object.assign({
                type: 'error',
                data: data,
            }, errorExtra)));
        }
    }
    function setSendError(value, extra) {
        if (extra === void 0) { extra = {}; }
        sendError = value;
        Object.assign(errorExtra, extra);
        if (value != null && errorQueue.size > 0) {
            var errors = Array.from(errorQueue);
            errorQueue.clear();
            sendErrorMessages(errors);
        }
    }

    var formatArgs = formatConsoleArgs;
    function formatMessage(type, args) {
        var messageType = type === 'warn' ? 'warning' : type;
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

    var sendConsole = null;
    var messageQueue = [];
    var messageExtra = {};
    function sendConsoleMessages(messages) {
        if (sendConsole == null) {
            messageQueue.push.apply(messageQueue, messages);
            return;
        }
        sendConsole(JSON.stringify(Object.assign({
            type: 'console',
            data: messages,
        }, messageExtra)));
    }
    function setSendConsole(value, extra) {
        if (extra === void 0) { extra = {}; }
        sendConsole = value;
        Object.assign(messageExtra, extra);
        if (value != null && messageQueue.length > 0) {
            var messages = messageQueue.slice();
            messageQueue.length = 0;
            sendConsoleMessages(messages);
        }
    }
    var atFileRegex = /^\s*at\s+[\w/./-]+:\d+$/;
    function rewriteConsole() {
        function wrapConsole(type) {
            return function () {
                var args = [];
                for (var _i = 0; _i < arguments.length; _i++) {
                    args[_i] = arguments[_i];
                }
                {
                    var originalArgs = __spreadArray([], args, true);
                    if (originalArgs.length) {
                        var maybeAtFile = originalArgs[originalArgs.length - 1];
                        // 移除最后的 at pages/index/index.uvue:6
                        if (typeof maybeAtFile === 'string' &&
                            atFileRegex.test(maybeAtFile)) {
                            originalArgs.pop();
                        }
                    }
                    originalConsole[type].apply(originalConsole, originalArgs);
                }
                var error = getConsoleError(type, args);
                if (error !== undefined) {
                    sendErrorMessages([error]);
                    return;
                }
                sendConsoleMessages([formatMessage(type, args)]);
            };
        }
        // 百度小程序不允许赋值，所以需要判断是否可写
        if (isConsoleWritable()) {
            CONSOLE_TYPES.forEach(function (type) {
                console[type] = wrapConsole(type);
            });
            return function restoreConsole() {
                CONSOLE_TYPES.forEach(function (type) {
                    console[type] = originalConsole[type];
                });
            };
        }
        return function restoreConsole() {
        };
    }
    function isConsoleWritable() {
        var value = console.log;
        var sym = Symbol();
        try {
            // @ts-expect-error
            console.log = sym;
        }
        catch (ex) {
            return false;
        }
        // @ts-expect-error
        var isWritable = console.log === sym;
        console.log = value;
        return isWritable;
    }

    function initUniWebviewRuntimeService() {
        if (window.__UNI_CONSOLE_WEBVIEW__)
            return;
        window.__UNI_CONSOLE_WEBVIEW__ = true;
        var channel = "[web-view]".concat(window.__UNI_PAGE_ROUTE__ ? "[".concat(window.__UNI_PAGE_ROUTE__, "]") : '');
        rewriteConsole();
        setSendConsole(function (data) {
            sendToService(data);
        }, {
            channel: channel,
        });
        setSendError(function (data) {
            sendToService(data);
        }, {
            channel: channel,
        });
        // 监听同步错误
        window.addEventListener('error', function (event) {
            sendErrorMessages([event.error]);
        });
        // 监听Promise未处理的异步错误
        window.addEventListener('unhandledrejection', function (event) {
            sendErrorMessages([event]);
        });
    }
    function sendToService(data) {
        // 发送数据到 service 层
        var serviceMessage = {
            type: 'WEB_INVOKE_APPSERVICE',
            args: {
                data: {
                    name: 'console',
                    arg: data,
                },
            },
        };
        // @ts-expect-error
        if (window.__uniapp_x_postMessageToService) {
            // @ts-expect-error
            return window.__uniapp_x_postMessageToService(serviceMessage);
        }
        else {
            // @ts-expect-error
            return window.__uniapp_x_.postMessageToService(JSON.stringify(serviceMessage));
        }
    }
    initUniWebviewRuntimeService();

})();
