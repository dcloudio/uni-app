(function (exports) {
    'raw js';
    'use strict';

    function arrayPop(array) {
        if (array.length === 0) {
            return null;
        }
        return array.pop();
    }
    function arrayShift(array) {
        if (array.length === 0) {
            return null;
        }
        return array.shift();
    }
    function arrayFind(array, predicate) {
        const index = array.findIndex(predicate);
        if (index < 0) {
            return null;
        }
        return array[index];
    }
    function arrayFindLast(array, predicate) {
        // Vue 在缺少 findLastIndex 时也会提供代理方法，因此要检查 Array.prototype。
        // 框架没有高频调用，按需检测可识别后加载的 polyfill，并沿用 Vue 代理避免逐项追踪。
        if (typeof Array.prototype.findLastIndex !== 'function') {
            for (let i = array.length - 1; i >= 0; i--) {
                if (predicate(array[i], i, array)) {
                    return array[i];
                }
            }
            return null;
        }
        const index = array.findLastIndex(predicate);
        if (index < 0) {
            return null;
        }
        return array[index];
    }
    function arrayAt(array, index) {
        const length = array.length;
        if (index < -length || index >= length) {
            return null;
        }
        // 兼容没有 Array.prototype.at 的浏览器，先向零取整，再从末尾换算负索引。
        index = Math.trunc(index) || 0;
        return array[index < 0 ? length + index : index];
    }

    /**
     * copy from @uts/shared
     */
    const UTS_CLASS_METADATA_KIND_LIST = [0, 1, 2];

    function getType(val) {
        return Object.prototype.toString.call(val).slice(8, -1).toLowerCase();
    }
    function isPlainObject(val) {
        if (val == null || typeof val !== 'object') {
            return false;
        }
        const proto = Object.getPrototypeOf(val);
        return proto === Object.prototype || proto === null;
    }

    // TODO 实现UTSError
    class UTSError extends Error {
        constructor(message) {
            super(message);
        }
    }

    function isUTSMetadata(metadata) {
        return !!(metadata &&
            UTS_CLASS_METADATA_KIND_LIST.includes(metadata.kind) &&
            metadata.interfaces);
    }
    function isNativeType(proto) {
        return !proto || proto === Object.prototype;
    }
    const utsMetadataKey = "$UTSMetadata$" /* IDENTIFIER.UTS_METADATA */;
    /**
     * 处理复杂的继承关系。
     * 例如：
     * class A extends abstract class B，abstract class B implements interface C
     * new A() instanceof C -> true
     */
    function getParentTypeList(type) {
        const metadata = utsMetadataKey in type ? type[utsMetadataKey] : {};
        let interfaces = [];
        if (!isUTSMetadata(metadata)) {
            interfaces = [];
        }
        else {
            interfaces = metadata.interfaces || [];
        }
        const proto = Object.getPrototypeOf(type);
        if (!isNativeType(proto)) {
            interfaces.push(proto.constructor);
        }
        return interfaces;
    }
    function isImplementationOf(leftType, rightType, visited = []) {
        if (isNativeType(leftType)) {
            return false;
        }
        if (leftType === rightType) {
            return true;
        }
        visited.push(leftType);
        const parentTypeList = getParentTypeList(leftType);
        return parentTypeList.some((parentType) => {
            if (visited.includes(parentType)) {
                return false;
            }
            return isImplementationOf(parentType, rightType, visited);
        });
    }
    function isInstanceOf(value, type) {
        if (type === UTSValueIterable) {
            return value && value[Symbol.iterator];
        }
        const isNativeInstanceofType = value instanceof type;
        if (isNativeInstanceofType || typeof value !== 'object' || value === null) {
            return isNativeInstanceofType;
        }
        const proto = Object.getPrototypeOf(value).constructor;
        return isImplementationOf(proto, type);
    }
    function isBaseType(type) {
        return type === Number || type === String || type === Boolean;
    }
    function isUnknownType(type) {
        return type === 'Unknown';
    }
    function isAnyType(type) {
        return type === 'Any';
    }
    function isUTSType(type) {
        return type && type.prototype && type.prototype instanceof UTSType;
    }
    function normalizeGenericValue(value, genericType, isJSONParse = false) {
        return value == null
            ? null
            : isBaseType(genericType) ||
                isUnknownType(genericType) ||
                isAnyType(genericType)
                ? value
                : genericType === Array
                    ? new Array(...value)
                    : new genericType(value, undefined, isJSONParse);
    }
    class UTSType {
        static get$UTSMetadata$(...args) {
            return {
                name: '',
                kind: 2 /* UTS_CLASS_METADATA_KIND.TYPE */,
                interfaces: [],
                fields: {},
            };
        }
        get $UTSMetadata$() {
            return UTSType.get$UTSMetadata$();
        }
        // TODO 缓存withGenerics结果
        static withGenerics(parent, generics, isJSONParse = false) {
            // 仅JSON.parse uni.request内报错，其他地方不报错
            // generic类型为UTSType子类或Array或基础类型，否则报错
            if (isJSONParse) {
                const illegalGeneric = generics.find((item) => !(item === Array ||
                    isBaseType(item) ||
                    isUnknownType(item) ||
                    isAnyType(item) ||
                    item === UTSJSONObject ||
                    (item.prototype && item.prototype instanceof UTSType)));
                if (illegalGeneric) {
                    throw new Error('Generic is not UTSType or Array or UTSJSONObject or base type, generic: ' +
                        illegalGeneric);
                }
            }
            if (parent === Array) {
                // 不带泛型的Array有一部分不会进入这里，需要在构造type时处理
                return class UTSArray extends UTSType {
                    constructor(options, isJSONParse = false) {
                        if (!Array.isArray(options)) {
                            throw new UTSError(`Failed to contruct type, ${options} is not an array`);
                        }
                        super();
                        // @ts-expect-error
                        return options.map((item) => {
                            return normalizeGenericValue(item, generics[0], isJSONParse);
                        });
                    }
                };
            }
            else if (parent === Map || parent === WeakMap) {
                return class UTSMap extends UTSType {
                    constructor(options, isJSONParse = false) {
                        if (options == null || typeof options !== 'object') {
                            throw new UTSError(`Failed to contruct type, ${options} is not an object`);
                        }
                        super();
                        const obj = new parent();
                        for (const key in options) {
                            obj.set(normalizeGenericValue(key, generics[0], isJSONParse), normalizeGenericValue(options[key], generics[1], isJSONParse));
                        }
                        return obj;
                    }
                };
            }
            else if (isUTSType(parent)) {
                return class VirtualClassWithGenerics extends parent {
                    static get$UTSMetadata$() {
                        return parent.get$UTSMetadata$(...generics);
                    }
                    constructor(options, metadata = VirtualClassWithGenerics.get$UTSMetadata$(), isJSONParse = false) {
                        // @ts-expect-error
                        super(options, metadata, isJSONParse);
                    }
                };
            }
            else {
                return parent;
            }
        }
        constructor() { }
        static initProps(options, metadata, isJSONParse = false) {
            // 为了性能，非JSON.parse场景直接返回
            if (!isJSONParse) {
                return options;
            }
            const obj = {};
            if (!metadata.fields) {
                return obj;
            }
            for (const key in metadata.fields) {
                const { type, optional, jsonField } = metadata.fields[key];
                const realKey = isJSONParse ? jsonField || key : key;
                if (options[realKey] == null) {
                    if (optional) {
                        obj[key] = null;
                        continue;
                    }
                    else {
                        throw new UTSError(`Failed to contruct type, missing required property: ${key}`);
                    }
                }
                if (isUTSType(type)) {
                    // 带有泛型的数组会走此分支
                    obj[key] = isJSONParse
                        ? // @ts-expect-error
                            new type(options[realKey], undefined, isJSONParse)
                        : options[realKey];
                }
                else if (type === Array) {
                    // 不带泛型的数组会走此分支
                    if (!Array.isArray(options[realKey])) {
                        throw new UTSError(`Failed to contruct type, property ${key} is not an array`);
                    }
                    obj[key] = options[realKey];
                }
                else {
                    obj[key] = options[realKey];
                }
            }
            return obj;
        }
    }

    function initUTSJSONObjectProperties(obj) {
        const propertyList = [
            '_resolveKeyPath',
            '_getValue',
            'toJSON',
            'get',
            'set',
            'getAny',
            'getString',
            'getNumber',
            'getBoolean',
            'getJSON',
            'getArray',
            'toMap',
            'forEach',
        ];
        const propertyDescriptorMap = {};
        for (let i = 0; i < propertyList.length; i++) {
            const property = propertyList[i];
            propertyDescriptorMap[property] = {
                enumerable: false,
                configurable: true,
                writable: true,
                value: obj[property],
            };
        }
        Object.defineProperties(obj, propertyDescriptorMap);
    }
    function getRealDefaultValue(defaultValue) {
        return defaultValue === void 0 ? null : defaultValue;
    }
    class UTSJSONObject {
        static keys(obj) {
            return Object.keys(obj);
        }
        static assign(target, ...sources) {
            for (let i = 0; i < sources.length; i++) {
                const source = sources[i];
                for (let key in source) {
                    target[key] = source[key];
                }
            }
            return target;
        }
        constructor(content = {}) {
            if (content instanceof Map) {
                content.forEach((value, key) => {
                    this[key] = value;
                });
            }
            else {
                for (const key in content) {
                    if (Object.prototype.hasOwnProperty.call(content, key)) {
                        this[key] = content[key];
                    }
                }
            }
            initUTSJSONObjectProperties(this);
        }
        _resolveKeyPath(keyPath) {
            // 非法keyPath不抛出错误，直接返回空数组
            let token = '';
            const keyPathArr = [];
            let inOpenParentheses = false;
            for (let i = 0; i < keyPath.length; i++) {
                const word = keyPath[i];
                switch (word) {
                    case '.':
                        if (token.length > 0) {
                            keyPathArr.push(token);
                            token = '';
                        }
                        break;
                    case '[': {
                        inOpenParentheses = true;
                        if (token.length > 0) {
                            keyPathArr.push(token);
                            token = '';
                        }
                        break;
                    }
                    case ']':
                        if (inOpenParentheses) {
                            if (token.length > 0) {
                                const tokenFirstChar = token[0];
                                const tokenLastChar = token[token.length - 1];
                                if ((tokenFirstChar === '"' && tokenLastChar === '"') ||
                                    (tokenFirstChar === "'" && tokenLastChar === "'") ||
                                    (tokenFirstChar === '`' && tokenLastChar === '`')) {
                                    if (token.length > 2) {
                                        token = token.slice(1, -1);
                                    }
                                    else {
                                        return [];
                                    }
                                }
                                else if (!/^\d+$/.test(token)) {
                                    return [];
                                }
                                keyPathArr.push(token);
                                token = '';
                            }
                            else {
                                return [];
                            }
                            inOpenParentheses = false;
                        }
                        else {
                            return [];
                        }
                        break;
                    default:
                        token += word;
                        break;
                }
                if (i === keyPath.length - 1) {
                    if (token.length > 0) {
                        keyPathArr.push(token);
                        token = '';
                    }
                }
            }
            return keyPathArr;
        }
        _getValue(keyPath, defaultValue) {
            const keyPathArr = this._resolveKeyPath(keyPath);
            const realDefaultValue = getRealDefaultValue(defaultValue);
            if (keyPathArr.length === 0) {
                return realDefaultValue;
            }
            let value = this;
            for (let i = 0; i < keyPathArr.length; i++) {
                const key = keyPathArr[i];
                if (value instanceof Object) {
                    if (key in value) {
                        value = value[key];
                    }
                    else {
                        return realDefaultValue;
                    }
                }
                else {
                    return realDefaultValue;
                }
            }
            return value;
        }
        get(key) {
            return this._getValue(key);
        }
        set(key, value) {
            this[key] = value;
        }
        getAny(key, defaultValue) {
            const realDefaultValue = getRealDefaultValue(defaultValue);
            return this._getValue(key, realDefaultValue);
        }
        getString(key, defaultValue) {
            const realDefaultValue = getRealDefaultValue(defaultValue);
            const value = this._getValue(key, realDefaultValue);
            if (typeof value === 'string') {
                return value;
            }
            else {
                return realDefaultValue;
            }
        }
        getNumber(key, defaultValue) {
            const realDefaultValue = getRealDefaultValue(defaultValue);
            const value = this._getValue(key, realDefaultValue);
            if (typeof value === 'number') {
                return value;
            }
            else {
                return realDefaultValue;
            }
        }
        getBoolean(key, defaultValue) {
            const realDefaultValue = getRealDefaultValue(defaultValue);
            const boolean = this._getValue(key, realDefaultValue);
            if (typeof boolean === 'boolean') {
                return boolean;
            }
            else {
                return realDefaultValue;
            }
        }
        getJSON(key, defaultValue) {
            const realDefaultValue = getRealDefaultValue(defaultValue);
            let value = this._getValue(key, realDefaultValue);
            if (value instanceof Object) {
                return value;
            }
            else {
                return realDefaultValue;
            }
        }
        getArray(key, defaultValue) {
            const realDefaultValue = getRealDefaultValue(defaultValue);
            let value = this._getValue(key, realDefaultValue);
            if (value instanceof Array) {
                return value;
            }
            else {
                return realDefaultValue;
            }
        }
        toMap() {
            let map = new Map();
            for (let key in this) {
                map.set(key, this[key]);
            }
            return map;
        }
        forEach(callback) {
            for (let key in this) {
                callback(this[key], key);
            }
        }
    }

    const OriginalJSON = JSON;
    function createUTSJSONObjectOrArray(obj) {
        if (Array.isArray(obj)) {
            return obj.map((item) => {
                return createUTSJSONObjectOrArray(item);
            });
        }
        else if (isPlainObject(obj)) {
            const result = new UTSJSONObject({});
            for (const key in obj) {
                const value = obj[key];
                result[key] = createUTSJSONObjectOrArray(value);
            }
            return result;
        }
        return obj;
    }
    function parseObjectOrArray(object, utsType) {
        const objectType = getType(object);
        if (object === null || (objectType !== 'object' && objectType !== 'array')) {
            return object;
        }
        if (utsType && utsType !== UTSJSONObject) {
            try {
                return new utsType(object, undefined, true);
            }
            catch (error) {
                console.error(error);
                return null;
            }
        }
        if (objectType === 'array' || objectType === 'object') {
            return createUTSJSONObjectOrArray(object);
        }
        return object;
    }
    const UTSJSON = {
        parse: (text, reviver, utsType) => {
            // @ts-expect-error
            if (reviver && (isUTSType(reviver) || reviver === UTSJSONObject)) {
                utsType = reviver;
                reviver = undefined;
            }
            try {
                const parseResult = OriginalJSON.parse(text, reviver);
                return parseObjectOrArray(parseResult, utsType);
            }
            catch (error) {
                console.error(error);
                return null;
            }
        },
        parseArray(text, utsType) {
            try {
                const parseResult = OriginalJSON.parse(text);
                if (Array.isArray(parseResult)) {
                    return parseObjectOrArray(parseResult, utsType ? UTSType.withGenerics(Array, [utsType], true) : undefined);
                }
                return null;
            }
            catch (error) {
                console.error(error);
                return null;
            }
        },
        parseObject(text, utsType) {
            try {
                const parseResult = OriginalJSON.parse(text);
                if (Array.isArray(parseResult)) {
                    return null;
                }
                return parseObjectOrArray(parseResult, utsType);
            }
            catch (error) {
                console.error(error);
                return null;
            }
        },
        stringify: (value, replacer, space) => {
            try {
                if (!replacer) {
                    const visited = new Set();
                    replacer = function (_, v) {
                        if (typeof v === 'object') {
                            if (visited.has(v)) {
                                return null;
                            }
                            visited.add(v);
                        }
                        return v;
                    };
                }
                return OriginalJSON.stringify(value, replacer, space);
            }
            catch (error) {
                console.error(error);
                return '';
            }
        },
    };

    function mapGet(map, key) {
        if (!map.has(key)) {
            return null;
        }
        return map.get(key);
    }

    function stringCodePointAt(str, pos) {
        if (pos < 0 || pos >= str.length) {
            return null;
        }
        return str.codePointAt(pos);
    }
    function stringAt(str, pos) {
        if (pos < -str.length || pos >= str.length) {
            return null;
        }
        // 沿用 String.prototype.at 的 UTF-16 码元索引，兼容不支持 at 的浏览器。
        pos = Math.trunc(pos) || 0;
        return str[pos < 0 ? str.length + pos : pos];
    }

    function weakMapGet(map, key) {
        if (!map.has(key)) {
            return null;
        }
        return map.get(key);
    }

    const UTS = {
        arrayAt,
        arrayFind,
        arrayFindLast,
        arrayPop,
        arrayShift,
        isInstanceOf,
        UTSType,
        mapGet,
        stringAt,
        stringCodePointAt,
        weakMapGet,
        JSON: UTSJSON,
    };

    class UniError extends Error {
        constructor(errSubject, errCode, errMsg) {
            let options = {};
            const argsLength = Array.from(arguments).length;
            switch (argsLength) {
                case 0:
                    errSubject = '';
                    errMsg = '';
                    errCode = 0;
                    break;
                case 1:
                    errMsg = errSubject;
                    errSubject = '';
                    errCode = 0;
                    break;
                case 2:
                    errMsg = errSubject;
                    options = errCode;
                    errCode = options.errCode || 0;
                    errSubject = options.errSubject || '';
                    break;
            }
            super(errMsg);
            this.name = 'UniError';
            this.errSubject = errSubject;
            this.errCode = errCode;
            this.errMsg = errMsg;
            if (options.data) {
                this.data = options.data;
            }
            if (options.cause) {
                this.cause = options.cause;
            }
        }
        set errMsg(msg) {
            this.message = msg;
        }
        get errMsg() {
            return this.message;
        }
        toString() {
            return this.errMsg;
        }
        toJSON() {
            return {
                errSubject: this.errSubject,
                errCode: this.errCode,
                errMsg: this.errMsg,
                data: this.data,
                cause: this.cause && typeof this.cause.toJSON === 'function'
                    ? this.cause.toJSON()
                    : this.cause,
            };
        }
    }

    class UTSValueIterable {
    }
    function getGlobalOnce() {
        if (typeof globalThis !== 'undefined') {
            return globalThis;
        }
        // worker
        if (typeof self !== 'undefined') {
            return self;
        }
        // browser
        if (typeof window !== 'undefined') {
            return window;
        }
        // nodejs
        // if (typeof global !== 'undefined') {
        //   return global
        // }
        function g() {
            return this;
        }
        if (typeof g() !== 'undefined') {
            return g();
        }
        return (function () {
            return new Function('return this')();
        })();
    }
    let g = undefined;
    function getGlobal() {
        if (g) {
            return g;
        }
        g = getGlobalOnce();
        return g;
    }

    const realGlobal = getGlobal();
    realGlobal.UTS = UTS;
    realGlobal.UTSJSONObject = UTSJSONObject;
    realGlobal.UTSValueIterable = UTSValueIterable;
    realGlobal.UniError = UniError;
    class WorkerTaskImpl {
        constructor() {
            {
                self.onmessage = (e) => {
                    this.onMessage(e.data);
                };
            }
        }
        entry() { }
        onMessage(message) { }
        postMessage(message, options = null) {
            {
                let _options = undefined;
                if ((options === null || options === void 0 ? void 0 : options.transfer) && options.transfer.length > 0) {
                    _options = {
                        transfer: options.transfer,
                    };
                }
                self.postMessage(message, _options);
            }
        }
    }
    // @ts-expect-error
    globalThis.WorkerTaskImpl = WorkerTaskImpl;

    exports.UTS = UTS;
    exports.UTSJSONObject = UTSJSONObject;
    exports.UTSValueIterable = UTSValueIterable;
    exports.UniError = UniError;
    exports.WorkerTaskImpl = WorkerTaskImpl;

    return exports;

})({});
