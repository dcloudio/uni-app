const FORMATTING_OBJECT = -1;
function formatHarmonyConsoleArgs(args) {
    return formatArgs$1(args, true);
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

const formatArgs = formatHarmonyConsoleArgs ;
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

function __f__(type, filename, ...args) {
    const message = formatMessage(type, [...args, filename]);
    return message;
}

export { __f__ };
