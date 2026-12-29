/**
  * vue v3.6.0-rc.20
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **/
import { EMPTY_ARR, EMPTY_OBJ, NO, NOOP, UNI_APP_SCOPE_ID, camelize, camelize as camelize$1, canSetValueDirectly, capitalize, capitalize as capitalize$1, def, extend, extend as extend$1, getEscapedCssVarName, getGlobalThis, getModifierPropName, getSequence, hasChanged, hasOwn, hyphenate, includeBooleanAttr, invokeArrayFns, isArray, isBooleanAttr, isBuiltInDirective, isBuiltInTag, isForwardedSlot, isFunction, isGloballyAllowed, isHTMLTag, isHydrationRangeStart, isIntegerKey, isKnownHtmlAttr, isKnownSvgAttr, isMap, isMathMLTag, isModelListener, isNativeOn, isObject, isOn, isPlainObject, isPromise, isRegExp, isRenderableAttrValue, isReservedProp, isSVGTag, isSet, isSpecialBooleanAttr, isString, isSymbol, isVaporBranchStart, isVaporRangeStart, looseEqual, looseIndexOf, looseToNumber, makeMap, normalizeClass, normalizeClass as normalizeClass$1, normalizeCssVarValue, normalizeProps, normalizeStyle, normalizeStyle as normalizeStyle$1, normalizeUniText, normalizeUniText as normalizeUniText$1, parseStringStyle, remove as remove$1, shouldSetAsAttr, slotNotifiesBoundary, stringifyStyle, toDisplayString, toHandlerKey, toHandlerKey as toHandlerKey$1, toNumber, toRawType } from "@vue/shared";
import { ON_LOAD, isRootHook, isRootImmediateHook, normalizeRpx } from "@dcloudio/uni-shared";
// packages/reactivity/src/warning.ts
function warn$2(msg, ...args) {
	console.warn(`[Vue warn] ${msg}`, ...args);
}
// packages/reactivity/src/system.ts
const notifyBuffer = [];
let batchDepth = 0;
let activeSub = void 0;
const CHECKING = 512;
let globalVersion = 0;
let notifyIndex = 0;
let notifyBufferLength = 0;
function setActiveSub(sub) {
	const prev = activeSub;
	activeSub = sub;
	return prev;
}
function startBatch() {
	++batchDepth;
}
function endBatch() {
	if (!--batchDepth && notifyBufferLength) flush();
}
function link(dep, sub) {
	const prevDep = sub.depsTail;
	if (prevDep !== void 0 && prevDep.dep === dep) return;
	const nextDep = prevDep !== void 0 ? prevDep.nextDep : sub.deps;
	if (nextDep !== void 0 && nextDep.dep === dep) {
		nextDep.version = globalVersion;
		sub.depsTail = nextDep;
		return;
	}
	const prevSub = dep.subsTail;
	if (prevSub !== void 0 && prevSub.version === globalVersion && prevSub.sub === sub) return;
	const newLink = sub.depsTail = dep.subsTail = {
		version: globalVersion,
		dep,
		sub,
		prevDep,
		nextDep,
		prevSub,
		nextSub: void 0
	};
	if (nextDep !== void 0) nextDep.prevDep = newLink;
	if (prevDep !== void 0) prevDep.nextDep = newLink;
	else sub.deps = newLink;
	if (prevSub !== void 0) prevSub.nextSub = newLink;
	else dep.subs = newLink;
}
function unlink(link, sub = link.sub) {
	const dep = link.dep;
	const prevDep = link.prevDep;
	const nextDep = link.nextDep;
	const nextSub = link.nextSub;
	const prevSub = link.prevSub;
	link.prevDep = link.nextDep = link.prevSub = link.nextSub = void 0;
	if (nextDep !== void 0) nextDep.prevDep = prevDep;
	else sub.depsTail = prevDep;
	if (prevDep !== void 0) prevDep.nextDep = nextDep;
	else sub.deps = nextDep;
	if (nextSub !== void 0) nextSub.prevSub = prevSub;
	else dep.subsTail = prevSub;
	if (prevSub !== void 0) prevSub.nextSub = nextSub;
	else if ((dep.subs = nextSub) === void 0 && dep.flags & 1) {
		let toRemove = dep.deps;
		if (toRemove !== void 0) {
			do
				toRemove = unlink(toRemove, dep);
			while (toRemove !== void 0);
			dep.flags |= 16;
		}
	}
	return nextDep;
}
function propagate(link) {
	let next = link.nextSub;
	let stack;
	top: do {
		const sub = link.sub;
		let flags = sub.flags;
		if (flags & 3) {
			if (!(flags & 44)) sub.flags = flags | 32;
			else if (!(flags & 12)) flags = 0;
			else if (!(flags & 4)) sub.flags = flags & -9 | 32;
			else if (!(flags & 48) && isValidLink(link, sub)) {
				sub.flags = flags | 40;
				flags = sub === activeSub || activeSub === void 0 ? 0 : flags & 1;
			} else flags = 0;
			if (flags & 2) notifyBuffer[notifyBufferLength++] = sub;
			if (flags & 1) {
				const subSubs = sub.subs;
				if (subSubs !== void 0) {
					link = subSubs;
					if (subSubs.nextSub !== void 0) {
						stack = {
							value: next,
							prev: stack
						};
						next = link.nextSub;
					}
					continue;
				}
			}
		}
		if ((link = next) !== void 0) {
			next = link.nextSub;
			continue;
		}
		while (stack !== void 0) {
			link = stack.value;
			stack = stack.prev;
			if (link !== void 0) {
				next = link.nextSub;
				continue top;
			}
		}
		break;
	} while (true);
}
function startTracking(sub) {
	++globalVersion;
	sub.depsTail = void 0;
	sub.flags = sub.flags & -569 | 4;
	return setActiveSub(sub);
}
function endTracking(sub, prevSub) {
	if (!!(process.env.NODE_ENV !== "production") && activeSub !== sub) warn$2("Active effect was not restored correctly - this is likely a Vue internal bug.");
	activeSub = prevSub;
	const depsTail = sub.depsTail;
	let toRemove = depsTail !== void 0 ? depsTail.nextDep : sub.deps;
	while (toRemove !== void 0) {
		unlink(toRemove, sub);
		toRemove = depsTail !== void 0 ? depsTail.nextDep : sub.deps;
	}
	if ((sub.flags &= -5) & 8) markRecursed(sub);
}
function flush() {
	let hasError = false;
	let error;
	while (notifyIndex < notifyBufferLength) {
		const effect = notifyBuffer[notifyIndex];
		notifyBuffer[notifyIndex++] = void 0;
		try {
			effect.notify();
		} catch (err) {
			if (!hasError) {
				hasError = true;
				error = err;
			}
		}
	}
	notifyIndex = 0;
	notifyBufferLength = 0;
	if (hasError) throw error;
}
function checkDirty(link, sub) {
	try {
		return walkDirty(link, sub);
	} catch (err) {
		markStale(sub);
		throw err;
	}
}
function walkDirty(link, sub) {
	const root = sub;
	let stack;
	let checkDepth = 0;
	let staleDepth = 0;
	let staleFloor = 0;
	top: do {
		const dep = link.dep;
		const depFlags = dep.flags;
		let dirty = false;
		if (sub.flags & 16) dirty = true;
		else if ((depFlags & 17) === 17) {
			if (dep.update()) {
				const subs = dep.subs;
				if (subs !== void 0 && (subs !== link || subs.nextSub !== void 0)) shallowPropagate(subs);
				dirty = true;
			}
		} else if ((depFlags & 33) === 33) {
			const depth = dep === root ? 0 : depFlags & CHECKING ? checkingDepth(dep, stack, checkDepth) : -1;
			if (depth < 0) {
				if (link.nextSub !== void 0 || link.prevSub !== void 0) dep.flags = depFlags | CHECKING;
				stack = {
					value: link,
					prev: stack
				};
				link = dep.deps;
				sub = dep;
				++checkDepth;
				continue;
			}
			if (depth < checkDepth) {
				staleFloor = staleDepth && staleFloor < depth ? staleFloor : depth;
				staleDepth = checkDepth;
			}
		}
		if (!dirty && link.nextDep !== void 0) {
			link = link.nextDep;
			continue;
		}
		while (checkDepth) {
			const stale = checkDepth === staleDepth;
			if (stale && --staleDepth === staleFloor) staleDepth = 0;
			--checkDepth;
			link = stack.value;
			stack = stack.prev;
			if (dirty) {
				if (sub.update()) {
					const subs = sub.subs;
					if (subs !== void 0 && (subs !== link || subs.nextSub !== void 0)) shallowPropagate(subs);
					sub = link.sub;
					continue;
				}
			} else if (stale) sub.flags = sub.flags & -545 | 16;
			else sub.flags &= -545;
			sub = link.sub;
			if (link.nextDep !== void 0) {
				link = link.nextDep;
				continue top;
			}
			dirty = false;
		}
		return (dirty || !!(sub.flags & 16)) && !!sub.flags;
	} while (true);
}
function checkingDepth(dep, stack, depth) {
	for (; stack !== void 0; stack = stack.prev, --depth) if (stack.value.dep === dep) return depth;
	return -1;
}
function markStale(sub) {
	const nodes = [sub];
	do {
		sub = nodes.pop();
		sub.flags = sub.flags & -33 | 16;
		for (let link = sub.deps; link !== void 0; link = link.nextDep) if (link.dep.flags & 32) nodes.push(link.dep);
	} while (nodes.length);
}
function shallowPropagate(link) {
	do {
		const sub = link.sub;
		const nextSub = link.nextSub;
		const subFlags = sub.flags;
		if ((subFlags & 48) === 32) sub.flags = subFlags | 16;
		link = nextSub;
	} while (link !== void 0);
}
function isValidLink(checkLink, sub) {
	let link = sub.depsTail;
	while (link !== void 0) {
		if (link === checkLink) return true;
		link = link.prevDep;
	}
	return false;
}
function markRecursed(sub) {
	const nodes = [sub];
	do {
		sub = nodes.pop();
		for (let link = sub.deps; link !== void 0; link = link.nextDep) {
			const dep = link.dep;
			if ((dep.flags & 40) === 32) {
				dep.flags |= 8;
				nodes.push(dep);
			}
		}
	} while (nodes.length);
}
// packages/reactivity/src/debug.ts
const triggered = [];
function onTrack(sub, debugInfo) {
	if (!!!(process.env.NODE_ENV !== "production")) throw new Error(`Internal error: onTrack should be called only in development.`);
	if (sub.onTrack) sub.onTrack(extend$1({ effect: sub }, debugInfo));
}
function onTrigger(sub, debugInfo) {
	if (!!!(process.env.NODE_ENV !== "production")) throw new Error(`Internal error: onTrigger should be called only in development.`);
	if (sub.onTrigger) sub.onTrigger(extend$1({ effect: sub }, debugInfo));
}
function startTrigger() {
	if (!!!(process.env.NODE_ENV !== "production")) throw new Error(`Internal error: startTrigger should be called only in development.`);
	triggered.push([]);
}
function endTrigger(debugInfo) {
	if (!!!(process.env.NODE_ENV !== "production")) throw new Error(`Internal error: endTrigger should be called only in development.`);
	const subs = triggered.pop();
	if (subs.length) {
		startBatch();
		try {
			for (let i = 0; i < subs.length; i++) {
				const sub = subs[i];
				if (sub.flags & 3) onTrigger(sub, debugInfo);
			}
		} finally {
			endBatch();
		}
	}
}
function setupOnTrigger(target) {
	if (!!!(process.env.NODE_ENV !== "production")) throw new Error(`Internal error: setupOnTrigger should be called only in development.`);
	Object.defineProperty(target.prototype, "onTrigger", {
		get() {
			return this._onTrigger;
		},
		set(val) {
			if (val && !this._onTrigger) setupFlagsHandler(this);
			this._onTrigger = val;
		}
	});
}
function setupFlagsHandler(target) {
	target._flags = target.flags;
	Object.defineProperty(target, "flags", {
		get() {
			return target._flags;
		},
		set(value) {
			if (!(target._flags & 48) && !!(value & 48)) {
				if (triggered.length) triggered[triggered.length - 1].push(this);
				else onTrigger(this);
			}
			target._flags = value;
		}
	});
}
// packages/reactivity/src/dep.ts
var Dep = class {
	constructor(map, key) {
		this.map = map;
		this.key = key;
		this._subs = void 0;
		this.subsTail = void 0;
		this.flags = 0;
	}
	get subs() {
		return this._subs;
	}
	set subs(value) {
		this._subs = value;
		if (value === void 0 && this.map) this.map.delete(this.key);
	}
};
/**
* Tracks a dep its owner keys on its own, outside `targetMap`.
* @internal
*/
function trackDep(dep, target = dep, key = "value") {
	if (activeSub !== void 0) {
		if (!!(process.env.NODE_ENV !== "production")) onTrack(activeSub, {
			target,
			type: "get",
			key
		});
		link(dep, activeSub);
	}
}
/**
* @internal
*/
function triggerDep(dep, target = dep, key = "value", newValue, oldValue) {
	const subs = dep.subs;
	if (subs !== void 0) {
		if (!!(process.env.NODE_ENV !== "production")) startTrigger();
		propagate(subs);
		shallowPropagate(subs);
		if (!!(process.env.NODE_ENV !== "production")) endTrigger({
			target,
			type: "set",
			key,
			newValue,
			oldValue
		});
		if (!batchDepth) flush();
	}
}
const targetMap = /* @__PURE__ */ new WeakMap();
const ITERATE_KEY = Symbol(!!(process.env.NODE_ENV !== "production") ? "Object iterate" : "");
const MAP_KEY_ITERATE_KEY = Symbol(!!(process.env.NODE_ENV !== "production") ? "Map keys iterate" : "");
const ARRAY_ITERATE_KEY = Symbol(!!(process.env.NODE_ENV !== "production") ? "Array iterate" : "");
/**
* Tracks access to a reactive property.
*
* This will check which effect is running at the moment and record it as dep
* which records all effects that depend on the reactive property.
*
* @param target - Object holding the reactive property.
* @param type - Defines the type of access to the reactive property.
* @param key - Identifier of the reactive property to track.
*/
function track(target, type, key) {
	if (activeSub !== void 0) {
		let depsMap = targetMap.get(target);
		if (!depsMap) targetMap.set(target, depsMap = /* @__PURE__ */ new Map());
		let dep = depsMap.get(key);
		if (!dep) depsMap.set(key, dep = new Dep(depsMap, key));
		if (!!(process.env.NODE_ENV !== "production")) onTrack(activeSub, {
			target,
			type,
			key
		});
		link(dep, activeSub);
	}
}
/**
* Finds all deps associated with the target (or a specific property) and
* triggers the effects stored within.
*
* @param target - The reactive object.
* @param type - Defines the type of the operation that needs to trigger effects.
* @param key - Can be used to target a specific reactive property in the target object.
*/
function trigger(target, type, key, newValue, oldValue, oldTarget) {
	const depsMap = targetMap.get(target);
	if (!depsMap) return;
	const run = (dep) => {
		if (dep !== void 0 && dep.subs !== void 0) {
			propagate(dep.subs);
			shallowPropagate(dep.subs);
		}
	};
	startBatch();
	if (!!(process.env.NODE_ENV !== "production")) startTrigger();
	if (type === "clear") depsMap.forEach(run);
	else {
		const targetIsArray = isArray(target);
		const isArrayIndex = targetIsArray && isIntegerKey(key);
		if (targetIsArray && key === "length") {
			const newLength = Number(newValue);
			depsMap.forEach((dep, key) => {
				if (key === "length" || key === ARRAY_ITERATE_KEY || !isSymbol(key) && key >= newLength) run(dep);
			});
		} else {
			if (key !== void 0 || depsMap.has(void 0)) run(depsMap.get(key));
			if (isArrayIndex) run(depsMap.get(ARRAY_ITERATE_KEY));
			switch (type) {
				case "add":
					if (!targetIsArray) {
						run(depsMap.get(ITERATE_KEY));
						if (isMap(target)) run(depsMap.get(MAP_KEY_ITERATE_KEY));
					} else if (isArrayIndex) run(depsMap.get("length"));
					break;
				case "delete":
					if (!targetIsArray) {
						run(depsMap.get(ITERATE_KEY));
						if (isMap(target)) run(depsMap.get(MAP_KEY_ITERATE_KEY));
					}
					break;
				case "set": if (isMap(target)) run(depsMap.get(ITERATE_KEY));
			}
		}
	}
	if (!!(process.env.NODE_ENV !== "production")) endTrigger({
		target,
		type,
		key,
		newValue,
		oldValue,
		oldTarget
	});
	endBatch();
}
function getDepFromReactive(object, key) {
	const depMap = targetMap.get(object);
	return depMap && depMap.get(key);
}
// packages/reactivity/src/arrayInstrumentations.ts
/**
* Track array iteration and return:
* - if input is reactive: a cloned raw array with reactive values
* - if input is readonly: a cloned raw array with readonly values, preserving
*   reactivity
* - if input is raw or shallow: the original raw array
*/
function reactiveReadArray(array) {
	const raw = /* @__PURE__ */ toRaw(array);
	if (raw === array) return raw;
	track(raw, "iterate", ARRAY_ITERATE_KEY);
	if (/* @__PURE__ */ isShallow(array)) return raw;
	if (!/* @__PURE__ */ isReadonly(array)) return raw.map(toReactive);
	return /* @__PURE__ */ isReactive(array) ? raw.map((item) => toReadonly(toReactive(item))) : raw.map(toReadonly);
}
/**
* Track array iteration and return raw array
*/
function shallowReadArray(arr) {
	track(arr = /* @__PURE__ */ toRaw(arr), "iterate", ARRAY_ITERATE_KEY);
	return arr;
}
const toReadonlyReactive = (item) => toReadonly(toReactive(item));
function getWrapper(target) {
	if (/* @__PURE__ */ isReadonly(target)) return /* @__PURE__ */ isReactive(target) ? toReadonlyReactive : toReadonly;
	return toReactive;
}
const arrayInstrumentations = {
	__proto__: null,
	[Symbol.iterator]() {
		return iterator(this, Symbol.iterator, getWrapper(this));
	},
	concat(...args) {
		return reactiveReadArray(this).concat(...args.map((x) => isArray(x) ? reactiveReadArray(x) : x));
	},
	entries() {
		const wrap = getWrapper(this);
		return iterator(this, "entries", (value) => {
			value[1] = wrap(value[1]);
			return value;
		});
	},
	every(fn, thisArg) {
		return apply(this, "every", fn, thisArg, void 0, arguments);
	},
	filter(fn, thisArg) {
		return apply(this, "filter", fn, thisArg, (v) => v.map(getWrapper(this)), arguments);
	},
	find(fn, thisArg) {
		return apply(this, "find", fn, thisArg, (item) => getWrapper(this)(item), arguments);
	},
	findIndex(fn, thisArg) {
		return apply(this, "findIndex", fn, thisArg, void 0, arguments);
	},
	findLast(fn, thisArg) {
		return apply(this, "findLast", fn, thisArg, (item) => getWrapper(this)(item), arguments);
	},
	findLastIndex(fn, thisArg) {
		return apply(this, "findLastIndex", fn, thisArg, void 0, arguments);
	},
	forEach(fn, thisArg) {
		return apply(this, "forEach", fn, thisArg, void 0, arguments);
	},
	includes(...args) {
		return searchProxy(this, "includes", args);
	},
	indexOf(...args) {
		return searchProxy(this, "indexOf", args);
	},
	join(separator) {
		return reactiveReadArray(this).join(separator);
	},
	lastIndexOf(...args) {
		return searchProxy(this, "lastIndexOf", args);
	},
	map(fn, thisArg) {
		return apply(this, "map", fn, thisArg, void 0, arguments);
	},
	pop() {
		return noTracking(this, "pop");
	},
	push(...args) {
		return noTracking(this, "push", args);
	},
	reduce(fn, ...args) {
		return reduce(this, "reduce", fn, args);
	},
	reduceRight(fn, ...args) {
		return reduce(this, "reduceRight", fn, args);
	},
	shift() {
		return noTracking(this, "shift");
	},
	some(fn, thisArg) {
		return apply(this, "some", fn, thisArg, void 0, arguments);
	},
	splice(...args) {
		return noTracking(this, "splice", args);
	},
	toReversed() {
		return reactiveReadArray(this).toReversed();
	},
	toSorted(comparer) {
		return reactiveReadArray(this).toSorted(comparer);
	},
	toSpliced(...args) {
		return reactiveReadArray(this).toSpliced(...args);
	},
	unshift(...args) {
		return noTracking(this, "unshift", args);
	},
	values() {
		return iterator(this, "values", getWrapper(this));
	}
};
function iterator(self, method, wrapValue) {
	const arr = shallowReadArray(self);
	const methodFn = arr[method];
	const iter = methodFn.call(arr);
	if (arr !== self && !/* @__PURE__ */ isShallow(self)) {
		if (iter[Symbol.toStringTag] === "Array Iterator") {
			const wrapped = Object.create(Object.getPrototypeOf(iter));
			wrapped.next = () => wrapResult(iter.next(), wrapValue);
			if (methodFn !== arrayProto[method]) Object.defineProperties(wrapped, {
				return: { get() {
					const fn = iter.return;
					return typeof fn === "function" ? fn.bind(iter) : fn;
				} },
				throw: { get() {
					const fn = iter.throw;
					return typeof fn === "function" ? fn.bind(iter) : fn;
				} }
			});
			return wrapped;
		}
		iter._next = iter.next;
		iter.next = () => wrapResult(iter._next(), wrapValue);
	}
	return iter;
}
function wrapResult(result, wrapValue) {
	if (!result.done) result.value = wrapValue(result.value);
	return result;
}
const arrayProto = Array.prototype;
function apply(self, method, fn, thisArg, wrappedRetFn, args) {
	const arr = shallowReadArray(self);
	const needsWrap = arr !== self && !/* @__PURE__ */ isShallow(self);
	const methodFn = arr[method];
	if (methodFn !== arrayProto[method]) {
		const result = methodFn.apply(self, args);
		return needsWrap ? toReactive(result) : result;
	}
	let wrappedFn = fn;
	if (arr !== self) {
		if (needsWrap) {
			const wrap = getWrapper(self);
			wrappedFn = function(item, index) {
				return fn.call(this, wrap(item), index, self);
			};
		} else if (fn.length > 2) wrappedFn = function(item, index) {
			return fn.call(this, item, index, self);
		};
	}
	const result = methodFn.call(arr, wrappedFn, thisArg);
	return needsWrap && wrappedRetFn ? wrappedRetFn(result) : result;
}
function reduce(self, method, fn, args) {
	const arr = shallowReadArray(self);
	const needsWrap = arr !== self && !/* @__PURE__ */ isShallow(self);
	let wrappedFn = fn;
	let wrapInitialAccumulator = false;
	if (arr !== self) {
		if (needsWrap) {
			const wrap = getWrapper(self);
			wrapInitialAccumulator = args.length === 0;
			wrappedFn = function(acc, item, index) {
				if (wrapInitialAccumulator) {
					wrapInitialAccumulator = false;
					acc = wrap(acc);
				}
				return fn.call(this, acc, wrap(item), index, self);
			};
		} else if (fn.length > 3) wrappedFn = function(acc, item, index) {
			return fn.call(this, acc, item, index, self);
		};
	}
	const result = arr[method](wrappedFn, ...args);
	return wrapInitialAccumulator ? getWrapper(self)(result) : result;
}
function searchProxy(self, method, args) {
	const arr = /* @__PURE__ */ toRaw(self);
	track(arr, "iterate", ARRAY_ITERATE_KEY);
	const res = arr[method](...args);
	if ((res === -1 || res === false) && /* @__PURE__ */ isProxy(args[0])) {
		args[0] = /* @__PURE__ */ toRaw(args[0]);
		return arr[method](...args);
	}
	return res;
}
function noTracking(self, method, args = []) {
	startBatch();
	const prevSub = setActiveSub();
	const res = (/* @__PURE__ */ toRaw(self))[method].apply(self, args);
	setActiveSub(prevSub);
	endBatch();
	return res;
}
// packages/reactivity/src/baseHandlers.ts
const isNonTrackableKeys = /*@__PURE__*/ makeMap(`__proto__,__v_isRef,__isVue`);
const builtInSymbols = /*@__PURE__*/ new Set(/*@__PURE__*/ Object.getOwnPropertyNames(Symbol).filter((key) => key !== "arguments" && key !== "caller").map((key) => Symbol[key]).filter(isSymbol));
function hasOwnProperty(key) {
	if (!isSymbol(key)) key = String(key);
	const obj = /* @__PURE__ */ toRaw(this);
	track(obj, "has", key);
	return obj.hasOwnProperty(key);
}
var BaseReactiveHandler = class {
	constructor(_isReadonly = false, _isShallow = false) {
		this._isReadonly = _isReadonly;
		this._isShallow = _isShallow;
	}
	get(target, key, receiver) {
		if (key === "__v_skip") return target["__v_skip"];
		const isReadonly = this._isReadonly, isShallow = this._isShallow;
		if (key === "__v_isReactive") return !isReadonly;
		else if (key === "__v_isReadonly") return isReadonly;
		else if (key === "__v_isShallow") return isShallow;
		else if (key === "__v_raw") {
			if (receiver === (isReadonly ? isShallow ? shallowReadonlyMap : readonlyMap : isShallow ? shallowReactiveMap : reactiveMap).get(target) || Object.getPrototypeOf(target) === Object.getPrototypeOf(receiver)) return target;
			return;
		}
		const targetIsArray = isArray(target);
		if (!isReadonly) {
			let fn;
			if (targetIsArray && (fn = arrayInstrumentations[key])) return fn;
			if (key === "hasOwnProperty") return hasOwnProperty;
		}
		const wasRef = /* @__PURE__ */ isRef(target);
		const res = Reflect.get(target, key, wasRef ? target : receiver);
		if (wasRef && key !== "value") return res;
		if (isSymbol(key) ? builtInSymbols.has(key) : isNonTrackableKeys(key)) return res;
		if (!isReadonly) track(target, "get", key);
		if (isShallow) return res;
		if (/* @__PURE__ */ isRef(res)) {
			const value = targetIsArray && isIntegerKey(key) ? res : res.value;
			return isReadonly && isObject(value) ? /* @__PURE__ */ readonly(value) : value;
		}
		if (isObject(res)) return isReadonly ? /* @__PURE__ */ readonly(res) : /* @__PURE__ */ reactive(res);
		return res;
	}
};
var MutableReactiveHandler = class extends BaseReactiveHandler {
	constructor(isShallow = false) {
		super(false, isShallow);
	}
	set(target, key, value, receiver) {
		let oldValue = target[key];
		const isArrayWithIntegerKey = isArray(target) && isIntegerKey(key);
		if (!this._isShallow) {
			const isOldValueReadonly = /* @__PURE__ */ isReadonly(oldValue);
			if (!/* @__PURE__ */ isShallow(value) && !/* @__PURE__ */ isReadonly(value)) {
				oldValue = /* @__PURE__ */ toRaw(oldValue);
				value = /* @__PURE__ */ toRaw(value);
			}
			if (!isArrayWithIntegerKey && /* @__PURE__ */ isRef(oldValue) && !/* @__PURE__ */ isRef(value)) {
				if (isOldValueReadonly) {
					if (!!(process.env.NODE_ENV !== "production")) warn$2(`Set operation on key "${String(key)}" failed: target is readonly.`, target[key]);
					return true;
				} else {
					oldValue.value = value;
					return true;
				}
			}
		}
		const hadKey = isArrayWithIntegerKey ? Number(key) < target.length : hasOwn(target, key);
		const result = Reflect.set(target, key, value, /* @__PURE__ */ isRef(target) ? target : receiver);
		if (target === /* @__PURE__ */ toRaw(receiver) && result) {
			if (!hadKey) trigger(target, "add", key, value);
			else if (hasChanged(value, oldValue)) trigger(target, "set", key, value, oldValue);
		}
		return result;
	}
	deleteProperty(target, key) {
		const hadKey = hasOwn(target, key);
		const oldValue = target[key];
		const result = Reflect.deleteProperty(target, key);
		if (result && hadKey) trigger(target, "delete", key, void 0, oldValue);
		return result;
	}
	has(target, key) {
		const result = Reflect.has(target, key);
		if (!isSymbol(key) || !builtInSymbols.has(key)) track(target, "has", key);
		return result;
	}
	ownKeys(target) {
		track(target, "iterate", isArray(target) ? "length" : ITERATE_KEY);
		return Reflect.ownKeys(target);
	}
};
var ReadonlyReactiveHandler = class extends BaseReactiveHandler {
	constructor(isShallow = false) {
		super(true, isShallow);
	}
	set(target, key) {
		if (!!(process.env.NODE_ENV !== "production")) warn$2(`Set operation on key "${String(key)}" failed: target is readonly.`, target);
		return true;
	}
	deleteProperty(target, key) {
		if (!!(process.env.NODE_ENV !== "production")) warn$2(`Delete operation on key "${String(key)}" failed: target is readonly.`, target);
		return true;
	}
};
const mutableHandlers = /*@__PURE__*/ new MutableReactiveHandler();
const readonlyHandlers = /*@__PURE__*/ new ReadonlyReactiveHandler();
const shallowReactiveHandlers = /*@__PURE__*/ new MutableReactiveHandler(true);
const shallowReadonlyHandlers = /*@__PURE__*/ new ReadonlyReactiveHandler(true);
// packages/reactivity/src/collectionHandlers.ts
const toShallow = (value) => value;
const getProto = (v) => Reflect.getPrototypeOf(v);
function createIterableMethod(method, isReadonly, isShallow) {
	return function(...args) {
		const target = this["__v_raw"];
		const rawTarget = /* @__PURE__ */ toRaw(target);
		const targetIsMap = isMap(rawTarget);
		const isPair = method === "entries" || method === Symbol.iterator && targetIsMap;
		const isKeyOnly = method === "keys" && targetIsMap;
		const innerIterator = target[method](...args);
		const wrap = isShallow ? toShallow : isReadonly ? toReadonly : toReactive;
		!isReadonly && track(rawTarget, "iterate", isKeyOnly ? MAP_KEY_ITERATE_KEY : ITERATE_KEY);
		return extend$1(Object.create(innerIterator), { next() {
			const { value, done } = innerIterator.next();
			return done ? {
				value,
				done
			} : {
				value: isPair ? [wrap(value[0]), wrap(value[1])] : wrap(value),
				done
			};
		} });
	};
}
function createReadonlyMethod(type) {
	return function(...args) {
		if (!!(process.env.NODE_ENV !== "production")) {
			const key = args[0] ? `on key "${args[0]}" ` : ``;
			warn$2(`${capitalize$1(type)} operation ${key}failed: target is readonly.`, /* @__PURE__ */ toRaw(this));
		}
		return type === "delete" ? false : type === "clear" ? void 0 : this;
	};
}
function createInstrumentations(readonly, shallow) {
	const instrumentations = {
		get(key) {
			const target = this["__v_raw"];
			const rawTarget = /* @__PURE__ */ toRaw(target);
			const rawKey = /* @__PURE__ */ toRaw(key);
			if (!readonly) {
				if (hasChanged(key, rawKey)) track(rawTarget, "get", key);
				track(rawTarget, "get", rawKey);
			}
			const { has } = getProto(rawTarget);
			const wrap = shallow ? toShallow : readonly ? toReadonly : toReactive;
			if (has.call(rawTarget, key)) return wrap(target.get(key));
			else if (has.call(rawTarget, rawKey)) return wrap(target.get(rawKey));
			else if (target !== rawTarget) target.get(key);
		},
		get size() {
			const target = this["__v_raw"];
			!readonly && track(/* @__PURE__ */ toRaw(target), "iterate", ITERATE_KEY);
			return target.size;
		},
		has(key) {
			const target = this["__v_raw"];
			const rawTarget = /* @__PURE__ */ toRaw(target);
			const rawKey = /* @__PURE__ */ toRaw(key);
			if (!readonly) {
				if (hasChanged(key, rawKey)) track(rawTarget, "has", key);
				track(rawTarget, "has", rawKey);
			}
			return key === rawKey ? target.has(key) : target.has(key) || target.has(rawKey);
		},
		forEach(callback, thisArg) {
			const observed = this;
			const target = observed["__v_raw"];
			const rawTarget = /* @__PURE__ */ toRaw(target);
			const wrap = shallow ? toShallow : readonly ? toReadonly : toReactive;
			!readonly && track(rawTarget, "iterate", ITERATE_KEY);
			return target.forEach((value, key) => {
				return callback.call(thisArg, wrap(value), wrap(key), observed);
			});
		}
	};
	extend$1(instrumentations, readonly ? {
		add: createReadonlyMethod("add"),
		set: createReadonlyMethod("set"),
		delete: createReadonlyMethod("delete"),
		clear: createReadonlyMethod("clear")
	} : {
		add(value) {
			const target = /* @__PURE__ */ toRaw(this);
			const proto = getProto(target);
			const rawValue = /* @__PURE__ */ toRaw(value);
			const valueToAdd = !shallow && !/* @__PURE__ */ isShallow(value) && !/* @__PURE__ */ isReadonly(value) ? rawValue : value;
			if (!(proto.has.call(target, valueToAdd) || hasChanged(value, valueToAdd) && proto.has.call(target, value) || hasChanged(rawValue, valueToAdd) && proto.has.call(target, rawValue))) {
				target.add(valueToAdd);
				trigger(target, "add", valueToAdd, valueToAdd);
			}
			return this;
		},
		set(key, value) {
			if (!shallow && !/* @__PURE__ */ isShallow(value) && !/* @__PURE__ */ isReadonly(value)) value = /* @__PURE__ */ toRaw(value);
			const target = /* @__PURE__ */ toRaw(this);
			const { has, get } = getProto(target);
			let hadKey = has.call(target, key);
			if (!hadKey) {
				key = /* @__PURE__ */ toRaw(key);
				hadKey = has.call(target, key);
			} else if (!!(process.env.NODE_ENV !== "production")) checkIdentityKeys(target, has, key);
			const oldValue = get.call(target, key);
			target.set(key, value);
			if (!hadKey) trigger(target, "add", key, value);
			else if (hasChanged(value, oldValue)) trigger(target, "set", key, value, oldValue);
			return this;
		},
		delete(key) {
			const target = /* @__PURE__ */ toRaw(this);
			const { has, get } = getProto(target);
			let hadKey = has.call(target, key);
			if (!hadKey) {
				key = /* @__PURE__ */ toRaw(key);
				hadKey = has.call(target, key);
			} else if (!!(process.env.NODE_ENV !== "production")) checkIdentityKeys(target, has, key);
			const oldValue = get ? get.call(target, key) : void 0;
			const result = target.delete(key);
			if (hadKey) trigger(target, "delete", key, void 0, oldValue);
			return result;
		},
		clear() {
			const target = /* @__PURE__ */ toRaw(this);
			const hadItems = target.size !== 0;
			const oldTarget = !!(process.env.NODE_ENV !== "production") ? isMap(target) ? new Map(target) : new Set(target) : void 0;
			const result = target.clear();
			if (hadItems) trigger(target, "clear", void 0, void 0, oldTarget);
			return result;
		}
	});
	[
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((method) => {
		instrumentations[method] = createIterableMethod(method, readonly, shallow);
	});
	return instrumentations;
}
function createInstrumentationGetter(isReadonly, shallow) {
	const instrumentations = createInstrumentations(isReadonly, shallow);
	return (target, key, receiver) => {
		if (key === "__v_isReactive") return !isReadonly;
		else if (key === "__v_isReadonly") return isReadonly;
		else if (key === "__v_isShallow") return shallow;
		else if (key === "__v_raw") return target;
		return Reflect.get(hasOwn(instrumentations, key) && key in target ? instrumentations : target, key, receiver);
	};
}
const mutableCollectionHandlers = { get: /*@__PURE__*/ createInstrumentationGetter(false, false) };
const shallowCollectionHandlers = { get: /*@__PURE__*/ createInstrumentationGetter(false, true) };
const readonlyCollectionHandlers = { get: /*@__PURE__*/ createInstrumentationGetter(true, false) };
const shallowReadonlyCollectionHandlers = { get: /*@__PURE__*/ createInstrumentationGetter(true, true) };
function checkIdentityKeys(target, has, key) {
	const rawKey = /* @__PURE__ */ toRaw(key);
	if (rawKey !== key && has.call(target, rawKey)) {
		const type = toRawType(target);
		warn$2(`Reactive ${type} contains both the raw and reactive versions of the same object${type === `Map` ? ` as keys` : ``}, which can lead to inconsistencies. Avoid differentiating between the raw and reactive versions of an object and only use the reactive version if possible.`);
	}
}
// packages/reactivity/src/reactive.ts
const reactiveMap = /* @__PURE__ */ new WeakMap();
const shallowReactiveMap = /* @__PURE__ */ new WeakMap();
const readonlyMap = /* @__PURE__ */ new WeakMap();
const shallowReadonlyMap = /* @__PURE__ */ new WeakMap();
function targetTypeMap(rawType) {
	switch (rawType) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
/*@__NO_SIDE_EFFECTS__*/
function reactive(target) {
	if (/* @__PURE__ */ isReadonly(target)) return target;
	return createReactiveObject(target, false, mutableHandlers, mutableCollectionHandlers, reactiveMap);
}
/**
* Shallow version of {@link reactive}.
*
* Unlike {@link reactive}, there is no deep conversion: only root-level
* properties are reactive for a shallow reactive object. Property values are
* stored and exposed as-is - this also means properties with ref values will
* not be automatically unwrapped.
*
* @example
* ```js
* const state = shallowReactive({
*   foo: 1,
*   nested: {
*     bar: 2
*   }
* })
*
* // mutating state's own properties is reactive
* state.foo++
*
* // ...but does not convert nested objects
* isReactive(state.nested) // false
*
* // NOT reactive
* state.nested.bar++
* ```
*
* @param target - The source object.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#shallowreactive}
*/
/*@__NO_SIDE_EFFECTS__*/
function shallowReactive(target) {
	return createReactiveObject(target, false, shallowReactiveHandlers, shallowCollectionHandlers, shallowReactiveMap);
}
/**
* Takes an object (reactive or plain) or a ref and returns a readonly proxy to
* the original.
*
* A readonly proxy is deep: any nested property accessed will be readonly as
* well. It also has the same ref-unwrapping behavior as {@link reactive},
* except the unwrapped values will also be made readonly.
*
* @example
* ```js
* const original = reactive({ count: 0 })
*
* const copy = readonly(original)
*
* watchEffect(() => {
*   // works for reactivity tracking
*   console.log(copy.count)
* })
*
* // mutating original will trigger watchers relying on the copy
* original.count++
*
* // mutating the copy will fail and result in a warning
* copy.count++ // warning!
* ```
*
* @param target - The source object.
* @see {@link https://vuejs.org/api/reactivity-core.html#readonly}
*/
/*@__NO_SIDE_EFFECTS__*/
function readonly(target) {
	return createReactiveObject(target, true, readonlyHandlers, readonlyCollectionHandlers, readonlyMap);
}
/**
* Shallow version of {@link readonly}.
*
* Unlike {@link readonly}, there is no deep conversion: only root-level
* properties are made readonly. Property values are stored and exposed as-is -
* this also means properties with ref values will not be automatically
* unwrapped.
*
* @example
* ```js
* const state = shallowReadonly({
*   foo: 1,
*   nested: {
*     bar: 2
*   }
* })
*
* // mutating state's own properties will fail
* state.foo++
*
* // ...but works on nested objects
* isReadonly(state.nested) // false
*
* // works
* state.nested.bar++
* ```
*
* @param target - The source object.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#shallowreadonly}
*/
/*@__NO_SIDE_EFFECTS__*/
function shallowReadonly(target) {
	return createReactiveObject(target, true, shallowReadonlyHandlers, shallowReadonlyCollectionHandlers, shallowReadonlyMap);
}
function createReactiveObject(target, isReadonly, baseHandlers, collectionHandlers, proxyMap) {
	if (!isObject(target)) {
		if (!!(process.env.NODE_ENV !== "production")) warn$2(`value cannot be made ${isReadonly ? "readonly" : "reactive"}: ${String(target)}`);
		return target;
	}
	if (target["__v_raw"] && !(isReadonly && target["__v_isReactive"])) return target;
	if (target["__v_skip"] || !Object.isExtensible(target)) return target;
	const existingProxy = proxyMap.get(target);
	if (existingProxy) return existingProxy;
	const targetType = targetTypeMap(toRawType(target));
	if (targetType === 0) return target;
	const proxy = new Proxy(target, targetType === 2 ? collectionHandlers : baseHandlers);
	proxyMap.set(target, proxy);
	return proxy;
}
/**
* Checks if an object is a proxy created by {@link reactive} or
* {@link shallowReactive} (or {@link ref} in some cases).
*
* @example
* ```js
* isReactive(reactive({}))            // => true
* isReactive(readonly(reactive({})))  // => true
* isReactive(ref({}).value)           // => true
* isReactive(readonly(ref({})).value) // => true
* isReactive(ref(true))               // => false
* isReactive(shallowRef({}).value)    // => false
* isReactive(shallowReactive({}))     // => true
* ```
*
* @param value - The value to check.
* @see {@link https://vuejs.org/api/reactivity-utilities.html#isreactive}
*/
/*@__NO_SIDE_EFFECTS__*/
function isReactive(value) {
	if (/* @__PURE__ */ isReadonly(value)) return /* @__PURE__ */ isReactive(value["__v_raw"]);
	return !!(value && value["__v_isReactive"]);
}
/**
* Checks whether the passed value is a readonly object. The properties of a
* readonly object can change, but they can't be assigned directly via the
* passed object.
*
* The proxies created by {@link readonly} and {@link shallowReadonly} are
* both considered readonly, as is a computed ref without a set function.
*
* @param value - The value to check.
* @see {@link https://vuejs.org/api/reactivity-utilities.html#isreadonly}
*/
/*@__NO_SIDE_EFFECTS__*/
function isReadonly(value) {
	return !!(value && value["__v_isReadonly"]);
}
/*@__NO_SIDE_EFFECTS__*/
function isShallow(value) {
	return !!(value && value["__v_isShallow"]);
}
/**
* Checks if an object is a proxy created by {@link reactive},
* {@link readonly}, {@link shallowReactive} or {@link shallowReadonly}.
*
* @param value - The value to check.
* @see {@link https://vuejs.org/api/reactivity-utilities.html#isproxy}
*/
/*@__NO_SIDE_EFFECTS__*/
function isProxy(value) {
	return value ? !!value["__v_raw"] : false;
}
/**
* Returns the raw, original object of a Vue-created proxy.
*
* `toRaw()` can return the original object from proxies created by
* {@link reactive}, {@link readonly}, {@link shallowReactive} or
* {@link shallowReadonly}.
*
* This is an escape hatch that can be used to temporarily read without
* incurring proxy access / tracking overhead or write without triggering
* changes. It is **not** recommended to hold a persistent reference to the
* original object. Use with caution.
*
* @example
* ```js
* const foo = {}
* const reactiveFoo = reactive(foo)
*
* console.log(toRaw(reactiveFoo) === foo) // true
* ```
*
* @param observed - The object for which the "raw" value is requested.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#toraw}
*/
/*@__NO_SIDE_EFFECTS__*/
function toRaw(observed) {
	const raw = observed && observed["__v_raw"];
	return raw ? /* @__PURE__ */ toRaw(raw) : observed;
}
/**
* Marks an object so that it will never be converted to a proxy. Returns the
* object itself.
*
* @example
* ```js
* const foo = markRaw({})
* console.log(isReactive(reactive(foo))) // false
*
* // also works when nested inside other reactive objects
* const bar = reactive({ foo })
* console.log(isReactive(bar.foo)) // false
* ```
*
* **Warning:** `markRaw()` together with the shallow APIs such as
* {@link shallowReactive} allow you to selectively opt-out of the default
* deep reactive/readonly conversion and embed raw, non-proxied objects in your
* state graph.
*
* @param value - The object to be marked as "raw".
* @see {@link https://vuejs.org/api/reactivity-advanced.html#markraw}
*/
function markRaw(value) {
	if (!hasOwn(value, "__v_skip") && Object.isExtensible(value)) def(value, "__v_skip", true);
	return value;
}
/**
* Returns a reactive proxy of the given value (if possible).
*
* If the given value is not an object, the original value itself is returned.
*
* @param value - The value for which a reactive proxy shall be created.
*/
const toReactive = (value) => isObject(value) ? /* @__PURE__ */ reactive(value) : value;
/**
* Returns a readonly proxy of the given value (if possible).
*
* If the given value is not an object, the original value itself is returned.
*
* @param value - The value for which a readonly proxy shall be created.
*/
const toReadonly = (value) => isObject(value) ? /* @__PURE__ */ readonly(value) : value;
// packages/reactivity/src/ref.ts
/*@__NO_SIDE_EFFECTS__*/
function isRef(r) {
	return r ? r["__v_isRef"] === true : false;
}
/*@__NO_SIDE_EFFECTS__*/
function ref(value) {
	return /* @__PURE__ */ isRef(value) ? value : new RefImpl(value);
}
/*@__NO_SIDE_EFFECTS__*/
function shallowRef(value) {
	return /* @__PURE__ */ isRef(value) ? value : new ShallowRefImpl(value);
}
/**
* Creates a shallow ref without unwrapping an existing ref argument.
* @internal
*/
function createShallowRef(value) {
	return new ShallowRefImpl(value);
}
function notifyRef(dep, newValue, oldValue) {
	const subs = dep.subs;
	if (subs !== void 0) {
		if (!!(process.env.NODE_ENV !== "production")) startTrigger();
		propagate(subs);
		if (!!(process.env.NODE_ENV !== "production")) endTrigger({
			target: dep,
			type: "set",
			key: "value",
			newValue,
			oldValue
		});
		if (!batchDepth) flush();
	}
}
/**
* @internal
*/
var ShallowRefImpl = class {
	constructor(value) {
		this.subs = void 0;
		this.subsTail = void 0;
		this.flags = 1;
		this._oldValue = this._value = value;
	}
	/**
	* @internal
	*/
	get __v_isRef() {
		return true;
	}
	/**
	* @internal
	*/
	get __v_isShallow() {
		return true;
	}
	get dep() {
		return this;
	}
	get value() {
		trackRef(this);
		if (this.flags & 16 && this.update()) {
			const subs = this.subs;
			if (subs !== void 0) shallowPropagate(subs);
		}
		return this._value;
	}
	set value(newValue) {
		const oldValue = this._value;
		if (hasChanged(newValue, oldValue)) {
			this.flags |= 16;
			this._value = newValue;
			notifyRef(this, newValue, oldValue);
		}
	}
	update() {
		this.flags &= -17;
		return hasChanged(this._oldValue, this._oldValue = this._value);
	}
};
/**
* @internal
*/
var RefImpl = class extends ShallowRefImpl {
	constructor(value) {
		const raw = /* @__PURE__ */ toRaw(value);
		super(toReactive(value));
		this._oldValue = this._rawValue = raw;
	}
	get __v_isShallow() {
		return false;
	}
	get value() {
		trackRef(this);
		if (this.flags & 16 && this.update()) {
			const subs = this.subs;
			if (subs !== void 0) shallowPropagate(subs);
		}
		return this._value;
	}
	set value(newValue) {
		const oldValue = this._rawValue;
		const useDirectValue = /* @__PURE__ */ isShallow(newValue) || /* @__PURE__ */ isReadonly(newValue);
		newValue = useDirectValue ? newValue : /* @__PURE__ */ toRaw(newValue);
		if (hasChanged(newValue, oldValue)) {
			this.flags |= 16;
			this._rawValue = newValue;
			this._value = useDirectValue ? newValue : toReactive(newValue);
			notifyRef(this, newValue, oldValue);
		}
	}
	update() {
		this.flags &= -17;
		return hasChanged(this._oldValue, this._oldValue = this._rawValue);
	}
};
/**
* Force trigger effects that depends on a shallow ref. This is typically used
* after making deep mutations to the inner value of a shallow ref.
*
* @example
* ```js
* const shallow = shallowRef({
*   greet: 'Hello, world'
* })
*
* // Logs "Hello, world" once for the first run-through
* watchEffect(() => {
*   console.log(shallow.value.greet)
* })
*
* // This won't trigger the effect because the ref is shallow
* shallow.value.greet = 'Hello, universe'
*
* // Logs "Hello, universe"
* triggerRef(shallow)
* ```
*
* @param ref - The ref whose tied effects shall be executed.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#triggerref}
*/
function triggerRef(ref) {
	const dep = ref.dep;
	if (dep !== void 0 && dep.subs !== void 0) {
		if (!!(process.env.NODE_ENV !== "production")) startTrigger();
		propagate(dep.subs);
		shallowPropagate(dep.subs);
		if (!!(process.env.NODE_ENV !== "production")) endTrigger();
		if (!batchDepth) flush();
	}
}
function trackRef(dep) {
	if (activeSub !== void 0) {
		if (!!(process.env.NODE_ENV !== "production")) onTrack(activeSub, {
			target: dep,
			type: "get",
			key: "value"
		});
		link(dep, activeSub);
	}
}
/**
* Returns the inner value if the argument is a ref, otherwise return the
* argument itself. This is a sugar function for
* `val = isRef(val) ? val.value : val`.
*
* @example
* ```js
* function useFoo(x: number | Ref<number>) {
*   const unwrapped = unref(x)
*   // unwrapped is guaranteed to be number now
* }
* ```
*
* @param ref - Ref or plain value to be converted into the plain value.
* @see {@link https://vuejs.org/api/reactivity-utilities.html#unref}
*/
function unref(ref) {
	return /* @__PURE__ */ isRef(ref) ? ref.value : ref;
}
/**
* Normalizes values / refs / getters to values.
* This is similar to {@link unref}, except that it also normalizes getters.
* If the argument is a getter, it will be invoked and its return value will
* be returned.
*
* @example
* ```js
* toValue(1) // 1
* toValue(ref(1)) // 1
* toValue(() => 1) // 1
* ```
*
* @param source - A getter, an existing ref, or a non-function value.
* @see {@link https://vuejs.org/api/reactivity-utilities.html#tovalue}
*/
function toValue(source) {
	return isFunction(source) ? source() : unref(source);
}
const shallowUnwrapHandlers = {
	get: (target, key, receiver) => key === "__v_raw" ? target : unref(Reflect.get(target, key, receiver)),
	set: (target, key, value, receiver) => {
		const oldValue = target[key];
		if (/* @__PURE__ */ isRef(oldValue) && !/* @__PURE__ */ isRef(value)) {
			oldValue.value = value;
			return true;
		} else return Reflect.set(target, key, value, receiver);
	}
};
/**
* Returns a proxy for the given object that shallowly unwraps properties that
* are refs. If the object already is reactive, it's returned as-is. If not, a
* new reactive proxy is created.
*
* @param objectWithRefs - Either an already-reactive object or a simple object
* that contains refs.
*/
function proxyRefs(objectWithRefs) {
	return /* @__PURE__ */ isReactive(objectWithRefs) ? objectWithRefs : new Proxy(objectWithRefs, shallowUnwrapHandlers);
}
var CustomRefImpl = class {
	constructor(factory) {
		this.subs = void 0;
		this.subsTail = void 0;
		this.flags = 0;
		this["__v_isRef"] = true;
		this._value = void 0;
		const { get, set } = factory(() => trackRef(this), () => triggerRef(this));
		this._get = get;
		this._set = set;
	}
	get dep() {
		return this;
	}
	get value() {
		return this._value = this._get();
	}
	set value(newVal) {
		this._set(newVal);
	}
};
/**
* Creates a customized ref with explicit control over its dependency tracking
* and updates triggering.
*
* @param factory - The function that receives the `track` and `trigger` callbacks.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#customref}
*/
function customRef(factory) {
	return new CustomRefImpl(factory);
}
/**
* Converts a reactive object to a plain object where each property of the
* resulting object is a ref pointing to the corresponding property of the
* original object. Each individual ref is created using {@link toRef}.
*
* @param object - Reactive object to be made into an object of linked refs.
* @see {@link https://vuejs.org/api/reactivity-utilities.html#torefs}
*/
/*@__NO_SIDE_EFFECTS__*/
function toRefs(object) {
	const ret = isArray(object) ? new Array(object.length) : {};
	for (const key in object) ret[key] = propertyToRef(object, key);
	return ret;
}
var ObjectRefImpl = class {
	constructor(_object, key, _defaultValue) {
		this._object = _object;
		this._defaultValue = _defaultValue;
		this["__v_isRef"] = true;
		this._value = void 0;
		this._key = isSymbol(key) ? key : String(key);
		this._raw = /* @__PURE__ */ toRaw(_object);
		let shallow = true;
		let obj = _object;
		if (!isArray(_object) || isSymbol(this._key) || !isIntegerKey(this._key)) do
			shallow = !/* @__PURE__ */ isProxy(obj) || /* @__PURE__ */ isShallow(obj);
		while (shallow && (obj = obj["__v_raw"]));
		this._shallow = shallow;
	}
	get value() {
		let val = this._object[this._key];
		if (this._shallow) val = unref(val);
		return this._value = val === void 0 ? this._defaultValue : val;
	}
	set value(newVal) {
		if (this._shallow && /* @__PURE__ */ isRef(this._raw[this._key])) {
			const nestedRef = this._object[this._key];
			if (/* @__PURE__ */ isRef(nestedRef)) {
				nestedRef.value = newVal;
				return;
			}
		}
		this._object[this._key] = newVal;
	}
	get dep() {
		return getDepFromReactive(this._raw, this._key);
	}
};
var GetterRefImpl = class {
	constructor(_getter) {
		this._getter = _getter;
		this["__v_isRef"] = true;
		this["__v_isReadonly"] = true;
		this._value = void 0;
	}
	get value() {
		return this._value = this._getter();
	}
};
/*@__NO_SIDE_EFFECTS__*/
function toRef(source, key, defaultValue) {
	if (/* @__PURE__ */ isRef(source)) return source;
	else if (isFunction(source)) return new GetterRefImpl(source);
	else if (isObject(source) && arguments.length > 1) return propertyToRef(source, key, defaultValue);
	else return /* @__PURE__ */ ref(source);
}
function propertyToRef(source, key, defaultValue) {
	return new ObjectRefImpl(source, key, defaultValue);
}
// packages/reactivity/src/effect.ts
var ReactiveEffect = class {
	fn() {}
	constructor(fn) {
		this.deps = void 0;
		this.depsTail = void 0;
		this.subs = void 0;
		this.subsTail = void 0;
		this.flags = 18;
		this.cleanups = void 0;
		this.cleanupsLength = 0;
		if (fn !== void 0) this.fn = fn;
		if (activeEffectScope) link(this, activeEffectScope);
	}
	get active() {
		return !(this.flags & 1024);
	}
	/** @internal */
	get running() {
		return !!(this.flags & 4);
	}
	pause() {
		this.flags |= 256;
	}
	resume() {
		if ((this.flags &= -257) & 48) this.notify();
	}
	notify() {
		if (!(this.flags & 256) && this.dirty) this.run();
	}
	run() {
		if (this.flags & 1024) return this.fn();
		if (this.cleanupsLength) cleanup(this);
		const prevSub = startTracking(this);
		try {
			return this.fn();
		} finally {
			endTracking(this, prevSub);
			const flags = this.flags;
			if ((flags & 136) === 136) {
				this.flags = flags & -9;
				this.notify();
			}
		}
	}
	stop() {
		if (this.flags & 1024) return;
		this.flags = 1024;
		let dep = this.deps;
		while (dep !== void 0) dep = unlink(dep, this);
		const sub = this.subs;
		if (sub !== void 0) unlink(sub);
		if (this.cleanupsLength) cleanup(this);
	}
	get dirty() {
		const flags = this.flags;
		if (flags & 16) return true;
		if (flags & 32) {
			if (checkDirty(this.deps, this)) {
				if (this.active) this.flags |= 16;
				return true;
			} else this.flags &= -33;
		}
		return false;
	}
};
if (!!(process.env.NODE_ENV !== "production")) setupOnTrigger(ReactiveEffect);
function effect(fn, options) {
	if (fn.effect instanceof ReactiveEffect) fn = fn.effect.fn;
	const e = new ReactiveEffect(fn);
	if (options) {
		const { onStop, scheduler } = options;
		if (onStop) {
			const stop = e.stop.bind(e);
			e.stop = () => {
				stop();
				onStop();
			};
		}
		if (scheduler) e.notify = () => {
			if (!(e.flags & 1280)) scheduler();
		};
		if (!!(process.env.NODE_ENV !== "production")) {
			e.onTrack = options.onTrack;
			e.onTrigger = options.onTrigger;
		}
	}
	try {
		e.run();
	} catch (err) {
		e.stop();
		throw err;
	}
	const runner = e.run.bind(e);
	runner.effect = e;
	return runner;
}
/**
* Stops the effect associated with the given runner.
*
* @param runner - Association with the effect to stop tracking.
*/
function stop(runner) {
	runner.effect.stop();
}
const resetTrackingStack = [];
/**
* Temporarily pauses tracking.
*/
function pauseTracking() {
	resetTrackingStack.push(activeSub);
	setActiveSub();
}
/**
* Resets the previous global effect tracking state.
*/
function resetTracking() {
	if (!!(process.env.NODE_ENV !== "production") && resetTrackingStack.length === 0) warn$2("resetTracking() was called when there was no active tracking to reset.");
	if (resetTrackingStack.length) setActiveSub(resetTrackingStack.pop());
	else setActiveSub();
}
function cleanup(sub) {
	const l = sub.cleanupsLength;
	if (l) {
		const cleanups = sub.cleanups;
		for (let i = 0; i < l; i++) cleanups[i]();
		sub.cleanupsLength = 0;
	}
}
/**
* Registers a cleanup function for the current active effect.
* The cleanup function is called right before the next effect run, or when the
* effect is stopped.
*
* Throws a warning if there is no current active effect. The warning can be
* suppressed by passing `true` to the second argument.
*
* @param fn - the cleanup function to be registered
* @param failSilently - if `true`, will not throw warning when called without
* an active effect.
*/
function onEffectCleanup(fn, failSilently = false) {
	if (activeSub instanceof ReactiveEffect) {
		const cleanup = () => cleanupEffect(fn);
		const cleanups = activeSub.cleanups;
		if (cleanups !== void 0) cleanups[activeSub.cleanupsLength++] = cleanup;
		else {
			activeSub.cleanups = [cleanup];
			activeSub.cleanupsLength = 1;
		}
	} else if (!!(process.env.NODE_ENV !== "production") && !failSilently) warn$2("onEffectCleanup() was called when there was no active effect to associate with.");
}
function cleanupEffect(fn) {
	const prevSub = setActiveSub();
	try {
		fn();
	} finally {
		setActiveSub(prevSub);
	}
}
// packages/reactivity/src/effectScope.ts
let activeEffectScope;
const SCOPED = 2048;
var EffectScope = class {
	constructor(detached = false) {
		this.deps = void 0;
		this.depsTail = void 0;
		this.subs = void 0;
		this.subsTail = void 0;
		this.flags = 0;
		this.cleanups = void 0;
		this.cleanupsLength = 0;
		if (!detached && activeEffectScope) link(this, activeEffectScope);
	}
	/**
	* Never proxied: read through a proxy, a linked computed is its value.
	* @internal
	*/
	get __v_skip() {
		return true;
	}
	get active() {
		return !(this.flags & 1024);
	}
	pause() {
		if (!(this.flags & 256)) {
			this.flags |= 256;
			for (let link = this.deps; link !== void 0; link = link.nextDep) {
				const dep = link.dep;
				if (!(dep.flags & 2048)) dep.pause();
			}
		}
	}
	/**
	* Resumes the effect scope, including all child scopes and effects.
	*/
	resume() {
		const flags = this.flags;
		if (flags & 256) {
			this.flags = flags & -257;
			const deps = [];
			for (let link = this.deps; link !== void 0; link = link.nextDep) {
				const dep = link.dep;
				if (!(dep.flags & 2048)) deps.push(dep);
			}
			for (let i = 0; i < deps.length; i++) deps[i].resume();
		}
	}
	run(fn) {
		const prevScope = activeEffectScope;
		try {
			activeEffectScope = this;
			return fn();
		} finally {
			activeEffectScope = prevScope;
		}
	}
	stop() {
		if (this.flags & 1024) return;
		this.flags = 1024;
		if (this.deps !== void 0 || this.cleanupsLength) {
			const prevScope = activeEffectScope;
			activeEffectScope = this;
			try {
				this.reset();
			} finally {
				activeEffectScope = prevScope;
			}
			this.cleanups = void 0;
		}
		const sub = this.subs;
		if (sub !== void 0) unlink(sub);
	}
	/**
	* @internal
	*/
	reset() {
		let dep = this.deps;
		while (dep !== void 0) {
			const node = dep.dep;
			if (!(node.flags & 2048)) {
				const prev = dep.prevDep;
				node.stop();
				const next = prev !== void 0 ? prev.nextDep : this.deps;
				dep = next === dep ? dep.nextDep : next;
			} else {
				node.flags &= -2049;
				dep = unlink(dep, this);
			}
		}
		if (this.cleanupsLength) cleanup(this);
	}
};
/**
* Creates an effect scope object which can capture the reactive effects (i.e.
* computed and watchers) created within it so that these effects can be
* disposed together. For detailed use cases of this API, please consult its
* corresponding {@link https://github.com/vuejs/rfcs/blob/master/active-rfcs/0041-reactivity-effect-scope.md | RFC}.
*
* @param detached - Can be used to create a "detached" effect scope.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#effectscope}
*/
function effectScope(detached) {
	return new EffectScope(detached);
}
/**
* Returns the current active effect scope if there is one.
*
* @see {@link https://vuejs.org/api/reactivity-advanced.html#getcurrentscope}
*/
function getCurrentScope() {
	return activeEffectScope;
}
function setCurrentScope(scope) {
	const prev = activeEffectScope;
	activeEffectScope = scope;
	return prev;
}
/**
* Registers a dispose callback on the current active effect scope. The
* callback will be invoked when the associated effect scope is stopped.
*
* @param fn - The callback function to attach to the scope's cleanup.
* @see {@link https://vuejs.org/api/reactivity-advanced.html#onscopedispose}
*/
function onScopeDispose(fn, failSilently = false) {
	if (activeEffectScope !== void 0) {
		if (activeEffectScope.active) {
			const cleanups = activeEffectScope.cleanups;
			if (cleanups !== void 0) cleanups[activeEffectScope.cleanupsLength++] = fn;
			else {
				activeEffectScope.cleanups = [fn];
				activeEffectScope.cleanupsLength = 1;
			}
		} else fn();
	} else if (!!(process.env.NODE_ENV !== "production") && !failSilently) warn$2("onScopeDispose() is called when there is no active effect scope to be associated with.");
}
// packages/reactivity/src/computed.ts
const FAILED = 64;
/**
* @private exported by @vue/reactivity for Vue core use, but not exported from
* the main vue package
*/
var ComputedRefImpl = class {
	get effect() {
		return this;
	}
	get dep() {
		return this;
	}
	/**
	* @internal
	* for backwards compat
	*/
	get _dirty() {
		const flags = this.flags;
		if (flags & 16) return true;
		if (flags & 32) {
			if (checkDirty(this.deps, this)) {
				this.flags |= 16;
				return true;
			} else this.flags &= -33;
		}
		return false;
	}
	/**
	* @internal
	* for backwards compat
	*/
	set _dirty(v) {
		if (v) this.flags |= 16;
		else this.flags &= -49;
	}
	constructor(fn, setter) {
		this.fn = fn;
		this.setter = setter;
		this._value = void 0;
		this.subs = void 0;
		this.subsTail = void 0;
		this.deps = void 0;
		this.depsTail = void 0;
		this.flags = 17;
		this.scope = activeEffectScope;
		this.__v_isRef = true;
		this["__v_isReadonly"] = !setter;
	}
	get value() {
		const flags = this.flags;
		try {
			if (flags & 16 || flags & 32 && checkDirty(this.deps, this)) {
				if (this.update()) {
					const subs = this.subs;
					if (subs !== void 0) shallowPropagate(subs);
				}
			} else if (flags & 32) this.flags &= -33;
		} finally {
			if (activeSub !== void 0) {
				if (!!(process.env.NODE_ENV !== "production")) onTrack(activeSub, {
					target: this,
					type: "get",
					key: "value"
				});
				link(this, activeSub);
			} else if (!(this.flags & 2048) && (activeEffectScope !== void 0 || this.subs === void 0 && this.scope !== void 0)) {
				const scope = activeEffectScope || this.scope;
				if (scope.active) {
					this.flags |= SCOPED;
					link(this, scope);
				} else if (this.subs === void 0) {
					let dep = this.deps;
					if (dep !== void 0) {
						do
							dep = unlink(dep, this);
						while (dep !== void 0);
						this.flags |= 16;
					}
				}
			}
		}
		return this._value;
	}
	set value(newValue) {
		if (this.setter) this.setter(newValue);
		else if (!!(process.env.NODE_ENV !== "production")) warn$2("Write operation failed: computed value is readonly");
	}
	update() {
		const prevSub = startTracking(this);
		try {
			const oldValue = this._value;
			const newValue = this.fn(oldValue);
			if (hasChanged(oldValue, newValue) || this.flags & FAILED) {
				this._value = newValue;
				this.flags &= -65;
				return true;
			}
			return false;
		} catch (err) {
			this.flags |= FAILED;
			throw err;
		} finally {
			endTracking(this, prevSub);
		}
	}
};
if (!!(process.env.NODE_ENV !== "production")) setupOnTrigger(ComputedRefImpl);
/*@__NO_SIDE_EFFECTS__*/
function computed$1(getterOrOptions, debugOptions, isSSR = false) {
	let getter;
	let setter;
	if (isFunction(getterOrOptions)) getter = getterOrOptions;
	else {
		getter = getterOrOptions.get;
		setter = getterOrOptions.set;
	}
	const cRef = new ComputedRefImpl(getter, setter);
	if (!!(process.env.NODE_ENV !== "production") && debugOptions && !isSSR) {
		cRef.onTrack = debugOptions.onTrack;
		cRef.onTrigger = debugOptions.onTrigger;
	}
	return cRef;
}
// packages/reactivity/src/constants.ts
const TrackOpTypes = {
	"GET": "get",
	"HAS": "has",
	"ITERATE": "iterate"
};
const TriggerOpTypes = {
	"SET": "set",
	"ADD": "add",
	"DELETE": "delete",
	"CLEAR": "clear"
};
// packages/reactivity/src/watch.ts
const INITIAL_WATCHER_VALUE = {};
let activeWatcher = void 0;
/**
* Returns the current active effect if there is one.
*/
function getCurrentWatcher() {
	return activeWatcher;
}
/**
* Registers a cleanup callback on the current active effect. This
* registered cleanup callback will be invoked right before the
* associated effect re-runs.
*
* @param cleanupFn - The callback function to attach to the effect's cleanup.
* @param failSilently - if `true`, will not throw warning when called without
* an active effect.
* @param owner - The effect that this cleanup function should be attached to.
* By default, the current active effect.
*/
function onWatcherCleanup(cleanupFn, failSilently = false, owner = activeWatcher) {
	if (owner) {
		const { call } = owner.options;
		const cleanup = call ? () => call(cleanupFn, 4) : cleanupFn;
		if (owner.cb) (owner.cbCleanups || (owner.cbCleanups = [])).push(cleanup);
		else (owner.cleanups || (owner.cleanups = []))[owner.cleanupsLength++] = cleanup;
	} else if (!!(process.env.NODE_ENV !== "production") && !failSilently) warn$2("onWatcherCleanup() was called when there was no active watcher to associate with.");
}
var WatcherEffect = class extends ReactiveEffect {
	constructor(source, cb, options = EMPTY_OBJ) {
		const { deep, once, call, onWarn } = options;
		let getter;
		let forceTrigger = false;
		let isMultiSource = false;
		if (/* @__PURE__ */ isRef(source)) {
			getter = () => source.value;
			forceTrigger = /* @__PURE__ */ isShallow(source);
		} else if (/* @__PURE__ */ isReactive(source)) {
			getter = () => reactiveGetter(source, deep);
			forceTrigger = true;
		} else if (isArray(source)) {
			isMultiSource = true;
			forceTrigger = source.some((s) => /* @__PURE__ */ isReactive(s) || /* @__PURE__ */ isShallow(s));
			getter = () => source.map((s) => {
				if (/* @__PURE__ */ isRef(s)) return s.value;
				else if (/* @__PURE__ */ isReactive(s)) return reactiveGetter(s, deep);
				else if (isFunction(s)) return call ? call(s, 2) : s();
				else process.env.NODE_ENV !== "production" && warnInvalidSource(s, onWarn);
			});
		} else if (isFunction(source)) {
			if (cb) getter = call ? () => call(source, 2) : source;
			else getter = () => {
				if (this.cleanupsLength) {
					const prevSub = setActiveSub();
					try {
						cleanup(this);
					} finally {
						setActiveSub(prevSub);
					}
				}
				const currentEffect = activeWatcher;
				activeWatcher = this;
				try {
					return call ? call(source, 3, [this.boundCleanup]) : source(this.boundCleanup);
				} finally {
					activeWatcher = currentEffect;
				}
			};
		} else {
			getter = NOOP;
			process.env.NODE_ENV !== "production" && warnInvalidSource(source, onWarn);
		}
		if (cb && deep) {
			const baseGetter = getter;
			const depth = deep === true ? 1e400 : deep;
			getter = () => traverse(baseGetter(), isMultiSource ? depth + 1 : depth);
		}
		super(getter);
		this.cb = cb;
		this.options = options;
		this.onceCallbackInvoked = false;
		this.boundCleanup = (fn) => onWatcherCleanup(fn, false, this);
		this.forceTrigger = forceTrigger;
		this.isMultiSource = isMultiSource;
		if (once && cb) {
			const _cb = cb;
			cb = (...args) => {
				this.onceCallbackInvoked = true;
				try {
					return _cb(...args);
				} finally {
					this.stop();
				}
			};
		}
		this.cb = cb;
		this.oldValue = isMultiSource ? new Array(source.length).fill(INITIAL_WATCHER_VALUE) : INITIAL_WATCHER_VALUE;
		if (!!(process.env.NODE_ENV !== "production")) {
			this.onTrack = options.onTrack;
			this.onTrigger = options.onTrigger;
		}
	}
	cleanupCallback() {
		const cleanups = this.cbCleanups;
		if (cleanups) {
			this.cbCleanups = void 0;
			for (let i = 0, l = cleanups.length; i < l; i++) cleanups[i]();
		}
	}
	stop() {
		if (this.active) {
			super.stop();
			this.cleanupCallback();
		}
	}
	run(initialRun = false) {
		if (this.onceCallbackInvoked) return;
		const oldValue = this.oldValue;
		const newValue = this.oldValue = super.run();
		if (!this.cb) return;
		const { immediate, deep, call } = this.options;
		if (initialRun && !immediate) return;
		if (initialRun || deep || this.forceTrigger || (this.isMultiSource ? newValue.some((v, i) => hasChanged(v, oldValue[i])) : hasChanged(newValue, oldValue))) {
			const currentWatcher = activeWatcher;
			const prevSub = setActiveSub();
			try {
				this.cleanupCallback();
				activeWatcher = this;
				const args = [
					newValue,
					oldValue === INITIAL_WATCHER_VALUE ? void 0 : this.isMultiSource && oldValue[0] === INITIAL_WATCHER_VALUE ? [] : oldValue,
					this.boundCleanup
				];
				call ? call(this.cb, 3, args) : this.cb(...args);
			} finally {
				activeWatcher = currentWatcher;
				setActiveSub(prevSub);
			}
		}
	}
};
function reactiveGetter(source, deep) {
	if (deep) return source;
	if (/* @__PURE__ */ isShallow(source) || deep === false || deep === 0) return traverse(source, 1);
	return traverse(source);
}
function warnInvalidSource(s, onWarn) {
	(onWarn || warn$2)(`Invalid watch source: `, s, "A watch source can only be a getter/effect function, a ref, a reactive object, or an array of these types.");
}
function traverse(value, depth = 1e400, seen) {
	if (depth <= 0 || !isObject(value) || value["__v_skip"]) return value;
	seen = seen || /* @__PURE__ */ new Map();
	if ((seen.get(value) || 0) >= depth) return value;
	seen.set(value, depth);
	depth--;
	if (/* @__PURE__ */ isRef(value)) traverse(value.value, depth, seen);
	else if (isArray(value)) {
		if (/* @__PURE__ */ isReactive(value) && !/* @__PURE__ */ isReadonly(value) && !/* @__PURE__ */ isShallow(value)) {
			const raw = /* @__PURE__ */ toRaw(value);
			track(raw, "iterate", ARRAY_ITERATE_KEY);
			for (let i = 0; i < raw.length; i++) {
				const item = raw[i];
				traverse(/* @__PURE__ */ isRef(item) ? item : toReactive(item), depth, seen);
			}
		} else for (let i = 0; i < value.length; i++) traverse(value[i], depth, seen);
	} else if (isSet(value) || isMap(value)) value.forEach((v) => {
		traverse(v, depth, seen);
	});
	else if (isPlainObject(value)) {
		for (const key in value) traverse(value[key], depth, seen);
		const raw = /* @__PURE__ */ toRaw(value);
		for (const key of Object.getOwnPropertySymbols(raw)) if (Object.prototype.propertyIsEnumerable.call(raw, key)) traverse(value[key], depth, seen);
	}
	return value;
}
// packages/runtime-core/src/warning.ts
const stack = [];
/**
* @internal
*/
function pushWarningContext(ctx) {
	stack.push(ctx);
}
/**
* @internal
*/
function popWarningContext() {
	stack.pop();
}
let isWarning = false;
function warn$1(msg, ...args) {
	if (isWarning) return;
	isWarning = true;
	const prevSub = setActiveSub();
	const entry = stack.length ? stack[stack.length - 1] : null;
	const instance = isVNode(entry) ? entry.component : entry;
	const appWarnHandler = instance && instance.appContext.config.warnHandler;
	const trace = getComponentTrace();
	if (appWarnHandler) callWithErrorHandling(appWarnHandler, instance, 11, [
		msg + args.map((a) => {
			const toString = a.toString;
			return toString == null ? JSON.stringify(a) : toString.call(a);
		}).join(""),
		instance && instance.vapor ? instance : instance && instance.proxy || instance,
		trace.map(({ ctx }) => `at <${formatComponentName(instance, ctx.type)}>`).join("\n"),
		trace
	]);
	else {
		const warnArgs = [`[Vue warn]: ${msg}`, ...args];
		if (trace.length && true)
 /* v8 ignore next 2 */
		warnArgs.push(`\n`, ...formatTrace(trace));
		console.warn(...warnArgs);
	}
	setActiveSub(prevSub);
	isWarning = false;
}
function getComponentTrace() {
	let currentCtx = stack[stack.length - 1];
	if (!currentCtx) return [];
	const normalizedStack = [];
	while (currentCtx) {
		const last = normalizedStack[0];
		if (last && last.ctx === currentCtx) last.recurseCount++;
		else normalizedStack.push({
			ctx: currentCtx,
			recurseCount: 0
		});
		if (isVNode(currentCtx)) {
			const parent = currentCtx.component && currentCtx.component.parent;
			currentCtx = parent && parent.vnode || parent;
		} else currentCtx = currentCtx.parent;
	}
	return normalizedStack;
}
/* v8 ignore start */
function formatTrace(trace) {
	const logs = [];
	trace.forEach((entry, i) => {
		logs.push(...i === 0 ? [] : [`\n`], ...formatTraceEntry(entry));
	});
	return logs;
}
function formatTraceEntry({ ctx, recurseCount }) {
	const postfix = recurseCount > 0 ? `... (${recurseCount} recursive calls)` : ``;
	const instance = isVNode(ctx) ? ctx.component : ctx;
	const isRoot = instance ? instance.parent == null : false;
	const open = ` at <${formatComponentName(instance, ctx.type, isRoot)}`;
	const close = `>` + postfix;
	return ctx.props ? [
		open,
		...formatProps(ctx.props),
		close
	] : [open + close];
}
function formatProps(props) {
	const res = [];
	const keys = Object.keys(props);
	keys.slice(0, 3).forEach((key) => {
		res.push(...formatProp(key, props[key]));
	});
	if (keys.length > 3) res.push(` ...`);
	return res;
}
function formatProp(key, value, raw) {
	if (isString(value)) {
		value = JSON.stringify(value);
		return raw ? value : [`${key}=${value}`];
	} else if (typeof value === "number" || typeof value === "boolean" || value == null) return raw ? value : [`${key}=${value}`];
	else if (/* @__PURE__ */ isRef(value)) {
		value = formatProp(key, /* @__PURE__ */ toRaw(value.value), true);
		return raw ? value : [
			`${key}=Ref<`,
			value,
			`>`
		];
	} else if (isFunction(value)) return [`${key}=fn${value.name ? `<${value.name}>` : ``}`];
	else {
		value = /* @__PURE__ */ toRaw(value);
		return raw ? value : [`${key}=`, value];
	}
}
/**
* @internal
*/
function assertNumber(val, type) {
	if (!!!(process.env.NODE_ENV !== "production")) return;
	if (val === void 0) return;
	else if (typeof val !== "number") warn$1(`${type} is not a valid number - got ${JSON.stringify(val)}.`);
	else if (isNaN(val)) warn$1(`${type} is NaN - the duration expression might be incorrect.`);
}
/* v8 ignore stop */
// packages/runtime-core/src/errorHandling.ts
const ErrorCodes = {
	"SETUP_FUNCTION": 0,
	"0": "SETUP_FUNCTION",
	"RENDER_FUNCTION": 1,
	"1": "RENDER_FUNCTION",
	"NATIVE_EVENT_HANDLER": 5,
	"5": "NATIVE_EVENT_HANDLER",
	"COMPONENT_EVENT_HANDLER": 6,
	"6": "COMPONENT_EVENT_HANDLER",
	"VNODE_HOOK": 7,
	"7": "VNODE_HOOK",
	"DIRECTIVE_HOOK": 8,
	"8": "DIRECTIVE_HOOK",
	"TRANSITION_HOOK": 9,
	"9": "TRANSITION_HOOK",
	"APP_ERROR_HANDLER": 10,
	"10": "APP_ERROR_HANDLER",
	"APP_WARN_HANDLER": 11,
	"11": "APP_WARN_HANDLER",
	"FUNCTION_REF": 12,
	"12": "FUNCTION_REF",
	"ASYNC_COMPONENT_LOADER": 13,
	"13": "ASYNC_COMPONENT_LOADER",
	"SCHEDULER": 14,
	"14": "SCHEDULER",
	"COMPONENT_UPDATE": 15,
	"15": "COMPONENT_UPDATE",
	"APP_UNMOUNT_CLEANUP": 16,
	"16": "APP_UNMOUNT_CLEANUP"
};
const ErrorTypeStrings$1 = {
	["sp"]: "serverPrefetch hook",
	["bc"]: "beforeCreate hook",
	["c"]: "created hook",
	["bm"]: "beforeMount hook",
	["m"]: "mounted hook",
	["bu"]: "beforeUpdate hook",
	["u"]: "updated",
	["bum"]: "beforeUnmount hook",
	["um"]: "unmounted hook",
	["a"]: "activated hook",
	["da"]: "deactivated hook",
	["ba"]: "beforeActivate hook",
	["bda"]: "beforeDeactivate hook",
	["ec"]: "errorCaptured hook",
	["rtc"]: "renderTracked hook",
	["rtg"]: "renderTriggered hook",
	[0]: "setup function",
	[1]: "render function",
	[2]: "watcher getter",
	[3]: "watcher callback",
	[4]: "watcher cleanup function",
	[5]: "native event handler",
	[6]: "component event handler",
	[7]: "vnode hook",
	[8]: "directive hook",
	[9]: "transition hook",
	[10]: "app errorHandler",
	[11]: "app warnHandler",
	[12]: "ref function",
	[13]: "async component loader",
	[14]: "scheduler flush",
	[15]: "component update",
	[16]: "app unmount cleanup function"
};
function callWithErrorHandling(fn, instance, type, args) {
	try {
		return args ? fn(...args) : fn();
	} catch (err) {
		handleError(err, instance, type);
	}
}
const NO_ERROR = {};
let rethrownError = NO_ERROR;
/**
* Wraps the setup and render of a vapor component. These also create child
* components and run other wrapped calls (hooks, watchers). An error that one
* of those handled and threw again passes on as is, so it is handled once, as
* in vdom, where a child mounts outside of the render of its parent.
* @internal
*/
function callWithErrorHandlingOnce(fn, instance, type, args) {
	rethrownError = NO_ERROR;
	try {
		return args ? fn(...args) : fn();
	} catch (err) {
		if (err === rethrownError) throw err;
		handleError(err, instance, type);
	}
}
function callWithAsyncErrorHandling(fn, instance, type, args) {
	if (isFunction(fn)) {
		const res = callWithErrorHandling(fn, instance, type, args);
		if (res && isPromise(res)) res.catch((err) => {
			handleError(err, instance, type, void 0, true);
		});
		return res;
	}
	if (isArray(fn)) {
		const values = [];
		for (let i = 0; i < fn.length; i++) values.push(callWithAsyncErrorHandling(fn[i], instance, type, args));
		return values;
	} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Invalid value type passed to callWithAsyncErrorHandling(): ${typeof fn}`);
}
function handleError(err, instance, type, throwInDev = true, isAsyncError = false) {
	const { errorHandler, throwUnhandledErrorInProduction } = instance && instance.appContext.config || EMPTY_OBJ;
	if (instance) {
		let cur = instance.parent;
		const exposedInstance = instance.vapor ? instance : instance.proxy || instance;
		const errorInfo = !!(process.env.NODE_ENV !== "production") ? ErrorTypeStrings$1[type] : `https://vuejs.org/error-reference/#runtime-${type}`;
		while (cur) {
			const errorCapturedHooks = cur.ec;
			if (errorCapturedHooks && !cur.isUnmounted && (!isAsyncError || cur.scope.active)) {
				for (let i = 0; i < errorCapturedHooks.length; i++) if (errorCapturedHooks[i](err, exposedInstance, errorInfo) === false) return;
			}
			cur = cur.parent;
		}
		if (errorHandler) {
			const prevSub = setActiveSub();
			callWithErrorHandling(errorHandler, null, 10, [
				err,
				exposedInstance,
				errorInfo
			]);
			setActiveSub(prevSub);
			return;
		}
	}
	logError(err, type, instance, throwInDev, throwUnhandledErrorInProduction);
}
function logError(err, type, instance, throwInDev = true, throwInProd = false) {
	if (!!(process.env.NODE_ENV !== "production")) {
		const info = ErrorTypeStrings$1[type] || type;
		if (instance) pushWarningContext(instance);
		warn$1(`Unhandled error${info ? ` during execution of ${info}` : ``}`);
		if (instance) popWarningContext();
		if (throwInDev) throw rethrownError = err;
		else console.error(err);
	} else if (throwInProd) throw rethrownError = err;
	else console.error(err);
}
// packages/runtime-core/src/scheduler.ts
const SchedulerJobFlags = {
	"QUEUED": 1,
	"1": "QUEUED",
	"ALLOW_RECURSE": 2,
	"2": "ALLOW_RECURSE",
	"DISPOSED": 4,
	"4": "DISPOSED",
	"REQUEUE_ON_SUSPENSE_DISCARD": 8,
	"8": "REQUEUE_ON_SUSPENSE_DISCARD",
	"FLUSH_ON_SUSPENSE_RESOLVE": 16,
	"16": "FLUSH_ON_SUSPENSE_RESOLVE"
};
const jobs = [];
let postJobs = [];
let activePostJobs = null;
let currentFlushPromise = null;
let jobsLength = 0;
let flushIndex = 0;
let postFlushIndex = 0;
const resolvedPromise = /*@__PURE__*/ Promise.resolve();
const RECURSION_LIMIT = 100;
function nextTick(fn) {
	const p = currentFlushPromise || resolvedPromise;
	return fn ? p.then(this ? fn.bind(this) : fn) : p;
}
function findInsertionIndex(order, subOrder, queue, start, end) {
	while (start < end) {
		const middle = start + end >>> 1;
		if (sortsAtOrAfter(order, subOrder, queue[middle])) start = middle + 1;
		else end = middle;
	}
	return start;
}
function sortsAtOrAfter(order, subOrder, job) {
	const jobOrder = job.order;
	return order > jobOrder || order === jobOrder && subOrder >= (job.subOrder || 0);
}
/**
* @internal for runtime-vapor only
*/
function queueJob(job, id, isPre = false, subOrder = 0) {
	if (queueJobWorker(job, id === void 0 ? isPre ? -2 : 1e400 : isPre ? id * 2 : id * 2 + 1, jobs, jobsLength, flushIndex, subOrder)) {
		jobsLength++;
		queueFlush();
	}
}
function queueJobWorker(job, order, queue, length, flushIndex, subOrder = 0) {
	const flags = job.flags;
	if (!(flags & 1)) {
		job.flags = flags | 1;
		job.order = order;
		if (subOrder) job.subOrder = subOrder;
		if (flushIndex === length || sortsAtOrAfter(order, subOrder, queue[length - 1])) queue[length] = job;
		else queue.splice(findInsertionIndex(order, subOrder, queue, flushIndex, length), 0, job);
		return true;
	}
	return false;
}
const doFlushJobs = () => {
	try {
		flushJobs();
	} catch (e) {
		currentFlushPromise = null;
		if (jobsLength || postJobs.length) queueFlush();
		throw e;
	}
};
function queueFlush() {
	if (!currentFlushPromise) currentFlushPromise = resolvedPromise.then(doFlushJobs);
}
function queuePostFlushCb(jobs, id = 1e400) {
	if (!isArray(jobs)) {
		if (activePostJobs && id === -1) activePostJobs.splice(postFlushIndex, 0, jobs);
		else queueJobWorker(jobs, id, postJobs, postJobs.length, 0);
	} else for (let i = 0; i < jobs.length; i++) queueJobWorker(jobs[i], id, postJobs, postJobs.length, 0);
	queueFlush();
}
function flushPreFlushCbs(instance, minUid, seen) {
	if (!!(process.env.NODE_ENV !== "production")) seen = seen || /* @__PURE__ */ new Map();
	for (let i = flushIndex; i < jobsLength; i++) {
		const cb = jobs[i];
		if (cb.order & 1 || cb.order === 1e400) continue;
		if (instance && cb.order !== instance.uid * 2 || minUid !== void 0 && !(cb.order >= minUid * 2)) continue;
		if (!!(process.env.NODE_ENV !== "production") && checkRecursiveUpdates(seen, cb)) continue;
		jobs.splice(i, 1);
		i = instance ? i - 1 : flushIndex - 1;
		jobsLength--;
		if (cb.flags & 2) cb.flags &= -2;
		try {
			cb();
		} finally {
			if (!(cb.flags & 2)) cb.flags &= -2;
		}
	}
}
function flushPostFlushCbs(seen, skip, minUid = 0) {
	if (postJobs.length) {
		let cbs = postJobs;
		if (skip) {
			cbs = [];
			let kept = 0;
			for (let i = 0; i < postJobs.length; i++) {
				const cb = postJobs[i];
				if (cb.i !== void 0 ? !cb.i || cb.i.uid < minUid : skip.has(cb)) postJobs[kept++] = cb;
				else cbs.push(cb);
			}
			postJobs.length = kept;
		} else postJobs = [];
		if (activePostJobs) {
			for (let i = 0; i < cbs.length; i++) activePostJobs.push(cbs[i]);
			return;
		}
		activePostJobs = cbs;
		if (!!(process.env.NODE_ENV !== "production")) seen = seen || /* @__PURE__ */ new Map();
		try {
			while (postFlushIndex < activePostJobs.length) {
				const cb = activePostJobs[postFlushIndex++];
				if (!!(process.env.NODE_ENV !== "production") && checkRecursiveUpdates(seen, cb)) continue;
				if (cb.flags & 2) cb.flags &= -2;
				if (!(cb.flags & 4)) try {
					cb();
				} finally {
					if (!(cb.flags & 2)) cb.flags &= -2;
				}
			}
		} finally {
			while (postFlushIndex < activePostJobs.length) activePostJobs[postFlushIndex++].flags &= -2;
			activePostJobs = null;
			postFlushIndex = 0;
		}
	}
}
let isFlushing = false;
/**
* Run a root render, then flush the jobs it is responsible for. A mount or
* unmount (`minUid` given) only flushes the jobs of the components it created
* and the post cbs it queued, so pre watchers triggered in setup run before
* mounted (#5721) while the jobs of other components stay in the queue and
* keep their order (#6728). A root update keeps flushing all pending pre jobs
* and post cbs, as the jobs of the components it re-renders may predate it.
*
* @internal
*/
function flushOnAppMount(fn, minUid) {
	if (isFlushing) {
		fn();
		return;
	}
	const queued = minUid === void 0 ? void 0 : new Set(postJobs);
	fn();
	isFlushing = true;
	try {
		flushPreFlushCbs(void 0, minUid);
		flushPostFlushCbs(void 0, queued, minUid);
	} finally {
		isFlushing = false;
	}
}
function flushJobs(seen) {
	if (!!(process.env.NODE_ENV !== "production")) seen || (seen = /* @__PURE__ */ new Map());
	try {
		while (flushIndex < jobsLength) {
			const job = jobs[flushIndex];
			jobs[flushIndex++] = void 0;
			if (!(job.flags & 4)) {
				if (!!(process.env.NODE_ENV !== "production") && checkRecursiveUpdates(seen, job)) continue;
				if (job.flags & 2) job.flags &= -2;
				try {
					job();
				} catch (err) {
					handleError(err, job.i, job.i ? 15 : 14);
				} finally {
					if (!(job.flags & 2)) job.flags &= -2;
				}
			}
		}
	} finally {
		while (flushIndex < jobsLength) {
			jobs[flushIndex].flags &= -2;
			jobs[flushIndex++] = void 0;
		}
		flushIndex = 0;
		jobsLength = 0;
		jobs.length = 0;
		flushPostFlushCbs(seen);
		if (jobsLength || postJobs.length) flushJobs(seen);
		else currentFlushPromise = null;
	}
}
function checkRecursiveUpdates(seen, fn) {
	const count = seen.get(fn) || 0;
	if (count > RECURSION_LIMIT) {
		const instance = fn.i;
		const componentName = instance && getComponentName(instance.type);
		handleError(`Maximum recursive updates exceeded${componentName ? ` in component <${componentName}>` : ``}. This means you have a reactive effect that is mutating its own dependencies and thus recursively triggering itself. Possible sources include component template, render function, updated hook or watcher source function.`, null, 10);
		return true;
	}
	seen.set(fn, count + 1);
	return false;
}
// packages/runtime-core/src/hmr.ts
let isHmrUpdating = false;
const setHmrUpdating = (v) => {
	try {
		return isHmrUpdating;
	} finally {
		isHmrUpdating = v;
	}
};
const hmrDirtyComponents = /* @__PURE__ */ new Map();
const hmrDirtyComponentsMode = /* @__PURE__ */ new Map();
if (!!(process.env.NODE_ENV !== "production")) getGlobalThis().__VUE_HMR_RUNTIME__ = {
	createRecord: tryWrap(createRecord),
	rerender: tryWrap(rerender),
	reload: tryWrap(reload)
};
function runWithHmrUpdating(fn) {
	isHmrUpdating = true;
	let done = false;
	try {
		fn();
		done = true;
	} finally {
		if (done) nextTick(() => {
			isHmrUpdating = false;
		});
		else isHmrUpdating = false;
	}
}
const map = /* @__PURE__ */ new Map();
function registerHMR(instance) {
	const id = instance.type.__hmrId;
	let record = map.get(id);
	if (!record) {
		createRecord(id, instance.type);
		record = map.get(id);
	}
	record.instances.add(instance);
}
function unregisterHMR(instance) {
	map.get(instance.type.__hmrId).instances.delete(instance);
}
function createRecord(id, initialDef) {
	if (map.has(id)) return false;
	map.set(id, {
		initialDef: normalizeClassComponent(initialDef),
		instances: /* @__PURE__ */ new Set()
	});
	return true;
}
function normalizeClassComponent(component) {
	return isClassComponent(component) ? component.__vccOpts : component;
}
function hasDirtyAncestor(instance, dirtyInstances) {
	let parent = instance.parent;
	while (parent) {
		if (dirtyInstances.has(parent)) return true;
		parent = parent.parent;
	}
	return false;
}
function rerender(id, newRender) {
	const record = map.get(id);
	if (!record) return;
	record.initialDef.render = newRender;
	[...record.instances].forEach((instance) => {
		if (newRender) {
			instance.render = newRender;
			normalizeClassComponent(instance.type).render = newRender;
		}
		runWithHmrUpdating(() => {
			if (instance.vapor) {
				if (!instance.isUnmounted) instance.hmrRerender();
			} else {
				const i = instance;
				if (!(i.effect.flags & 1024)) {
					i.renderCache = [];
					i.effect.run();
				}
			}
		});
	});
}
function reload(id, newComp) {
	const record = map.get(id);
	if (!record) return;
	let pageComp;
	if (typeof window !== "undefined" && record.initialDef.__vapor && record.initialDef.__mpType === "page") {
		const setupPage = window.__setupPage;
		if (setupPage) pageComp = normalizeClassComponent(setupPage(newComp));
	}
	newComp = normalizeClassComponent(newComp);
	const resolveNewComp = (instance) => pageComp && instance.vapor && instance.$pageInstance === instance ? pageComp : newComp;
	const isVapor = record.initialDef.__vapor;
	updateComponentDef(record.initialDef, newComp);
	const instances = [...record.instances];
	if (isVapor && newComp.__vapor && !instances.some((instance) => instance.parent && !instance.parent.vapor) && !instances.some((i) => i.ceReload)) {
		for (const instance of instances) {
			const oldComp = normalizeClassComponent(instance.type);
			if (oldComp !== record.initialDef) updateComponentDef(oldComp, resolveNewComp(instance));
			if (instance.root && instance.root.ce && instance !== instance.root) instance.root.ce._removeChildStyle(instance.type);
		}
		const dirtyInstances = new Set(instances);
		const rerenderedParents = /* @__PURE__ */ new Set();
		runWithHmrUpdating(() => {
			for (const instance of instances) {
				const parent = instance.parent;
				if (parent) {
					if (!hasDirtyAncestor(instance, dirtyInstances) && !rerenderedParents.has(parent)) {
						rerenderedParents.add(parent);
						parent.hmrRerender();
					}
				} else instance.hmrReload(resolveNewComp(instance));
			}
		});
	} else {
		const parents = /* @__PURE__ */ new Set();
		const dirtyInstanceSet = new Set(instances);
		for (const instance of instances) {
			const oldComp = normalizeClassComponent(instance.type);
			let dirtyInstances = hmrDirtyComponents.get(oldComp);
			if (!dirtyInstances) {
				if (oldComp !== record.initialDef) updateComponentDef(oldComp, resolveNewComp(instance));
				hmrDirtyComponents.set(oldComp, dirtyInstances = /* @__PURE__ */ new Set());
			}
			dirtyInstances.add(instance);
			hmrDirtyComponentsMode.set(oldComp, !!isVapor);
			instance.appContext.propsCache.delete(instance.type);
			instance.appContext.emitsCache.delete(instance.type);
			instance.appContext.optionsCache.delete(instance.type);
			if (instance.ceReload) {
				dirtyInstances.add(instance);
				instance.ceReload(newComp.styles);
				dirtyInstances.delete(instance);
			} else if (instance.parent) {
				if (!hasDirtyAncestor(instance, dirtyInstanceSet)) parents.add(instance.parent);
			} else if (instance.appContext.reload) instance.appContext.reload();
			else if (typeof window !== "undefined") window.location.reload();
			else console.warn("[HMR] Root or manually mounted instance modified. Full reload required.");
			if (instance.root.ce && instance !== instance.root) instance.root.ce._removeChildStyle(oldComp);
		}
		parents.forEach((parent) => {
			const children = instances.filter((instance) => instance.parent === parent);
			const update = () => {
				if (!parent.scope.active) return;
				const activeChildren = children.filter((instance) => instance.scope.active);
				if (!activeChildren.length) return;
				const pending = activeChildren.find((instance) => instance.asyncDep && !instance.asyncResolved) || locateUnresolvedAsyncRoot(parent);
				if (pending) {
					pending.asyncDep.catch(NOOP).then(() => {
						if (parent.scope.active && (pending.asyncResolved || !pending.scope.active)) queueJob(update);
					});
					return;
				}
				for (const instance of activeChildren) {
					const oldComp = normalizeClassComponent(instance.type);
					let dirtyInstances = hmrDirtyComponents.get(oldComp);
					if (!dirtyInstances) hmrDirtyComponents.set(oldComp, dirtyInstances = /* @__PURE__ */ new Set());
					dirtyInstances.add(instance);
					hmrDirtyComponentsMode.set(oldComp, !!isVapor);
				}
				runWithHmrUpdating(() => {
					if (parent.vapor) parent.hmrRerender();
					else {
						const i = parent;
						if (!(i.effect.flags & 1024)) {
							i.renderCache = [];
							i.effect.run();
						}
					}
				});
				queuePostFlushCb(() => {
					hmrDirtyComponents.clear();
					hmrDirtyComponentsMode.clear();
				});
			};
			queueJob(update);
		});
	}
	queuePostFlushCb(() => {
		hmrDirtyComponents.clear();
		hmrDirtyComponentsMode.clear();
	});
}
function updateComponentDef(oldComp, newComp) {
	extend$1(oldComp, newComp);
	for (const key in oldComp) if (key !== "__file" && !(key in newComp)) delete oldComp[key];
}
function tryWrap(fn) {
	return (id, arg) => {
		try {
			return fn(id, arg);
		} catch (e) {
			console.error(e);
			console.warn("[HMR] Something went wrong during Vue component hot-reload. Full reload required.");
		}
	};
}
// packages/runtime-core/src/devtools.ts
let devtools$1;
let buffer = [];
let devtoolsNotInstalled = false;
function emit$2(event, ...args) {
	if (devtools$1) devtools$1.emit(event, ...args);
	else if (!devtoolsNotInstalled) buffer.push({
		event,
		args
	});
}
function setDevtoolsHook$1(hook, target) {
	var _window$navigator;
	devtools$1 = hook;
	if (devtools$1) {
		devtools$1.enabled = true;
		buffer.forEach(({ event, args }) => devtools$1.emit(event, ...args));
		buffer = [];
	} else if (typeof window !== "undefined" && window.HTMLElement && !((_window$navigator = window.navigator) === null || _window$navigator === void 0 || (_window$navigator = _window$navigator.userAgent) === null || _window$navigator === void 0 ? void 0 : _window$navigator.includes("jsdom"))) {
		(target.__VUE_DEVTOOLS_HOOK_REPLAY__ = target.__VUE_DEVTOOLS_HOOK_REPLAY__ || []).push((newHook) => {
			setDevtoolsHook$1(newHook, target);
		});
		setTimeout(() => {
			if (!devtools$1) {
				target.__VUE_DEVTOOLS_HOOK_REPLAY__ = null;
				devtoolsNotInstalled = true;
				buffer = [];
			}
		}, 3e3);
	} else {
		devtoolsNotInstalled = true;
		buffer = [];
	}
}
function devtoolsInitApp(app, version) {
	emit$2("app:init", app, version, {
		Fragment,
		Text: Text$1,
		Comment: Comment$1,
		Static
	});
}
function devtoolsUnmountApp(app) {
	emit$2("app:unmount", app);
}
const devtoolsComponentAdded = /*@__PURE__*/ createDevtoolsComponentHook("component:added");
const devtoolsComponentUpdated = /*@__PURE__*/ createDevtoolsComponentHook("component:updated");
const _devtoolsComponentRemoved = /*@__PURE__*/ createDevtoolsComponentHook("component:removed");
const devtoolsComponentRemoved = (component) => {
	if (devtools$1 && typeof devtools$1.cleanupBuffer === "function" && !devtools$1.cleanupBuffer(component)) _devtoolsComponentRemoved(component);
};
/*@__NO_SIDE_EFFECTS__*/
function createDevtoolsComponentHook(hook) {
	return (component) => {
		emit$2(hook, component.appContext.app, component.uid, component.parent ? component.parent.uid : void 0, component);
	};
}
const devtoolsPerfStart = /*@__PURE__*/ createDevtoolsPerformanceHook("perf:start");
const devtoolsPerfEnd = /*@__PURE__*/ createDevtoolsPerformanceHook("perf:end");
function createDevtoolsPerformanceHook(hook) {
	return (component, type, time) => {
		emit$2(hook, component.appContext.app, component.uid, component, type, time);
	};
}
function devtoolsComponentEmit(component, event, params) {
	emit$2("component:emit", component.appContext.app, component, event, params);
}
// packages/runtime-core/src/componentRenderContext.ts
/**
* mark the current rendering instance for asset resolution (e.g.
* resolveComponent, resolveDirective) during render
*/
let currentRenderingInstance = null;
let currentScopeId = null;
/**
* Note: rendering calls maybe nested. The function returns the parent rendering
* instance if present, which should be restored after the render is done:
*
* ```js
* const prev = setCurrentRenderingInstance(i)
* // ...render
* setCurrentRenderingInstance(prev)
* ```
*/
function setCurrentRenderingInstance(instance) {
	const prev = currentRenderingInstance;
	currentRenderingInstance = instance;
	currentScopeId = instance && instance.type.__scopeId || null;
	return prev;
}
/**
* Set scope id when creating hoisted vnodes.
* @private compiler helper
*/
function pushScopeId(id) {
	currentScopeId = id;
}
/**
* Technically we no longer need this after 3.0.8 but we need to keep the same
* API for backwards compat w/ code generated by compilers.
* @private
*/
function popScopeId() {
	currentScopeId = null;
}
/**
* Only for backwards compat
* @private
*/
const withScopeId = (_id) => withCtx;
/**
* Wrap a slot function to memoize current rendering instance
* @private compiler helper
*/
function withCtx(fn, ctx = currentRenderingInstance, isNonScopedSlot) {
	if (!ctx) return fn;
	if (fn._n) return fn;
	const renderFnWithContext = (...args) => {
		if (renderFnWithContext._d) setBlockTracking(-1);
		const prevInstance = setCurrentRenderingInstance(ctx);
		const prevStackSize = blockStack.length;
		let res;
		try {
			res = fn(...args);
		} finally {
			for (let i = blockStack.length; i > prevStackSize; i--) closeBlock();
			setCurrentRenderingInstance(prevInstance);
			if (renderFnWithContext._d) setBlockTracking(1);
		}
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentUpdated(ctx);
		return res;
	};
	renderFnWithContext._n = true;
	renderFnWithContext._c = true;
	renderFnWithContext._d = true;
	return renderFnWithContext;
}
// packages/runtime-core/src/directives.ts
function validateDirectiveName(name) {
	if (isBuiltInDirective(name)) warn$1("Do not use built-in directive ids as custom directive id: " + name);
}
/**
* Adds directives to a VNode.
*/
function withDirectives(vnode, directives) {
	if (currentRenderingInstance === null) {
		process.env.NODE_ENV !== "production" && warn$1(`withDirectives can only be used inside render functions.`);
		return vnode;
	}
	const instance = getComponentPublicInstance(currentRenderingInstance);
	const bindings = vnode.dirs || (vnode.dirs = []);
	for (let i = 0; i < directives.length; i++) {
		const directive = directives[i];
		let dir = directive[0];
		const value = directive[1];
		const arg = directive[2];
		const modifiers = directive[3] === void 0 ? EMPTY_OBJ : directive[3];
		if (dir) {
			if (isFunction(dir)) dir = {
				mounted: dir,
				updated: dir
			};
			if (dir.deep) traverse(value);
			bindings.push({
				dir,
				instance,
				value,
				oldValue: void 0,
				arg,
				modifiers
			});
		}
	}
	return vnode;
}
function invokeDirectiveHook(vnode, prevVNode, instance, name) {
	let hookVNode = vnode;
	if (name === "beforeMount") vnode._mount = vnode;
	else if (name === "beforeUpdate") {
		const mount = prevVNode && prevVNode._mount;
		if (mount) {
			mount._latest = vnode;
			vnode._mount = mount;
		}
	} else if (name === "mounted") {
		const latest = vnode._latest;
		vnode._mount = vnode._latest = void 0;
		if (latest) {
			hookVNode = latest;
			latest._mount = void 0;
		}
	}
	const bindings = hookVNode.dirs;
	const oldBindings = prevVNode && prevVNode.dirs;
	for (let i = 0; i < bindings.length; i++) {
		let binding = bindings[i];
		if (oldBindings) binding.oldValue = oldBindings[i].value;
		else if (name === "mounted" && binding.oldValue !== void 0) binding = extend$1({}, binding, { oldValue: void 0 });
		let hook = binding.dir[name];
		if (hook) {
			const prevSub = setActiveSub();
			callWithAsyncErrorHandling(hook, instance, 8, [
				vnode.el,
				binding,
				hookVNode,
				prevVNode
			]);
			setActiveSub(prevSub);
		}
	}
}
// packages/runtime-core/src/apiInject.ts
function provide(key, value) {
	if (!!(process.env.NODE_ENV !== "production")) {
		if (!currentInstance || currentInstance.isMounted && !isHmrUpdating) warn$1(`provide() can only be used inside setup().`);
	}
	if (currentInstance) {
		let provides = currentInstance.provides;
		const parentProvides = currentInstance.parent && currentInstance.parent.provides;
		if (parentProvides === provides) provides = currentInstance.provides = Object.create(parentProvides);
		provides[key] = value;
	}
}
function inject(key, defaultValue, treatDefaultAsFactory = false) {
	const instance = getCurrentGenericInstance();
	if (instance || currentApp) {
		let provides = currentApp ? currentApp._context.provides : instance ? instance.parent == null || instance.ce ? instance.appContext && instance.appContext.provides : instance.parent.provides : void 0;
		if (provides && key in provides) return provides[key];
		else if (arguments.length > 1) return treatDefaultAsFactory && isFunction(defaultValue) ? defaultValue.call(instance && instance.proxy) : defaultValue;
		else if (!!(process.env.NODE_ENV !== "production")) warn$1(`injection "${String(key)}" not found.`);
	} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`inject() can only be used inside setup() or functional components.`);
}
/**
* Returns true if `inject()` can be used without warning about being called in the wrong place (e.g. outside of
* setup()). This is used by libraries that want to use `inject()` internally without triggering a warning to the end
* user. One example is `useRoute()` in `vue-router`.
*/
function hasInjectionContext() {
	return !!(currentApp || getCurrentGenericInstance());
}
/**
* Returns the current app within a context, scope or `app.runWithContext()`.
* Returns null or undefined if called anywhere else.
*/
function getCurrentApp() {
	var _getCurrentGenericIns;
	return currentApp !== null && currentApp !== void 0 ? currentApp : (_getCurrentGenericIns = getCurrentGenericInstance()) === null || _getCurrentGenericIns === void 0 ? void 0 : _getCurrentGenericIns.appContext.app;
}
// packages/runtime-core/src/helpers/useSsrContext.ts
const ssrContextKey = Symbol.for("v-scx");
const useSSRContext = () => {
	{
		const ctx = inject(ssrContextKey);
		if (!ctx) process.env.NODE_ENV !== "production" && warn$1("Server rendering context not provided. Make sure to only call useSSRContext() conditionally in the server build.");
		return ctx;
	}
};
// packages/runtime-core/src/apiWatch.ts
function watchEffect(effect, options) {
	return doWatch(effect, null, options);
}
function watchPostEffect(effect, options) {
	return doWatch(effect, null, !!(process.env.NODE_ENV !== "production") ? extend$1({}, options, { flush: "post" }) : { flush: "post" });
}
function watchSyncEffect(effect, options) {
	return doWatch(effect, null, !!(process.env.NODE_ENV !== "production") ? extend$1({}, options, { flush: "sync" }) : { flush: "sync" });
}
function watch(source, cb, options) {
	if (!!(process.env.NODE_ENV !== "production") && !isFunction(cb)) warn$1("`watch(fn, options?)` signature has been moved to a separate API. Use `watchEffect(fn, options?)` instead. `watch` now only supports `watch(source, cb, options?) signature.");
	return doWatch(source, cb, options);
}
var RenderWatcherEffect = class extends WatcherEffect {
	constructor(instance, source, cb, options, flush) {
		super(source, cb, options);
		this.flush = flush;
		const job = () => {
			if (this.dirty) this.run();
		};
		if (cb) {
			this.flags |= 128;
			job.flags |= 2;
		}
		job.i = instance;
		this.job = job;
		if (instance && getCurrentScope() !== instance.scope) instance.scope.run(() => {
			(this.ownerScope = new EffectScope()).run(() => onScopeDispose(() => Promise.resolve().then(() => job.i = null)));
		});
	}
	stop() {
		super.stop();
		if (this.ownerScope) this.ownerScope.stop();
	}
	notify() {
		if (!(this.flags & 256)) {
			const flush = this.flush;
			const job = this.job;
			if (flush === "post") queuePostRenderEffect(job, void 0, job.i ? job.i.suspense : null);
			else if (flush === "pre") queueJob(job, job.i ? job.i.uid : void 0, true);
			else job();
		}
	}
};
function doWatch(source, cb, options = EMPTY_OBJ) {
	const { immediate, deep, flush = "pre", once } = options;
	if (!!(process.env.NODE_ENV !== "production") && !cb) {
		if (immediate !== void 0) warn$1("watch() \"immediate\" option is only respected when using the watch(source, callback, options?) signature.");
		if (deep !== void 0) warn$1("watch() \"deep\" option is only respected when using the watch(source, callback, options?) signature.");
		if (once !== void 0) warn$1("watch() \"once\" option is only respected when using the watch(source, callback, options?) signature.");
	}
	const baseWatchOptions = extend$1({}, options);
	if (!!(process.env.NODE_ENV !== "production")) baseWatchOptions.onWarn = warn$1;
	const runsImmediately = cb && immediate || !cb && flush !== "post";
	let ssrCleanup;
	if (isInSSRComponentSetup) {
		if (flush === "sync") {
			const ctx = useSSRContext();
			ssrCleanup = ctx.__watcherHandles || (ctx.__watcherHandles = []);
		} else if (!runsImmediately) {
			const watchStopHandle = () => {};
			watchStopHandle.stop = NOOP;
			watchStopHandle.resume = NOOP;
			watchStopHandle.pause = NOOP;
			return watchStopHandle;
		}
	}
	const instance = currentInstance;
	baseWatchOptions.call = (fn, type, args) => callWithAsyncErrorHandling(fn, effect.job.i, type, args);
	const effect = new RenderWatcherEffect(instance, source, cb, baseWatchOptions, flush);
	if (cb) effect.run(true);
	else if (flush === "post") queuePostRenderEffect(effect.job, void 0, instance && instance.suspense);
	else effect.run(true);
	const stop = effect.stop.bind(effect);
	stop.pause = effect.pause.bind(effect);
	stop.resume = effect.resume.bind(effect);
	stop.stop = stop;
	if (isInSSRComponentSetup) {
		if (ssrCleanup) ssrCleanup.push(stop);
		else if (runsImmediately) stop();
	}
	return stop;
}
function instanceWatch(source, value, options) {
	const publicThis = this.proxy;
	const getter = isString(source) ? source.includes(".") ? createPathGetter(publicThis, source) : () => publicThis[source] : source.bind(publicThis, publicThis);
	let cb;
	if (isFunction(value)) cb = value;
	else {
		cb = value.handler;
		options = value;
	}
	const prev = setCurrentInstance(this);
	const res = doWatch(getter, cb.bind(publicThis), options);
	restoreCurrentInstance(prev);
	return res;
}
function createPathGetter(ctx, path) {
	const segments = path.split(".");
	return () => {
		let cur = ctx;
		for (let i = 0; i < segments.length && cur; i++) cur = cur[segments[i]];
		return cur;
	};
}
// packages/runtime-core/src/vaporInteropState.ts
/**
* Set by `vaporInteropPlugin`. Stays false in apps that never import the
* plugin, so bundlers drop the vapor-in-vdom branches of the renderer.
*/
let isVaporInteropEnabled = false;
function setVaporInteropEnabled() {
	isVaporInteropEnabled = true;
}
// packages/runtime-core/src/components/Teleport.ts
const pendingMounts = /* @__PURE__ */ new WeakMap();
const TeleportEndKey = Symbol("_vte");
const isTeleport = (type) => type.__isTeleport;
const isTeleportDisabled = (props) => props && (props.disabled || props.disabled === "");
const isTeleportDeferred = (props) => props && (props.defer || props.defer === "");
const isTargetSVG = (target) => typeof SVGElement !== "undefined" && target instanceof SVGElement;
const isTargetMathML = (target) => typeof MathMLElement === "function" && target instanceof MathMLElement;
const resolveTarget = (props, select) => {
	const targetSelector = props && props.to;
	if (isString(targetSelector)) {
		if (!select) {
			process.env.NODE_ENV !== "production" && warn$1("Current renderer does not support string target for Teleports. (missing querySelector renderer option)");
			return null;
		} else {
			const target = select(targetSelector);
			if (!!(process.env.NODE_ENV !== "production") && !target && !isTeleportDisabled(props)) warn$1(`Failed to locate Teleport target with selector "${targetSelector}". Note the target element must exist before the component is mounted - i.e. the target cannot be rendered by the component itself, and ideally should be outside of the entire Vue component tree.`);
			return target;
		}
	} else {
		if (!!(process.env.NODE_ENV !== "production") && !targetSelector && !isTeleportDisabled(props)) warn$1(`Invalid Teleport target: ${targetSelector}`);
		return targetSelector;
	}
};
const TeleportImpl = {
	name: "Teleport",
	__isTeleport: true,
	process(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, internals) {
		const { mc: mountChildren, pc: patchChildren, pbc: patchBlockChildren, o: { insert, querySelector, createText, createComment, parentNode } } = internals;
		const disabled = isTeleportDisabled(n2.props);
		let { dynamicChildren } = n2;
		if (!!(process.env.NODE_ENV !== "production") && isHmrUpdating) {
			optimized = false;
			dynamicChildren = null;
		}
		const mount = (vnode, container, anchor) => {
			if (vnode.shapeFlag & 16) mountChildren(vnode.children, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		};
		const mountToTarget = (vnode = n2) => {
			const disabled = isTeleportDisabled(vnode.props);
			const target = vnode.target = resolveTarget(vnode.props, querySelector);
			const targetAnchor = prepareAnchor(target, vnode, createText, insert);
			if (target) {
				if (namespace !== "svg" && isTargetSVG(target)) namespace = "svg";
				else if (namespace !== "mathml" && isTargetMathML(target)) namespace = "mathml";
				if (parentComponent && parentComponent.isCE) (parentComponent.ce._teleportTargets || (parentComponent.ce._teleportTargets = /* @__PURE__ */ new Set())).add(target);
				if (!disabled) {
					mount(vnode, target, targetAnchor);
					updateCssVars(vnode, false);
				}
			} else if (!!(process.env.NODE_ENV !== "production") && !disabled) warn$1("Invalid Teleport target on mount:", target, `(${typeof target})`);
		};
		const queuePendingMount = (vnode) => {
			const mountJob = () => {
				if (pendingMounts.get(vnode) !== mountJob) return;
				pendingMounts.delete(vnode);
				if (isTeleportDisabled(vnode.props)) {
					const mountContainer = parentNode(vnode.el) || container;
					mount(vnode, mountContainer, vnode.anchor);
					updateCssVars(vnode, true);
				}
				mountToTarget(vnode);
			};
			pendingMounts.set(vnode, mountJob);
			queuePostRenderEffect(mountJob, void 0, parentSuspense);
		};
		if (n1 == null) {
			const placeholder = n2.el = !!(process.env.NODE_ENV !== "production") ? createComment("teleport start") : createText("");
			const mainAnchor = n2.anchor = !!(process.env.NODE_ENV !== "production") ? createComment("teleport end") : createText("");
			insert(placeholder, container, anchor);
			insert(mainAnchor, container, anchor);
			if (isTeleportDeferred(n2.props) || parentSuspense && parentSuspense.pendingBranch) {
				queuePendingMount(n2);
				return;
			}
			if (disabled) {
				mount(n2, container, mainAnchor);
				updateCssVars(n2, true);
			}
			mountToTarget();
		} else {
			n2.el = n1.el;
			const mainAnchor = n2.anchor = n1.anchor;
			const pendingMount = pendingMounts.get(n1);
			if (pendingMount) {
				pendingMount.flags |= 4;
				pendingMounts.delete(n1);
				queuePendingMount(n2);
				return;
			}
			n2.targetStart = n1.targetStart;
			const target = n2.target = n1.target;
			const targetAnchor = n2.targetAnchor = n1.targetAnchor;
			const wasDisabled = isTeleportDisabled(n1.props);
			const currentContainer = wasDisabled ? container : target;
			const currentAnchor = wasDisabled ? mainAnchor : targetAnchor;
			if (namespace === "svg" || isTargetSVG(target)) namespace = "svg";
			else if (namespace === "mathml" || isTargetMathML(target)) namespace = "mathml";
			if (dynamicChildren) {
				patchBlockChildren(n1.dynamicChildren, dynamicChildren, currentContainer, parentComponent, parentSuspense, namespace, slotScopeIds);
				traverseStaticChildren(n1, n2, !!!(process.env.NODE_ENV !== "production"));
			} else if (!optimized) patchChildren(n1, n2, currentContainer, currentAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, false);
			if (disabled) {
				if (!wasDisabled) moveTeleport(n2, container, mainAnchor, internals, parentComponent, 1);
				else if (n2.props && n1.props && n2.props.to !== n1.props.to) n2.props.to = n1.props.to;
			} else if ((n2.props && n2.props.to) !== (n1.props && n1.props.to)) {
				const nextTarget = resolveTarget(n2.props, querySelector);
				if (nextTarget) {
					n2.target = nextTarget;
					moveTeleport(n2, nextTarget, null, internals, parentComponent, 0);
				} else if (!!(process.env.NODE_ENV !== "production")) warn$1("Invalid Teleport target on update:", target, `(${typeof target})`);
			} else if (wasDisabled) moveTeleport(n2, target, targetAnchor, internals, parentComponent, 1);
			updateCssVars(n2, disabled);
		}
	},
	remove(vnode, parentComponent, parentSuspense, { um: unmount, o: { remove: hostRemove } }, doRemove) {
		const { shapeFlag, children, anchor, targetStart, targetAnchor, target, props } = vnode;
		const disabled = isTeleportDisabled(props);
		const shouldRemove = doRemove || !disabled;
		const pendingMount = pendingMounts.get(vnode);
		if (pendingMount) {
			pendingMount.flags |= 4;
			pendingMounts.delete(vnode);
		}
		if (targetStart) hostRemove(targetStart);
		if (targetAnchor) hostRemove(targetAnchor);
		doRemove && hostRemove(anchor);
		if (!pendingMount && (disabled || target) && shapeFlag & 16) for (let i = 0; i < children.length; i++) {
			const child = children[i];
			unmount(child, parentComponent, parentSuspense, shouldRemove, !!child.dynamicChildren);
		}
	},
	move: moveTeleport,
	hydrate: hydrateTeleport$1
};
function moveTeleport(vnode, container, parentAnchor, { o: { insert }, m: move }, parentComponent, moveType = 2) {
	if (moveType === 0) {
		if (vnode.targetStart) insert(vnode.targetStart, container, parentAnchor);
		insert(vnode.targetAnchor, container, parentAnchor);
		parentAnchor = vnode.targetAnchor;
	}
	const { el, anchor, shapeFlag, children, props } = vnode;
	const isReorder = moveType === 2;
	if (isReorder) insert(el, container, parentAnchor);
	if (!pendingMounts.has(vnode) && (!isReorder || isTeleportDisabled(props))) {
		if (shapeFlag & 16) for (let i = 0; i < children.length; i++) move(children[i], container, parentAnchor, 2, parentComponent);
	}
	if (isReorder) insert(anchor, container, parentAnchor);
}
function hydrateTeleport$1(node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized, { o: { nextSibling, parentNode, querySelector, insert, createText } }, hydrateChildren) {
	function hydrateAnchor(target, targetNode) {
		let targetAnchor = targetNode;
		while (targetAnchor) {
			if (targetAnchor && targetAnchor.nodeType === 8) {
				if (targetAnchor.data === "teleport start anchor") vnode.targetStart = targetAnchor;
				else if (targetAnchor.data === "teleport anchor") {
					vnode.targetAnchor = targetAnchor;
					target._lpa = vnode.targetAnchor && nextSibling(vnode.targetAnchor);
					break;
				}
			}
			targetAnchor = nextSibling(targetAnchor);
		}
	}
	function hydrateDisabledTeleport(node, vnode) {
		vnode.anchor = hydrateChildren(nextSibling(node), vnode, parentNode(node), parentComponent, parentSuspense, slotScopeIds, optimized);
	}
	const target = vnode.target = resolveTarget(vnode.props, querySelector);
	const disabled = isTeleportDisabled(vnode.props);
	if (target) {
		const targetNode = target._lpa || target.firstChild;
		if (vnode.shapeFlag & 16) {
			if (disabled) {
				hydrateAnchor(target, targetNode);
				hydrateDisabledTeleport(node, vnode);
				if (!vnode.targetAnchor) prepareAnchor(target, vnode, createText, insert, parentNode(node) === target ? node : null);
			} else {
				vnode.anchor = nextSibling(node);
				hydrateAnchor(target, targetNode);
				const hasSSRAnchor = !!vnode.targetAnchor;
				if (!hasSSRAnchor) prepareAnchor(target, vnode, createText, insert);
				hydrateChildren(hasSSRAnchor ? targetNode && nextSibling(targetNode) : null, vnode, target, parentComponent, parentSuspense, slotScopeIds, optimized, vnode.targetAnchor);
			}
		}
		updateCssVars(vnode, disabled);
	} else if (disabled) {
		if (vnode.shapeFlag & 16) {
			hydrateDisabledTeleport(node, vnode);
			vnode.targetStart = node;
			vnode.targetAnchor = nextSibling(node);
		}
	}
	return vnode.anchor && nextSibling(vnode.anchor);
}
const Teleport = TeleportImpl;
function updateCssVars(vnode, isDisabled) {
	const ctx = vnode.ctx;
	if (ctx && ctx.ut) {
		if (isDisabled) ctx.ut(vnode.el, vnode.anchor);
		else ctx.ut(vnode.targetStart, vnode.targetAnchor);
	}
}
function prepareAnchor(target, vnode, createText, insert, anchor = null) {
	const targetStart = vnode.targetStart = createText("");
	const targetAnchor = vnode.targetAnchor = createText("");
	targetStart[TeleportEndKey] = targetAnchor;
	if (target) {
		insert(targetStart, target, anchor);
		insert(targetAnchor, target, anchor);
	}
	return targetAnchor;
}
// packages/runtime-core/src/components/BaseTransition.ts
const leaveCbKey = Symbol("_leaveCb");
const enterCbKey = Symbol("_enterCb");
function useTransitionState() {
	const state = {
		isMounted: false,
		isLeaving: false,
		isUnmounting: false,
		leavingNodes: /* @__PURE__ */ new Map()
	};
	onMounted(() => {
		state.isMounted = true;
	});
	onBeforeUnmount(() => {
		state.isUnmounting = true;
	});
	return state;
}
const TransitionHookValidator = [Function, Array];
const BaseTransitionPropsValidators = {
	mode: String,
	appear: Boolean,
	persisted: Boolean,
	onBeforeEnter: TransitionHookValidator,
	onEnter: TransitionHookValidator,
	onAfterEnter: TransitionHookValidator,
	onEnterCancelled: TransitionHookValidator,
	onBeforeLeave: TransitionHookValidator,
	onLeave: TransitionHookValidator,
	onAfterLeave: TransitionHookValidator,
	onLeaveCancelled: TransitionHookValidator,
	onBeforeAppear: TransitionHookValidator,
	onAppear: TransitionHookValidator,
	onAfterAppear: TransitionHookValidator,
	onAppearCancelled: TransitionHookValidator
};
let isTransitionEnabled$1 = false;
function withTransitionEnabled(value) {
	isTransitionEnabled$1 = true;
	return value;
}
function isEmptyTransitionChild(vnode, instance) {
	if (vnode.type === Comment$1) return true;
	if (vnode.type === Fragment) {
		const child = isArray(vnode.children) && filterSingleRoot(vnode.children, false);
		return !child || isEmptyTransitionChild(child, instance);
	}
	if (isVaporInteropEnabled && (vnode.type === VaporSlot || isVaporComponent$1(vnode.type))) return !getVaporInterface(instance, vnode).hasTransitionChild(vnode);
	return !!vnode.component && isEmptyTransitionChild(vnode.component.subTree, instance);
}
const BaseTransitionImpl = {
	name: `BaseTransition`,
	props: BaseTransitionPropsValidators,
	setup(props, { slots }) {
		const instance = getCurrentInstance();
		const state = useTransitionState();
		let resumeAfterLeave;
		return () => {
			const child = resolveTransitionChild(slots.default && slots.default(), !!instance.subTree);
			if (!child) return;
			const rawProps = /* @__PURE__ */ toRaw(props);
			const { mode } = rawProps;
			checkTransitionMode(mode);
			return prepareTransitionSwitch(instance.subTree, child, rawProps, state, instance, mode === "out-in" ? resumeAfterLeave || (resumeAfterLeave = () => {
				if (!(instance.effect.flags & 1024)) {
					if (instance.effect.running) {
						const job = () => {
							if (!(instance.effect.flags & 1024)) instance.update();
						};
						job.i = instance;
						queueJob(job);
					} else instance.update();
				}
			}) : NOOP);
		};
	}
};
function findNonCommentChild(children) {
	let child = children[0];
	if (children.length > 1) {
		let hasFound = false;
		for (const c of children) if (c.type !== Comment$1) {
			if (!!(process.env.NODE_ENV !== "production") && hasFound) {
				warn$1("<transition> can only be used on a single element or component. Use <transition-group> for lists.");
				break;
			}
			child = c;
			hasFound = true;
			if (!!!(process.env.NODE_ENV !== "production")) break;
		}
	}
	return child;
}
const BaseTransition = /*@__PURE__*/ withTransitionEnabled(BaseTransitionImpl);
function getLeavingNodesForType$1(state, vnode) {
	const { leavingNodes } = state;
	let leavingVNodesCache = leavingNodes.get(vnode.type);
	if (!leavingVNodesCache) {
		leavingVNodesCache = Object.create(null);
		leavingNodes.set(vnode.type, leavingVNodesCache);
	}
	return leavingVNodesCache;
}
function resolveTransitionHooks(vnode, props, state, instance) {
	const key = String(vnode.key);
	const leavingVNodesCache = getLeavingNodesForType$1(state, vnode);
	const hooks = baseResolveTransitionHooks({
		setLeavingNodeCache: () => {
			leavingVNodesCache[key] = vnode;
		},
		unsetLeavingNodeCache: () => {
			if (leavingVNodesCache[key] === vnode) delete leavingVNodesCache[key];
		},
		earlyRemove: () => {
			const leavingVNode = leavingVNodesCache[key];
			if (leavingVNode && isSameVNodeType(vnode, leavingVNode)) {
				let leavingCb = leavingVNode.el[leaveCbKey];
				if (!leavingCb) {
					const leavingRoot = getTransitionRoot(leavingVNode);
					leavingCb = leavingRoot && leavingRoot.el[leaveCbKey];
				}
				if (leavingCb) leavingCb();
			}
		},
		cloneHooks: (vnode) => {
			return resolveTransitionHooks(vnode, props, state, instance);
		}
	}, props, state, instance);
	if (isVaporInteropEnabled && vnode.type === VaporSlot) extend$1(hooks, {
		__vapor: true,
		props,
		state,
		instance
	});
	return hooks;
}
function baseResolveTransitionHooks(context, props, state, instance) {
	const { setLeavingNodeCache, unsetLeavingNodeCache, earlyRemove, cloneHooks } = context;
	const { appear, mode, persisted = false, onBeforeEnter, onEnter, onAfterEnter, onEnterCancelled, onBeforeLeave, onLeave, onAfterLeave, onLeaveCancelled, onBeforeAppear, onAppear, onAfterAppear, onAppearCancelled } = props;
	const callHook = (hook, args) => {
		hook && callWithAsyncErrorHandling(hook, instance, 9, args);
	};
	const callAsyncHook = (hook, args) => {
		const done = args[1];
		callHook(hook, args);
		if (isArray(hook)) {
			if (hook.every((hook) => hook.length <= 1)) done();
		} else if (hook.length <= 1) done();
	};
	const hooks = {
		mode,
		persisted,
		beforeEnter(el) {
			let hook = onBeforeEnter;
			if (!state.isMounted) {
				if (appear) hook = onBeforeAppear || onBeforeEnter;
				else return;
			}
			if (el[leaveCbKey]) el[leaveCbKey](true);
			earlyRemove();
			callHook(hook, [el]);
		},
		enter(el) {
			if (!isHmrUpdating && el[leaveCbKey]) {
				if (hooks.delayedLeave) hooks.delayedLeave();
				return;
			}
			let hook = onEnter;
			let afterHook = onAfterEnter;
			let cancelHook = onEnterCancelled;
			if (!state.isMounted) {
				if (appear) {
					hook = onAppear || onEnter;
					afterHook = onAfterAppear || onAfterEnter;
					cancelHook = onAppearCancelled || onEnterCancelled;
				} else return;
			}
			let called = false;
			el[enterCbKey] = (cancelled) => {
				if (called) return;
				called = true;
				if (cancelled) callHook(cancelHook, [el]);
				else callHook(afterHook, [el]);
				if (hooks.delayedLeave) hooks.delayedLeave();
				el[enterCbKey] = void 0;
			};
			const done = el[enterCbKey].bind(null, false);
			if (hook) callAsyncHook(hook, [el, done]);
			else done();
		},
		leave(el, remove) {
			if (el[enterCbKey]) el[enterCbKey](true);
			if (state.isUnmounting) return remove();
			callHook(onBeforeLeave, [el]);
			let called = false;
			el[leaveCbKey] = (cancelled) => {
				if (called) return;
				called = true;
				remove();
				if (cancelled) callHook(onLeaveCancelled, [el]);
				else callHook(onAfterLeave, [el]);
				el[leaveCbKey] = void 0;
				unsetLeavingNodeCache(el);
			};
			setLeavingNodeCache(el);
			const done = el[leaveCbKey].bind(null, false);
			if (onLeave) callAsyncHook(onLeave, [el, done]);
			else done();
		},
		clone(node) {
			if (!cloneHooks) return hooks;
			const cloned = cloneHooks(node);
			cloned.afterLeave = () => {
				if (hooks.afterLeave) hooks.afterLeave();
			};
			cloned.delayLeave = (el, earlyRemove, delayedLeave) => {
				if (hooks.delayLeave) hooks.delayLeave(el, earlyRemove, delayedLeave);
				else delayedLeave();
			};
			cloned.delayedLeave = () => {
				if (hooks.delayedLeave) hooks.delayedLeave();
			};
			return cloned;
		}
	};
	return hooks;
}
function emptyPlaceholder(vnode) {
	if (isKeepAlive(vnode)) {
		vnode = cloneVNode(vnode);
		vnode.children = null;
		return vnode;
	}
}
function getInnerChild$1(vnode) {
	if (!isKeepAlive(vnode)) {
		if (isTeleport(vnode.type) && vnode.children) return findNonCommentChild(vnode.children);
		return vnode;
	}
	if (vnode.component) return vnode.component.subTree;
	const { shapeFlag, children } = vnode;
	if (children) {
		if (shapeFlag & 16) return children[0];
		if (shapeFlag & 32 && isFunction(children.default)) return children.default();
	}
}
function resolveTransitionChild(children, renderEmpty = false) {
	const branches = children && getTransitionRawChildren(children, true);
	return branches && branches.length ? findNonCommentChild(branches) : renderEmpty ? createCommentVNode() : void 0;
}
/**
* @internal
*/
function prepareTransitionSwitch(previous, next, props, state, instance, resumeAfterLeave, delayedLeaveSource) {
	if (state.isLeaving) return emptyPlaceholder(next);
	const nextInner = getInnerChild$1(next);
	if (!nextInner) return emptyPlaceholder(next);
	const enterHooks = resolveTransitionHooks(nextInner, props, state, instance);
	if (delayedLeaveSource) forwardDelayedLeave(enterHooks, delayedLeaveSource);
	if (nextInner.type !== Comment$1) setTransitionHooks(nextInner, enterHooks);
	const mode = props.mode;
	const previousInner = previous && getInnerChild$1(previous);
	if (previous && previousInner && !isSameVNodeType(previousInner, nextInner) && !isEmptyTransitionChild(previousInner, instance)) {
		const leavingHooks = prepareLeavingTransitionHooks(previousInner, props, state, instance);
		if (nextInner.type !== Comment$1 && (mode === "out-in" || mode === "in-out") && applyTransitionModeSwitch(previousInner, leavingHooks, mode === "in-out" ? () => enterHooks : void 0, props, state, resumeAfterLeave)) return emptyPlaceholder(next);
	}
	return next;
}
function forwardDelayedLeave(hooks, source) {
	const delayedLeave = source && source.delayedLeave;
	if (!delayedLeave) return;
	hooks.delayedLeave = () => {
		if (source.delayedLeave === delayedLeave) delayedLeave();
		delete hooks.delayedLeave;
	};
}
/**
* Prepares an outgoing VNode when the incoming branch belongs to another
* renderer. Returns true under out-in, where that branch is a comment
* child's: no mode holds for it, the leave runs on its own and
* `resumeAfterLeave` follows it.
*
* @internal
*/
function prepareTransitionLeave(previous, enterHooks, props, state, instance, resumeAfterLeave) {
	const previousInner = getInnerChild$1(previous);
	if (!previousInner || isEmptyTransitionChild(previousInner, instance)) return false;
	const leavingHooks = prepareLeavingTransitionHooks(previousInner, props, state, instance);
	if (props.mode === "out-in") {
		leavingHooks.afterLeave = resumeAfterLeave;
		return true;
	}
	return applyTransitionModeSwitch(previousInner, leavingHooks, enterHooks ? () => enterHooks : void 0, props, state, resumeAfterLeave);
}
function prepareLeavingTransitionHooks(previousInner, props, state, instance) {
	return setTransitionHooks(previousInner, resolveTransitionHooks(previousInner, props, state, instance));
}
function applyTransitionModeSwitch(leavingVNode, leavingHooks, getEnterHooks, props, state, resumeAfterLeave) {
	if (props.mode === "out-in") {
		state.isLeaving = true;
		leavingHooks.afterLeave = () => {
			state.isLeaving = false;
			resumeAfterLeave();
			delete leavingHooks.afterLeave;
		};
		return true;
	} else if (props.mode === "in-out" && getEnterHooks) {
		let delayedLeavingVNode = leavingVNode;
		leavingHooks.delayLeave = (el, earlyRemove, delayedLeave) => {
			const enterHooks = getEnterHooks();
			if (!enterHooks) {
				delayedLeave();
				return;
			}
			const vnode = delayedLeavingVNode;
			const leavingVNodesCache = getLeavingNodesForType$1(state, vnode);
			leavingVNodesCache[String(vnode.key)] = vnode;
			el[leaveCbKey] = () => {
				earlyRemove();
				el[leaveCbKey] = void 0;
				delete enterHooks.delayedLeave;
				delete leavingHooks.delayLeave;
				delayedLeavingVNode = void 0;
			};
			enterHooks.delayedLeave = () => {
				delayedLeave();
				delete enterHooks.delayedLeave;
				delete leavingHooks.delayLeave;
				delayedLeavingVNode = void 0;
			};
		};
	}
	return false;
}
function setTransitionHooks(vnode, hooks) {
	if (vnode.shapeFlag & 6 && vnode.component) {
		vnode.transition = hooks;
		if (isVaporInteropEnabled && isVaporComponent$1(vnode.type)) getVaporInterface(vnode.component, vnode).setTransitionHooks(vnode.component, hooks);
		else {
			const subTree = vnode.component.subTree;
			return setTransitionHooks(isTeleport(subTree.type) ? getInnerChild$1(subTree) || subTree : subTree, hooks);
		}
	} else if (vnode.shapeFlag & 128) {
		const suspense = vnode.suspense;
		if (suspense) {
			const branch = suspense.isHydrating ? suspense.pendingBranch : suspense.activeBranch;
			if (branch) return setTransitionHooks(branch, hooks.clone(branch));
		} else {
			vnode.ssContent.transition = hooks.clone(vnode.ssContent);
			vnode.ssFallback.transition = hooks.clone(vnode.ssFallback);
		}
	} else {
		vnode.transition = hooks;
		if (vnode.type === Fragment && isArray(vnode.children)) {
			const child = filterSingleRoot(vnode.children, false);
			if (child) setTransitionHooks(child, hooks);
		}
	}
	return hooks;
}
function getTransitionRawChildren(children, keepComment = false, parentKey) {
	let ret = [];
	let keyedFragmentCount = 0;
	for (let i = 0; i < children.length; i++) {
		let child = children[i];
		const key = parentKey == null ? child.key : String(parentKey) + String(child.key != null ? child.key : i);
		if (child.type === Fragment) {
			if (child.patchFlag & 128) keyedFragmentCount++;
			ret = ret.concat(getTransitionRawChildren(child.children, keepComment, key));
		} else if (keepComment || child.type !== Comment$1) ret.push(key != null ? cloneVNode(child, { key }) : child);
	}
	if (keyedFragmentCount > 1) for (let i = 0; i < ret.length; i++) ret[i].patchFlag = -2;
	return ret;
}
/**
* dev-only
*/
function checkTransitionMode(mode) {
	if (!!(process.env.NODE_ENV !== "production") && mode && mode !== "in-out" && mode !== "out-in" && mode !== "default") warn$1(`invalid <transition> mode: ${mode}`);
}
function getTransitionRoot(vnode) {
	if (vnode.component && (!isVaporInteropEnabled || !isVaporComponent$1(vnode.type))) return getTransitionRoot(vnode.component.subTree);
	if (vnode.type === Fragment) {
		const child = isArray(vnode.children) && filterSingleRoot(vnode.children, false);
		return child ? getTransitionRoot(child) : void 0;
	}
	if (vnode.type !== Comment$1) return vnode;
}
// packages/runtime-core/src/apiDefineComponent.ts
/*@__NO_SIDE_EFFECTS__*/
function defineComponent(options, extraOptions) {
	return isFunction(options) ? /*@__PURE__*/ (() => extend$1({ name: options.name }, extraOptions, { setup: options }))() : options;
}
// packages/runtime-core/src/helpers/useId.ts
function useId() {
	const i = currentInstance ? currentInstance.vapor && currentRenderingInstance || currentInstance.slotOwner || currentInstance : currentRenderingInstance;
	if (i) return (i.appContext.config.idPrefix || "v") + "-" + i.ids[0] + i.ids[1]++;
	else if (!!(process.env.NODE_ENV !== "production")) warn$1("useId() is called when there is no active component instance to be associated with.");
	return "";
}
/**
* There are 3 types of async boundaries:
* - async components
* - components with async setup()
* - components with serverPrefetch
*/
function markAsyncBoundary(instance) {
	instance.ids = [
		instance.ids[0] + instance.ids[2]++ + "-",
		0,
		0
	];
}
// packages/runtime-core/src/helpers/useTemplateRef.ts
const knownTemplateRefs = /* @__PURE__ */ new WeakSet();
function useTemplateRef(key) {
	const i = getCurrentGenericInstance();
	const r = /* @__PURE__ */ shallowRef(null);
	if (i) {
		const refs = i.refs === EMPTY_OBJ ? i.refs = {} : i.refs;
		if (!!(process.env.NODE_ENV !== "production") && isTemplateRefKey(refs, key)) warn$1(`useTemplateRef('${key}') already exists.`);
		else Object.defineProperty(refs, key, {
			enumerable: true,
			get: () => r.value,
			set: (val) => r.value = val
		});
	} else if (!!(process.env.NODE_ENV !== "production")) warn$1("useTemplateRef() is called when there is no active component instance to be associated with.");
	const ret = !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ readonly(r) : r;
	if (!!(process.env.NODE_ENV !== "production")) knownTemplateRefs.add(ret);
	return ret;
}
function isTemplateRefKey(refs, key) {
	let desc;
	return !!((desc = Object.getOwnPropertyDescriptor(refs, key)) && !desc.configurable);
}
// packages/runtime-core/src/rendererTemplateRef.ts
const pendingSetRefMap = /* @__PURE__ */ new WeakMap();
/**
* Function for handling a template ref
*/
function setRef(rawRef, oldRawRef, parentSuspense, vnode, isUnmount = false) {
	if (isVaporInteropEnabled && vnode.type === VaporSlot) {
		const owner = isArray(rawRef) ? rawRef[0].i : rawRef.i;
		if (owner) {
			getVaporInterface(owner, vnode).setSlotRef(vnode, rawRef, parentSuspense, isUnmount);
			return;
		}
	}
	if (isArray(rawRef)) {
		rawRef.forEach((r, i) => setRef(r, oldRawRef && (isArray(oldRawRef) ? oldRawRef[i] : oldRawRef), parentSuspense, vnode, isUnmount));
		return;
	}
	if (isAsyncWrapper(vnode) && !isUnmount) {
		if (vnode.shapeFlag & 512 && vnode.type.__asyncResolved && vnode.component.subTree.component) setRef(rawRef, oldRawRef, parentSuspense, vnode.component.subTree);
		return;
	}
	const refValue = vnode.shapeFlag & 4 ? getComponentPublicInstance(vnode.component) : vnode.el;
	const value = isUnmount ? null : refValue;
	const { i: owner, r: ref } = rawRef;
	if (!!(process.env.NODE_ENV !== "production") && !owner) {
		warn$1("Missing ref owner context. ref cannot be used on hoisted vnodes. A vnode with ref must be created inside the render function.");
		return;
	}
	const oldRef = oldRawRef && oldRawRef.r;
	const refs = owner.refs === EMPTY_OBJ ? owner.refs = {} : owner.refs;
	const setupState = owner.setupState;
	const canSetSetupRef = createCanSetSetupRefChecker(setupState, refs);
	const canSetRef = (ref, key) => {
		if (!!(process.env.NODE_ENV !== "production") && knownTemplateRefs.has(ref)) return false;
		if (key && isTemplateRefKey(refs, key)) return false;
		return true;
	};
	if (oldRef != null && oldRef !== ref) {
		invalidatePendingSetRef(oldRawRef);
		if (isString(oldRef)) {
			refs[oldRef] = null;
			if (canSetSetupRef(oldRef)) setupState[oldRef] = null;
		} else if (/* @__PURE__ */ isRef(oldRef)) {
			const oldRawRefAtom = oldRawRef;
			if (canSetRef(oldRef, oldRawRefAtom.k)) oldRef.value = null;
			if (oldRawRefAtom.k) refs[oldRawRefAtom.k] = null;
		}
	}
	if (isFunction(ref)) callWithErrorHandling(ref, owner, 12, [value, refs]);
	else {
		const _isString = isString(ref);
		const _isRef = /* @__PURE__ */ isRef(ref);
		if (_isString || _isRef) {
			const doSet = () => {
				if (rawRef.f) {
					const existing = _isString ? canSetSetupRef(ref) ? setupState[ref] : refs[ref] : canSetRef(ref) || !rawRef.k ? ref.value : refs[rawRef.k];
					if (isUnmount) isArray(existing) && remove$1(existing, refValue);
					else if (!isArray(existing)) {
						if (_isString) {
							refs[ref] = [refValue];
							if (canSetSetupRef(ref)) setupState[ref] = refs[ref];
						} else {
							const newVal = [refValue];
							if (canSetRef(ref, rawRef.k)) ref.value = newVal;
							if (rawRef.k) refs[rawRef.k] = newVal;
						}
					} else if (!existing.includes(refValue)) existing.push(refValue);
				} else if (_isString) {
					refs[ref] = value;
					if (canSetSetupRef(ref)) setupState[ref] = value;
				} else if (_isRef) {
					if (canSetRef(ref, rawRef.k)) ref.value = value;
					if (rawRef.k) refs[rawRef.k] = value;
				} else if (!!(process.env.NODE_ENV !== "production")) warn$1("Invalid template ref type:", ref, `(${typeof ref})`);
			};
			if (value) {
				const job = () => {
					doSet();
					pendingSetRefMap.delete(rawRef);
				};
				pendingSetRefMap.set(rawRef, job);
				queuePostRenderEffect(job, -1, parentSuspense);
			} else {
				invalidatePendingSetRef(rawRef);
				doSet();
			}
		} else if (!!(process.env.NODE_ENV !== "production")) warn$1("Invalid template ref type:", ref, `(${typeof ref})`);
	}
}
function createCanSetSetupRefChecker(setupState, refs) {
	const rawSetupState = /* @__PURE__ */ toRaw(setupState);
	return setupState === void 0 || setupState === EMPTY_OBJ ? NO : (key) => {
		if (!!(process.env.NODE_ENV !== "production")) {
			if (hasOwn(rawSetupState, key) && !/* @__PURE__ */ isRef(rawSetupState[key])) warn$1(`Template ref "${key}" used on a non-ref value. It will not work in the production build.`);
			if (knownTemplateRefs.has(rawSetupState[key])) return false;
		}
		if (isTemplateRefKey(refs, key)) return false;
		return hasOwn(rawSetupState, key);
	};
}
function invalidatePendingSetRef(rawRef) {
	const pendingSetRef = pendingSetRefMap.get(rawRef);
	if (pendingSetRef) {
		pendingSetRef.flags |= 4;
		pendingSetRefMap.delete(rawRef);
	}
}
// packages/runtime-core/src/hydration.ts
let isHydratingEnabled = false;
function setIsHydratingEnabled(value) {
	isHydratingEnabled = value;
}
/**
* Whether a renderer that can hydrate was created: only such a renderer
* hydrates a component whose vnode already has an el, instead of mounting it.
*/
let hasHydrationRenderer = false;
let hasLoggedMismatchError = false;
const logMismatchError = () => {
	if (hasLoggedMismatchError) return;
	console.error("Hydration completed but contains mismatches.");
	hasLoggedMismatchError = true;
};
const isSVGContainer = (container) => container.namespaceURI.includes("svg") && container.tagName !== "foreignObject";
const isMathMLContainer = (container) => {
	if (!container.namespaceURI.includes("MathML")) return false;
	if (container.tagName !== "annotation-xml") return true;
	const encoding = container.getAttribute("encoding");
	return !encoding || !encoding.includes("html");
};
/**
* Resolve the element namespace a container's children should be created in.
* The live DOM is the source of truth, so this also covers containers that are
* only known at runtime (interop boundaries, teleport targets).
* @internal
*/
const getContainerType = (container) => {
	if (container.nodeType !== 1) return void 0;
	if (isSVGContainer(container)) return "svg";
	if (isMathMLContainer(container)) return "mathml";
};
const isComment$1 = (node) => node.nodeType === 8;
const isFragmentOpen = (data) => data === "[" || data === "[!" || isVaporInteropEnabled && isVaporRangeStart(data);
/**
* Collects the root elements a component rendered on the server, given the
* node its hydration starts at: that node, or the elements in the range it
* opens.
*/
function collectHydrationElements(node, roots) {
	let depth = 0;
	while (node) {
		if (node.nodeType === 1) roots.push(node);
		else if (isComment$1(node)) {
			const data = node.data;
			if (isHydrationRangeStart(data)) depth++;
			else if (data === "]") depth--;
		}
		if (depth < 1) break;
		node = node.nextSibling;
	}
}
function createHydrationFunctions(rendererInternals) {
	hasHydrationRenderer = true;
	const { mt: mountComponent, p: patch, o: { patchProp, createText, nextSibling, parentNode, remove, insert, createComment } } = rendererInternals;
	const hydrate = (vnode, container) => {
		if (!isHydratingEnabled) return;
		flushOnAppMount(() => {
			if (!container.hasChildNodes()) {
				(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn$1("Attempting to hydrate existing markup but container is empty. Performing full mount instead.");
				patch(null, vnode, container);
			} else hydrateNode(container.firstChild, vnode, null, null, null);
			container._vnode = vnode;
		}, vnode.component ? vnode.component.uid : getNextUid());
	};
	const hydrateNode = (node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized = false) => {
		optimized = optimized || !!vnode.dynamicChildren;
		const isFragmentStart = isComment$1(node) && isFragmentOpen(node.data);
		const onMismatch = () => handleMismatch(node, vnode, parentComponent, parentSuspense, slotScopeIds, isFragmentStart);
		const { type, ref, shapeFlag, patchFlag } = vnode;
		let domType = node.nodeType;
		vnode.el = node;
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) {
			def(node, "__vnode", vnode, true);
			def(node, "__vueParentComponent", parentComponent, true);
		}
		if (patchFlag === -2) {
			optimized = false;
			vnode.dynamicChildren = null;
		}
		let nextNode = null;
		switch (type) {
			case Text$1:
				if (domType !== 3) {
					if (vnode.children === "") {
						insert(vnode.el = createText(""), parentNode(node), node);
						nextNode = node;
					} else nextNode = onMismatch();
				} else {
					if (node.data !== vnode.children) {
						(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn$1(`Hydration text mismatch in`, node.parentNode, `\n  - rendered on server: ${JSON.stringify(node.data)}\n  - expected on client: ${JSON.stringify(vnode.children)}`);
						logMismatchError();
						node.data = vnode.children;
					}
					nextNode = nextSibling(node);
				}
				break;
			case Comment$1:
				if (isTemplateNode(node)) {
					nextNode = nextSibling(node);
					replaceNode(vnode.el = node.content.firstChild, node, parentComponent);
				} else if (domType !== 8 || isFragmentStart) nextNode = onMismatch();
				else nextNode = nextSibling(node);
				break;
			case Static:
				if (isFragmentStart) {
					node = nextSibling(node);
					domType = node.nodeType;
				}
				if (domType === 1 || domType === 3) {
					nextNode = node;
					const needToAdoptContent = !vnode.children.length;
					for (let i = 0; i < vnode.staticCount; i++) {
						if (needToAdoptContent) vnode.children += nextNode.nodeType === 1 ? nextNode.outerHTML : nextNode.data;
						if (i === vnode.staticCount - 1) vnode.anchor = nextNode;
						nextNode = nextSibling(nextNode);
					}
					return isFragmentStart ? nextSibling(nextNode) : nextNode;
				} else nextNode = onMismatch();
				break;
			case Fragment:
				if (!isFragmentStart) nextNode = onMismatch();
				else nextNode = hydrateFragment(node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized);
				break;
			case VaporSlot:
				if (isVaporInteropEnabled) nextNode = getVaporInterface(parentComponent, vnode).hydrateSlot(vnode, node, parentComponent, parentSuspense, slotScopeIds);
				break;
			default: if (shapeFlag & 1) {
				if ((domType !== 1 || vnode.type.toLowerCase() !== node.tagName.toLowerCase()) && !isTemplateNode(node)) nextNode = onMismatch();
				else nextNode = hydrateElement(node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized);
			} else if (shapeFlag & 6) {
				vnode.slotScopeIds = slotScopeIds;
				const container = parentNode(node);
				if (isFragmentStart) nextNode = locateClosingAnchor(node);
				else if (isComment$1(node) && node.data === "teleport start") nextNode = locateClosingAnchor(node, node.data, "teleport end");
				else nextNode = nextSibling(node);
				if ((isVaporInteropEnabled || !!(process.env.NODE_ENV !== "production")) && vnode.type.__vapor) getVaporInterface(parentComponent, vnode).hydrate(vnode, node, container, nextNode, parentComponent, parentSuspense);
				else {
					mountComponent(vnode, container, null, parentComponent, parentSuspense, getContainerType(container), optimized);
					const component = vnode.component;
					if (!component.subTree && (isAsyncWrapper(vnode) || component.asyncDep)) {
						let subTree;
						if (isFragmentStart) {
							subTree = createVNode(Static);
							subTree.anchor = nextNode ? nextNode.previousSibling : container.lastChild;
						} else subTree = node.nodeType === 3 ? createTextVNode("") : createVNode(node.nodeType === 8 ? Comment$1 : "div");
						subTree.el = node;
						component.subTree = subTree;
					}
				}
			} else if (shapeFlag & 64) {
				if (domType !== 8) nextNode = onMismatch();
				else nextNode = vnode.type.hydrate(node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized, rendererInternals, hydrateChildren);
			} else if (shapeFlag & 128) nextNode = vnode.type.hydrate(node, vnode, parentComponent, parentSuspense, getContainerType(parentNode(node)), slotScopeIds, optimized, rendererInternals, hydrateNode);
			else if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) warn$1("Invalid HostVNode type:", type, `(${typeof type})`);
		}
		if (ref != null) setRef(ref, null, parentSuspense, vnode);
		return nextNode;
	};
	const hydrateElement = (el, vnode, parentComponent, parentSuspense, slotScopeIds, optimized) => {
		optimized = optimized || !!vnode.dynamicChildren;
		const { type, dynamicProps, props, patchFlag, shapeFlag, dirs, transition } = vnode;
		const forcePatch = type === "input" || type === "option";
		const hasDynamicProps = !!dynamicProps;
		if (!!(process.env.NODE_ENV !== "production") || forcePatch || hasDynamicProps || patchFlag !== -1 || transition && type !== "template" && isTemplateNode(el)) {
			if (dirs) invokeDirectiveHook(vnode, null, parentComponent, "created");
			let needCallTransitionHooks = false;
			if (isTemplateNode(el)) {
				needCallTransitionHooks = needTransition(null, transition) && parentComponent && parentComponent.vnode.props && parentComponent.vnode.props.appear;
				const content = el.content.firstChild;
				if (needCallTransitionHooks) {
					const cls = content.getAttribute("class");
					if (cls) content.$cls = cls;
					transition.beforeEnter(content);
				}
				replaceNode(content, el, parentComponent);
				vnode.el = el = content;
			}
			if (shapeFlag & 16 && !(props && (props.innerHTML || props.textContent))) {
				let next = hydrateChildren(el.firstChild, vnode, el, parentComponent, parentSuspense, slotScopeIds, optimized);
				if (next && !isMismatchAllowed(el, 1)) {
					(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn$1(`Hydration children mismatch on`, el, `\nServer rendered element contains more child nodes than client vdom.`);
					logMismatchError();
				}
				while (next) {
					const cur = next;
					next = next.nextSibling;
					remove(cur);
				}
			} else if (shapeFlag & 8) {
				let clientText = vnode.children;
				if (clientText[0] === "\n" && (el.tagName === "PRE" || el.tagName === "TEXTAREA")) clientText = clientText.slice(1);
				const { textContent } = el;
				if (textContent !== clientText && textContent !== clientText.replace(/\r\n|\r/g, "\n")) {
					if (!isMismatchAllowed(el, 0)) {
						(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn$1(`Hydration text content mismatch on`, el, `\n  - rendered on server: ${textContent}\n  - expected on client: ${clientText}`);
						logMismatchError();
					}
					el.textContent = vnode.children;
				}
			}
			if (props) {
				if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__ || forcePatch || hasDynamicProps || !optimized || patchFlag & 48) {
					const isCustomElement = el.tagName.includes("-");
					const namespace = el.namespaceURI.includes("svg") ? "svg" : el.namespaceURI.includes("MathML") ? "mathml" : void 0;
					for (const key in props) {
						if ((!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && !(dirs && dirs.some((d) => d.dir.created)) && propHasMismatch(el, key, props[key], vnode, parentComponent)) logMismatchError();
						if (forcePatch && (key.endsWith("value") || key === "indeterminate") || isOn(key) && !isReservedProp(key) || key[0] === "." || isCustomElement && !isReservedProp(key) || dynamicProps && dynamicProps.includes(key)) {
							if (isUnchangedResourceProp(el, key, props[key]) || isUnchangedContentProp(el, key, props[key])) continue;
							patchProp(el, key, null, props[key], namespace, parentComponent);
						}
					}
				} else if (props.onClick) patchProp(el, "onClick", null, props.onClick, void 0, parentComponent);
				else if (patchFlag & 4 && /* @__PURE__ */ isReactive(props.style)) for (const key in props.style) props.style[key];
			}
			let vnodeHooks;
			if (vnodeHooks = props && props.onVnodeBeforeMount) invokeVNodeHook(vnodeHooks, parentComponent, vnode);
			if (dirs) invokeDirectiveHook(vnode, null, parentComponent, "beforeMount");
			if ((vnodeHooks = props && props.onVnodeMounted) || dirs || needCallTransitionHooks) queuePostRenderEffect(() => {
				vnodeHooks && invokeVNodeHook(vnodeHooks, parentComponent, vnode);
				needCallTransitionHooks && transition.enter(el);
				dirs && invokeDirectiveHook(vnode, null, parentComponent, "mounted");
			}, void 0, parentSuspense);
		}
		return el.nextSibling;
	};
	const hydrateChildren = (node, parentVNode, container, parentComponent, parentSuspense, slotScopeIds, optimized, anchor) => {
		optimized = optimized || !!parentVNode.dynamicChildren;
		const children = parentVNode.children;
		const l = children.length;
		const isFragment = parentVNode.type === Fragment;
		let hasCheckedMismatch = false;
		for (let i = 0; i < l; i++) {
			const vnode = children[i] = optimized ? cloneIfMounted(children[i]) : normalizeVNode(children[i]);
			const isText = vnode.type === Text$1;
			if (isFragment && node && isComment$1(node) && node.data === "]") anchor = node;
			if (node && (node !== anchor || isVaporInteropEnabled && vnode.type === VaporSlot)) {
				if (isText && !optimized) {
					if (i + 1 < l && normalizeVNode(children[i + 1]).type === Text$1) {
						insert(createText(node.data.slice(vnode.children.length)), container, nextSibling(node));
						node.data = vnode.children;
					}
				}
				node = hydrateNode(node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized);
			} else if (isText && !vnode.children) insert(vnode.el = createText(""), container, anchor);
			else {
				if (!hasCheckedMismatch) {
					hasCheckedMismatch = true;
					if (!isMismatchAllowed(container, 1)) {
						(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn$1(`Hydration children mismatch on`, container, `\nServer rendered element contains fewer child nodes than client vdom.`);
						logMismatchError();
					}
				}
				patch(null, vnode, container, anchor, parentComponent, parentSuspense, getContainerType(container), slotScopeIds);
			}
		}
		return node;
	};
	const hydrateFragment = (node, vnode, parentComponent, parentSuspense, slotScopeIds, optimized) => {
		const { slotScopeIds: fragmentSlotScopeIds } = vnode;
		if (fragmentSlotScopeIds) slotScopeIds = slotScopeIds ? slotScopeIds.concat(fragmentSlotScopeIds) : fragmentSlotScopeIds;
		const container = parentNode(node);
		const first = nextSibling(node);
		const next = isVaporInteropEnabled && vnode.vo && node.data === "[!" ? getVaporInterface(parentComponent, vnode).hydrateSlotOutlet(vnode, node, parentComponent, parentSuspense, slotScopeIds) : hydrateChildren(first, vnode, container, parentComponent, parentSuspense, slotScopeIds, optimized);
		if (next && isComment$1(next) && next.data === "]") return nextSibling(vnode.anchor = next);
		else {
			if (!isMismatchAllowed(container, 1)) logMismatchError();
			insert(vnode.anchor = createComment("]"), container, next);
			return next;
		}
	};
	const handleMismatch = (node, vnode, parentComponent, parentSuspense, slotScopeIds, isFragment) => {
		if (!isNodeMismatchAllowed(node, vnode)) {
			(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn$1(`Hydration node mismatch:\n- rendered on server:`, node, node.nodeType === 3 ? `(text)` : isComment$1(node) && isHydrationRangeStart(node.data) ? `(start of fragment)` : ``, `\n- expected on client:`, vnode.type);
			logMismatchError();
		}
		vnode.el = null;
		if (isFragment) {
			const end = locateClosingAnchor(node);
			while (true) {
				const next = nextSibling(node);
				if (next && next !== end) remove(next);
				else break;
			}
		}
		const next = nextSibling(node);
		const container = parentNode(node);
		remove(node);
		patch(null, vnode, container, next, parentComponent, parentSuspense, getContainerType(container), slotScopeIds);
		if (parentComponent && parentComponent.vnode && parentComponent.vnode.el === node) {
			parentComponent.vnode.el = vnode.el;
			updateHOCHostEl(parentComponent, vnode.el);
		}
		return next;
	};
	const locateClosingAnchor = (node, open, close = "]") => {
		let match = 0;
		while (node) {
			node = nextSibling(node);
			if (node && isComment$1(node)) {
				const data = node.data;
				if (open ? data === open : isFragmentOpen(data)) match++;
				if (data === close) {
					if (match === 0) return nextSibling(node);
					else match--;
				}
			}
		}
		return node;
	};
	const replaceNode = (newNode, oldNode, parentComponent) => {
		const parentNode = oldNode.parentNode;
		if (parentNode) parentNode.replaceChild(newNode, oldNode);
		let parent = parentComponent;
		while (parent) {
			if (parent.vnode && parent.vnode.el === oldNode) parent.vnode.el = parent.subTree.el = newNode;
			parent = parent.parent;
		}
	};
	return [hydrate, hydrateNode];
}
const isTemplateNode = (node) => {
	return node.nodeType === 1 && node.tagName === "TEMPLATE";
};
const resourceProps = /*@__PURE__*/ new Set([
	"src",
	"srcset",
	"href",
	"poster"
]);
function isUnchangedResourceProp(el, key, clientValue) {
	if (!resourceProps.has(key)) return false;
	return Element.prototype.getAttribute.call(el, key) === (clientValue == null ? null : `${clientValue}`);
}
function isUnchangedContentProp(el, key, clientValue) {
	return (key === "innerHTML" || key === "textContent") && clientValue != null && el[key] === `${clientValue}`;
}
/**
* Dev only
*/
function propHasMismatch(el, key, clientValue, vnode, instance) {
	let mismatchType;
	let mismatchKey;
	let actual;
	let expected;
	if (key === "class") {
		if (el.$cls) {
			actual = el.$cls;
			delete el.$cls;
		} else actual = el.getAttribute("class");
		expected = normalizeClass$1(clientValue);
		if (!isSetEqual(toClassSet(actual || ""), toClassSet(expected))) {
			mismatchType = 2;
			mismatchKey = `class`;
		}
	} else if (key === "style") {
		actual = el.getAttribute("style") || "";
		expected = normalizeRpx(isString(clientValue) ? clientValue : stringifyStyle(normalizeStyle$1(clientValue)));
		const actualMap = toStyleMap(actual);
		const expectedMap = toStyleMap(expected);
		if (vnode.dirs) {
			for (const { dir, value } of vnode.dirs) if (dir.name === "show" && !value) expectedMap.set("display", "none");
		}
		if (instance) resolveCssVars(instance, vnode, expectedMap);
		if (!isMapEqual(actualMap, expectedMap)) {
			const owner = isVaporInteropEnabled && instance && !el.tagName.includes("-") && !(vnode.dynamicProps && vnode.dynamicProps.includes("style")) && isMapEqual(actualMap, expectedMap.set("display", "none")) && resolveVaporParentVNode(instance, vnode);
			if (owner) {
				queuePostFlushCb(() => {
					const dirs = owner.dirs;
					if (!!(process.env.NODE_ENV !== "production")) pushWarningContext(instance);
					if (!(dirs && dirs.some(({ dir }) => dir.name === "show")) && warnPropMismatch(el, "style", 3, actual, expected)) logMismatchError();
					if (!!(process.env.NODE_ENV !== "production")) popWarningContext();
				});
				return false;
			}
			mismatchType = 3;
			mismatchKey = "style";
		}
	} else if (isValidHtmlOrSvgAttribute(el, key)) {
		({actual, expected} = getAttributeMismatch(el, key, clientValue));
		if (actual !== expected) {
			mismatchType = 4;
			mismatchKey = key;
		}
	}
	return warnPropMismatch(el, mismatchKey, mismatchType, actual, expected);
}
/**
* Dev only
* The component vnode a vapor parent created, if `vnode` is the root it
* renders.
*/
function resolveVaporParentVNode(instance, vnode) {
	let parent = instance;
	let root;
	while (parent && (root = parent.subTree)) {
		if (!!(process.env.NODE_ENV !== "production") && root.patchFlag > 0 && root.patchFlag & 2048) root = filterSingleRoot(root.children);
		if (root !== vnode) return;
		vnode = parent.vnode;
		parent = parent.parent;
	}
	if (parent && parent.vapor) return vnode;
}
function getAttributeMismatch(el, key, clientValue) {
	let actual;
	let expected;
	if (key === "hidden") {
		actual = normalizeHiddenValue(Element.prototype.getAttribute.call(el, key));
		expected = normalizeHiddenValue(clientValue);
	} else if (isBooleanAttr(key)) {
		actual = el.hasAttribute(key);
		expected = includeBooleanAttr(clientValue);
	} else if (clientValue == null) {
		actual = el.hasAttribute(key);
		expected = false;
	} else {
		if (el.hasAttribute(key)) actual = Element.prototype.getAttribute.call(el, key);
		else if (key === "value" && el.tagName === "TEXTAREA") actual = el.value;
		else actual = false;
		expected = isRenderableAttrValue(clientValue) ? String(clientValue) : false;
	}
	return {
		actual,
		expected
	};
}
function isValidHtmlOrSvgAttribute(el, key) {
	return el instanceof SVGElement && isKnownSvgAttr(key) || el instanceof HTMLElement && (isBooleanAttr(key) || isKnownHtmlAttr(key));
}
function warnPropMismatch(el, mismatchKey, mismatchType, actual, expected) {
	if (mismatchType != null && !isMismatchAllowed(el, mismatchType)) {
		const format = (v) => v === false ? `(not rendered)` : `${mismatchKey}="${v}"`;
		warn$1(`Hydration ${MismatchTypeString[mismatchType]} mismatch on`, el, `\n  - rendered on server: ${format(actual)}\n  - expected on client: ${format(expected)}\n  Note: this mismatch is check-only. The DOM will not be rectified in production due to performance overhead.\n  You should fix the source of the mismatch.`);
		return true;
	}
	return false;
}
function normalizeHiddenValue(value) {
	if (!isRenderableAttrValue(value)) return false;
	if (isString(value)) return value.toLowerCase() === "until-found" ? "until-found" : "";
	return includeBooleanAttr(value) ? "" : false;
}
function toClassSet(str) {
	return new Set(str.trim().split(/\s+/));
}
function isSetEqual(a, b) {
	if (a.size !== b.size) return false;
	for (const s of a) if (!b.has(s)) return false;
	return true;
}
function toStyleMap(str) {
	const styleMap = /* @__PURE__ */ new Map();
	for (const item of str.split(";")) {
		let [key, value] = item.split(":");
		key = key.trim();
		value = value && value.trim();
		if (key && value) styleMap.set(key, value);
	}
	return styleMap;
}
function isMapEqual(a, b) {
	if (a.size !== b.size) return false;
	for (const [key, value] of a) if (value !== b.get(key)) return false;
	return true;
}
function resolveCssVars(instance, vnode, expectedMap) {
	const root = instance.subTree;
	if (instance.getCssVars && isCssVarsRoot(root, vnode)) {
		const cssVars = instance.getCssVars();
		for (const key in cssVars) {
			const value = normalizeRpx(normalizeCssVarValue(cssVars[key]));
			expectedMap.set(`--${getEscapedCssVarName(key, false)}`, value);
		}
	}
	if (vnode === root && instance.parent) resolveCssVars(instance.parent, instance.vnode, expectedMap);
}
function isCssVarsRoot(root, vnode) {
	return root === vnode || !!(root && (root.type === Fragment || root.shapeFlag & 64) && root.children.some((child) => isCssVarsRoot(child, vnode)));
}
const allowMismatchAttr = "data-allow-mismatch";
const MismatchTypes = {
	"TEXT": 0,
	"0": "TEXT",
	"CHILDREN": 1,
	"1": "CHILDREN",
	"CLASS": 2,
	"2": "CLASS",
	"STYLE": 3,
	"3": "STYLE",
	"ATTRIBUTE": 4,
	"4": "ATTRIBUTE"
};
const MismatchTypeString = {
	[0]: "text",
	[1]: "children",
	[2]: "class",
	[3]: "style",
	[4]: "attribute"
};
function isMismatchAllowed(el, allowedType) {
	if (el && el.nodeType !== 1) return false;
	if (allowedType === 0 || allowedType === 1) while (el && !el.hasAttribute(allowMismatchAttr)) el = el.parentElement;
	return isMismatchAllowedByAttr(el && el.getAttribute(allowMismatchAttr), allowedType);
}
function isMismatchAllowedByAttr(allowedAttr, allowedType) {
	if (allowedAttr == null) return false;
	else if (allowedAttr === "") return true;
	else {
		const list = allowedAttr.split(",");
		if (allowedType === 0 && list.includes("children")) return true;
		return list.includes(MismatchTypeString[allowedType]);
	}
}
function isNodeMismatchAllowed(node, vnode) {
	return isMismatchAllowed(node.parentElement, 1) || isMismatchAllowedByNode(node) || isMismatchAllowedByVNode(vnode);
}
function isMismatchAllowedByNode(node) {
	return node.nodeType === 1 && isMismatchAllowedByAttr(node.getAttribute(allowMismatchAttr), 1);
}
function isMismatchAllowedByVNode({ props }) {
	const allowedAttr = props && props[allowMismatchAttr];
	return typeof allowedAttr === "string" && isMismatchAllowedByAttr(allowedAttr, 1);
}
// packages/runtime-core/src/hydrationStrategies.ts
let requestIdleCallback;
let cancelIdleCallback;
function ensureIdleCallbacks() {
	if (!requestIdleCallback) {
		const g = getGlobalThis();
		requestIdleCallback = g.requestIdleCallback || ((cb) => setTimeout(cb, 1));
		cancelIdleCallback = g.cancelIdleCallback || ((id) => clearTimeout(id));
	}
}
const hydrateOnIdle = (timeout = 1e4) => (hydrate) => {
	ensureIdleCallbacks();
	const id = requestIdleCallback(hydrate, { timeout });
	return () => cancelIdleCallback(id);
};
function elementIsVisibleInViewport(el) {
	const { top, left, bottom, right } = el.getBoundingClientRect();
	const { innerHeight, innerWidth } = window;
	return (top > 0 && top < innerHeight || bottom > 0 && bottom < innerHeight) && (left > 0 && left < innerWidth || right > 0 && right < innerWidth);
}
const hydrateOnVisible = (opts) => (hydrate, forEach) => {
	const ob = new IntersectionObserver((entries) => {
		for (const e of entries) {
			if (!e.isIntersecting) continue;
			ob.disconnect();
			hydrate();
			break;
		}
	}, opts);
	const observe = (el) => {
		if (elementIsVisibleInViewport(el)) {
			hydrate();
			ob.disconnect();
			return false;
		}
		if (getComputedStyle(el).display === "contents") {
			for (let i = 0; i < el.children.length; i++) if (observe(el.children[i]) === false) return false;
		}
		ob.observe(el);
	};
	forEach((el) => {
		if (!(el instanceof Element)) return;
		return observe(el);
	});
	return () => ob.disconnect();
};
const hydrateOnMediaQuery = (query) => (hydrate) => {
	if (query) {
		const mql = matchMedia(query);
		if (mql.matches) hydrate();
		else {
			mql.addEventListener("change", hydrate, { once: true });
			return () => mql.removeEventListener("change", hydrate);
		}
	}
};
const hydrateOnInteraction = (interactions = []) => (hydrate, forEach) => {
	if (isString(interactions)) interactions = [interactions];
	let hasHydrated = false;
	const doHydrate = (e) => {
		if (!hasHydrated) {
			hasHydrated = true;
			teardown();
			hydrate();
			if (!(`$evt${e.type}` in e.target)) e.target.dispatchEvent(new e.constructor(e.type, e));
		}
	};
	const teardown = () => {
		forEach((el) => {
			for (const i of interactions) el.removeEventListener(i, doHydrate);
		});
	};
	forEach((el) => {
		for (const i of interactions) el.addEventListener(i, doHydrate, { once: true });
	});
	return teardown;
};
function forEachElement(node, cb) {
	if (isComment$1(node) && isHydrationRangeStart(node.data)) {
		let depth = 1;
		let next = node.nextSibling;
		while (next) {
			if (next.nodeType === 1) {
				if (cb(next) === false) break;
			} else if (isComment$1(next)) {
				if (next.data === "]") {
					if (--depth === 0) break;
				} else if (isHydrationRangeStart(next.data)) depth++;
			}
			next = next.nextSibling;
		}
	} else cb(node);
}
// packages/runtime-core/src/apiAsyncComponent.ts
const isAsyncWrapper = (i) => !!i.type.__asyncLoader;
/*@__NO_SIDE_EFFECTS__*/
function defineAsyncComponent(source) {
	const { load, getResolvedComp, setPendingRequest, source: { loadingComponent, errorComponent, delay, hydrate: hydrateStrategy, timeout, suspensible = true } } = createAsyncComponentContext(source);
	return /* @__PURE__ */ defineComponent({
		name: "AsyncComponentWrapper",
		__asyncLoader: load,
		__asyncHydrate(el, instance, hydrate) {
			performAsyncHydrate(el, instance, hydrate, getResolvedComp, load, hydrateStrategy, true);
		},
		get __asyncResolved() {
			return getResolvedComp();
		},
		setup() {
			const instance = currentInstance;
			markAsyncBoundary(instance);
			let resolvedComp = getResolvedComp();
			if (resolvedComp) return () => createInnerComp$1(resolvedComp, instance);
			const onError = (err) => {
				setPendingRequest(null);
				handleError(err, instance, 13, !errorComponent, true);
			};
			if (suspensible && instance.suspense || isInSSRComponentSetup) return load().then((comp) => {
				return () => createInnerComp$1(comp, instance);
			}).catch((err) => {
				onError(err);
				return () => errorComponent ? createVNode(errorComponent, { error: err }) : null;
			});
			const { loaded, error, delayed } = useAsyncComponentState(delay, timeout, onError, instance);
			load().then(() => {
				if (instance.isUnmounted) return;
				loaded.value = true;
				if (instance.parent && instance.parent.vnode && isKeepAlive(instance.parent.vnode)) instance.parent.update();
			}).catch((err) => {
				if (instance.isUnmounted) {
					setPendingRequest(null);
					return;
				}
				onError(err);
				error.value = err;
			});
			return () => {
				resolvedComp = getResolvedComp();
				if (loaded.value && resolvedComp) return createInnerComp$1(resolvedComp, instance);
				else if (error.value && errorComponent) return createVNode(errorComponent, { error: error.value });
				else if (loadingComponent && !delayed.value) return createInnerComp$1(loadingComponent, instance);
			};
		}
	});
}
function createInnerComp$1(comp, parent) {
	const { ref, props, children, ce } = parent.vnode;
	const vnode = createVNode(comp, props, children);
	vnode.ref = ref;
	vnode.ce = ce;
	delete parent.vnode.ce;
	return vnode;
}
function createAsyncComponentContext(source) {
	if (isFunction(source)) source = { loader: source };
	const { loader, onError: userOnError } = source;
	let pendingRequest = null;
	let resolvedComp;
	let retries = 0;
	const retry = () => {
		retries++;
		pendingRequest = null;
		return load();
	};
	const load = () => {
		let thisRequest;
		return pendingRequest || (thisRequest = pendingRequest = loader().catch((err) => {
			err = err instanceof Error ? err : new Error(String(err));
			if (userOnError) return new Promise((resolve, reject) => {
				const userRetry = () => resolve(retry());
				const userFail = () => reject(err);
				userOnError(err, userRetry, userFail, retries + 1);
			});
			else throw err;
		}).then((comp) => {
			if (thisRequest !== pendingRequest && pendingRequest) return pendingRequest;
			if (!!(process.env.NODE_ENV !== "production") && !comp) warn$1("Async component loader resolved to undefined. If you are using retry(), make sure to return its return value.");
			if (comp && (comp.__esModule || comp[Symbol.toStringTag] === "Module")) comp = comp.default;
			if (!!(process.env.NODE_ENV !== "production") && comp && !isObject(comp) && !isFunction(comp)) throw new Error(`Invalid async component load result: ${comp}`);
			resolvedComp = comp;
			return comp;
		}));
	};
	return {
		load,
		source,
		getResolvedComp: () => resolvedComp,
		setPendingRequest: (request) => pendingRequest = request
	};
}
const useAsyncComponentState = (delay = 200, timeout, onError, instance = currentInstance) => {
	const loaded = /* @__PURE__ */ ref(false);
	const error = /* @__PURE__ */ ref();
	const delayed = /* @__PURE__ */ ref(!!delay);
	let timeoutTimer;
	let delayTimer;
	if (instance) instance.scope.run(() => {
		onScopeDispose(() => {
			if (timeoutTimer != null) clearTimeout(timeoutTimer);
			if (delayTimer != null) clearTimeout(delayTimer);
		});
	});
	if (delay) delayTimer = setTimeout(() => {
		if (instance && instance.isUnmounted) return;
		delayed.value = false;
	}, delay);
	if (timeout != null) timeoutTimer = setTimeout(() => {
		if (instance && instance.isUnmounted) return;
		if (!loaded.value && !error.value) {
			const err = /* @__PURE__ */ new Error(`Async component timed out after ${timeout}ms.`);
			onError(err);
			error.value = err;
		}
	}, timeout);
	return {
		loaded,
		error,
		delayed
	};
};
/**
* shared between core and vapor
* @internal
*/
function performAsyncHydrate(el, instance, hydrate, getResolvedComp, load, hydrateStrategy, skipIfUpdated) {
	const wasConnected = el.isConnected;
	let patched = false;
	if (skipIfUpdated) (instance.bu || (instance.bu = [])).push(() => patched = true);
	const performHydrate = () => {
		if (patched) {
			if (!!(process.env.NODE_ENV !== "production")) {
				const resolvedComp = getResolvedComp();
				warn$1(`Skipping lazy hydration for component '${getComponentName(resolvedComp) || resolvedComp.__file}': it was updated before lazy hydration performed.`);
			}
			return;
		}
		if (!el.parentNode) return;
		if (wasConnected && !el.isConnected) {
			let current = instance;
			while (current && !current.isDeactivated) current = current.parent;
			if (!current) return;
		}
		hydrate();
	};
	const doHydrate = hydrateStrategy ? () => {
		const teardown = hydrateStrategy(performHydrate, (cb) => forEachElement(el, cb));
		if (teardown) (instance.bum || (instance.bum = [])).push(teardown);
	} : performHydrate;
	if (getResolvedComp()) doHydrate();
	else load().then(() => !instance.isUnmounted && doHydrate());
}
// packages/runtime-core/src/components/KeepAlive.ts
const isKeepAlive = (vnode) => vnode.type.__isKeepAlive;
let isKeepAliveEnabled = false;
function withKeepAliveEnabled(value) {
	isKeepAliveEnabled = true;
	return value;
}
const KeepAlive = /*@__PURE__*/ withKeepAliveEnabled({
	name: `KeepAlive`,
	__isKeepAlive: true,
	props: {
		include: [
			String,
			RegExp,
			Array
		],
		exclude: [
			String,
			RegExp,
			Array
		],
		max: [String, Number]
	},
	setup(props, { slots }) {
		const keepAliveInstance = getCurrentInstance();
		const sharedContext = keepAliveInstance.ctx;
		if (!sharedContext.renderer) return () => {
			const children = slots.default && slots.default();
			return children && children.length === 1 ? children[0] : children;
		};
		const cache = /* @__PURE__ */ new Map();
		const keys = /* @__PURE__ */ new Set();
		let current = null;
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) keepAliveInstance.__v_cache = cache;
		const parentSuspense = keepAliveInstance.suspense;
		const { renderer } = sharedContext;
		const { um: _unmount, o: { createElement } } = renderer;
		const storageContainer = createElement("div");
		sharedContext.getStorageContainer = () => storageContainer;
		sharedContext.getCachedComponent = (vnode) => {
			const key = vnode.key == null ? vnode.type : vnode.key;
			return cache.get(key);
		};
		sharedContext.activate = (vnode, container, anchor, namespace, optimized) => {
			activate(vnode, container, anchor, renderer, keepAliveInstance, parentSuspense, namespace, optimized);
		};
		sharedContext.deactivate = (vnode) => {
			const cached = sharedContext.getCachedComponent(vnode);
			if (!cached || cached.component !== vnode.component) return false;
			if (isVaporInteropEnabled && isVaporComponent$1(vnode.type)) getVaporInterface(keepAliveInstance, vnode).deactivate(vnode, storageContainer, parentSuspense);
			else deactivate(vnode, storageContainer, renderer, keepAliveInstance, parentSuspense);
			return true;
		};
		function unmount(vnode) {
			resetShapeFlag(vnode);
			_unmount(vnode, keepAliveInstance, parentSuspense, true);
		}
		function pruneCache(filter) {
			cache.forEach((vnode, key) => {
				const name = getComponentName(isAsyncWrapper(vnode) ? vnode.type.__asyncResolved || {} : vnode.type);
				if (name && !filter(name)) pruneCacheEntry(key);
			});
		}
		function pruneCacheEntry(key) {
			const cached = cache.get(key);
			if (cached && (!current || !isSameVNodeType(cached, current))) unmount(cached);
			else if (current && (current.key == null ? current.type : current.key) === key) {
				resetShapeFlag(current);
				if (cached) resetShapeFlag(cached);
			}
			cache.delete(key);
			keys.delete(key);
		}
		watch(() => [props.include, props.exclude], ([include, exclude]) => {
			include && pruneCache((name) => matches(include, name));
			exclude && pruneCache((name) => !matches(exclude, name));
		}, {
			flush: "post",
			deep: true
		});
		let pendingCacheKey = null;
		const cacheSubtree = () => {
			if (pendingCacheKey != null) {
				if (isSuspense(keepAliveInstance.subTree.type)) {
					const cacheInnerChild = () => {
						const vnode = getInnerChild(keepAliveInstance.subTree);
						if (vnode.component) cache.set(pendingCacheKey, vnode);
					};
					const suspense = keepAliveInstance.subTree.suspense;
					if (suspense.pendingBranch) queuePostRenderEffect(cacheInnerChild, void 0, suspense);
					else cacheInnerChild();
				} else cache.set(pendingCacheKey, getInnerChild(keepAliveInstance.subTree));
			}
		};
		onMounted(cacheSubtree);
		onUpdated(cacheSubtree);
		onBeforeUnmount(() => {
			cache.forEach((cached) => {
				const { subTree, suspense } = keepAliveInstance;
				const vnode = getInnerChild(subTree);
				if (cached.type === vnode.type && cached.key === vnode.key) {
					const bda = vnode.component.bda;
					bda && invokeArrayFns(bda);
					resetShapeFlag(vnode);
					const da = vnode.component.da;
					da && queuePostRenderEffect(da, void 0, suspense);
					return;
				}
				unmount(cached);
			});
		});
		return () => {
			pendingCacheKey = null;
			if (!slots.default) return current = null;
			const children = slots.default();
			const rawVNode = children[0];
			if (children.length > 1) {
				if (!!(process.env.NODE_ENV !== "production")) warn$1(`KeepAlive should contain exactly one component child.`);
				current = null;
				return children;
			} else if (!isVNode(rawVNode) || !(rawVNode.shapeFlag & 4) && !(rawVNode.shapeFlag & 128)) {
				current = null;
				return rawVNode;
			}
			let vnode = getInnerChild(rawVNode);
			if (vnode.type === Comment$1) {
				current = null;
				return vnode;
			}
			const comp = vnode.type;
			const name = getComponentName(isAsyncWrapper(vnode) ? vnode.type.__asyncResolved || {} : comp);
			const { include, exclude, max } = props;
			if (include && (!name || !matches(include, name)) || exclude && name && matches(exclude, name)) {
				vnode.shapeFlag &= -257;
				current = vnode;
				return rawVNode;
			}
			const key = vnode.key == null ? comp : vnode.key;
			const cachedVNode = cache.get(key);
			if (vnode.el) {
				vnode = cloneVNode(vnode);
				if (rawVNode.shapeFlag & 128) rawVNode.ssContent = vnode;
			}
			pendingCacheKey = key;
			if (cachedVNode) {
				vnode.el = cachedVNode.el;
				vnode.component = cachedVNode.component;
				if (vnode.transition) setTransitionHooks(vnode, vnode.transition);
				vnode.shapeFlag |= 512;
				keys.delete(key);
				keys.add(key);
			} else {
				keys.add(key);
				if (max && keys.size > parseInt(max, 10)) pruneCacheEntry(keys.values().next().value);
			}
			vnode.shapeFlag |= 256;
			current = vnode;
			return isSuspense(rawVNode.type) ? rawVNode : vnode;
		};
	}
});
function matches(pattern, name) {
	if (isArray(pattern)) return pattern.some((p) => matches(p, name));
	else if (isString(pattern)) return pattern.split(",").includes(name);
	else if (isRegExp(pattern)) {
		pattern.lastIndex = 0;
		return pattern.test(name);
	}
	/* v8 ignore next */
	return false;
}
function onActivated(hook, target) {
	registerKeepAliveHook(hook, "a", target);
}
function onBeforeActivate(hook, target) {
	registerKeepAliveHook(hook, "ba", target);
}
function onDeactivated(hook, target) {
	registerKeepAliveHook(hook, "da", target);
}
function onBeforeDeactivate(hook, target) {
	registerKeepAliveHook(hook, "bda", target);
}
function registerKeepAliveHook(hook, type, target = getCurrentGenericInstance()) {
	const wrappedHook = hook.__wdc || (hook.__wdc = () => {
		let current = target;
		while (current) {
			if (current.isDeactivated) return;
			current = current.parent;
		}
		return hook();
	});
	injectHook(type, wrappedHook, target);
	if (target) {
		let current = target.parent;
		while (current && current.parent) {
			let parent = current.parent;
			if (isKeepAlive(parent.vapor ? parent : parent.vnode)) injectToKeepAliveRoot(wrappedHook, type, target, current);
			current = current.parent;
		}
	}
}
function injectToKeepAliveRoot(hook, type, target, keepAliveRoot) {
	const injected = injectHook(type, hook, keepAliveRoot, true);
	const removal = injectHook("um", () => remove$1(keepAliveRoot[type], injected), target);
	removal.flags = 8;
}
function invokeKeepAliveHooks(hooks) {
	for (let i = 0; i < hooks.length; i++) {
		const hook = hooks[i];
		if (!hook.__called) {
			hook();
			hook.__called = true;
		}
	}
}
function resetKeepAliveHookState(hooks) {
	for (let i = 0; i < hooks.length; i++) hooks[i].__called = false;
}
function resetShapeFlag(vnode) {
	vnode.shapeFlag &= -257;
	vnode.shapeFlag &= -513;
}
function getInnerChild(vnode) {
	return vnode.shapeFlag & 128 ? vnode.ssContent : vnode;
}
/**
* shared between runtime-core and runtime-vapor
*/
function activate(vnode, container, anchor, { p: patch, m: move }, parentComponent, parentSuspense, namespace, optimized) {
	const instance = vnode.component;
	if (instance.ba) {
		const isDeactivated = instance.isDeactivated;
		instance.isDeactivated = false;
		invokeArrayFns(instance.ba);
		instance.isDeactivated = isDeactivated;
	}
	move(vnode, container, anchor, 0, parentComponent, parentSuspense);
	patch(instance.vnode, vnode, container, anchor, instance, parentSuspense, namespace, vnode.slotScopeIds, optimized);
	queuePostRenderEffect(() => {
		instance.isDeactivated = false;
		if (instance.a) invokeArrayFns(instance.a);
		const vnodeHook = vnode.props && vnode.props.onVnodeMounted;
		if (vnodeHook) invokeVNodeHook(vnodeHook, instance.parent, vnode);
	}, void 0, parentSuspense);
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentAdded(instance);
}
/**
* shared between runtime-core and runtime-vapor
*/
function deactivate(vnode, container, { m: move }, parentComponent, parentSuspense) {
	const instance = vnode.component;
	if (instance.bda) invokeKeepAliveHooks(instance.bda);
	invalidateMount(instance.m);
	invalidateMount(instance.a);
	move(vnode, container, null, 1, parentComponent, parentSuspense);
	queuePostRenderEffect(() => {
		if (instance.bda) resetKeepAliveHookState(instance.bda);
		if (instance.da) invokeArrayFns(instance.da);
		const vnodeHook = vnode.props && vnode.props.onVnodeUnmounted;
		if (vnodeHook) invokeVNodeHook(vnodeHook, instance.parent, vnode);
		instance.isDeactivated = true;
	}, void 0, parentSuspense);
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentAdded(instance);
}
// packages/runtime-core/src/apiLifecycle.ts
function injectHook(type, hook, target = currentInstance, prepend = false) {
	if (target) {
		const pageInstance = target.$pageInstance;
		let ownerScope;
		const isPageHook = pageInstance && isRootHook(type);
		if (isPageHook && target !== pageInstance) {
			ownerScope = target.scope;
			if (!ownerScope.active) return;
			target = pageInstance;
			if (isRootImmediateHook(type)) {
				const proxy = target.proxy;
				callWithAsyncErrorHandling(hook.bind(proxy), target, type, type === ON_LOAD ? [proxy.$page.options] : []);
			}
		}
		const hooks = target[type] || (target[type] = []);
		let wrappedHook = ownerScope ? void 0 : hook.__weh;
		if (!wrappedHook) {
			wrappedHook = (...args) => {
				const prevSub = setActiveSub();
				const prev = setCurrentInstance(target);
				try {
					return callWithAsyncErrorHandling(hook, target, type, args);
				} finally {
					restoreCurrentInstance(prev);
					setActiveSub(prevSub);
				}
			};
			if (!ownerScope) hook.__weh = wrappedHook;
		}
		if (prepend) hooks.unshift(wrappedHook);
		else hooks.push(wrappedHook);
		if (isPageHook) {
			if (hooks.length === 1 && pageInstance.pageHookChangeHandler) pageInstance.pageHookChangeHandler(type);
			if (ownerScope) ownerScope.run(() => onScopeDispose(() => {
				remove$1(hooks, wrappedHook);
				if (!hooks.length && pageInstance.pageHookChangeHandler) pageInstance.pageHookChangeHandler(type);
			}));
		}
		return wrappedHook;
	} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`${toHandlerKey$1((ErrorTypeStrings$1[type] || type.replace(/^on/, "")).replace(/ hook$/, ""))} is called when there is no active component instance to be associated with. Lifecycle injection APIs can only be used during execution of setup(). If you are using async setup(), make sure to register lifecycle hooks before the first await statement.`);
}
const createHook = /* @__NO_SIDE_EFFECTS__ */ (lifecycle) => (hook, target = currentInstance) => {
	if (!isInSSRComponentSetup || lifecycle === "sp") injectHook(lifecycle, (...args) => hook(...args), target);
};
const onBeforeMount = /* @__PURE__ */ createHook("bm");
const onMounted = /* @__PURE__ */ createHook("m");
const onBeforeUpdate = /* @__PURE__ */ createHook("bu");
const onUpdated = /* @__PURE__ */ createHook("u");
const onBeforeUnmount = /* @__PURE__ */ createHook("bum");
const onUnmounted = /* @__PURE__ */ createHook("um");
const injectServerPrefetch = /* @__PURE__ */ createHook("sp");
/**
* Set by the first `onServerPrefetch` call, so a build without one drops the
* `sp` checks of Vapor. The Options API does not set it: a Vapor instance
* takes no options.
* @internal
*/
let hasServerPrefetch = false;
const onServerPrefetch = (hook, target) => {
	hasServerPrefetch = true;
	injectServerPrefetch(hook, target);
};
const onRenderTriggered = /* @__PURE__ */ createHook("rtg");
const onRenderTracked = /* @__PURE__ */ createHook("rtc");
function onErrorCaptured(hook, target = currentInstance) {
	injectHook("ec", hook, target);
}
const DIRECTIVES = "directives";
/**
* @private
*/
function resolveComponent(name, maybeSelfReference) {
	return resolveAsset("components", name, true, maybeSelfReference) || name;
}
const NULL_DYNAMIC_COMPONENT = Symbol.for("v-ndc");
/**
* @private
*/
function resolveDynamicComponent(component, instance) {
	if (isString(component)) return resolveAsset("components", component, false, false, instance) || component;
	else return component || NULL_DYNAMIC_COMPONENT;
}
/**
* @private
*/
function resolveDirective(name) {
	return resolveAsset(DIRECTIVES, name);
}
function resolveAsset(type, name, warnMissing = true, maybeSelfReference = false, instance = currentRenderingInstance || currentInstance) {
	if (instance) {
		const Component = instance.type;
		if (type === "components") {
			const selfName = getComponentName(Component, false);
			if (selfName && (selfName === name || selfName === camelize$1(name) || selfName === capitalize$1(camelize$1(name)))) return Component;
		}
		const res = resolve(instance[type] || Component[type], name) || resolve(instance.appContext[type], name);
		if (!res && maybeSelfReference) return Component;
		if (!!(process.env.NODE_ENV !== "production") && warnMissing && !res) {
			const extra = type === "components" ? "\nIf this is a native custom element, make sure to exclude it from component resolution via compilerOptions.isCustomElement." : ``;
			warn$1(`Failed to resolve ${type.slice(0, -1)}: ${name}${extra}`);
		}
		return res;
	} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`resolve${capitalize$1(type.slice(0, -1))} can only be used in render() or setup().`);
}
function resolve(registry, name) {
	return registry && (registry[name] || registry[camelize$1(name)] || registry[capitalize$1(camelize$1(name))]);
}
// packages/runtime-core/src/helpers/renderList.ts
/**
* Actual implementation
*/
function renderList(source, renderItem, cache, index) {
	let ret;
	const cached = cache && cache[index];
	const sourceIsArray = isArray(source);
	if (sourceIsArray || isString(source)) {
		const sourceIsReactiveArray = sourceIsArray && /* @__PURE__ */ isReactive(source);
		let needsWrap = false;
		let isReadonlySource = false;
		if (sourceIsReactiveArray) {
			needsWrap = !/* @__PURE__ */ isShallow(source);
			isReadonlySource = /* @__PURE__ */ isReadonly(source);
			source = shallowReadArray(source);
		}
		ret = new Array(source.length);
		for (let i = 0, l = source.length; i < l; i++) ret[i] = renderItem(needsWrap ? isReadonlySource ? toReadonly(toReactive(source[i])) : toReactive(source[i]) : source[i], i, void 0, cached && cached[i]);
	} else if (typeof source === "number") {
		if (!Number.isInteger(source) || source < 0) {
			if (!!(process.env.NODE_ENV !== "production")) warn$1(`The v-for range expects a positive integer value but got ${source}.`);
			ret = [];
		} else {
			ret = new Array(source);
			for (let i = 0; i < source; i++) ret[i] = renderItem(i + 1, i, void 0, cached && cached[i]);
		}
	} else if (isObject(source)) {
		if (source[Symbol.iterator]) ret = Array.from(source, (item, i) => renderItem(item, i, void 0, cached && cached[i]));
		else {
			const keys = Object.keys(source);
			ret = new Array(keys.length);
			for (let i = 0, l = keys.length; i < l; i++) {
				const key = keys[i];
				ret[i] = renderItem(source[key], key, i, cached && cached[i]);
			}
		}
	} else ret = [];
	if (cache) cache[index] = ret;
	return ret;
}
// packages/runtime-core/src/helpers/createSlots.ts
/**
* Compiler runtime helper for creating dynamic slots object
* @private
*/
function createSlots(slots, dynamicSlots) {
	for (let i = 0; i < dynamicSlots.length; i++) {
		const slot = dynamicSlots[i];
		if (isArray(slot)) for (let j = 0; j < slot.length; j++) slots[slot[j].name] = slot[j].fn;
		else if (slot) {
			slots[slot.name] = slot.key ? (...args) => {
				const res = slot.fn(...args);
				if (res) res.key = slot.key;
				return res;
			} : slot.fn;
			if (slot.key && slot.fn.returnType) slots[slot.name].returnType = slot.fn.returnType;
		}
	}
	return slots;
}
// packages/runtime-core/src/helpers/renderSlot.ts
/**
* Links a slot function to its raw vapor slot: a raw vapor slot carries
* itself, and the wrapper the interop slots proxy hands out carries the raw
* slot it wraps — one lookup answers both "is this a vapor slot" and
* "which one". Internal to vapor interop.
*/
const rawVaporSlotKey = Symbol(`rawVaporSlot`);
/**
* Invokes a VDOM slot fallback under the outlet owner that produced it, the
* way `renderSlot` would have rendered it inline. Vapor interop invokes
* fallbacks late, outside any render, so it passes the owner recorded on the
* vapor slot vnode. Internal to vapor interop.
*/
function invokeSlotFallback(fallback, owner) {
	if (!owner) return fallback();
	const prev = setCurrentRenderingInstance(owner);
	const prevStackSize = blockStack.length;
	try {
		return fallback();
	} finally {
		for (let i = blockStack.length; i > prevStackSize; i--) closeBlock();
		setCurrentRenderingInstance(prev);
	}
}
/**
* Compiler runtime helper for rendering `<slot/>`
* @private
*/
function renderSlot(slots, name, props, fallback, noSlotted, branchKey) {
	if (props == null) props = {};
	let slot = slots[name];
	const vaporSlot = isVaporInteropEnabled && slot && slot[rawVaporSlotKey];
	if (vaporSlot) {
		const ret = (openBlock(), createBlock(VaporSlot, props));
		ret.vs = {
			slot: vaporSlot,
			name,
			outlets: fallback ? [{
				fallback,
				owner: currentRenderingInstance
			}] : void 0
		};
		if (branchKey != null && props.key == null) {
			ret.vs.props = ret.props;
			ret.props = extend$1({}, ret.props, { key: branchKey });
			ret.key = branchKey;
		}
		if (isBlockTreeEnabled <= 0) {
			if (!ret.vs.props) ret.vs.props = ret.props;
			ret.props = ret.key != null ? { key: ret.key } : null;
			ret.vs.attrs = EMPTY_OBJ;
		}
		if (!noSlotted && ret.scopeId) ret.slotScopeIds = [ret.scopeId + "-s"];
		return isBlockTreeEnabled > 0 ? ret : createVNode(Fragment, ret.props, [ret]);
	}
	if (currentRenderingInstance && (currentRenderingInstance.ce || currentRenderingInstance.parent && isAsyncWrapper(currentRenderingInstance.parent) && currentRenderingInstance.parent.ce)) {
		const slotProps = branchKey != null && props.key == null ? extend$1({}, props, { key: branchKey }) : props;
		const hasProps = Object.keys(slotProps).length > 0;
		if (name !== "default") slotProps.name = name;
		return openBlock(), createBlock(Fragment, null, [createVNode("slot", slotProps, fallback && fallback())], hasProps ? -2 : 64);
	}
	if (!!(process.env.NODE_ENV !== "production") && slot && slot.length > 1) {
		warn$1("SSR-optimized slot function detected in a non-SSR-optimized render function. You need to mark this component with $dynamic-slots in the parent template.");
		slot = () => [];
	}
	if (slot && slot._c) slot._d = false;
	const prevStackSize = blockStack.length;
	openBlock();
	let rendered;
	try {
		const validSlotContent = slot && ensureValidVNode(slot(props));
		let attached = false;
		if (isVaporInteropEnabled && fallback && validSlotContent && currentRenderingInstance) {
			const interop = currentRenderingInstance.appContext.vapor;
			if (interop) attached = interop.attachSlotOutlet(validSlotContent, fallback, currentRenderingInstance);
		}
		const slotKey = props.key || branchKey || validSlotContent && validSlotContent.key;
		rendered = createBlock(Fragment, { key: (slotKey && !isSymbol(slotKey) ? slotKey : `_${name}`) + (!validSlotContent && fallback ? "_fb" : "") }, validSlotContent || (fallback ? fallback() : []), validSlotContent && slots._ === 1 ? 64 : -2);
		if (!validSlotContent && fallback) rendered.shapeFlag |= 1024;
		if (attached) rendered.vo = true;
	} catch (err) {
		for (let i = blockStack.length; i > prevStackSize; i--) closeBlock();
		throw err;
	} finally {
		if (slot && slot._c) slot._d = true;
	}
	if (!noSlotted && rendered.scopeId) rendered.slotScopeIds = [rendered.scopeId + "-s"];
	return rendered;
}
function ensureValidVNode(vnodes) {
	return vnodes.some((child) => {
		if (!isVNode(child)) return true;
		if (child.type === Comment$1) return false;
		if (child.type === Fragment && !ensureValidVNode(child.children)) return false;
		return true;
	}) ? vnodes : null;
}
// packages/runtime-core/src/helpers/toHandlers.ts
/**
* For prefixing keys in v-on="obj" with "on"
* @private
*/
function toHandlers(obj, preserveCaseIfNecessary) {
	const ret = {};
	if (!!(process.env.NODE_ENV !== "production") && !isObject(obj)) {
		warn$1(`v-on with no argument expects an object value.`);
		return ret;
	}
	for (const key in obj) ret[preserveCaseIfNecessary && /[A-Z]/.test(key) ? `on:${key}` : toHandlerKey$1(key)] = obj[key];
	return ret;
}
// packages/runtime-core/src/componentPublicInstance.ts
/**
* #2437 In Vue 3, functional components do not have a public instance proxy but
* they exist in the internal parent chain. For code that relies on traversing
* public $parent chains, skip functional ones and go to the parent instead.
*/
const getPublicInstance = (i) => {
	if (i && i.vapor) return getComponentPublicInstance(i);
	if (!i) return null;
	if (isStatefulComponent(i)) return getComponentPublicInstance(i);
	return getPublicInstance(i.parent);
};
const resolveDevRootEl = (vnode) => {
	let found = false;
	while (true) {
		if (vnode.patchFlag > 0 && vnode.patchFlag & 2048) {
			const root = filterSingleRoot(vnode.children);
			if (!root) return;
			vnode = root;
			found = true;
			continue;
		}
		const component = vnode.component;
		if (component && component.subTree) {
			vnode = component.subTree;
			continue;
		}
		const suspense = vnode.suspense;
		if (suspense && suspense.activeBranch) {
			vnode = suspense.activeBranch;
			continue;
		}
		return found ? vnode.el : void 0;
	}
};
const getDevRootFragmentEl = (i) => {
	const el = i.subTree && resolveDevRootEl(i.subTree);
	return el === void 0 ? i.vnode.el : el;
};
let publicPropertiesMap;
let vaporPublicPropertiesMap;
const getPublicPropertiesMap = (vapor = false) => {
	let map = vapor ? vaporPublicPropertiesMap : publicPropertiesMap;
	if (!map) {
		map = extend$1(Object.create(null), {
			$: (i) => i,
			$el: (i) => i.vapor ? i.getRootElement() : !!(process.env.NODE_ENV !== "production") ? getDevRootFragmentEl(i) : i.vnode.el,
			$data: (i) => i.data,
			$props: (i) => !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(i.props) : i.props,
			$attrs: (i) => !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(i.attrs) : i.attrs,
			$slots: (i) => !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(i.slots) : i.slots,
			$refs: (i) => !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(i.refs) : i.refs,
			$parent: (i) => getPublicInstance(i.parent),
			$root: (i) => getPublicInstance(i.root),
			$page: (i) => i.page || null,
			$host: (i) => i.ce,
			$emit: (i) => i.emit,
			$options: (i) => __VUE_OPTIONS_API__ ? resolveMergedOptions(i) : i.type,
			$nextTick: (i) => i.n || (i.n = nextTick.bind(i.proxy))
		});
		if (vapor) {
			map.$callMethod = (i) => (methodName, ...args) => {
				const proxy = getComponentPublicInstance(i) || i.proxy;
				if (!proxy) return null;
				const method = proxy[methodName];
				if (method) return method(...args);
				console.error(`method ${methodName} not found`);
				return null;
			};
			vaporPublicPropertiesMap = map;
		} else {
			map.$watch = (i) => __VUE_OPTIONS_API__ ? instanceWatch.bind(i) : NOOP;
			map.$forceUpdate = (i) => i.f || (i.f = () => {
				queueJob(i.update);
			});
			publicPropertiesMap = map;
		}
	}
	return map;
};
const isReservedPrefix = (key) => key === "_" || key === "$";
const hasSetupBinding = (state, key) => state !== EMPTY_OBJ && !state.__isScriptSetup && hasOwn(state, key);
const PublicInstanceProxyHandlers = {
	get({ _: instance }, key) {
		if (key === "__v_skip") return true;
		const { ctx, setupState, data, props, accessCache, type, appContext } = instance;
		if (!!(process.env.NODE_ENV !== "production") && key === "__isVue") return true;
		if (key[0] !== "$") {
			const n = accessCache[key];
			if (n !== void 0) switch (n) {
				case 1: return setupState[key];
				case 2: return data[key];
				case 4: return ctx[key];
				case 3: return props[key];
			}
			else if (hasSetupBinding(setupState, key)) {
				accessCache[key] = 1;
				return setupState[key];
			} else if (__VUE_OPTIONS_API__ && data !== EMPTY_OBJ && hasOwn(data, key)) {
				accessCache[key] = 2;
				return data[key];
			} else if (hasOwn(props, key)) {
				accessCache[key] = 3;
				return props[key];
			} else if (ctx !== EMPTY_OBJ && hasOwn(ctx, key)) {
				accessCache[key] = 4;
				return ctx[key];
			} else if (!__VUE_OPTIONS_API__ || shouldCacheAccess) accessCache[key] = 0;
		}
		const publicGetter = getPublicPropertiesMap(!!instance.vapor)[key];
		let cssModule, globalProperties;
		if (publicGetter) {
			if (key === "$attrs") {
				track(instance.attrs, "get", "");
				process.env.NODE_ENV !== "production" && markAttrsAccessed();
			} else if (!!(process.env.NODE_ENV !== "production") && key === "$slots") track(instance, "get", key);
			return publicGetter(instance);
		} else if ((cssModule = type.__cssModules) && (cssModule = cssModule[key])) return cssModule;
		else if (ctx !== EMPTY_OBJ && hasOwn(ctx, key)) {
			accessCache[key] = 4;
			return ctx[key];
		} else if (instance.exposed && hasOwn(instance.exposed, key)) return instance.exposed[key];
		else if (globalProperties = appContext.config.globalProperties, hasOwn(globalProperties, key)) return globalProperties[key];
		else if (!!(process.env.NODE_ENV !== "production") && currentRenderingInstance && (!isString(key) || key.indexOf("__v") !== 0)) {
			if (data !== EMPTY_OBJ && isReservedPrefix(key[0]) && hasOwn(data, key)) warn$1(`Property ${JSON.stringify(key)} must be accessed via $data because it starts with a reserved character ("$" or "_") and is not proxied on the render context.`);
			else if (instance === currentRenderingInstance) warn$1(`Property ${JSON.stringify(key)} was accessed during render but is not defined on instance.`);
		}
	},
	set({ _: instance }, key, value) {
		const { data, setupState, ctx } = instance;
		if (hasSetupBinding(setupState, key)) {
			setupState[key] = value;
			return true;
		} else if (!!(process.env.NODE_ENV !== "production") && setupState.__isScriptSetup && hasOwn(setupState, key)) {
			warn$1(`Cannot mutate <script setup> binding "${key}" from Options API.`);
			return false;
		} else if (__VUE_OPTIONS_API__ && data !== EMPTY_OBJ && hasOwn(data, key)) {
			data[key] = value;
			return true;
		} else if (hasOwn(instance.props, key)) {
			process.env.NODE_ENV !== "production" && warn$1(`Attempting to mutate prop "${key}". Props are readonly.`);
			return false;
		}
		if (key[0] === "$" && key.slice(1) in instance) {
			process.env.NODE_ENV !== "production" && warn$1(`Attempting to mutate public property "${key}". Properties starting with $ are reserved and readonly.`);
			return false;
		} else if (!!(process.env.NODE_ENV !== "production") && key in instance.appContext.config.globalProperties) Object.defineProperty(ctx, key, {
			enumerable: true,
			configurable: true,
			value
		});
		else ctx[key] = value;
		return true;
	},
	has({ _: { data, setupState, accessCache, ctx, appContext, props, type, vapor } }, key) {
		let cssModules;
		return !!(accessCache[key] || __VUE_OPTIONS_API__ && data !== EMPTY_OBJ && key[0] !== "$" && hasOwn(data, key) || hasSetupBinding(setupState, key) || hasOwn(props, key) || hasOwn(ctx, key) || hasOwn(getPublicPropertiesMap(!!vapor), key) || hasOwn(appContext.config.globalProperties, key) || (cssModules = type.__cssModules) && cssModules[key]);
	},
	defineProperty(target, key, descriptor) {
		if (descriptor.get != null) target._.accessCache[key] = 0;
		else if (hasOwn(descriptor, "value")) this.set(target, key, descriptor.value, null);
		return Reflect.defineProperty(target, key, descriptor);
	}
};
if (!!(process.env.NODE_ENV !== "production") && true) PublicInstanceProxyHandlers.ownKeys = (target) => {
	warn$1("Avoid app logic that relies on enumerating keys on a component instance. The keys will be empty in production mode to avoid performance overhead.");
	return Reflect.ownKeys(target);
};
const RuntimeCompiledPublicInstanceProxyHandlers = /*@__PURE__*/ extend$1({}, PublicInstanceProxyHandlers, {
	get(target, key) {
		if (key === Symbol.unscopables) return;
		return PublicInstanceProxyHandlers.get(target, key, target);
	},
	has(_, key) {
		const has = key[0] !== "_" && !isGloballyAllowed(key);
		if (!!(process.env.NODE_ENV !== "production") && !has && PublicInstanceProxyHandlers.has(_, key)) warn$1(`Property ${JSON.stringify(key)} should not start with _ which is a reserved prefix for Vue internals.`);
		return has;
	}
});
function createDevRenderContext(instance) {
	const target = {};
	Object.defineProperty(target, `_`, {
		configurable: true,
		enumerable: false,
		get: () => instance
	});
	Object.keys(getPublicPropertiesMap()).forEach((key) => {
		Object.defineProperty(target, key, {
			configurable: true,
			enumerable: false,
			get: () => getPublicPropertiesMap()[key](instance),
			set: NOOP
		});
	});
	return target;
}
function exposePropsOnRenderContext(instance) {
	const { ctx, propsOptions: [propsOptions] } = instance;
	if (propsOptions) Object.keys(propsOptions).forEach((key) => {
		Object.defineProperty(ctx, key, {
			enumerable: true,
			configurable: true,
			get: () => instance.props[key],
			set: NOOP
		});
	});
}
function exposeSetupStateOnRenderContext(instance) {
	const { ctx, setupState } = instance;
	Object.keys(/* @__PURE__ */ toRaw(setupState)).forEach((key) => {
		if (!setupState.__isScriptSetup) {
			if (isReservedPrefix(key[0])) {
				warn$1(`setup() return property ${JSON.stringify(key)} should not start with "$" or "_" which are reserved prefixes for Vue internals.`);
				return;
			}
			Object.defineProperty(ctx, key, {
				enumerable: true,
				configurable: true,
				get: () => setupState[key],
				set: NOOP
			});
		}
	});
}
// packages/runtime-core/src/apiSetupHelpers.ts
const warnRuntimeUsage = (method) => warn$1(`${method}() is a compiler-hint helper that is only usable inside <script setup> of a single file component. Its arguments should be compiled away and passing it at runtime has no effect.`);
function defineProps() {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage(`defineProps`);
	return null;
}
function defineEmits() {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage(`defineEmits`);
	return null;
}
/**
* Vue `<script setup>` compiler macro for declaring a component's exposed
* instance properties when it is accessed by a parent component via template
* refs.
*
* `<script setup>` components are closed by default - i.e. variables inside
* the `<script setup>` scope is not exposed to parent unless explicitly exposed
* via `defineExpose`.
*
* This is only usable inside `<script setup>`, is compiled away in the
* output and should **not** be actually called at runtime.
*
* @see {@link https://vuejs.org/api/sfc-script-setup.html#defineexpose}
*/
function defineExpose(exposed) {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage(`defineExpose`);
}
/**
* Vue `<script setup>` compiler macro for declaring a component's additional
* options. This should be used only for options that cannot be expressed via
* Composition API - e.g. `inheritAttrs`.
*
* @see {@link https://vuejs.org/api/sfc-script-setup.html#defineoptions}
*/
function defineOptions(options) {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage(`defineOptions`);
}
/**
* Vue `<script setup>` compiler macro for providing type hints to IDEs for
* slot name and slot props type checking.
*
* Example usage:
* ```ts
* const slots = defineSlots<{
*   default(props: { msg: string }): any
* }>()
* ```
*
* This is only usable inside `<script setup>`, is compiled away in the
* output and should **not** be actually called at runtime.
*
* @see {@link https://vuejs.org/api/sfc-script-setup.html#defineslots}
*/
function defineSlots() {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage(`defineSlots`);
	return null;
}
function defineModel() {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage("defineModel");
}
/**
* Vue `<script setup>` compiler macro for providing props default values when
* using type-based `defineProps` declaration.
*
* Example usage:
* ```ts
* withDefaults(defineProps<{
*   size?: number
*   labels?: string[]
* }>(), {
*   size: 3,
*   labels: () => ['default label']
* })
* ```
*
* This is only usable inside `<script setup>`, is compiled away in the output
* and should **not** be actually called at runtime.
*
* @see {@link https://vuejs.org/guide/typescript/composition-api.html#typing-component-props}
*/
function withDefaults(props, defaults) {
	if (!!(process.env.NODE_ENV !== "production")) warnRuntimeUsage(`withDefaults`);
	return null;
}
function useSlots() {
	return getContext("useSlots").slots;
}
function useAttrs() {
	return getContext("useAttrs").attrs;
}
function getContext(calledFunctionName) {
	const i = getCurrentGenericInstance();
	if (!!(process.env.NODE_ENV !== "production") && !i) warn$1(`${calledFunctionName}() called without active instance.`);
	if (i.vapor) return i;
	else {
		const ii = i;
		return ii.setupContext || (ii.setupContext = createSetupContext(ii));
	}
}
/**
* @internal
*/
function normalizePropsOrEmits(props) {
	return isArray(props) ? props.reduce((normalized, p) => (normalized[p] = null, normalized), {}) : props;
}
/**
* Runtime helper for merging default declarations. Imported by compiled code
* only.
* @internal
*/
function mergeDefaults(raw, defaults) {
	const props = normalizePropsOrEmits(raw);
	for (const key in defaults) {
		if (key.startsWith("__skip")) continue;
		let opt = props[key];
		if (opt) {
			if (isArray(opt) || isFunction(opt)) opt = props[key] = {
				type: opt,
				default: defaults[key]
			};
			else opt.default = defaults[key];
		} else if (opt === null) opt = props[key] = { default: defaults[key] };
		else if (!!(process.env.NODE_ENV !== "production")) warn$1(`props default key "${key}" has no corresponding declaration.`);
		if (opt && defaults[`__skip_${key}`]) opt.skipFactory = true;
	}
	return props;
}
/**
* Runtime helper for merging model declarations.
* Imported by compiled code only.
* @internal
*/
function mergeModels(a, b) {
	if (!a || !b) return a || b;
	if (isArray(a) && isArray(b)) return a.concat(b);
	return extend$1({}, normalizePropsOrEmits(a), normalizePropsOrEmits(b));
}
/**
* Used to create a proxy for the rest element when destructuring props with
* defineProps().
* @internal
*/
function createPropsRestProxy(props, excludedKeys) {
	const ret = {};
	for (const key in props) if (!excludedKeys.includes(key)) Object.defineProperty(ret, key, {
		enumerable: true,
		get: () => props[key]
	});
	return ret;
}
/**
* `<script setup>` helper for persisting the current instance context over
* async/await flows.
*
* `@vue/compiler-sfc` converts the following:
*
* ```ts
* const x = await foo()
* ```
*
* into:
*
* ```ts
* let __temp, __restore
* const x = (([__temp, __restore] = withAsyncContext(() => foo())),__temp=await __temp,__restore(),__temp)
* ```
*/
function withAsyncContext(getAwaitable) {
	const ctx = getCurrentGenericInstance();
	const inSSRSetup = isInSSRComponentSetup;
	if (!!(process.env.NODE_ENV !== "production") && !ctx) warn$1("withAsyncContext called without active current instance. This is likely a bug.");
	let awaitable = getAwaitable();
	setCurrentInstance(null, void 0);
	if (inSSRSetup) setInSSRSetupState(false);
	const restore = () => {
		const stoppedScope = ctx && !ctx.scope.active ? ctx.scope : void 0;
		setCurrentInstance(ctx);
		if (inSSRSetup) setInSSRSetupState(true);
		return stoppedScope;
	};
	const cleanup = () => {
		setCurrentInstance(null, void 0);
		if (inSSRSetup) setInSSRSetupState(false);
	};
	if (isPromise(awaitable)) awaitable = awaitable.catch((e) => {
		const stoppedScope = restore();
		Promise.resolve().then(() => Promise.resolve().then(() => {
			if (stoppedScope) stoppedScope.reset();
			cleanup();
		}));
		throw e;
	});
	return [awaitable, () => {
		const stoppedScope = restore();
		Promise.resolve().then(() => {
			if (stoppedScope) stoppedScope.reset();
			cleanup();
		});
	}];
}
// packages/runtime-core/src/componentOptions.ts
function createDuplicateChecker() {
	const cache = Object.create(null);
	return (type, key) => {
		if (cache[key]) warn$1(`${type} property "${key}" is already defined in ${cache[key]}.`);
		else cache[key] = type;
	};
}
let shouldCacheAccess = true;
function applyOptions(instance) {
	const options = resolveMergedOptions(instance);
	const publicThis = instance.proxy;
	const ctx = instance.ctx;
	shouldCacheAccess = false;
	if (options.beforeCreate) callHook$1(options.beforeCreate, instance, "bc");
	const { data: dataOptions, computed: computedOptions, methods, watch: watchOptions, provide: provideOptions, inject: injectOptions, created, beforeMount, mounted, beforeUpdate, updated, activated, deactivated, beforeDestroy, beforeUnmount, destroyed, unmounted, render, renderTracked, renderTriggered, errorCaptured, serverPrefetch, expose, inheritAttrs, components, directives, filters } = options;
	const checkDuplicateProperties = !!(process.env.NODE_ENV !== "production") ? createDuplicateChecker() : null;
	if (!!(process.env.NODE_ENV !== "production")) {
		const [propsOptions] = instance.propsOptions;
		if (propsOptions) for (const key in propsOptions) checkDuplicateProperties("Props", key);
	}
	if (injectOptions) resolveInjections(injectOptions, ctx, checkDuplicateProperties);
	if (methods) for (const key in methods) {
		const methodHandler = methods[key];
		if (isFunction(methodHandler)) {
			if (!!(process.env.NODE_ENV !== "production")) Object.defineProperty(ctx, key, {
				value: methodHandler.bind(publicThis),
				configurable: true,
				enumerable: true,
				writable: true
			});
			else ctx[key] = methodHandler.bind(publicThis);
			if (!!(process.env.NODE_ENV !== "production")) checkDuplicateProperties("Methods", key);
		} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Method "${key}" has type "${typeof methodHandler}" in the component definition. Did you reference the function correctly?`);
	}
	if (dataOptions) {
		if (!!(process.env.NODE_ENV !== "production") && !isFunction(dataOptions)) warn$1("The data option must be a function. Plain object usage is no longer supported.");
		const data = dataOptions.call(publicThis, publicThis);
		if (!!(process.env.NODE_ENV !== "production") && isPromise(data)) warn$1("data() returned a Promise - note data() cannot be async; If you intend to perform data fetching before component renders, use async setup() + <Suspense>.");
		if (!isObject(data)) process.env.NODE_ENV !== "production" && warn$1(`data() should return an object.`);
		else {
			instance.data = /* @__PURE__ */ reactive(data);
			if (!!(process.env.NODE_ENV !== "production")) for (const key in data) {
				checkDuplicateProperties("Data", key);
				if (!isReservedPrefix(key[0])) Object.defineProperty(ctx, key, {
					configurable: true,
					enumerable: true,
					get: () => data[key],
					set: NOOP
				});
			}
		}
	}
	shouldCacheAccess = true;
	if (computedOptions) for (const key in computedOptions) {
		const opt = computedOptions[key];
		const get = isFunction(opt) ? opt.bind(publicThis, publicThis) : isFunction(opt.get) ? opt.get.bind(publicThis, publicThis) : NOOP;
		if (!!(process.env.NODE_ENV !== "production") && get === NOOP) warn$1(`Computed property "${key}" has no getter.`);
		const set = !isFunction(opt) && isFunction(opt.set) ? opt.set.bind(publicThis) : !!(process.env.NODE_ENV !== "production") ? () => {
			warn$1(`Write operation failed: computed property "${key}" is readonly.`);
		} : NOOP;
		const c = computed({
			get,
			set
		});
		Object.defineProperty(ctx, key, {
			enumerable: true,
			configurable: true,
			get: () => c.value,
			set: (v) => c.value = v
		});
		if (!!(process.env.NODE_ENV !== "production")) checkDuplicateProperties("Computed", key);
	}
	if (watchOptions) for (const key in watchOptions) createWatcher(watchOptions[key], ctx, publicThis, key);
	if (provideOptions) {
		const provides = isFunction(provideOptions) ? provideOptions.call(publicThis) : provideOptions;
		Reflect.ownKeys(provides).forEach((key) => {
			provide(key, provides[key]);
		});
	}
	if (created) callHook$1(created, instance, "c");
	function registerLifecycleHook(register, hook) {
		if (isArray(hook)) hook.forEach((_hook) => register(_hook.bind(publicThis)));
		else if (hook) register(hook.bind(publicThis));
	}
	registerLifecycleHook(onBeforeMount, beforeMount);
	registerLifecycleHook(onMounted, mounted);
	registerLifecycleHook(onBeforeUpdate, beforeUpdate);
	registerLifecycleHook(onUpdated, updated);
	registerLifecycleHook(onActivated, activated);
	registerLifecycleHook(onDeactivated, deactivated);
	registerLifecycleHook(onErrorCaptured, errorCaptured);
	registerLifecycleHook(onRenderTracked, renderTracked);
	registerLifecycleHook(onRenderTriggered, renderTriggered);
	registerLifecycleHook(onBeforeUnmount, beforeUnmount);
	registerLifecycleHook(onUnmounted, unmounted);
	registerLifecycleHook(injectServerPrefetch, serverPrefetch);
	if (isArray(expose)) {
		if (expose.length) {
			const exposed = instance.exposed || (instance.exposed = {});
			expose.forEach((key) => {
				Object.defineProperty(exposed, key, {
					get: () => publicThis[key],
					set: (val) => publicThis[key] = val,
					enumerable: true
				});
			});
		} else if (!instance.exposed) instance.exposed = {};
	}
	if (render && instance.render === NOOP) instance.render = render;
	if (inheritAttrs != null) instance.inheritAttrs = inheritAttrs;
	if (components) instance.components = components;
	if (directives) instance.directives = directives;
	if (serverPrefetch) markAsyncBoundary(instance);
}
function resolveInjections(injectOptions, ctx, checkDuplicateProperties = NOOP) {
	if (isArray(injectOptions)) injectOptions = normalizeInject(injectOptions);
	for (const key in injectOptions) {
		const opt = injectOptions[key];
		let injected;
		if (isObject(opt)) {
			if ("default" in opt) injected = inject(opt.from || key, opt.default, true);
			else injected = inject(opt.from || key);
		} else injected = inject(opt);
		if (/* @__PURE__ */ isRef(injected)) Object.defineProperty(ctx, key, {
			enumerable: true,
			configurable: true,
			get: () => injected.value,
			set: (v) => injected.value = v
		});
		else ctx[key] = injected;
		if (!!(process.env.NODE_ENV !== "production")) checkDuplicateProperties("Inject", key);
	}
}
function callHook$1(hook, instance, type) {
	callWithAsyncErrorHandling(isArray(hook) ? hook.map((h) => h.bind(instance.proxy)) : hook.bind(instance.proxy), instance, type);
}
function createWatcher(raw, ctx, publicThis, key) {
	let getter = key.includes(".") ? createPathGetter(publicThis, key) : () => publicThis[key];
	if (isString(raw)) {
		const handler = ctx[raw];
		if (isFunction(handler)) watch(getter, handler);
		else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Invalid watch handler specified by key "${raw}"`, handler);
	} else if (isFunction(raw)) watch(getter, raw.bind(publicThis));
	else if (isObject(raw)) {
		if (isArray(raw)) raw.forEach((r) => createWatcher(r, ctx, publicThis, key));
		else {
			const handler = isFunction(raw.handler) ? raw.handler.bind(publicThis) : ctx[raw.handler];
			if (isFunction(handler)) watch(getter, handler, raw);
			else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Invalid watch handler specified by key "${raw.handler}"`, handler);
		}
	} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Invalid watch option: "${key}"`, raw);
}
/**
* Resolve merged options and cache it on the component.
* This is done only once per-component since the merging does not involve
* instances.
*/
function resolveMergedOptions(instance) {
	const base = instance.type;
	const { mixins, extends: extendsOptions } = base;
	const { mixins: globalMixins, optionsCache: cache, config: { optionMergeStrategies } } = instance.appContext;
	const cached = cache.get(base);
	let resolved;
	if (cached) resolved = cached;
	else if (!globalMixins.length && !mixins && !extendsOptions) resolved = base;
	else {
		resolved = {};
		if (globalMixins.length) globalMixins.forEach((m) => mergeOptions(resolved, m, optionMergeStrategies, true));
		mergeOptions(resolved, base, optionMergeStrategies);
	}
	if (isObject(base)) cache.set(base, resolved);
	return resolved;
}
function mergeOptions(to, from, strats, asMixin = false) {
	const { mixins, extends: extendsOptions } = from;
	if (extendsOptions) mergeOptions(to, extendsOptions, strats, true);
	if (mixins) mixins.forEach((m) => mergeOptions(to, m, strats, true));
	for (const key in from) if (asMixin && key === "expose") process.env.NODE_ENV !== "production" && warn$1("\"expose\" option is ignored when declared in mixins or extends. It should only be declared in the base component itself.");
	else {
		const strat = internalOptionMergeStrats[key] || strats && strats[key];
		to[key] = strat ? strat(to[key], from[key]) : from[key];
	}
	return to;
}
const internalOptionMergeStrats = {
	data: mergeDataFn,
	props: mergeEmitsOrPropsOptions,
	emits: mergeEmitsOrPropsOptions,
	methods: mergeObjectOptions,
	computed: mergeObjectOptions,
	beforeCreate: mergeAsArray,
	created: mergeAsArray,
	beforeMount: mergeAsArray,
	mounted: mergeAsArray,
	beforeUpdate: mergeAsArray,
	updated: mergeAsArray,
	beforeDestroy: mergeAsArray,
	beforeUnmount: mergeAsArray,
	destroyed: mergeAsArray,
	unmounted: mergeAsArray,
	activated: mergeAsArray,
	deactivated: mergeAsArray,
	errorCaptured: mergeAsArray,
	serverPrefetch: mergeAsArray,
	components: mergeObjectOptions,
	directives: mergeObjectOptions,
	watch: mergeWatchOptions,
	provide: mergeDataFn,
	inject: mergeInject
};
function mergeDataFn(to, from) {
	if (!from) return to;
	if (!to) return from;
	return function mergedDataFn() {
		return extend$1(isFunction(to) ? to.call(this, this) : to, isFunction(from) ? from.call(this, this) : from);
	};
}
function mergeInject(to, from) {
	return mergeObjectOptions(normalizeInject(to), normalizeInject(from));
}
function normalizeInject(raw) {
	if (isArray(raw)) {
		const res = {};
		for (let i = 0; i < raw.length; i++) res[raw[i]] = raw[i];
		return res;
	}
	return raw;
}
function mergeAsArray(to, from) {
	return to ? [...new Set([].concat(to, from))] : from;
}
function mergeObjectOptions(to, from) {
	return to ? extend$1(Object.create(null), to, from) : from;
}
function mergeEmitsOrPropsOptions(to, from) {
	if (to) {
		if (isArray(to) && isArray(from)) return [.../* @__PURE__ */ new Set([...to, ...from])];
		return extend$1(Object.create(null), normalizePropsOrEmits(to), normalizePropsOrEmits(from !== null && from !== void 0 ? from : {}));
	} else return from;
}
function mergeWatchOptions(to, from) {
	if (!to) return from;
	if (!from) return to;
	const merged = extend$1(Object.create(null), to);
	for (const key in from) merged[key] = mergeAsArray(to[key], from[key]);
	return merged;
}
// packages/runtime-core/src/apiCreateApp.ts
function createAppContext() {
	return {
		app: null,
		config: {
			isNativeTag: NO,
			performance: false,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
let uid$1 = 0;
/**
* @internal
*/
function createAppAPI(mount, unmount, getPublicInstance, render) {
	return function createApp(rootComponent, rootProps = null) {
		if (!isFunction(rootComponent)) rootComponent = extend$1({}, rootComponent);
		if (rootProps != null && !isObject(rootProps)) {
			process.env.NODE_ENV !== "production" && warn$1(`root props passed to app.mount() must be an object.`);
			rootProps = null;
		}
		const context = createAppContext();
		const installedPlugins = /* @__PURE__ */ new WeakSet();
		const pluginCleanupFns = [];
		let isMounted = false;
		const app = context.app = {
			_uid: uid$1++,
			_component: rootComponent,
			_props: rootProps,
			_container: null,
			_context: context,
			_instance: null,
			version,
			get config() {
				return context.config;
			},
			set config(v) {
				if (!!(process.env.NODE_ENV !== "production")) warn$1(`app.config cannot be replaced. Modify individual options instead.`);
			},
			use(plugin, ...options) {
				if (installedPlugins.has(plugin)) process.env.NODE_ENV !== "production" && warn$1(`Plugin has already been applied to target app.`);
				else if (plugin && isFunction(plugin.install)) {
					installedPlugins.add(plugin);
					plugin.install(app, ...options);
				} else if (isFunction(plugin)) {
					installedPlugins.add(plugin);
					plugin(app, ...options);
				} else if (!!(process.env.NODE_ENV !== "production")) warn$1("A plugin must either be a function or an object with an \"install\" function.");
				return app;
			},
			mixin(mixin) {
				if (__VUE_OPTIONS_API__) {
					if (!context.mixins.includes(mixin)) context.mixins.push(mixin);
					else if (!!(process.env.NODE_ENV !== "production")) warn$1("Mixin has already been applied to target app" + (mixin.name ? `: ${mixin.name}` : ""));
				} else if (!!(process.env.NODE_ENV !== "production")) warn$1("Mixins are only available in builds supporting Options API");
				return app;
			},
			component(name, component) {
				if (!!(process.env.NODE_ENV !== "production")) validateComponentName(name, context.config);
				if (!component) return context.components[name];
				if (!!(process.env.NODE_ENV !== "production") && context.components[name]) warn$1(`Component "${name}" has already been registered in target app.`);
				context.components[name] = component;
				return app;
			},
			directive(name, directive) {
				if (!!(process.env.NODE_ENV !== "production")) validateDirectiveName(name);
				if (!directive) return context.directives[name];
				if (!!(process.env.NODE_ENV !== "production") && context.directives[name]) warn$1(`Directive "${name}" has already been registered in target app.`);
				context.directives[name] = directive;
				return app;
			},
			mount(rootContainer, isHydrate, namespace) {
				if (!isMounted) {
					if (!!(process.env.NODE_ENV !== "production") && rootContainer.__vue_app__) warn$1("There is already an app instance mounted on the host container.\n If you want to mount another app on the same host container, you need to unmount the previous app by calling `app.unmount()` first.");
					const instance = mount(app, rootContainer, isHydrate, namespace);
					if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) {
						app._instance = instance;
						devtoolsInitApp(app, version);
					}
					isMounted = true;
					app._container = rootContainer;
					rootContainer.__vue_app__ = app;
					return getPublicInstance(instance);
				} else if (!!(process.env.NODE_ENV !== "production")) warn$1("App has already been mounted.\nIf you want to remount the same app, move your app creation logic into a factory function and create fresh app instances for each mount - e.g. `const createMyApp = () => createApp(App)`");
			},
			onUnmount(cleanupFn) {
				if (!!(process.env.NODE_ENV !== "production") && typeof cleanupFn !== "function") warn$1(`Expected function as first argument to app.onUnmount(), but got ${typeof cleanupFn}`);
				pluginCleanupFns.push(cleanupFn);
			},
			unmount() {
				if (isMounted) {
					callWithAsyncErrorHandling(pluginCleanupFns, app._instance, 16);
					unmount(app);
					if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) {
						app._instance = null;
						devtoolsUnmountApp(app);
					}
					delete app._container.__vue_app__;
				} else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Cannot unmount an app that is not mounted.`);
			},
			provide(key, value) {
				if (!!(process.env.NODE_ENV !== "production") && key in context.provides) {
					if (hasOwn(context.provides, key)) warn$1(`App already provides property with key "${String(key)}". It will be overwritten with the new value.`);
					else warn$1(`App already provides property with key "${String(key)}" inherited from its parent element. It will be overwritten with the new value.`);
				}
				context.provides[key] = value;
				return app;
			},
			runWithContext(fn) {
				const lastApp = currentApp;
				currentApp = app;
				try {
					return fn();
				} finally {
					currentApp = lastApp;
				}
			}
		};
		return app;
	};
}
/**
* @internal Used to identify the current app when using `inject()` within
* `app.runWithContext()`.
*/
let currentApp = null;
// packages/runtime-core/src/helpers/useModel.ts
function useModel(props, name, options = EMPTY_OBJ) {
	const i = getCurrentGenericInstance();
	if (!!(process.env.NODE_ENV !== "production") && !i) {
		warn$1(`useModel() called without active instance.`);
		return /* @__PURE__ */ ref();
	}
	const camelizedName = camelize$1(name);
	if (!!(process.env.NODE_ENV !== "production") && !i.propsOptions[0][camelizedName]) {
		warn$1(`useModel() called with prop "${name}" which is not declared.`);
		return /* @__PURE__ */ ref();
	}
	const hyphenatedName = hyphenate(name);
	const modifiers = getModelModifiers(props, camelizedName, defaultPropGetter);
	const res = customRef((track, trigger) => {
		let localValue;
		let prevPropValue = EMPTY_OBJ;
		let prevSetValue = EMPTY_OBJ;
		let prevEmittedValue;
		watchSyncEffect(() => {
			const propValue = props[camelizedName];
			if (hasChanged(prevPropValue, propValue)) {
				prevPropValue = propValue;
				if (hasChanged(localValue, propValue)) {
					localValue = propValue;
					trigger();
				}
			}
		});
		return {
			get() {
				track();
				return options.get ? options.get(localValue) : localValue;
			},
			set(value) {
				const emittedValue = options.set ? options.set(value) : value;
				if (!hasChanged(emittedValue, localValue) && !(prevSetValue !== EMPTY_OBJ && hasChanged(value, prevSetValue))) return;
				let rawPropKeys;
				let parentPassedModelValue = false;
				let parentPassedModelUpdater = false;
				if (i.rawKeys) rawPropKeys = i.rawKeys();
				else {
					const rawProps = i.vnode.props;
					rawPropKeys = rawProps && Object.keys(rawProps);
				}
				if (rawPropKeys) {
					for (const key of rawPropKeys) if (key === name || key === camelizedName || key === hyphenatedName) parentPassedModelValue = true;
					else if (key === `onUpdate:${name}` || key === `onUpdate:${camelizedName}` || key === `onUpdate:${hyphenatedName}`) parentPassedModelUpdater = true;
				}
				const hasVModel = parentPassedModelValue && parentPassedModelUpdater;
				if (!hasVModel) {
					localValue = value;
					trigger();
				}
				i.emit(`update:${name}`, emittedValue);
				if (hasChanged(value, prevSetValue) && (hasChanged(value, emittedValue) && !hasChanged(emittedValue, prevEmittedValue) || hasVModel && prevSetValue !== EMPTY_OBJ && !hasChanged(emittedValue, localValue))) trigger();
				prevSetValue = value;
				prevEmittedValue = emittedValue;
			}
		};
	});
	res[Symbol.iterator] = () => {
		let i = 0;
		return { next() {
			if (i < 2) return {
				value: i++ ? modifiers || EMPTY_OBJ : res,
				done: false
			};
			else return { done: true };
		} };
	};
	return res;
}
const getModelModifiers = (props, modelName, getter) => {
	return getter(props, getModifierPropName(modelName)) || getter(props, `${camelize$1(modelName)}Modifiers`) || getter(props, `${hyphenate(modelName)}Modifiers`);
};
// packages/runtime-core/src/componentEmits.ts
function emit$1(instance, event, ...rawArgs) {
	return baseEmit(instance, instance.vnode.props || EMPTY_OBJ, defaultPropGetter, event, ...rawArgs);
}
/**
* @internal for vapor only
*/
function baseEmit(instance, props, getter, event, ...rawArgs) {
	if (instance.isUnmounted) return;
	if (!!(process.env.NODE_ENV !== "production")) {
		const { emitsOptions, propsOptions } = instance;
		if (emitsOptions) {
			if (!(event in emitsOptions) && true) {
				if (!propsOptions || !propsOptions[0] || !(toHandlerKey$1(camelize$1(event)) in propsOptions[0])) warn$1(`Component emitted event "${event}" but it is neither declared in the emits option nor as an "${toHandlerKey$1(camelize$1(event))}" prop.`);
			} else {
				const validator = emitsOptions[event];
				if (isFunction(validator)) {
					if (!validator(...rawArgs)) warn$1(`Invalid event arguments: event validation failed for event "${event}".`);
				}
			}
		}
	}
	let args = rawArgs;
	const isModelListener = event.startsWith("update:");
	const modifiers = isModelListener && getModelModifiers(props, event.slice(7), getter);
	if (modifiers) {
		if (modifiers.trim) args = rawArgs.map((a) => isString(a) ? a.trim() : a);
		if (modifiers.number) args = args.map(looseToNumber);
	}
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentEmit(instance, event, args);
	if (!!(process.env.NODE_ENV !== "production")) {
		const lowerCaseEvent = event.toLowerCase();
		if (lowerCaseEvent !== event && getter(props, toHandlerKey$1(lowerCaseEvent))) warn$1(`Event "${lowerCaseEvent}" is emitted in component ${formatComponentName(instance, instance.type)} but the handler is registered for "${event}". Note that HTML attributes are case-insensitive and you cannot use v-on to listen to camelCase events when using in-DOM templates. You should probably use "${hyphenate(event)}" instead of "${event}".`);
	}
	let handlerName;
	let handler = getter(props, handlerName = toHandlerKey$1(event)) || getter(props, handlerName = toHandlerKey$1(camelize$1(event)));
	if (!handler && isModelListener) handler = getter(props, handlerName = toHandlerKey$1(hyphenate(event)));
	if (handler) callWithAsyncErrorHandling(handler, instance, 6, args);
	const onceHandler = getter(props, handlerName + `Once`);
	if (onceHandler) {
		if (!instance.emitted) instance.emitted = {};
		else if (instance.emitted[handlerName]) return;
		instance.emitted[handlerName] = true;
		callWithAsyncErrorHandling(onceHandler, instance, 6, args);
	}
}
function defaultPropGetter(props, key) {
	return props[key];
}
const mixinEmitsCache = /* @__PURE__ */ new WeakMap();
function normalizeEmitsOptions$1(comp, appContext, asMixin = false) {
	const cache = __VUE_OPTIONS_API__ && asMixin ? mixinEmitsCache : appContext.emitsCache;
	const cached = cache.get(comp);
	if (cached !== void 0) return cached;
	const raw = comp.emits;
	let normalized = {};
	let hasExtends = false;
	if (__VUE_OPTIONS_API__ && !isFunction(comp)) {
		const extendEmits = (raw) => {
			const normalizedFromExtend = normalizeEmitsOptions$1(raw, appContext, true);
			if (normalizedFromExtend) {
				hasExtends = true;
				extend$1(normalized, normalizedFromExtend);
			}
		};
		if (!asMixin && appContext.mixins.length) appContext.mixins.forEach(extendEmits);
		if (comp.extends) extendEmits(comp.extends);
		if (comp.mixins) comp.mixins.forEach(extendEmits);
	}
	if (!raw && !hasExtends) {
		if (isObject(comp)) cache.set(comp, null);
		return null;
	}
	if (isArray(raw)) raw.forEach((key) => normalized[key] = null);
	else extend$1(normalized, raw);
	if (isObject(comp)) cache.set(comp, normalized);
	return normalized;
}
/**
* Check if an incoming prop key is a declared emit event listener.
* e.g. With `emits: { click: null }`, props named `onClick` and `onclick` are
* both considered matched listeners.
*
* @internal for vapor only
*/
function isEmitListener(options, key) {
	if (!options || !isOn(key)) return false;
	key = key.slice(2);
	key = key === "Once" ? key : key.replace(/Once$/, "");
	return hasOwn(options, key[0].toLowerCase() + key.slice(1)) || hasOwn(options, hyphenate(key)) || hasOwn(options, key);
}
// packages/runtime-core/src/componentRenderUtils.ts
/**
* dev only flag to track whether $attrs was used during render.
* If $attrs was used during render then the warning for failed attrs
* fallthrough can be suppressed.
*/
let accessedAttrs = false;
function markAttrsAccessed() {
	accessedAttrs = true;
}
function renderComponentRoot(instance) {
	const { type: Component, vnode, proxy, withProxy, propsOptions: [propsOptions], slots, attrs, emit, render, renderCache, props, data, setupState, ctx, inheritAttrs } = instance;
	const prev = setCurrentRenderingInstance(instance);
	let result;
	let fallthroughAttrs;
	if (!!(process.env.NODE_ENV !== "production")) accessedAttrs = false;
	try {
		if (vnode.shapeFlag & 4) {
			const proxyToUse = withProxy || proxy;
			const thisProxy = !!(process.env.NODE_ENV !== "production") && setupState.__isScriptSetup ? new Proxy(proxyToUse, { get(target, key, receiver) {
				warn$1(`Property '${String(key)}' was accessed via 'this'. Avoid using 'this' in templates.`);
				return Reflect.get(target, key, receiver);
			} }) : proxyToUse;
			result = normalizeVNode(render.call(thisProxy, proxyToUse, renderCache, !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(props) : props, setupState, data, ctx));
			fallthroughAttrs = attrs;
		} else {
			const render = Component;
			if (!!(process.env.NODE_ENV !== "production") && attrs === props) markAttrsAccessed();
			result = normalizeVNode(render.length > 1 ? render(!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(props) : props, !!(process.env.NODE_ENV !== "production") ? {
				get attrs() {
					markAttrsAccessed();
					return /* @__PURE__ */ shallowReadonly(attrs);
				},
				slots,
				emit
			} : {
				attrs,
				slots,
				emit
			}) : render(!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(props) : props, null));
			fallthroughAttrs = Component.props ? attrs : getFunctionalFallthrough(attrs);
		}
	} catch (err) {
		blockStack.length = 0;
		handleError(err, instance, 1);
		result = createVNode(Comment$1);
	}
	let root = result;
	let setRoot = void 0;
	if (!!(process.env.NODE_ENV !== "production") && result.patchFlag > 0 && result.patchFlag & 2048) [root, setRoot] = getChildRoot(result);
	if (fallthroughAttrs && inheritAttrs !== false) {
		const keys = Object.keys(fallthroughAttrs);
		const { shapeFlag } = root;
		const isVaporSlotContent = isVaporInteropEnabled && root.vs && root.vs.attrs;
		if (keys.length || isVaporSlotContent) {
			if (shapeFlag & 7 || isVaporSlotContent) {
				if (propsOptions && keys.some(isModelListener)) fallthroughAttrs = filterModelListeners(fallthroughAttrs, propsOptions);
				root = cloneVNode(root, fallthroughAttrs, false, true);
			} else if (!!(process.env.NODE_ENV !== "production") && !accessedAttrs && root.type !== Comment$1) warnExtraneousAttributes(attrs);
		}
	}
	if (vnode.dirs) {
		if (!!(process.env.NODE_ENV !== "production") && !isElementRoot(root) && !(root.type === VaporSlot && root.vs.attrs)) warn$1("Runtime directive used on component with non-element root node. The directives will not function as intended.");
		root = cloneVNode(root, null, false, true);
		root.dirs = root.dirs ? root.dirs.concat(vnode.dirs) : vnode.dirs;
	}
	if (vnode.transition) {
		const child = isTeleport(root.type) ? getInnerChild$1(root) || root : root;
		if (!!(process.env.NODE_ENV !== "production") && !isElementRoot(child)) warn$1("Component inside <Transition> renders non-element root node that cannot be animated.");
		setTransitionHooks(child, vnode.transition);
	}
	if (!!(process.env.NODE_ENV !== "production") && setRoot) setRoot(root);
	else result = root;
	setCurrentRenderingInstance(prev);
	return result;
}
/**
* dev only
* In dev mode, template root level comments are rendered, which turns the
* template into a fragment root, but we need to locate the single element
* root for attrs and scope id processing.
*/
const getChildRoot = (vnode) => {
	const rawChildren = vnode.children;
	const dynamicChildren = vnode.dynamicChildren;
	const childRoot = filterSingleRoot(rawChildren, false);
	if (!childRoot) return [vnode, void 0];
	else if (!!(process.env.NODE_ENV !== "production") && childRoot.patchFlag > 0 && childRoot.patchFlag & 2048) return getChildRoot(childRoot);
	const index = rawChildren.indexOf(childRoot);
	const dynamicIndex = dynamicChildren ? dynamicChildren.indexOf(childRoot) : -1;
	const setRoot = (updatedRoot) => {
		rawChildren[index] = updatedRoot;
		if (dynamicChildren) {
			if (dynamicIndex > -1) dynamicChildren[dynamicIndex] = updatedRoot;
			else if (updatedRoot.patchFlag > 0) vnode.dynamicChildren = [...dynamicChildren, updatedRoot];
		}
	};
	return [normalizeVNode(childRoot), setRoot];
};
/**
* Dev only
*/
function warnExtraneousAttributes(attrs) {
	const allAttrs = Object.keys(attrs);
	const eventAttrs = [];
	const extraAttrs = [];
	for (let i = 0, l = allAttrs.length; i < l; i++) {
		const key = allAttrs[i];
		if (isOn(key)) {
			if (!isModelListener(key)) eventAttrs.push(key[2].toLowerCase() + key.slice(3));
		} else extraAttrs.push(key);
	}
	if (extraAttrs.length) warn$1(`Extraneous non-props attributes (${extraAttrs.join(", ")}) were passed to component but could not be automatically inherited because component renders fragment or text or teleport root nodes.`);
	if (eventAttrs.length) warn$1(`Extraneous non-emits event listeners (${eventAttrs.join(", ")}) were passed to component but could not be automatically inherited because component renders fragment or text root nodes. If the listener is intended to be a component custom event listener only, declare it using the "emits" option.`);
}
function filterSingleRoot(children, recurse = true) {
	let singleRoot;
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (isVNode(child)) {
			if (child.type !== Comment$1 || child.children === "v-if") {
				if (singleRoot) return;
				else {
					singleRoot = child;
					if (!!(process.env.NODE_ENV !== "production") && recurse && singleRoot.patchFlag > 0 && singleRoot.patchFlag & 2048) return filterSingleRoot(singleRoot.children);
				}
			}
		} else return;
	}
	return singleRoot;
}
const isFunctionalFallthroughKey = (key) => key === "class" || key === "style" || isOn(key);
const getFunctionalFallthrough = (attrs) => {
	let res;
	for (const key in attrs) if (isFunctionalFallthroughKey(key)) (res || (res = {}))[key] = attrs[key];
	return res;
};
const filterModelListeners = (attrs, props) => {
	const res = {};
	for (const key in attrs) if (!isModelListener(key) || !(key.slice(9) in props)) res[key] = attrs[key];
	return res;
};
const isElementRoot = (vnode) => {
	return vnode.shapeFlag & 7 || vnode.type === Comment$1;
};
function shouldUpdateComponent(prevVNode, nextVNode, optimized) {
	const { props: prevProps, children: prevChildren, component } = prevVNode;
	const { props: nextProps, children: nextChildren, patchFlag } = nextVNode;
	const emits = component.emitsOptions;
	if (!!(process.env.NODE_ENV !== "production") && (prevChildren || nextChildren) && isHmrUpdating) return true;
	if (nextVNode.dirs || nextVNode.transition) return true;
	if (optimized && patchFlag >= 0) {
		if (patchFlag & 1024) return true;
		if (patchFlag & 16) {
			if (!prevProps) return !!nextProps;
			return hasPropsChanged(prevProps, nextProps, emits);
		} else if (patchFlag & 8) {
			const dynamicProps = nextVNode.dynamicProps;
			for (let i = 0; i < dynamicProps.length; i++) {
				const key = dynamicProps[i];
				if (hasPropValueChanged(nextProps, prevProps, key) && !isEmitListener(emits, key)) return true;
			}
		}
	} else {
		if (prevChildren || nextChildren) {
			if (!nextChildren || !nextChildren.$stable) return true;
		}
		if (prevProps === nextProps) return false;
		if (!prevProps) return !!nextProps;
		if (!nextProps) return true;
		return hasPropsChanged(prevProps, nextProps, emits);
	}
	return false;
}
function hasPropsChanged(prevProps, nextProps, emitsOptions) {
	const nextKeys = Object.keys(nextProps);
	if (nextKeys.length !== Object.keys(prevProps).length) return true;
	for (let i = 0; i < nextKeys.length; i++) {
		const key = nextKeys[i];
		if (!hasOwn(prevProps, key) || hasPropValueChanged(nextProps, prevProps, key) && !isEmitListener(emitsOptions, key)) return true;
	}
	return false;
}
function hasPropValueChanged(nextProps, prevProps, key) {
	const nextProp = nextProps[key];
	const prevProp = prevProps[key];
	if (key === "style" && isObject(nextProp) && isObject(prevProp)) return !looseEqual(nextProp, prevProp);
	return nextProp !== prevProp;
}
function updateHOCHostEl({ vnode, parent, suspense }, el) {
	while (parent && !parent.vapor) {
		const root = parent.subTree;
		if (root.suspense && root.suspense.activeBranch === vnode) {
			root.suspense.vnode.el = root.el = el;
			vnode = root;
		}
		if (root === vnode) {
			(vnode = parent.vnode).el = el;
			if (isVaporInteropEnabled && vnode.iu) queuePostRenderEffect(vnode.iu, void 0, parent.suspense);
			parent = parent.parent;
		} else break;
	}
	if (suspense && suspense.activeBranch === vnode) suspense.vnode.el = el;
}
// packages/runtime-core/src/internalObject.ts
/**
* Used during vnode props/slots normalization to check if the vnode props/slots
* are the internal attrs / slots object of a component via
* `Object.getPrototypeOf`. This is more performant than defining a
* non-enumerable property. (one of the optimizations done for ssr-benchmark)
*/
const internalObjectProto = {};
const createInternalObject = () => Object.create(internalObjectProto);
const isInternalObject = (obj) => Object.getPrototypeOf(obj) === internalObjectProto;
// packages/runtime-core/src/componentProps.ts
function initProps(instance, rawProps, isStateful, isSSR = false) {
	const props = instance.props = {};
	const attrs = createInternalObject();
	instance.propsDefaults = Object.create(null);
	setFullProps(instance, rawProps, props, attrs);
	for (const key in instance.propsOptions[0]) if (!(key in props)) props[key] = void 0;
	if (!!(process.env.NODE_ENV !== "production")) validateProps(rawProps || {}, props, instance.propsOptions[0]);
	if (isStateful) instance.props = isSSR ? props : /* @__PURE__ */ shallowReactive(props);
	else if (!instance.type.props) instance.props = attrs;
	else instance.props = props;
	instance.attrs = attrs;
}
function isInHmrContext(instance) {
	while (instance) {
		if (instance.type.__hmrId) return true;
		instance = instance.parent;
	}
}
function updateProps$1(instance, rawProps, rawPrevProps, optimized) {
	const { props, attrs, vnode: { patchFlag } } = instance;
	const rawCurrentProps = /* @__PURE__ */ toRaw(props);
	const [options] = instance.propsOptions;
	let hasAttrsChanged = false;
	if (!(!!(process.env.NODE_ENV !== "production") && isInHmrContext(instance)) && (optimized || patchFlag > 0) && !(patchFlag & 16) && true) {
		if (patchFlag & 8) {
			const propsToUpdate = instance.vnode.dynamicProps;
			for (let i = 0; i < propsToUpdate.length; i++) {
				let key = propsToUpdate[i];
				if (isEmitListener(instance.emitsOptions, key)) continue;
				const value = rawProps[key];
				if (options) {
					if (hasOwn(attrs, key)) {
						if (value !== attrs[key]) {
							attrs[key] = value;
							hasAttrsChanged = true;
						}
					} else {
						const camelizedKey = camelize$1(key);
						props[camelizedKey] = resolvePropValue(options, camelizedKey, value, instance, baseResolveDefault);
					}
				} else if (value !== attrs[key]) {
					attrs[key] = value;
					hasAttrsChanged = true;
				}
			}
		}
	} else {
		if (setFullProps(instance, rawProps, props, attrs)) hasAttrsChanged = true;
		let kebabKey;
		for (const key in rawCurrentProps) if (!rawProps || !hasOwn(rawProps, key) && ((kebabKey = hyphenate(key)) === key || !hasOwn(rawProps, kebabKey))) {
			if (options) {
				if (rawPrevProps && (rawPrevProps[key] !== void 0 || rawPrevProps[kebabKey] !== void 0)) props[key] = resolvePropValue(options, key, void 0, instance, baseResolveDefault, true);
			} else delete props[key];
		}
		if (attrs !== rawCurrentProps) {
			for (const key in attrs) if (!rawProps || !hasOwn(rawProps, key) && true) {
				delete attrs[key];
				hasAttrsChanged = true;
			}
		}
	}
	if (hasAttrsChanged) trigger(instance.attrs, "set", "");
	if (!!(process.env.NODE_ENV !== "production")) validateProps(rawProps || {}, props, instance.propsOptions[0]);
}
function setFullProps(instance, rawProps, props, attrs) {
	const [options, needCastKeys] = instance.propsOptions;
	let hasAttrsChanged = false;
	let rawCastValues;
	if (rawProps) for (let key in rawProps) {
		if (isReservedProp(key)) continue;
		const value = rawProps[key];
		let camelKey;
		if (options && hasOwn(options, camelKey = camelize$1(key))) {
			if (!needCastKeys || !needCastKeys.includes(camelKey)) props[camelKey] = value;
			else (rawCastValues || (rawCastValues = {}))[camelKey] = value;
		} else if (!isEmitListener(instance.emitsOptions, key)) {
			if (!(key in attrs) || value !== attrs[key]) {
				attrs[key] = value;
				hasAttrsChanged = true;
			}
		}
	}
	if (needCastKeys) {
		const castValues = rawCastValues || EMPTY_OBJ;
		for (let i = 0; i < needCastKeys.length; i++) {
			const key = needCastKeys[i];
			props[key] = resolvePropValue(options, key, castValues[key], instance, baseResolveDefault, !hasOwn(castValues, key));
		}
	}
	return hasAttrsChanged;
}
/**
* @internal for runtime-vapor
*/
function resolvePropValue(options, key, value, instance, resolveDefault, isAbsent = false) {
	const opt = options[key];
	if (opt != null) {
		const hasDefault = hasOwn(opt, "default");
		if (hasDefault && value === void 0) {
			const defaultValue = opt.default;
			if (opt.type !== Function && !opt.skipFactory && isFunction(defaultValue)) {
				const cachedDefaults = instance.propsDefaults || (instance.propsDefaults = {});
				if (hasOwn(cachedDefaults, key)) value = cachedDefaults[key];
				else value = cachedDefaults[key] = resolveDefault(defaultValue, instance, key);
			} else value = defaultValue;
			if (instance.ce) instance.ce._setProp(key, value);
		}
		if (opt[0]) {
			if (isAbsent && !hasDefault) value = false;
			else if (opt[1] && (value === "" || value === hyphenate(key))) value = true;
		}
	}
	return value;
}
/**
* runtime-dom-specific default resolving logic
*/
function baseResolveDefault(factory, instance, key) {
	let value;
	const prev = setCurrentInstance(instance);
	const props = /* @__PURE__ */ toRaw(instance.props);
	value = factory.call(null, props);
	restoreCurrentInstance(prev);
	return value;
}
const mixinPropsCache = /* @__PURE__ */ new WeakMap();
function normalizePropsOptions$1(comp, appContext, asMixin = false) {
	const cache = __VUE_OPTIONS_API__ && asMixin ? mixinPropsCache : appContext.propsCache;
	const cached = cache.get(comp);
	if (cached) return cached;
	const raw = comp.props;
	const normalized = {};
	const needCastKeys = [];
	let hasExtends = false;
	if (__VUE_OPTIONS_API__ && !isFunction(comp)) {
		const extendProps = (raw) => {
			hasExtends = true;
			const [props, keys] = normalizePropsOptions$1(raw, appContext, true);
			extend$1(normalized, props);
			if (keys) needCastKeys.push(...keys);
		};
		if (!asMixin && appContext.mixins.length) appContext.mixins.forEach(extendProps);
		if (comp.extends) extendProps(comp.extends);
		if (comp.mixins) comp.mixins.forEach(extendProps);
	}
	if (!raw && !hasExtends) {
		if (isObject(comp)) cache.set(comp, EMPTY_ARR);
		return EMPTY_ARR;
	}
	baseNormalizePropsOptions(raw, normalized, needCastKeys);
	const res = [normalized, needCastKeys];
	if (isObject(comp)) cache.set(comp, res);
	return res;
}
/**
* @internal for runtime-vapor only
*/
function baseNormalizePropsOptions(raw, normalized, needCastKeys) {
	if (isArray(raw)) for (let i = 0; i < raw.length; i++) {
		if (!!(process.env.NODE_ENV !== "production") && !isString(raw[i])) warn$1(`props must be strings when using array syntax.`, raw[i]);
		const normalizedKey = camelize$1(raw[i]);
		if (validatePropName(normalizedKey)) normalized[normalizedKey] = EMPTY_OBJ;
	}
	else if (raw) {
		if (!!(process.env.NODE_ENV !== "production") && !isObject(raw)) warn$1(`invalid props options`, raw);
		for (const key in raw) {
			const normalizedKey = camelize$1(key);
			if (validatePropName(normalizedKey)) {
				const opt = raw[key];
				const prop = normalized[normalizedKey] = isArray(opt) || isFunction(opt) ? { type: opt } : extend$1({}, opt);
				const propType = prop.type;
				let shouldCast = false;
				let shouldCastTrue = true;
				if (isArray(propType)) for (let index = 0; index < propType.length; ++index) {
					const type = propType[index];
					const typeName = isFunction(type) && type.name;
					if (typeName === "Boolean") {
						shouldCast = true;
						break;
					} else if (typeName === "String") shouldCastTrue = false;
				}
				else shouldCast = isFunction(propType) && propType.name === "Boolean";
				prop[0] = shouldCast;
				prop[1] = shouldCastTrue;
				if (shouldCast || hasOwn(prop, "default")) needCastKeys.push(normalizedKey);
			}
		}
	}
}
function validatePropName(key) {
	if (key[0] !== "$" && !isReservedProp(key)) return true;
	else if (!!(process.env.NODE_ENV !== "production")) warn$1(`Invalid prop name: "${key}" is a reserved property.`);
	return false;
}
function getType(ctor) {
	if (ctor === null) return "null";
	if (typeof ctor === "function") return ctor.name || "";
	else if (typeof ctor === "object") return ctor.constructor && ctor.constructor.name || "";
	return "";
}
/**
* dev only
* @internal
*/
function validateProps(rawProps, resolvedProps, options) {
	resolvedProps = /* @__PURE__ */ toRaw(resolvedProps);
	const camelizePropsKey = Object.keys(rawProps).map((key) => camelize$1(key));
	for (const key in options) {
		const opt = options[key];
		if (opt != null) validateProp(key, resolvedProps[key], opt, resolvedProps, !camelizePropsKey.includes(key));
	}
}
/**
* dev only
*/
function validateProp(key, value, propOptions, resolvedProps, isAbsent) {
	const { type, required, validator, skipCheck } = propOptions;
	if (required && isAbsent) {
		warn$1("Missing required prop: \"" + key + "\"");
		return;
	}
	if (value == null && !required) return;
	if (type != null && type !== true && !skipCheck) {
		let isValid = false;
		const types = isArray(type) ? type : [type];
		const expectedTypes = [];
		for (let i = 0; i < types.length && !isValid; i++) {
			const { valid, expectedType } = assertType(value, types[i]);
			expectedTypes.push(expectedType || "");
			isValid = valid;
		}
		if (!isValid) {
			warn$1(getInvalidTypeMessage(key, value, expectedTypes));
			return;
		}
	}
	if (validator && !validator(value, !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(resolvedProps) : resolvedProps)) warn$1("Invalid prop: custom validator check failed for prop \"" + key + "\".");
}
const isSimpleType = /*@__PURE__*/ makeMap("String,Number,Boolean,Function,Symbol,BigInt");
/**
* dev only
*/
function assertType(value, type) {
	let valid;
	const expectedType = getType(type);
	if (expectedType === "null") valid = value === null;
	else if (isSimpleType(expectedType)) {
		const t = typeof value;
		valid = t === expectedType.toLowerCase();
		if (!valid && t === "object") valid = value instanceof type;
	} else if (expectedType === "Object") valid = isObject(value);
	else if (expectedType === "Array") valid = isArray(value);
	else valid = value instanceof type;
	return {
		valid,
		expectedType
	};
}
/**
* dev only
*/
function getInvalidTypeMessage(name, value, expectedTypes) {
	if (expectedTypes.length === 0) return `Prop type [] for prop "${name}" won't match anything. Did you mean to use type Array instead?`;
	let message = `Invalid prop: type check failed for prop "${name}". Expected ${expectedTypes.map(capitalize$1).join(" | ")}`;
	const expectedType = expectedTypes[0];
	const receivedType = toRawType(value);
	const expectedValue = styleValue(value, expectedType);
	const receivedValue = styleValue(value, receivedType);
	if (expectedTypes.length === 1 && isExplicable(expectedType) && isCoercible(expectedType, receivedType)) message += ` with value ${expectedValue}`;
	message += `, got ${receivedType} `;
	if (isExplicable(receivedType)) message += `with value ${receivedValue}.`;
	return message;
}
/**
* dev only
*/
function styleValue(value, type) {
	if (isSymbol(value)) return value.toString();
	else if (type === "String") return `"${value}"`;
	else if (type === "Number") return `${Number(value)}`;
	else return `${value}`;
}
/**
* dev only
*/
function isExplicable(type) {
	return [
		"string",
		"number",
		"boolean"
	].some((elem) => type.toLowerCase() === elem);
}
/**
* dev only
*/
function isCoercible(...args) {
	return args.every((elem) => {
		const value = elem.toLowerCase();
		return value !== "boolean" && value !== "symbol";
	});
}
// packages/runtime-core/src/componentSlots.ts
const isInternalKey = (key) => key === "_" || key === "_ctx" || key === "$stable";
const normalizeSlotValue = (value) => isArray(value) ? value.map(normalizeVNode) : [normalizeVNode(value)];
const normalizeSlot = (key, rawSlot, ctx) => {
	if (rawSlot._n) return rawSlot;
	const normalized = withCtx((...args) => {
		if (!!(process.env.NODE_ENV !== "production") && currentInstance && !currentInstance.vapor && !(ctx === null && currentRenderingInstance) && !(ctx && ctx.root !== currentInstance.root)) warn$1(`Slot "${key}" invoked outside of the render function: this will not track dependencies used in the slot. Invoke the slot function inside the render function instead.`);
		return normalizeSlotValue(rawSlot(...args));
	}, ctx);
	normalized._c = false;
	return normalized;
};
const normalizeObjectSlots = (rawSlots, slots, instance) => {
	const ctx = rawSlots._ctx;
	for (const key in rawSlots) {
		if (isInternalKey(key)) continue;
		const value = rawSlots[key];
		if (isFunction(value)) slots[key] = normalizeSlot(key, value, ctx);
		else if (value != null) {
			if (!!(process.env.NODE_ENV !== "production") && true) warn$1(`Non-function value encountered for slot "${key}". Prefer function slots for better performance.`);
			const normalized = normalizeSlotValue(value);
			slots[key] = () => normalized;
		}
	}
};
const normalizeVNodeSlots = (instance, children) => {
	if (!!(process.env.NODE_ENV !== "production") && !isKeepAlive(instance.vnode) && true) warn$1("Non-function value encountered for default slot. Prefer function slots for better performance.");
	const normalized = normalizeSlotValue(children);
	instance.slots.default = () => normalized;
};
const assignSlots = (slots, children, optimized) => {
	for (const key in children) if (optimized || !isInternalKey(key)) slots[key] = children[key];
};
const initSlots = (instance, children, optimized) => {
	const slots = instance.slots = createInternalObject();
	if (instance.vnode.shapeFlag & 32) {
		const type = children._;
		if (type) {
			assignSlots(slots, children, optimized);
			if (optimized) def(slots, "_", type, true);
		} else normalizeObjectSlots(children, slots, instance);
	} else if (children) normalizeVNodeSlots(instance, children);
};
const updateSlots = (instance, children, optimized) => {
	const { vnode, slots } = instance;
	let needDeletionCheck = true;
	let deletionComparisonTarget = EMPTY_OBJ;
	if (vnode.shapeFlag & 32) {
		const type = children._;
		if (type) {
			if (!!(process.env.NODE_ENV !== "production") && isHmrUpdating) {
				assignSlots(slots, children, optimized);
				trigger(instance, "set", "$slots");
			} else if (optimized && type === 1) needDeletionCheck = false;
			else assignSlots(slots, children, optimized);
		} else {
			needDeletionCheck = !children.$stable;
			normalizeObjectSlots(children, slots, instance);
		}
		deletionComparisonTarget = children;
	} else if (children) {
		normalizeVNodeSlots(instance, children);
		deletionComparisonTarget = { default: 1 };
	}
	if (needDeletionCheck) {
		for (const key in slots) if (!isInternalKey(key) && deletionComparisonTarget[key] == null) delete slots[key];
	}
};
// packages/runtime-core/src/profiling.ts
let supported;
let perf;
let cachedNow$1 = 0;
const p$1 = /*@__PURE__*/ Promise.resolve();
const getNow$1 = () => cachedNow$1 || (p$1.then(() => cachedNow$1 = 0), cachedNow$1 = isSupported() ? perf.now() : Date.now());
/**
* @internal
*/
function startMeasure(instance, type) {
	if (instance.appContext.config.performance && isSupported()) perf.mark(`vue-${type}-${instance.uid}`);
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsPerfStart(instance, type, getNow$1());
}
/**
* @internal
*/
function endMeasure(instance, type) {
	if (instance.appContext.config.performance && isSupported()) {
		const startTag = `vue-${type}-${instance.uid}`;
		const endTag = startTag + `:end`;
		const measureName = `<${formatComponentName(instance, instance.type)}> ${type}`;
		perf.mark(endTag);
		perf.measure(measureName, startTag, endTag);
		perf.clearMeasures(measureName);
		perf.clearMarks(startTag);
		perf.clearMarks(endTag);
	}
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsPerfEnd(instance, type, getNow$1());
}
function isSupported() {
	if (supported !== void 0) return supported;
	if (typeof window !== "undefined" && window.performance) {
		supported = true;
		perf = window.performance;
	} else supported = false;
	return supported;
}
// packages/runtime-core/src/featureFlags.ts
let initialized = false;
/**
* This is only called in esm-bundler builds.
* It is called when a renderer is created, in `baseCreateRenderer` so that
* importing runtime-core is side-effects free.
*/
function initFeatureFlags() {
	if (initialized) return;
	const needWarn = [];
	if (typeof __VUE_OPTIONS_API__ !== "boolean") {
		process.env.NODE_ENV !== "production" && needWarn.push(`__VUE_OPTIONS_API__`);
		getGlobalThis().__VUE_OPTIONS_API__ = true;
	}
	if (typeof __VUE_PROD_DEVTOOLS__ !== "boolean") {
		process.env.NODE_ENV !== "production" && needWarn.push(`__VUE_PROD_DEVTOOLS__`);
		getGlobalThis().__VUE_PROD_DEVTOOLS__ = false;
	}
	if (typeof __VUE_PROD_HYDRATION_MISMATCH_DETAILS__ !== "boolean") {
		process.env.NODE_ENV !== "production" && needWarn.push(`__VUE_PROD_HYDRATION_MISMATCH_DETAILS__`);
		getGlobalThis().__VUE_PROD_HYDRATION_MISMATCH_DETAILS__ = false;
	}
	if (!!(process.env.NODE_ENV !== "production") && needWarn.length) {
		const multi = needWarn.length > 1;
		console.warn(`Feature flag${multi ? `s` : ``} ${needWarn.join(", ")} ${multi ? `are` : `is`} not explicitly defined. You are running the esm-bundler build of Vue, which expects these compile-time feature flags to be globally injected via the bundler config in order to get better tree-shaking in the production bundle.\n\nFor more details, see https://link.vuejs.org/feature-flags.`);
	}
	initialized = true;
}
// packages/runtime-core/src/renderer.ts
const MoveType = {
	"ENTER": 0,
	"0": "ENTER",
	"LEAVE": 1,
	"1": "LEAVE",
	"REORDER": 2,
	"2": "REORDER"
};
/**
* The createRenderer function accepts two generic arguments:
* HostNode and HostElement, corresponding to Node and Element types in the
* host environment. For example, for runtime-dom, HostNode would be the DOM
* `Node` interface and HostElement would be the DOM `Element` interface.
*
* Custom renderers can pass in the platform specific types like this:
*
* ``` js
* const { render, createApp } = createRenderer<Node, Element>({
*   patchProp,
*   ...nodeOps
* })
* ```
*/
function createRenderer(options) {
	return baseCreateRenderer(options);
}
function createHydrationRenderer(options) {
	return baseCreateRenderer(options, createHydrationFunctions);
}
function baseCreateRenderer(options, createHydrationFns) {
	initFeatureFlags();
	const target = getGlobalThis();
	target.__VUE__ = true;
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) setDevtoolsHook$1(target.__VUE_DEVTOOLS_GLOBAL_HOOK__, target);
	const { insert: hostInsert, remove: hostRemove, patchProp: hostPatchProp, createElement: hostCreateElement, createText: hostCreateText, createComment: hostCreateComment, setText: hostSetText, setElementText: hostSetElementText, parentNode: hostParentNode, nextSibling: hostNextSibling, setScopeId: hostSetScopeId = NOOP, insertStaticContent: hostInsertStaticContent } = options;
	const patch = (n1, n2, container, anchor = null, parentComponent = null, parentSuspense = null, namespace = void 0, slotScopeIds = null, optimized = !!(process.env.NODE_ENV !== "production") && isHmrUpdating ? false : !!n2.dynamicChildren) => {
		if (n1 === n2) return;
		if (n1 && !isSameVNodeType(n1, n2)) {
			anchor = getNextHostNode(n1);
			unmount(n1, parentComponent, parentSuspense, true);
			n1 = null;
		}
		if (n2.patchFlag === -2) {
			optimized = false;
			n2.dynamicChildren = null;
		}
		if (n2.dynamicChildren && n1 && n1.dynamicChildren && n1.dynamicChildren.hasOnce) {
			if (n2.dynamicChildren === EMPTY_ARR) n2.dynamicChildren = [];
			n2.dynamicChildren.hasOnce = true;
		}
		const { type, ref, shapeFlag } = n2;
		switch (type) {
			case Text$1:
				processText(n1, n2, container, anchor);
				break;
			case Comment$1:
				processCommentNode(n1, n2, container, anchor);
				break;
			case Static:
				if (n1 == null) mountStaticNode(n2, container, anchor, namespace);
				else if (!!(process.env.NODE_ENV !== "production")) patchStaticNode(n1, n2, container, namespace);
				break;
			case Fragment:
				processFragment(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				break;
			case VaporSlot:
				if (isVaporInteropEnabled) getVaporInterface(parentComponent, n2).slot(n1, n2, container, anchor, parentComponent, parentSuspense, slotScopeIds);
				break;
			default: if (shapeFlag & 1) processElement(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else if (shapeFlag & 6) processComponent(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else if (shapeFlag & 64) type.process(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, internals);
			else if (shapeFlag & 128) type.process(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, internals);
			else if (!!(process.env.NODE_ENV !== "production")) warn$1("Invalid VNode type:", type, `(${typeof type})`);
		}
		if (ref != null && parentComponent) setRef(ref, n1 && n1.ref, parentSuspense, n2 || n1, !n2);
		else if (ref == null && n1 && n1.ref != null) setRef(n1.ref, null, parentSuspense, n1, true);
	};
	const processText = (n1, n2, container, anchor) => {
		if (n1 == null) hostInsert(n2.el = hostCreateText(n2.children), container, anchor);
		else {
			const el = n2.el = n1.el;
			if (n2.children !== n1.children) hostSetText(el, n2.children);
		}
	};
	const processCommentNode = (n1, n2, container, anchor) => {
		if (n1 == null) hostInsert(n2.el = hostCreateComment(n2.children || ""), container, anchor);
		else n2.el = n1.el;
	};
	const mountStaticNode = (n2, container, anchor, namespace) => {
		[n2.el, n2.anchor] = hostInsertStaticContent(n2.children, container, anchor, namespace, n2.el, n2.anchor);
	};
	/**
	* Dev / HMR only
	*/
	const patchStaticNode = (n1, n2, container, namespace) => {
		if (n2.children !== n1.children) {
			const anchor = hostNextSibling(n1.anchor);
			removeStaticNode(n1);
			[n2.el, n2.anchor] = hostInsertStaticContent(n2.children, container, anchor, namespace);
		} else {
			n2.el = n1.el;
			n2.anchor = n1.anchor;
		}
	};
	const moveStaticNode = ({ el, anchor }, container, nextSibling) => {
		let next;
		while (el && el !== anchor) {
			next = hostNextSibling(el);
			hostInsert(el, container, nextSibling);
			el = next;
		}
		hostInsert(anchor, container, nextSibling);
	};
	const removeStaticNode = ({ el, anchor }) => {
		let next;
		while (el && el !== anchor) {
			next = hostNextSibling(el);
			hostRemove(el);
			el = next;
		}
		hostRemove(anchor);
	};
	const processElement = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		if (n2.type === "svg") namespace = "svg";
		else if (n2.type === "math") namespace = "mathml";
		if (n1 == null) mountElement(n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		else {
			const customElement = n1.el && n1.el._isVueCE ? n1.el : null;
			try {
				if (customElement) customElement._beginPatch();
				patchElement(n1, n2, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			} finally {
				if (customElement) customElement._endPatch();
			}
		}
	};
	const mountElement = (vnode, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		let el;
		let vnodeHook;
		const { props, shapeFlag, transition, dirs } = vnode;
		el = vnode.el = hostCreateElement(vnode.type, namespace, props && props.is, props);
		if (shapeFlag & 8) hostSetElementText(el, vnode.children);
		else if (shapeFlag & 16) mountChildren(vnode.children, el, null, parentComponent, parentSuspense, resolveChildrenNamespace(vnode, namespace), slotScopeIds, optimized);
		if (dirs) invokeDirectiveHook(vnode, null, parentComponent, "created");
		setScopeId(el, vnode, vnode.scopeId, slotScopeIds, parentComponent);
		if (props) {
			for (const key in props) if (key !== "value" && !isReservedProp(key)) hostPatchProp(el, key, null, props[key], namespace, parentComponent);
			/**
			* Special case for setting value on DOM elements:
			* - it can be order-sensitive (e.g. should be set *after* min/max, #2325, #4024)
			* - it needs to be forced (#1471)
			* #2353 proposes adding another renderer option to configure this, but
			* the properties affects are so finite it is worth special casing it
			* here to reduce the complexity. (Special casing it also should not
			* affect non-DOM renderers)
			*/
			if ("value" in props) hostPatchProp(el, "value", null, props.value, namespace);
			if (vnodeHook = props.onVnodeBeforeMount) invokeVNodeHook(vnodeHook, parentComponent, vnode);
		}
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) {
			def(el, "__vnode", vnode, true);
			def(el, "__vueParentComponent", parentComponent, true);
		}
		if (dirs) invokeDirectiveHook(vnode, null, parentComponent, "beforeMount");
		if (transition) {
			if (!needTransition(parentSuspense, transition) && !transition.persisted) el[deferredEnterKey] = true;
			performTransitionEnter(el, transition, () => hostInsert(el, container, anchor), parentSuspense);
		} else hostInsert(el, container, anchor);
		if ((vnodeHook = props && props.onVnodeMounted) || dirs) {
			const isHmr = !!(process.env.NODE_ENV !== "production") && isHmrUpdating;
			queuePostRenderEffect(() => {
				let prev;
				if (!!(process.env.NODE_ENV !== "production")) prev = setHmrUpdating(isHmr);
				try {
					vnodeHook && invokeVNodeHook(vnodeHook, parentComponent, vnode);
					dirs && invokeDirectiveHook(vnode, null, parentComponent, "mounted");
				} finally {
					if (!!(process.env.NODE_ENV !== "production")) setHmrUpdating(prev);
				}
			}, void 0, parentSuspense);
		}
	};
	const setScopeId = (el, vnode, scopeId, slotScopeIds, parentComponent) => {
		if (scopeId) hostSetScopeId(el, scopeId);
		if (slotScopeIds) for (let i = 0; i < slotScopeIds.length; i++) hostSetScopeId(el, slotScopeIds[i]);
		const inheritedScopeIds = getInheritedScopeIds(vnode, parentComponent);
		for (let i = 0; i < inheritedScopeIds.length; i++) hostSetScopeId(el, inheritedScopeIds[i]);
	};
	const mountChildren = (children, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, start = 0) => {
		for (let i = start; i < children.length; i++) {
			const child = children[i] = optimized ? cloneIfMounted(children[i]) : normalizeVNode(children[i]);
			patch(null, child, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		}
	};
	const patchElement = (n1, n2, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		const el = n2.el = n1.el;
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) el.__vnode = n2;
		let { patchFlag, dynamicChildren, dirs } = n2;
		patchFlag |= n1.patchFlag & 16;
		const oldProps = n1.props || EMPTY_OBJ;
		const newProps = n2.props || EMPTY_OBJ;
		let vnodeHook;
		parentComponent && toggleRecurse(parentComponent, false);
		if (vnodeHook = newProps.onVnodeBeforeUpdate) invokeVNodeHook(vnodeHook, parentComponent, n2, n1);
		if (isVaporInteropEnabled && n2.ibu) n2.ibu();
		if (dirs) invokeDirectiveHook(n2, n1, parentComponent, "beforeUpdate");
		parentComponent && toggleRecurse(parentComponent, true);
		if (!!(process.env.NODE_ENV !== "production") && isHmrUpdating || dynamicChildren && (!n1.dynamicChildren || n1.dynamicChildren.length !== dynamicChildren.length)) {
			patchFlag = 0;
			optimized = false;
			dynamicChildren = null;
		}
		if (oldProps.innerHTML && newProps.innerHTML == null || oldProps.textContent && newProps.textContent == null) hostSetElementText(el, "");
		if (dynamicChildren) {
			patchBlockChildren(n1.dynamicChildren, dynamicChildren, el, parentComponent, parentSuspense, resolveChildrenNamespace(n2, namespace), slotScopeIds);
			if (!!(process.env.NODE_ENV !== "production")) traverseStaticChildren(n1, n2);
		} else if (!optimized) patchChildren(n1, n2, el, null, parentComponent, parentSuspense, resolveChildrenNamespace(n2, namespace), slotScopeIds, false);
		if (patchFlag > 0) {
			if (patchFlag & 16) patchProps(el, oldProps, newProps, parentComponent, namespace);
			else {
				if (patchFlag & 2) {
					if (oldProps.class !== newProps.class) hostPatchProp(el, "class", null, newProps.class, namespace);
				}
				if (patchFlag & 4) hostPatchProp(el, "style", oldProps.style, newProps.style, namespace);
				if (patchFlag & 8) {
					const propsToUpdate = n2.dynamicProps;
					for (let i = 0; i < propsToUpdate.length; i++) {
						const key = propsToUpdate[i];
						const prev = oldProps[key];
						const next = newProps[key];
						if (next !== prev || key === "value") hostPatchProp(el, key, prev, next, namespace, parentComponent);
					}
				}
			}
			if (patchFlag & 1) {
				if (n1.children !== n2.children) hostSetElementText(el, n2.children);
			}
		} else if (!optimized && dynamicChildren == null) patchProps(el, oldProps, newProps, parentComponent, namespace);
		if ((vnodeHook = newProps.onVnodeUpdated) || dirs || isVaporInteropEnabled && n2.iu) queuePostRenderEffect(() => {
			vnodeHook && invokeVNodeHook(vnodeHook, parentComponent, n2, n1);
			isVaporInteropEnabled && n2.iu && n2.iu();
			dirs && invokeDirectiveHook(n2, n1, parentComponent, "updated");
		}, void 0, parentSuspense);
	};
	const patchBlockChildren = (oldChildren, newChildren, fallbackContainer, parentComponent, parentSuspense, namespace, slotScopeIds) => {
		for (let i = 0; i < newChildren.length; i++) {
			const oldVNode = oldChildren[i];
			const newVNode = newChildren[i];
			const oldEl = oldVNode.el || resolveAsyncComponentPlaceholder(oldVNode);
			const container = oldEl && (oldVNode.type === Fragment || !isSameVNodeType(oldVNode, newVNode) || oldVNode.shapeFlag & 198) ? hostParentNode(oldEl) : fallbackContainer;
			patch(oldVNode, newVNode, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, true);
		}
	};
	const patchProps = (el, oldProps, newProps, parentComponent, namespace) => {
		if (oldProps !== newProps) {
			if (oldProps !== EMPTY_OBJ) {
				for (const key in oldProps) if (!isReservedProp(key) && !(key in newProps)) hostPatchProp(el, key, oldProps[key], null, namespace, parentComponent);
			}
			for (const key in newProps) {
				if (isReservedProp(key)) continue;
				const next = newProps[key];
				const prev = oldProps[key];
				if (next !== prev && key !== "value") hostPatchProp(el, key, prev, next, namespace, parentComponent);
			}
			if ("value" in newProps) hostPatchProp(el, "value", oldProps.value, newProps.value, namespace);
		}
	};
	const processFragment = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		const fragmentStartAnchor = n2.el = n1 ? n1.el : hostCreateText("");
		const fragmentEndAnchor = n2.anchor = n1 ? n1.anchor : hostCreateText("");
		let { patchFlag, dynamicChildren, slotScopeIds: fragmentSlotScopeIds } = n2;
		if (!!(process.env.NODE_ENV !== "production") && (isHmrUpdating || patchFlag & 2048)) {
			patchFlag = 0;
			optimized = false;
			dynamicChildren = null;
		}
		if (fragmentSlotScopeIds) slotScopeIds = slotScopeIds ? slotScopeIds.concat(fragmentSlotScopeIds) : fragmentSlotScopeIds;
		if (n1 == null) {
			hostInsert(fragmentStartAnchor, container, anchor);
			hostInsert(fragmentEndAnchor, container, anchor);
			mountChildren(n2.children || [], container, fragmentEndAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		} else if (patchFlag > 0 && patchFlag & 64 && dynamicChildren && n1.dynamicChildren && n1.dynamicChildren.length === dynamicChildren.length) {
			patchBlockChildren(n1.dynamicChildren, dynamicChildren, container, parentComponent, parentSuspense, namespace, slotScopeIds);
			if (!!(process.env.NODE_ENV !== "production")) traverseStaticChildren(n1, n2);
			else if (n2.key != null || parentComponent && n2 === parentComponent.subTree) traverseStaticChildren(n1, n2, true);
		} else patchChildren(n1, n2, container, fragmentEndAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
	};
	const processComponent = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		n2.slotScopeIds = slotScopeIds;
		if ((isVaporInteropEnabled || !!(process.env.NODE_ENV !== "production")) && n2.type.__vapor) {
			if (n1 == null) {
				if (n2.shapeFlag & 512) getVaporInterface(parentComponent, n2).activate(n2, container, anchor, parentComponent, parentSuspense);
				else getVaporInterface(parentComponent, n2).mount(n2, container, anchor, parentComponent, parentSuspense);
			} else getVaporInterface(parentComponent, n2).update(n1, n2, shouldUpdateComponent(n1, n2, optimized));
		} else if (n1 == null) {
			if (n2.shapeFlag & 512) parentComponent.ctx.activate(n2, container, anchor, namespace, optimized);
			else mountComponent(n2, container, anchor, parentComponent, parentSuspense, namespace, optimized);
		} else updateComponent(n1, n2, optimized);
	};
	const mountComponent = (initialVNode, container, anchor, parentComponent, parentSuspense, namespace, optimized) => {
		const instance = initialVNode.component = createComponentInstance(initialVNode, parentComponent, parentSuspense);
		if (!!(process.env.NODE_ENV !== "production") && instance.type.__hmrId) registerHMR(instance);
		if (!!(process.env.NODE_ENV !== "production")) {
			pushWarningContext(initialVNode);
			startMeasure(instance, `mount`);
		}
		if (isKeepAlive(initialVNode)) instance.ctx.renderer = internals;
		if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `init`);
		setupComponent$1(instance, false, optimized);
		if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `init`);
		if (!!(process.env.NODE_ENV !== "production") && isHmrUpdating) initialVNode.el = null;
		if (instance.asyncDep) {
			if (parentSuspense) {
				const hydratedEl = instance.vnode.el;
				parentSuspense.registerDep(instance, (setupResult) => {
					const { vnode } = instance;
					if (!!(process.env.NODE_ENV !== "production")) pushWarningContext(vnode);
					handleSetupResult$1(instance, setupResult, false);
					if (hydratedEl) vnode.el = hydratedEl;
					const placeholder = !hydratedEl && instance.subTree.el;
					setupRenderEffect(instance, vnode, hostParentNode(hydratedEl || instance.subTree.el), hydratedEl ? null : getNextHostNode(instance.subTree), parentSuspense, namespace, optimized);
					if (placeholder) {
						vnode.placeholder = null;
						hostRemove(placeholder);
					}
					updateHOCHostEl(instance, vnode.el);
					if (!!(process.env.NODE_ENV !== "production")) popWarningContext();
				});
			}
			if (!initialVNode.el) {
				const placeholder = instance.subTree = createVNode(Comment$1);
				processCommentNode(null, placeholder, container, anchor);
				initialVNode.placeholder = placeholder.el;
			}
		} else setupRenderEffect(instance, initialVNode, container, anchor, parentSuspense, namespace, optimized);
		if (!!(process.env.NODE_ENV !== "production")) {
			popWarningContext();
			endMeasure(instance, `mount`);
		}
	};
	const updateComponent = (n1, n2, optimized) => {
		const instance = n2.component = n1.component;
		if (shouldUpdateComponent(n1, n2, optimized)) {
			if (instance.asyncDep && !instance.asyncResolved) {
				if (!!(process.env.NODE_ENV !== "production")) pushWarningContext(n2);
				n2.el = n1.el;
				n2.placeholder = n1.placeholder;
				updateComponentPreRender(instance, n2, optimized);
				if (!!(process.env.NODE_ENV !== "production")) popWarningContext();
				return;
			} else {
				instance.next = n2;
				instance.effect.run();
			}
		} else {
			n2.el = n1.el;
			n2.placeholder = n1.placeholder;
			instance.vnode = n2;
		}
	};
	class SetupRenderEffect extends ReactiveEffect {
		constructor(instance, initialVNode, container, anchor, parentSuspense, namespace, optimized) {
			const prevScope = setCurrentScope(instance.scope);
			super();
			this.instance = instance;
			this.initialVNode = initialVNode;
			this.container = container;
			this.anchor = anchor;
			this.parentSuspense = parentSuspense;
			this.namespace = namespace;
			this.optimized = optimized;
			setCurrentScope(prevScope);
			this.job = instance.job = () => {
				if (this.dirty) this.run();
			};
			this.job.i = instance;
			if (!!(process.env.NODE_ENV !== "production")) {
				this.onTrack = instance.rtc ? (e) => invokeArrayFns(instance.rtc, e) : void 0;
				this.onTrigger = instance.rtg ? (e) => invokeArrayFns(instance.rtg, e) : void 0;
			}
		}
		notify() {
			if (!(this.flags & 256)) {
				const job = this.job;
				queueJob(job, job.i.uid);
			}
		}
		fn() {
			const { instance, initialVNode, container, anchor, parentSuspense, namespace, optimized } = this;
			if (!instance.isMounted) {
				let vnodeHook;
				const { el, props } = initialVNode;
				const { bm, parent, root, type } = instance;
				const isAsyncWrapperVNode = isAsyncWrapper(initialVNode);
				toggleRecurse(instance, false);
				if (bm) invokeArrayFns(bm);
				if (!isAsyncWrapperVNode && (vnodeHook = props && props.onVnodeBeforeMount)) invokeVNodeHook(vnodeHook, parent, initialVNode);
				toggleRecurse(instance, true);
				if (el && hydrateNode) {
					const hydrateSubTree = () => {
						if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `render`);
						instance.subTree = renderComponentRoot(instance);
						if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `render`);
						if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `hydrate`);
						hydrateNode(el, instance.subTree, instance, parentSuspense, null);
						if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `hydrate`);
					};
					if (isAsyncWrapperVNode && type.__asyncHydrate) type.__asyncHydrate(el, instance, hydrateSubTree);
					else hydrateSubTree();
				} else {
					if (root.ce && root.ce._hasShadowRoot()) root.ce._injectChildStyle(type, instance.parent ? instance.parent.type : void 0);
					if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `render`);
					const subTree = instance.subTree = renderComponentRoot(instance);
					if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `render`);
					if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `patch`);
					patch(null, subTree, container, anchor, instance, parentSuspense, namespace);
					if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `patch`);
					initialVNode.el = subTree.el;
				}
				if (instance.m) queuePostRenderEffect(instance.m, void 0, parentSuspense);
				if (!isAsyncWrapperVNode && (vnodeHook = props && props.onVnodeMounted)) {
					const scopedInitialVNode = initialVNode;
					queuePostRenderEffect(() => invokeVNodeHook(vnodeHook, parent, scopedInitialVNode), void 0, parentSuspense);
				}
				if (initialVNode.shapeFlag & 256 || parent && isAsyncWrapper(parent) && (isVaporInteropEnabled && parent.vapor ? parent.shapeFlag : parent.vnode.shapeFlag) & 256) {
					instance.ba && invokeKeepAliveHooks(instance.ba);
					instance.a && queuePostRenderEffect(instance.a, void 0, parentSuspense);
				}
				instance.isMounted = true;
				if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentAdded(instance);
				this.initialVNode = this.container = this.anchor = null;
			} else {
				let { next, bu, u, parent, vnode } = instance;
				{
					const unresolvedAsyncRoot = locateUnresolvedAsyncRoot(instance);
					if (unresolvedAsyncRoot) {
						if (next) {
							next.el = vnode.el;
							updateComponentPreRender(instance, next, optimized);
						}
						unresolvedAsyncRoot.asyncDep.then(() => {
							const retry = () => {
								if (instance.effect.flags & 1024) return;
								if (parentSuspense && parentSuspense.pendingBranch) queuePostRenderEffect(retry, void 0, parentSuspense);
								else instance.update();
							};
							retry.flags = 24;
							queuePostRenderEffect(retry, void 0, parentSuspense);
						});
						return;
					}
				}
				let originNext = next;
				let vnodeHook;
				if (!!(process.env.NODE_ENV !== "production")) pushWarningContext(next || instance.vnode);
				toggleRecurse(instance, false);
				if (next) {
					next.el = vnode.el;
					updateComponentPreRender(instance, next, optimized);
				} else next = vnode;
				if (bu) invokeArrayFns(bu);
				if (vnodeHook = next.props && next.props.onVnodeBeforeUpdate) invokeVNodeHook(vnodeHook, parent, next, vnode);
				if (isVaporInteropEnabled && next.ibu) next.ibu();
				toggleRecurse(instance, true);
				if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `render`);
				const nextTree = renderComponentRoot(instance);
				if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `render`);
				const prevTree = instance.subTree;
				instance.subTree = nextTree;
				if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `patch`);
				patch(prevTree, nextTree, hostParentNode(prevTree.el || resolveAsyncComponentPlaceholder(prevTree)), getNextHostNode(prevTree), instance, parentSuspense, namespace);
				if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `patch`);
				next.el = nextTree.el;
				if (originNext === null) updateHOCHostEl(instance, nextTree.el);
				if (u) queuePostRenderEffect(u, void 0, parentSuspense);
				if ((vnodeHook = next.props && next.props.onVnodeUpdated) || isVaporInteropEnabled && next.iu) queuePostRenderEffect(() => {
					vnodeHook && invokeVNodeHook(vnodeHook, parent, next, vnode);
					isVaporInteropEnabled && next.iu && next.iu();
				}, void 0, parentSuspense);
				if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentUpdated(instance);
				if (!!(process.env.NODE_ENV !== "production")) popWarningContext();
			}
		}
	}
	const setupRenderEffect = (instance, initialVNode, container, anchor, parentSuspense, namespace, optimized) => {
		const effect = instance.effect = new SetupRenderEffect(instance, initialVNode, container, anchor, parentSuspense, namespace, optimized);
		instance.update = effect.run.bind(effect);
		toggleRecurse(instance, true);
		effect.run();
	};
	const updateComponentPreRender = (instance, nextVNode, optimized) => {
		nextVNode.component = instance;
		const prevProps = instance.vnode.props;
		instance.vnode = nextVNode;
		instance.next = null;
		updateProps$1(instance, nextVNode.props, prevProps, optimized);
		updateSlots(instance, nextVNode.children, optimized);
		const prevSub = setActiveSub();
		flushPreFlushCbs(instance);
		setActiveSub(prevSub);
	};
	const patchChildren = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized = false) => {
		const c1 = n1 && n1.children;
		const prevShapeFlag = n1 ? n1.shapeFlag : 0;
		const c2 = n2.children;
		const { patchFlag, shapeFlag } = n2;
		if (patchFlag > 0) {
			if (patchFlag & 128) {
				patchKeyedChildren(c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				return;
			} else if (patchFlag & 256) {
				patchUnkeyedChildren(c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				return;
			}
		}
		if (shapeFlag & 8) {
			if (prevShapeFlag & 16) unmountChildren(c1, parentComponent, parentSuspense);
			if (c2 !== c1) hostSetElementText(container, c2);
		} else if (prevShapeFlag & 16) {
			if (shapeFlag & 16) patchKeyedChildren(c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else unmountChildren(c1, parentComponent, parentSuspense, true);
		} else {
			if (prevShapeFlag & 8) hostSetElementText(container, "");
			if (shapeFlag & 16) mountChildren(c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		}
	};
	const patchUnkeyedChildren = (c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		c1 = c1 || EMPTY_ARR;
		c2 = c2 || EMPTY_ARR;
		const oldLength = c1.length;
		const newLength = c2.length;
		const commonLength = Math.min(oldLength, newLength);
		let i = 0;
		for (; i < commonLength; i++) {
			const nextChild = c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]);
			patch(c1[i], nextChild, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		}
		if (oldLength > newLength) unmountChildren(c1, parentComponent, parentSuspense, true, false, commonLength);
		else mountChildren(c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, commonLength);
	};
	const patchKeyedChildren = (c1, c2, container, parentAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		let i = 0;
		const l2 = c2.length;
		let e1 = c1.length - 1;
		let e2 = l2 - 1;
		while (i <= e1 && i <= e2) {
			const n1 = c1[i];
			const n2 = c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]);
			if (isSameVNodeType(n1, n2)) patch(n1, n2, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else break;
			i++;
		}
		while (i <= e1 && i <= e2) {
			const n1 = c1[e1];
			const n2 = c2[e2] = optimized ? cloneIfMounted(c2[e2]) : normalizeVNode(c2[e2]);
			if (isSameVNodeType(n1, n2)) patch(n1, n2, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else break;
			e1--;
			e2--;
		}
		if (i > e1) {
			if (i <= e2) {
				const nextPos = e2 + 1;
				const anchor = nextPos < l2 ? c2[nextPos].el : parentAnchor;
				while (i <= e2) {
					patch(null, c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]), container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
					i++;
				}
			}
		} else if (i > e2) while (i <= e1) {
			unmount(c1[i], parentComponent, parentSuspense, true);
			i++;
		}
		else {
			const s1 = i;
			const s2 = i;
			const keyToNewIndexMap = /* @__PURE__ */ new Map();
			for (i = s2; i <= e2; i++) {
				const nextChild = c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]);
				if (nextChild.key != null) {
					if (!!(process.env.NODE_ENV !== "production") && keyToNewIndexMap.has(nextChild.key)) warn$1(`Duplicate keys found during update:`, JSON.stringify(nextChild.key), `Make sure keys are unique.`);
					keyToNewIndexMap.set(nextChild.key, i);
				}
			}
			let j;
			let patched = 0;
			const toBePatched = e2 - s2 + 1;
			let moved = false;
			let maxNewIndexSoFar = 0;
			const newIndexToOldIndexMap = new Array(toBePatched);
			for (i = 0; i < toBePatched; i++) newIndexToOldIndexMap[i] = 0;
			for (i = s1; i <= e1; i++) {
				const prevChild = c1[i];
				if (patched >= toBePatched) {
					unmount(prevChild, parentComponent, parentSuspense, true);
					continue;
				}
				let newIndex;
				if (prevChild.key != null) newIndex = keyToNewIndexMap.get(prevChild.key);
				else for (j = s2; j <= e2; j++) if (newIndexToOldIndexMap[j - s2] === 0 && isSameVNodeType(prevChild, c2[j])) {
					newIndex = j;
					break;
				}
				if (newIndex === void 0) unmount(prevChild, parentComponent, parentSuspense, true);
				else {
					newIndexToOldIndexMap[newIndex - s2] = i + 1;
					if (newIndex >= maxNewIndexSoFar) maxNewIndexSoFar = newIndex;
					else moved = true;
					patch(prevChild, c2[newIndex], container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
					patched++;
				}
			}
			const increasingNewIndexSequence = moved ? getSequence(newIndexToOldIndexMap) : EMPTY_ARR;
			j = increasingNewIndexSequence.length - 1;
			for (i = toBePatched - 1; i >= 0; i--) {
				const nextIndex = s2 + i;
				const nextChild = c2[nextIndex];
				const anchorVNode = c2[nextIndex + 1];
				const anchor = nextIndex + 1 < l2 ? anchorVNode.el || resolveAsyncComponentPlaceholder(anchorVNode) : parentAnchor;
				if (newIndexToOldIndexMap[i] === 0) patch(null, nextChild, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				else if (moved) {
					if (j < 0 || i !== increasingNewIndexSequence[j]) move(nextChild, container, anchor, 2, parentComponent);
					else j--;
				}
			}
		}
	};
	const move = (vnode, container, anchor, moveType, parentComponent, parentSuspense = null) => {
		const { el, type, transition, children, shapeFlag } = vnode;
		if (isVaporInteropEnabled && (isVaporComponent$1(type) || type === VaporSlot)) {
			getVaporInterface(parentComponent, vnode).move(vnode, container, anchor, moveType, parentSuspense);
			return;
		}
		if (shapeFlag & 6) {
			move(vnode.component.subTree, container, anchor, moveType, parentComponent);
			return;
		}
		if (shapeFlag & 128) {
			vnode.suspense.move(container, anchor, moveType);
			return;
		}
		if (shapeFlag & 64) {
			type.move(vnode, container, anchor, internals, parentComponent);
			return;
		}
		if (type === Fragment) {
			hostInsert(el, container, anchor);
			for (let i = 0; i < children.length; i++) move(children[i], container, anchor, moveType, parentComponent);
			hostInsert(vnode.anchor, container, anchor);
			return;
		}
		if (type === Static) {
			moveStaticNode(vnode, container, anchor);
			return;
		}
		if (moveType !== 2 && shapeFlag & 1 && transition) {
			if (moveType === 0) performTransitionEnter(el, transition, () => hostInsert(el, container, anchor), parentSuspense, true);
			else performTransitionLeave(el, transition, () => {
				if (vnode.ctx.isUnmounted) hostRemove(el);
				else hostInsert(el, container, anchor);
			}, true, true);
		} else hostInsert(el, container, anchor);
	};
	const unmount = (vnode, parentComponent, parentSuspense, doRemove = false, optimized = false) => {
		const { type, props, ref, children, dynamicChildren, shapeFlag, patchFlag, dirs, cacheIndex, memo } = vnode;
		if (patchFlag === -2 || dynamicChildren && dynamicChildren.hasOnce) optimized = false;
		if (ref != null) {
			const prevSub = setActiveSub();
			setRef(ref, null, parentSuspense, vnode, true);
			setActiveSub(prevSub);
		}
		if (cacheIndex != null && (!vnode.ctx || vnode.ctx === parentComponent)) parentComponent.renderCache[cacheIndex] = void 0;
		if (shapeFlag & 256) {
			if (parentComponent.ctx.deactivate(vnode)) return;
		}
		if (isVaporInteropEnabled && shapeFlag & 6 && isVaporComponent$1(type)) {
			getVaporInterface(parentComponent, vnode).unmount(vnode, doRemove, parentSuspense);
			return;
		}
		const shouldInvokeDirs = shapeFlag & 1 && dirs;
		const shouldInvokeVnodeHook = !isAsyncWrapper(vnode);
		let vnodeHook;
		if (shouldInvokeVnodeHook && (vnodeHook = props && props.onVnodeBeforeUnmount)) invokeVNodeHook(vnodeHook, parentComponent, vnode);
		if (shapeFlag & 6) unmountComponent(vnode.component, parentSuspense, doRemove);
		else {
			if (shapeFlag & 128) {
				vnode.suspense.unmount(parentSuspense, doRemove);
				return;
			}
			if (shouldInvokeDirs) invokeDirectiveHook(vnode, null, parentComponent, "beforeUnmount");
			if (shapeFlag & 64) vnode.type.remove(vnode, parentComponent, parentSuspense, internals, doRemove);
			else if (dynamicChildren && !dynamicChildren.hasOnce && (type !== Fragment || patchFlag > 0 && patchFlag & 64)) unmountChildren(dynamicChildren, parentComponent, parentSuspense, false, true);
			else if (type === Fragment && patchFlag & 384 || !optimized && shapeFlag & 16) unmountChildren(children, parentComponent, parentSuspense);
			if (isVaporInteropEnabled && type === VaporSlot) {
				getVaporInterface(parentComponent, vnode).unmount(vnode, doRemove, parentSuspense);
				return;
			}
			if (doRemove) remove(vnode);
		}
		const shouldInvalidateMemo = memo != null && cacheIndex == null;
		if (shouldInvokeVnodeHook && (vnodeHook = props && props.onVnodeUnmounted) || shouldInvokeDirs || shouldInvalidateMemo) queuePostRenderEffect(() => {
			vnodeHook && invokeVNodeHook(vnodeHook, parentComponent, vnode);
			shouldInvokeDirs && invokeDirectiveHook(vnode, null, parentComponent, "unmounted");
			if (shouldInvalidateMemo) vnode.el = null;
		}, void 0, parentSuspense);
	};
	const remove = (vnode) => {
		const { type, el, anchor, transition } = vnode;
		const isFragment = type === Fragment;
		if (isFragment && !transition) {
			removeFragment(el, anchor);
			return;
		}
		if (type === Static) {
			removeStaticNode(vnode);
			if (transition && !transition.persisted && transition.afterLeave) transition.afterLeave();
			return;
		}
		const leavingNode = isFragment ? getTransitionRoot(vnode) : vnode;
		const performRemove = () => {
			if (isFragment) {
				if (hostParentNode(el)) removeFragment(el, anchor);
			} else hostRemove(el);
		};
		if (transition) {
			let leavingEl = leavingNode && leavingNode.el;
			let isElement = !!(leavingNode && leavingNode.shapeFlag & 1);
			if (isVaporInteropEnabled && isFragment && leavingNode && isVaporComponent$1(leavingNode.type)) {
				leavingEl = getVaporInterface(leavingNode.component, leavingNode).getTransitionElement(leavingNode);
				isElement = !!leavingEl;
			}
			performTransitionLeave(leavingEl || el, transition, performRemove, isElement);
		} else performRemove();
	};
	const removeFragment = (cur, end) => {
		let next;
		while (cur !== end) {
			next = hostNextSibling(cur);
			hostRemove(cur);
			cur = next;
		}
		hostRemove(end);
	};
	const unmountComponent = (instance, parentSuspense, doRemove) => {
		if (!!(process.env.NODE_ENV !== "production") && instance.type.__hmrId) unregisterHMR(instance);
		const { bum, scope, effect, subTree, um, m, a } = instance;
		invalidateMount(m);
		invalidateMount(a);
		if (bum) invokeArrayFns(bum);
		scope.stop();
		if (effect) {
			effect.stop();
			unmount(subTree, instance, parentSuspense, doRemove);
		} else if (subTree) {
			subTree.transition = instance.vnode.transition;
			unmount(subTree, instance, parentSuspense, doRemove);
		}
		if (um) queuePostRenderEffect(um, void 0, parentSuspense);
		const markUnmounted = () => instance.isUnmounted = true;
		markUnmounted.flags = 8;
		queuePostRenderEffect(markUnmounted, void 0, parentSuspense);
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentRemoved(instance);
	};
	const unmountChildren = (children, parentComponent, parentSuspense, doRemove = false, optimized = false, start = 0) => {
		for (let i = start; i < children.length; i++) unmount(children[i], parentComponent, parentSuspense, doRemove, optimized);
	};
	const getNextHostNode = (vnode) => {
		if (vnode.shapeFlag & 6) {
			if (isVaporInteropEnabled && isVaporComponent$1(vnode.type)) return hostNextSibling(vnode.anchor);
			return getNextHostNode(vnode.component.subTree);
		}
		if (vnode.shapeFlag & 128) return vnode.suspense.next();
		const el = hostNextSibling(vnode.anchor || vnode.el);
		const teleportEnd = el && el[TeleportEndKey];
		return teleportEnd ? hostNextSibling(teleportEnd) : el;
	};
	const render = (vnode, container, namespace) => {
		flushOnAppMount(() => {
			if (vnode == null) {
				if (container._vnode) unmount(container._vnode, null, null, true);
			} else patch(container._vnode || null, vnode, container, null, null, null, namespace);
			container._vnode = vnode;
		}, vnode && container._vnode ? void 0 : vnode && vnode.component ? vnode.component.uid : getNextUid());
	};
	const internals = {
		p: patch,
		um: unmount,
		m: move,
		r: remove,
		mt: mountComponent,
		umt: unmountComponent,
		mc: mountChildren,
		pc: patchChildren,
		pbc: patchBlockChildren,
		n: getNextHostNode,
		o: options
	};
	let hydrate;
	let hydrateNode;
	if (createHydrationFns) [hydrate, hydrateNode] = createHydrationFns(internals);
	const mountApp = (app, container, isHydrate, namespace) => {
		const vnode = app._ceVNode || createVNode(app._component, app._props);
		vnode.appContext = app._context;
		if (namespace === true) namespace = "svg";
		else if (namespace === false) namespace = void 0;
		if (!!(process.env.NODE_ENV !== "production")) app._context.reload = () => {
			const cloned = cloneVNode(vnode);
			cloned.el = null;
			render(cloned, container, namespace);
		};
		if (isHydrate && hydrate) hydrate(vnode, container);
		else render(vnode, container, namespace);
		return vnode.component;
	};
	const unmountApp = (app) => {
		render(null, app._container);
	};
	return {
		render,
		hydrate,
		hydrateNode,
		internals,
		createApp: createAppAPI(mountApp, unmountApp, getComponentPublicInstance, render)
	};
}
function resolveChildrenNamespace({ type, props }, currentNamespace) {
	return currentNamespace === "svg" && type === "foreignObject" || currentNamespace === "mathml" && type === "annotation-xml" && props && props.encoding && props.encoding.includes("html") ? void 0 : currentNamespace;
}
function toggleRecurse({ effect, job, vapor }, allowed) {
	if (!isVaporInteropEnabled || !vapor) {
		if (allowed) {
			effect.flags |= 128;
			job.flags |= 2;
		} else {
			effect.flags &= -129;
			job.flags &= -3;
		}
	}
}
function needTransition(parentSuspense, transition) {
	return (!parentSuspense || parentSuspense && !parentSuspense.pendingBranch) && transition && !transition.persisted;
}
/**
* #1156
* When a component is HMR-enabled, we need to make sure that all static nodes
* inside a block also inherit the DOM element from the previous tree so that
* HMR updates (which are full updates) can retrieve the element for patching.
*
* #2080
* Inside keyed `template` fragment static children, if a fragment is moved,
* the children will always be moved. Therefore, in order to ensure correct move
* position, el should be inherited from previous nodes.
*/
function traverseStaticChildren(n1, n2, shallow = false) {
	const ch1 = n1.children;
	const ch2 = n2.children;
	if (isArray(ch1) && isArray(ch2)) for (let i = 0; i < ch1.length; i++) {
		const c1 = ch1[i];
		let c2 = ch2[i];
		if (c2.shapeFlag & 1 && !c2.dynamicChildren) {
			if (c2.patchFlag <= 0 || c2.patchFlag === 32) {
				c2 = ch2[i] = cloneIfMounted(ch2[i]);
				c2.el = c1.el;
			}
			if (!shallow && c2.patchFlag !== -2) traverseStaticChildren(c1, c2);
		}
		if (c2.type === Text$1) {
			if (c2.patchFlag === -1) c2 = ch2[i] = cloneIfMounted(c2);
			c2.el = c1.el;
		}
		if (c2.type === Static) {
			c2 = ch2[i] = cloneIfMounted(c2);
			c2.el = c1.el;
			c2.anchor = c1.anchor;
		}
		if (c2.type === Comment$1 && !c2.el) c2.el = c1.el;
		if (!!(process.env.NODE_ENV !== "production")) c2.el && (c2.el.__vnode = c2);
	}
}
function locateUnresolvedAsyncRoot(instance) {
	const subComponent = instance.subTree && instance.subTree.component;
	if (subComponent) {
		if (subComponent.asyncDep && !subComponent.asyncResolved) return subComponent;
		else return locateUnresolvedAsyncRoot(subComponent);
	}
}
function invalidateMount(hooks) {
	if (hooks) for (let i = 0; i < hooks.length; i++) hooks[i].flags |= 4;
}
function performTransitionEnter(el, transition, insert, parentSuspense, force = false) {
	if (force && transition.persisted && !el[leaveCbKey]) {
		insert();
		return;
	}
	if (force || needTransition(parentSuspense, transition)) {
		transition.beforeEnter(el);
		insert();
		queuePostRenderEffect(() => transition.enter(el), void 0, parentSuspense);
	} else insert();
}
function performTransitionLeave(el, transition, remove, isElement = true, force = false) {
	const performRemove = () => {
		remove();
		if (transition && (force || !transition.persisted) && transition.afterLeave) transition.afterLeave();
	};
	if (force || isElement && transition && !transition.persisted) {
		const { leave, delayLeave } = transition;
		const performLeave = () => {
			const wasLeaving = el._isLeaving || !!el[leaveCbKey];
			if (el._isLeaving && force) el[leaveCbKey](true);
			if (force && transition.persisted && !wasLeaving) remove();
			else leave(el, performRemove);
		};
		if (delayLeave) delayLeave(el, performRemove, performLeave);
		else performLeave();
	} else performRemove();
}
function getVaporInterface(instance, vnode) {
	const ctx = instance ? instance.appContext : vnode.appContext;
	const res = ctx && ctx.vapor;
	if (!!(process.env.NODE_ENV !== "production") && !res) warn$1("Vapor component found in vdom tree but vapor-in-vdom interop was not installed. Make sure to install it:\n```\nimport { vaporInteropPlugin } from 'vue'\napp.use(vaporInteropPlugin)\n```");
	return res;
}
function isVaporComponent$1(type) {
	if (!!(process.env.NODE_ENV !== "production") && isHmrUpdating && hmrDirtyComponentsMode.has(type)) return hmrDirtyComponentsMode.get(type);
	return type.__vapor;
}
/**
* shared between vdom and vapor
*/
function getInheritedScopeIds(vnode, parentComponent, includeVaporRootIds = true) {
	const inheritedScopeIds = [];
	let currentParent = parentComponent;
	let currentVNode = vnode;
	while (currentParent) {
		let subTree = currentParent.subTree;
		if (!subTree) break;
		if (!!(process.env.NODE_ENV !== "production") && subTree.patchFlag > 0 && subTree.patchFlag & 2048) subTree = filterSingleRoot(subTree.children) || subTree;
		if (currentVNode === subTree || isSuspense(subTree.type) && (subTree.ssContent === currentVNode || subTree.ssFallback === currentVNode)) {
			const parentVNode = currentParent.vnode;
			if (parentVNode.scopeId) inheritedScopeIds.push(parentVNode.scopeId);
			if (parentVNode.slotScopeIds) inheritedScopeIds.push(...parentVNode.slotScopeIds);
			currentVNode = parentVNode;
			currentParent = currentParent.parent;
		} else break;
	}
	const vaporScopeIds = isVaporInteropEnabled && includeVaporRootIds && currentVNode.vaporScopeIds;
	if (vaporScopeIds) inheritedScopeIds.push(...vaporScopeIds);
	return inheritedScopeIds;
}
function resolveAsyncComponentPlaceholder(anchorVnode) {
	if (anchorVnode.placeholder) return anchorVnode.placeholder;
	const instance = anchorVnode.component;
	if (instance && instance.subTree) return resolveAsyncComponentPlaceholder(instance.subTree);
	const suspense = anchorVnode.suspense;
	if (suspense && suspense.activeBranch) return resolveAsyncComponentPlaceholder(suspense.activeBranch);
	return null;
}
// packages/runtime-core/src/components/Suspense.ts
const isSuspense = (type) => type.__isSuspense;
let isSuspenseEnabled = false;
let queuePostRenderEffect = queuePostFlushCb;
function withSuspenseEnabled(value) {
	isSuspenseEnabled = true;
	queuePostRenderEffect = queueEffectWithSuspense;
	return value;
}
let suspenseId = 0;
const deferredEnterKey = Symbol("_deferredEnter");
const Suspense = /*@__PURE__*/ withSuspenseEnabled({
	name: "Suspense",
	__isSuspense: true,
	process(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, rendererInternals) {
		if (n1 == null) mountSuspense(n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, rendererInternals);
		else {
			const suspense = n1.suspense;
			if (parentSuspense && parentSuspense.deps > 0 && !parentSuspense.isHydrating) {
				const owner = suspense.parentComponent;
				if (!!owner && owner.suspense === parentSuspense && owner.suspenseId !== parentSuspense.pendingId ? parentSuspense.pendingBranch && !isSameVNodeType(n2.ssContent, suspense.pendingBranch || suspense.activeBranch) : !suspense.isInFallback) {
					n2.suspense = suspense;
					suspense.vnode = n2;
					n2.el = n1.el;
					return;
				}
			}
			patchSuspense(n1, n2, container, anchor, parentComponent, namespace, slotScopeIds, optimized, rendererInternals);
		}
	},
	hydrate: hydrateSuspense,
	normalize: normalizeSuspenseChildren
});
function triggerEvent(vnode, name) {
	const eventListener = vnode.props && vnode.props[name];
	if (isFunction(eventListener)) eventListener();
}
function enterDeferred(suspense, branch) {
	const enters = [];
	collectDeferredEnters(branch, enters, true);
	if (isVaporInteropEnabled) {
		const { parentComponent } = suspense;
		const vapor = parentComponent && parentComponent.appContext.vapor;
		if (vapor) vapor.enterDeferred(suspense, enters);
	}
	if (enters.length) queuePostFlushCb(enters);
}
function collectDeferredEnters(vnode, enters, isRoot) {
	const { el, transition, children, shapeFlag } = vnode;
	if (shapeFlag & 6) {
		const subTree = vnode.component.subTree;
		if (subTree) collectDeferredEnters(subTree, enters, isRoot);
		return;
	}
	if (shapeFlag & 192) return;
	if (shapeFlag & 1) {
		if (!isRoot && el && el[deferredEnterKey]) {
			el[deferredEnterKey] = void 0;
			if (transition && !transition.persisted) {
				transition.beforeEnter(el);
				enters.push(() => transition.enter(el));
			}
		}
		isRoot = false;
	}
	if (shapeFlag & 16) for (let i = 0; i < children.length; i++) collectDeferredEnters(children[i], enters, isRoot);
}
function mountSuspense(vnode, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, rendererInternals) {
	const { p: patch, o: { createElement } } = rendererInternals;
	const hiddenContainer = createElement("div");
	const suspense = vnode.suspense = createSuspenseBoundary(vnode, parentSuspense, parentComponent, container, hiddenContainer, anchor, namespace, slotScopeIds, optimized, rendererInternals);
	patch(null, suspense.pendingBranch = vnode.ssContent, hiddenContainer, null, parentComponent, suspense, namespace, slotScopeIds);
	if (suspense.deps > 0) {
		triggerEvent(vnode, "onPending");
		triggerEvent(vnode, "onFallback");
		patch(null, vnode.ssFallback, container, anchor, parentComponent, null, namespace, slotScopeIds);
		setActiveBranch(suspense, vnode.ssFallback);
	} else suspense.resolve(false, true);
}
function patchSuspense(n1, n2, container, anchor, parentComponent, namespace, slotScopeIds, optimized, { p: patch, um: unmount, o: { createElement } }) {
	const suspense = n2.suspense = n1.suspense;
	suspense.vnode = n2;
	n2.el = n1.el;
	const newBranch = n2.ssContent;
	const newFallback = n2.ssFallback;
	const { activeBranch, pendingBranch, isInFallback, isHydrating } = suspense;
	if (pendingBranch) {
		suspense.pendingBranch = newBranch;
		if (isSameVNodeType(pendingBranch, newBranch)) {
			suspense.deps++;
			patch(pendingBranch, newBranch, isHydrating ? container : suspense.hiddenContainer, null, parentComponent, suspense, namespace, slotScopeIds, optimized);
			suspense.deps--;
			if (suspense.deps <= 0) suspense.resolve();
			else if (isInFallback) {
				if (!isHydrating && !suspense.isFallbackMountPending) {
					patch(activeBranch, newFallback, container, anchor, parentComponent, null, namespace, slotScopeIds, optimized);
					setActiveBranch(suspense, newFallback);
				}
			}
		} else {
			suspense.pendingId = suspenseId++;
			if (isHydrating) {
				suspense.isHydrating = false;
				suspense.activeBranch = pendingBranch;
			} else unmount(pendingBranch, parentComponent, suspense);
			suspense.deps = 0;
			discardEffects(suspense);
			suspense.hiddenContainer = createElement("div");
			if (isInFallback) {
				patch(null, newBranch, suspense.hiddenContainer, null, parentComponent, suspense, namespace, slotScopeIds, optimized);
				if (suspense.deps <= 0) suspense.resolve();
				else if (!suspense.isFallbackMountPending) {
					patch(activeBranch, newFallback, container, anchor, parentComponent, null, namespace, slotScopeIds, optimized);
					setActiveBranch(suspense, newFallback);
				}
			} else if (activeBranch && isSameVNodeType(activeBranch, newBranch)) {
				patch(activeBranch, newBranch, container, anchor, parentComponent, suspense, namespace, slotScopeIds, optimized);
				suspense.resolve(true);
				suspense.pendingId = suspenseId++;
				suspense.deps = 0;
			} else {
				patch(null, newBranch, suspense.hiddenContainer, null, parentComponent, suspense, namespace, slotScopeIds, optimized);
				if (suspense.deps <= 0) suspense.resolve();
			}
		}
	} else if (activeBranch && isSameVNodeType(activeBranch, newBranch)) {
		patch(activeBranch, newBranch, container, anchor, parentComponent, suspense, namespace, slotScopeIds, optimized);
		setActiveBranch(suspense, newBranch);
	} else {
		triggerEvent(n2, "onPending");
		suspense.pendingBranch = newBranch;
		suspense.pendingId = suspenseId++;
		patch(null, newBranch, suspense.hiddenContainer, null, parentComponent, suspense, namespace, slotScopeIds, optimized);
		if (suspense.deps <= 0) suspense.resolve();
		else {
			const { timeout } = suspense;
			if (timeout > 0) suspense.timeoutTimer = setTimeout(() => {
				suspense.timeoutTimer = void 0;
				suspense.fallback(suspense.vnode.ssFallback);
			}, timeout);
			else if (timeout === 0) suspense.fallback(newFallback);
		}
	}
}
let hasWarned = false;
function createSuspenseBoundary(vnode, parentSuspense, parentComponent, container, hiddenContainer, anchor, namespace, slotScopeIds, optimized, rendererInternals, isHydrating = false) {
	/* v8 ignore start */
	if (!!(process.env.NODE_ENV !== "production") && !hasWarned) {
		hasWarned = true;
		console[console.info ? "info" : "log"](`<Suspense> is an experimental feature and its API will likely change.`);
	}
	/* v8 ignore stop */
	const { p: patch, m: move, um: unmount, n: next, o: { parentNode } } = rendererInternals;
	let parentSuspenseId;
	const isSuspensible = isVNodeSuspensible(vnode);
	if (isSuspensible) {
		if (parentSuspense && parentSuspense.pendingBranch) {
			parentSuspenseId = parentSuspense.pendingId;
			parentSuspense.deps++;
		}
	}
	const timeout = vnode.props ? toNumber(vnode.props.timeout) : void 0;
	if (!!(process.env.NODE_ENV !== "production")) assertNumber(timeout, `Suspense timeout`);
	const initialAnchor = anchor;
	const suspense = {
		vnode,
		parent: parentSuspense,
		parentComponent,
		namespace,
		container,
		hiddenContainer,
		deps: 0,
		pendingId: suspenseId++,
		timeout: typeof timeout === "number" ? timeout : -1,
		timeoutTimer: void 0,
		activeBranch: null,
		isFallbackMountPending: false,
		pendingBranch: null,
		isInFallback: !isHydrating,
		isHydrating,
		isUnmounted: false,
		effects: [],
		resolve(resume = false, sync = false) {
			if (!!(process.env.NODE_ENV !== "production")) {
				if (!resume && !suspense.pendingBranch) throw new Error(`suspense.resolve() is called without a pending branch.`);
				if (suspense.isUnmounted) throw new Error(`suspense.resolve() is called on an already unmounted suspense boundary.`);
			}
			const { vnode, activeBranch, pendingBranch, pendingId, effects, parentComponent, container, isInFallback } = suspense;
			let pendingAncestor = suspense.parent;
			while (pendingAncestor && !pendingAncestor.pendingBranch) pendingAncestor = pendingAncestor.parent;
			let delayEnter = false;
			if (suspense.isHydrating) suspense.isHydrating = false;
			else if (!resume) {
				delayEnter = activeBranch && pendingBranch.transition && pendingBranch.transition.mode === "out-in";
				let hasUpdatedAnchor = false;
				if (delayEnter) {
					const leavingHooks = activeBranch.transition;
					const afterLeave = () => {
						if (leavingHooks.afterLeave === afterLeave) delete leavingHooks.afterLeave;
						if (pendingId === suspense.pendingId && !suspense.isUnmounted) {
							enterDeferred(suspense, pendingBranch);
							move(pendingBranch, container, anchor === initialAnchor && !hasUpdatedAnchor ? next(activeBranch) : anchor, 0, parentComponent);
							let hidden = false;
							if (pendingAncestor) {
								let top = container;
								let parent;
								while (parent = parentNode(top)) top = parent;
								hidden = top === pendingAncestor.hiddenContainer;
							}
							if (!hidden) queueSuspenseEffects(effects);
							if (isInFallback && vnode.ssFallback) vnode.ssFallback.el = null;
						}
					};
					leavingHooks.afterLeave = afterLeave;
				}
				if (activeBranch && !suspense.isFallbackMountPending) {
					if (parentNode(activeBranch.el || resolveAsyncComponentPlaceholder(activeBranch)) === container) {
						anchor = next(activeBranch);
						hasUpdatedAnchor = true;
					}
					unmount(activeBranch, parentComponent, suspense, true);
					if (!delayEnter && isInFallback && vnode.ssFallback) queuePostRenderEffect(() => vnode.ssFallback.el = null, void 0, suspense);
				}
				if (!delayEnter) {
					enterDeferred(suspense, pendingBranch);
					move(pendingBranch, container, anchor, 0, parentComponent);
				}
			}
			clearTimeout(suspense.timeoutTimer);
			suspense.timeoutTimer = void 0;
			suspense.isFallbackMountPending = false;
			setActiveBranch(suspense, pendingBranch);
			suspense.pendingBranch = null;
			suspense.isInFallback = false;
			let kept = 0;
			for (let i = 0; i < effects.length; i++) {
				const effect = effects[i];
				if (effect.flags & 16) queuePostFlushCb(effect);
				else effects[kept++] = effect;
			}
			effects.length = kept;
			if (pendingAncestor) for (let i = 0; i < effects.length; i++) pendingAncestor.effects.push(effects[i]);
			else if (!delayEnter) queueSuspenseEffects(effects);
			suspense.effects = [];
			if (isSuspensible) {
				if (parentSuspense && parentSuspense.pendingBranch && parentSuspenseId === parentSuspense.pendingId) {
					parentSuspenseId = void 0;
					parentSuspense.deps--;
					if (parentSuspense.deps === 0 && !sync) parentSuspense.resolve();
				}
			}
			triggerEvent(vnode, "onResolve");
		},
		fallback(fallbackVNode) {
			if (suspense.isUnmounted || !suspense.pendingBranch) return;
			const { vnode, activeBranch, parentComponent, container, namespace } = suspense;
			triggerEvent(vnode, "onFallback");
			const anchor = next(activeBranch);
			const mountFallback = () => {
				suspense.isFallbackMountPending = false;
				if (suspense.isUnmounted || !suspense.isInFallback) return;
				const latestFallback = suspense.vnode.ssFallback;
				patch(null, latestFallback, container, anchor, parentComponent, null, namespace, slotScopeIds, optimized);
				setActiveBranch(suspense, latestFallback);
			};
			const delayEnter = fallbackVNode.transition && fallbackVNode.transition.mode === "out-in";
			if (delayEnter) {
				suspense.isFallbackMountPending = true;
				activeBranch.transition.afterLeave = mountFallback;
			}
			suspense.isInFallback = true;
			unmount(activeBranch, parentComponent, null, true);
			if (!delayEnter) mountFallback();
		},
		move(container, anchor, type) {
			suspense.activeBranch && move(suspense.activeBranch, container, anchor, type, parentComponent);
			suspense.container = container;
		},
		next() {
			const branch = suspense.isHydrating ? suspense.pendingBranch : suspense.activeBranch;
			return branch && next(branch);
		},
		registerDep(instance, onResolve) {
			const isInPendingSuspense = !!suspense.pendingBranch;
			if (isInPendingSuspense) suspense.deps++;
			const render = (setupResult) => {
				instance.asyncResolved = true;
				onResolve(setupResult);
			};
			instance.asyncDep.catch((err) => {
				if (instance.scope.active) handleError(err, instance, 0, false, true);
				return () => null;
			}).then((asyncSetupResult) => {
				const isPendingDep = isInPendingSuspense && suspense.pendingId === instance.suspenseId;
				if (suspense.isUnmounted || instance.isUnmounted && !(isPendingDep && suspense.pendingBranch)) return;
				setCurrentInstance(null, void 0);
				if (!instance.scope.active) {
					if (isPendingDep && --suspense.deps === 0) suspense.resolve();
					return;
				}
				if (!isPendingDep && suspense.pendingBranch) {
					const job = () => {
						if (instance.isUnmounted || suspense.isUnmounted || !instance.scope.active) return;
						if (suspense.pendingBranch) queueEffectWithSuspense(job, void 0, suspense);
						else render(asyncSetupResult);
					};
					job.flags = 24;
					queueEffectWithSuspense(job, void 0, suspense);
					return;
				}
				render(asyncSetupResult);
				if (isPendingDep && --suspense.deps === 0) suspense.resolve();
			});
		},
		unmount(parentSuspense, doRemove) {
			suspense.isUnmounted = true;
			clearTimeout(suspense.timeoutTimer);
			suspense.timeoutTimer = void 0;
			if (parentSuspenseId !== void 0) {
				const parent = suspense.parent;
				const pendingId = parentSuspenseId;
				parentSuspenseId = void 0;
				queuePostFlushCb(() => {
					if (parent.pendingId === pendingId && !parent.isUnmounted && --parent.deps === 0) parent.resolve();
				});
			}
			if (suspense.activeBranch) unmount(suspense.activeBranch, parentComponent, parentSuspense, doRemove);
			if (suspense.pendingBranch) {
				unmount(suspense.pendingBranch, parentComponent, suspense, doRemove);
				discardEffects(suspense);
			}
		}
	};
	return suspense;
}
function hydrateSuspense(node, vnode, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, rendererInternals, hydrateNode) {
	const suspense = vnode.suspense = createSuspenseBoundary(vnode, parentSuspense, parentComponent, node.parentNode, document.createElement("div"), null, namespace, slotScopeIds, optimized, rendererInternals, true);
	const result = hydrateNode(node, suspense.pendingBranch = vnode.ssContent, parentComponent, suspense, slotScopeIds, optimized);
	if (suspense.deps === 0) suspense.resolve(false, true);
	return result;
}
function normalizeSuspenseChildren(vnode) {
	const { shapeFlag, children } = vnode;
	const isSlotChildren = shapeFlag & 32;
	vnode.ssContent = normalizeSuspenseSlot(isSlotChildren ? children.default : children);
	vnode.ssFallback = isSlotChildren ? normalizeSuspenseSlot(children.fallback) : createVNode(Comment$1);
}
function normalizeSuspenseSlot(s) {
	let block;
	if (isFunction(s)) {
		const trackBlock = isBlockTreeEnabled && s._c;
		if (trackBlock) {
			s._d = false;
			openBlock();
		}
		s = s();
		if (trackBlock) {
			s._d = true;
			block = currentBlock;
			closeBlock();
		}
	}
	if (isArray(s)) {
		const singleChild = filterSingleRoot(s);
		if (!!(process.env.NODE_ENV !== "production") && !singleChild && s.some((child) => child !== NULL_DYNAMIC_COMPONENT && !(isVNode(child) && child.type === Comment$1 && child.children !== "v-if"))) warn$1(`<Suspense> slots expect a single root node.`);
		s = singleChild;
	}
	s = normalizeVNode(s);
	if (block && !s.dynamicChildren) s.dynamicChildren = block.filter((c) => c !== s);
	return s;
}
function queueSuspenseEffects(effects) {
	if (isVaporInteropEnabled) for (let i = 0; i < effects.length; i++) {
		const effect = effects[i];
		if (effect.suspenseOrder !== void 0) queuePostFlushCb(effect, effect.suspenseOrder);
	}
	queuePostFlushCb(effects);
}
function discardEffects(suspense) {
	const { effects } = suspense;
	for (let i = 0; i < effects.length; i++) {
		const effect = effects[i];
		if (effect.flags & 8) queuePostFlushCb(effect);
	}
	effects.length = 0;
}
function queueEffectWithSuspense(fn, id, suspense) {
	if (suspense && suspense.pendingBranch) {
		if (isArray(fn)) suspense.effects.push(...fn);
		else {
			if (isVaporInteropEnabled && isSuspenseEnabled && id === -2) fn.suspenseOrder = id;
			suspense.effects.push(fn);
		}
	} else queuePostFlushCb(fn, id);
}
function setActiveBranch(suspense, branch) {
	suspense.activeBranch = branch;
	const { vnode, parentComponent } = suspense;
	let el = branch.el;
	while (!el && branch.component) {
		branch = branch.component.subTree;
		el = branch.el;
	}
	vnode.el = el;
	if (parentComponent && parentComponent.subTree === vnode) {
		parentComponent.vnode.el = el;
		if (isVaporInteropEnabled && parentComponent.vnode.iu) queuePostRenderEffect(parentComponent.vnode.iu, void 0, parentComponent.suspense);
		updateHOCHostEl(parentComponent, el);
	}
}
function isVNodeSuspensible(vnode) {
	const suspensible = vnode.props && vnode.props.suspensible;
	return suspensible != null && suspensible !== false;
}
// packages/runtime-core/src/vnode.ts
const Fragment = Symbol.for("v-fgt");
const Text$1 = Symbol.for("v-txt");
const Comment$1 = Symbol.for("v-cmt");
const Static = Symbol.for("v-stc");
const VaporSlot = Symbol.for("v-vps");
const blockStack = [];
let currentBlock = null;
/**
* Open a block.
* This must be called before `createBlock`. It cannot be part of `createBlock`
* because the children of the block are evaluated before `createBlock` itself
* is called. The generated code typically looks like this:
*
* ```js
* function render() {
*   return (openBlock(),createBlock('div', null, [...]))
* }
* ```
* disableTracking is true when creating a v-for fragment block, since a v-for
* fragment always diffs its children.
*
* @private
*/
function openBlock(disableTracking = false) {
	blockStack.push(currentBlock = disableTracking ? null : []);
}
function closeBlock() {
	blockStack.pop();
	currentBlock = blockStack[blockStack.length - 1] || null;
}
let isBlockTreeEnabled = 1;
function setBlockTrackingState(value) {
	const prev = isBlockTreeEnabled;
	isBlockTreeEnabled = value;
	return prev;
}
/**
* Block tracking sometimes needs to be disabled, for example during the
* creation of a tree that needs to be cached by v-once. The compiler generates
* code like this:
*
* ``` js
* _cache[1] || (
*   setBlockTracking(-1, true),
*   _cache[1] = createVNode(...),
*   setBlockTracking(1),
*   _cache[1]
* )
* ```
*
* @private
*/
function setBlockTracking(value, inVOnce = false) {
	isBlockTreeEnabled += value;
	if (value < 0 && currentBlock && inVOnce) currentBlock.hasOnce = true;
}
function setupBlock(vnode) {
	vnode.dynamicChildren = isBlockTreeEnabled > 0 ? currentBlock || EMPTY_ARR : null;
	closeBlock();
	if (isBlockTreeEnabled > 0 && currentBlock) currentBlock.push(vnode);
	return vnode;
}
/**
* @private
*/
function createElementBlock(type, props, children, patchFlag, dynamicProps, shapeFlag) {
	return setupBlock(createBaseVNode(type, props, children, patchFlag, dynamicProps, shapeFlag, true));
}
/**
* Create a block root vnode. Takes the same exact arguments as `createVNode`.
* A block root keeps track of dynamic nodes within the block in the
* `dynamicChildren` array.
*
* @private
*/
function createBlock(type, props, children, patchFlag, dynamicProps) {
	return setupBlock(createVNode(type, props, children, patchFlag, dynamicProps, true));
}
function isVNode(value) {
	return value ? value.__v_isVNode === true : false;
}
function isSameVNodeType(n1, n2) {
	if (!!(process.env.NODE_ENV !== "production") && n2.shapeFlag & 6 && n1.component) {
		const dirtyInstances = hmrDirtyComponents.get(n2.type);
		if (dirtyInstances && dirtyInstances.has(n1.component)) {
			n1.shapeFlag &= -257;
			n2.shapeFlag &= -513;
			return false;
		}
	}
	return n1.type === n2.type && n1.key === n2.key;
}
let vnodeArgsTransformer;
/**
* Internal API for registering an arguments transform for createVNode
* used for creating stubs in the test-utils
* It is *internal* but needs to be exposed for test-utils to pick up proper
* typings
*/
function transformVNodeArgs(transformer) {
	vnodeArgsTransformer = transformer;
}
const createVNodeWithArgsTransform = (...args) => {
	return _createVNode(...vnodeArgsTransformer ? vnodeArgsTransformer(args, currentRenderingInstance) : args);
};
const normalizeKey = ({ key }) => key != null ? key : null;
const normalizeRef = ({ ref, ref_key, ref_for }, i = currentRenderingInstance) => {
	if (typeof ref === "number") ref = "" + ref;
	return ref != null ? isString(ref) || /* @__PURE__ */ isRef(ref) || isFunction(ref) ? {
		i,
		r: ref,
		k: ref_key,
		f: !!ref_for
	} : ref : null;
};
function createBaseVNode(type, props = null, children = null, patchFlag = 0, dynamicProps = null, shapeFlag = type === Fragment ? 0 : 1, isBlockNode = false, needFullChildrenNormalization = false) {
	const vnode = {
		__v_isVNode: true,
		__v_skip: true,
		type,
		props,
		key: props && normalizeKey(props),
		ref: props && normalizeRef(props),
		scopeId: currentScopeId,
		slotScopeIds: null,
		children,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag,
		patchFlag,
		dynamicProps,
		dynamicChildren: null,
		appContext: null,
		ctx: currentRenderingInstance
	};
	if (needFullChildrenNormalization) {
		normalizeChildren(vnode, children);
		if (shapeFlag & 128) type.normalize(vnode);
	} else if (children) vnode.shapeFlag |= isString(children) ? 8 : 16;
	if (!!(process.env.NODE_ENV !== "production") && vnode.key !== vnode.key) warn$1(`VNode created with invalid key (NaN). VNode type:`, vnode.type);
	if (!!(process.env.NODE_ENV !== "production") && props && vnode.shapeFlag & 1) {
		const overwritingProp = props.innerHTML != null ? "innerHTML" : props.textContent != null ? "textContent" : null;
		if (overwritingProp && hasContentChildren(vnode.children)) warn$1(`The \`${overwritingProp}\` prop on <${vnode.type}> will override its children. Remove either the \`${overwritingProp}\` prop or the children.`);
	}
	if (isBlockTreeEnabled > 0 && !isBlockNode && currentBlock && (vnode.patchFlag > 0 || shapeFlag & 6) && vnode.patchFlag !== 32) currentBlock.push(vnode);
	return vnode;
}
/**
* dev only
* Whether children would actually render something. Empty text and empty
* arrays are ignored, mirroring the compiler's `node.children.length` check
* for `v-html` / `v-text`.
*/
function hasContentChildren(children) {
	if (isString(children)) return children !== "";
	if (isArray(children)) return children.length > 0;
	return false;
}
const createVNode = !!(process.env.NODE_ENV !== "production") ? createVNodeWithArgsTransform : _createVNode;
function _createVNode(type, props = null, children = null, patchFlag = 0, dynamicProps = null, isBlockNode = false) {
	if (!type || type === NULL_DYNAMIC_COMPONENT) {
		if (!!(process.env.NODE_ENV !== "production") && !type) warn$1(`Invalid vnode type when creating vnode: ${type}.`);
		type = Comment$1;
	}
	if (isVNode(type)) {
		const cloned = cloneVNode(type, props, true);
		if (children) normalizeChildren(cloned, children);
		if (isBlockTreeEnabled > 0 && !isBlockNode && currentBlock) {
			const index = cloned.shapeFlag & 6 ? currentBlock.indexOf(type) : -1;
			if (index > -1) currentBlock[index] = cloned;
			else currentBlock.push(cloned);
		}
		cloned.patchFlag = -2;
		return cloned;
	}
	if (isClassComponent(type)) type = type.__vccOpts;
	if (props) {
		props = guardReactiveProps(props);
		let { class: klass, style } = props;
		if (klass && !isString(klass)) props.class = normalizeClass$1(klass);
		if (isObject(style)) {
			if (/* @__PURE__ */ isProxy(style) && !isArray(style)) style = extend$1({}, style);
			props.style = normalizeStyle$1(style);
		}
	}
	const shapeFlag = isString(type) ? 1 : isSuspense(type) ? 128 : isTeleport(type) ? 64 : isObject(type) ? 4 : isFunction(type) ? 2 : 0;
	if (!!(process.env.NODE_ENV !== "production") && shapeFlag & 4 && /* @__PURE__ */ isProxy(type)) {
		type = /* @__PURE__ */ toRaw(type);
		warn$1("Vue received a Component that was made a reactive object. This can lead to unnecessary performance overhead and should be avoided by marking the component with `markRaw` or using `shallowRef` instead of `ref`.", `\nComponent that was made reactive: `, type);
	}
	return createBaseVNode(type, props, children, patchFlag, dynamicProps, shapeFlag, isBlockNode, true);
}
function guardReactiveProps(props) {
	if (!props) return null;
	if (/* @__PURE__ */ isProxy(props)) return extend$1({}, props);
	return isInternalObject(props) ? extend$1({}, props[rawAttrsKey] || props) : props;
}
function cloneVNode(vnode, extraProps, mergeRef = false, cloneTransition = false) {
	const { props, ref, patchFlag, children, transition } = vnode;
	const mergedProps = extraProps ? mergeProps(props || {}, extraProps) : props;
	const cloned = {
		__v_isVNode: true,
		__v_skip: true,
		type: vnode.type,
		props: mergedProps,
		key: mergedProps && normalizeKey(mergedProps),
		ref: extraProps && extraProps.ref ? mergeRef && ref ? isArray(ref) ? ref.concat(normalizeRef(extraProps)) : [ref, normalizeRef(extraProps)] : normalizeRef(extraProps) : ref,
		scopeId: vnode.scopeId,
		slotScopeIds: vnode.slotScopeIds,
		children: !!(process.env.NODE_ENV !== "production") && patchFlag === -1 && isArray(children) ? children.map(deepCloneVNode) : children,
		target: vnode.target,
		targetStart: vnode.targetStart,
		targetAnchor: vnode.targetAnchor,
		staticCount: vnode.staticCount,
		shapeFlag: vnode.shapeFlag,
		patchFlag: extraProps && vnode.type !== Fragment ? patchFlag === -1 ? 16 : patchFlag | 16 : patchFlag,
		dynamicProps: vnode.dynamicProps,
		dynamicChildren: vnode.dynamicChildren,
		appContext: vnode.appContext,
		dirs: vnode.dirs,
		transition,
		component: vnode.component,
		suspense: vnode.suspense,
		ssContent: vnode.ssContent && cloneVNode(vnode.ssContent),
		ssFallback: vnode.ssFallback && cloneVNode(vnode.ssFallback),
		placeholder: vnode.placeholder,
		el: vnode.el,
		anchor: vnode.anchor,
		ctx: vnode.ctx,
		ce: vnode.ce,
		vi: vnode.vi,
		vs: cloneVaporSlotMeta(vnode, extraProps),
		vb: vnode.vb,
		ibu: vnode.ibu,
		iu: vnode.iu,
		cacheIndex: vnode.cacheIndex
	};
	if (transition && cloneTransition) setTransitionHooks(cloned, transition.clone(cloned));
	return cloned;
}
function cloneVaporSlotMeta(vnode, extraProps) {
	const vaporSlot = vnode.vs;
	if (!vaporSlot) return vaporSlot;
	const cloned = {
		slot: vaporSlot.slot,
		name: vaporSlot.name,
		outlets: vaporSlot.outlets,
		props: vaporSlot.props,
		attrs: vaporSlot.attrs && vaporSlot.attrs === EMPTY_OBJ ? {} : vaporSlot.attrs,
		group: vaporSlot.group
	};
	const attrs = cloned.attrs;
	if (extraProps && vaporSlot.props) {
		let extraSlotProps;
		for (const key in extraProps) if (attrs ? !isReservedProp(key) : key !== "key") {
			if (!extraSlotProps) extraSlotProps = {};
			extraSlotProps[key] = extraProps[key];
		}
		if (extraSlotProps) {
			if (attrs) cloned.attrs = mergeProps(attrs, extraSlotProps);
			else cloned.props = mergeProps(vaporSlot.props, extraSlotProps);
		}
	}
	if (vnode.el) {
		cloned.state = vaporSlot.state;
		cloned.ref = vaporSlot.ref;
		cloned.scope = vaporSlot.scope;
	}
	return cloned;
}
/**
* Dev only, for HMR of hoisted vnodes reused in v-for
* https://github.com/vitejs/vite/issues/2022
*/
function deepCloneVNode(vnode) {
	const cloned = cloneVNode(vnode);
	if (isArray(vnode.children)) cloned.children = vnode.children.map(deepCloneVNode);
	return cloned;
}
/**
* @private
*/
function createTextVNode(text = " ", flag = 0) {
	return createVNode(Text$1, null, text, flag);
}
/**
* @private
*/
function createStaticVNode(content, numberOfNodes) {
	const vnode = createVNode(Static, null, content);
	vnode.staticCount = numberOfNodes;
	return vnode;
}
/**
* @private
*/
function createCommentVNode(text = "", asBlock = false) {
	return asBlock ? (openBlock(), createBlock(Comment$1, null, text)) : createVNode(Comment$1, null, text);
}
function normalizeVNode(child) {
	if (child == null || typeof child === "boolean") return createVNode(Comment$1);
	else if (isArray(child)) return createVNode(Fragment, null, child.slice());
	else if (isVNode(child)) return cloneIfMounted(child);
	else return createVNode(Text$1, null, String(child));
}
function cloneIfMounted(child) {
	return child.el === null && child.patchFlag !== -1 || child.memo ? child : cloneVNode(child);
}
let deferElementSlots = false;
/**
* While enabled, compiled default slots passed as children of plain elements
* are kept on the vnode so the server renderer can render them in push mode.
* @internal
*/
function setDeferElementSlots(value) {
	const prev = deferElementSlots;
	deferElementSlots = value;
	return prev;
}
function normalizeChildren(vnode, children) {
	let type = 0;
	const { shapeFlag } = vnode;
	if (children == null) children = null;
	else if (isArray(children)) type = 16;
	else if (typeof children === "object") {
		if (shapeFlag & 65) {
			const slot = children.default;
			if (deferElementSlots && slot && slot._c && shapeFlag & 1) {
				vnode.children = children;
				vnode.shapeFlag |= 32;
				return;
			}
			if (slot) {
				slot._c && (slot._d = false);
				normalizeChildren(vnode, slot());
				slot._c && (slot._d = true);
			}
			return;
		} else {
			type = 32;
			const slotFlag = children._;
			if (!slotFlag && !isInternalObject(children)) children._ctx = currentRenderingInstance;
			else if (slotFlag === 3 && currentRenderingInstance) {
				if (currentRenderingInstance.slots._ === 1) children._ = 1;
				else {
					children._ = 2;
					vnode.patchFlag |= 1024;
				}
			}
		}
	} else if (isFunction(children)) {
		if (shapeFlag & 65) {
			normalizeChildren(vnode, { default: children });
			return;
		}
		children = {
			default: children,
			_ctx: currentRenderingInstance
		};
		type = 32;
	} else {
		children = String(children);
		if (shapeFlag & 64) {
			type = 16;
			children = [createTextVNode(children)];
		} else type = 8;
	}
	vnode.children = children;
	vnode.shapeFlag |= type;
}
function mergeProps(...args) {
	const ret = {};
	for (let i = 0; i < args.length; i++) {
		const toMerge = args[i];
		for (const key in toMerge) if (key === "class") {
			if (ret.class !== toMerge.class) ret.class = normalizeClass$1([ret.class, toMerge.class]);
		} else if (key === "style") ret.style = normalizeStyle$1([ret.style, toMerge.style]);
		else if (isOn(key)) {
			const existing = ret[key];
			const incoming = toMerge[key];
			if (incoming && existing !== incoming && !(isArray(existing) && existing.includes(incoming))) ret[key] = existing ? [].concat(existing, incoming) : incoming;
			else if (incoming == null && existing == null && !isModelListener(key)) ret[key] = incoming;
		} else if (key !== "") ret[key] = toMerge[key];
	}
	return ret;
}
function invokeVNodeHook(hook, instance, vnode, prevVNode = null) {
	callWithAsyncErrorHandling(hook, instance, 7, [vnode, prevVNode]);
}
// packages/runtime-core/src/componentCurrentInstance.ts
/**
* @internal
*/
let currentInstance = null;
/**
* @internal
*/
const getCurrentGenericInstance = () => currentInstance || currentRenderingInstance;
/**
* fixed by uts: uni-h5 框架需要在 Vapor setup 中访问当前组件实例。
*/
const getCurrentInstance = () => getCurrentGenericInstance();
let isInSSRComponentSetup = false;
let setInSSRSetupState;
/**
* @internal
*/
let simpleSetCurrentInstance;
{
	const g = getGlobalThis();
	const registerGlobalSetter = (key, setter) => {
		let setters;
		if (!(setters = g[key])) setters = g[key] = [];
		setters.push(setter);
		return (v) => {
			if (setters.length > 1) setters.forEach((set) => set(v));
			else setters[0](v);
		};
	};
	simpleSetCurrentInstance = registerGlobalSetter(`__VUE_INSTANCE_SETTERS__`, (v) => currentInstance = v);
	setInSSRSetupState = registerGlobalSetter(`__VUE_SSR_SETTERS__`, (v) => isInSSRComponentSetup = v);
}
const setCurrentInstance = (instance, scope = instance !== null ? instance.scope : void 0) => {
	try {
		return [currentInstance, setCurrentScope(scope)];
	} finally {
		simpleSetCurrentInstance(instance);
	}
};
/**
* Restores a snapshot returned by {@link setCurrentInstance}. Unlike calling
* `setCurrentInstance(...prev)`, an `undefined` saved scope is restored
* verbatim instead of re-triggering the `instance.scope` default.
* @internal
*/
const restoreCurrentInstance = (prev) => {
	setCurrentScope(prev[1]);
	simpleSetCurrentInstance(prev[0]);
};
// packages/runtime-core/src/component.ts
const emptyAppContext = /*@__PURE__*/ createAppContext();
let uid = 0;
function getNextUid() {
	return uid;
}
/**
* @internal for vapor
*/
function nextUid() {
	return uid++;
}
function createComponentInstance(vnode, parent, suspense) {
	const type = vnode.type;
	const appContext = (parent ? parent.appContext : vnode.appContext) || emptyAppContext;
	const instance = {
		uid: uid++,
		vnode,
		type,
		parent,
		appContext,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new EffectScope(true),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: parent ? parent.provides : Object.create(appContext.provides),
		ids: parent ? parent.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: normalizePropsOptions$1(type, appContext),
		emitsOptions: normalizeEmitsOptions$1(type, appContext),
		emit: null,
		emitted: null,
		propsDefaults: null,
		inheritAttrs: type.inheritAttrs,
		ctx: EMPTY_OBJ,
		data: EMPTY_OBJ,
		props: EMPTY_OBJ,
		attrs: EMPTY_OBJ,
		slots: EMPTY_OBJ,
		refs: EMPTY_OBJ,
		setupState: EMPTY_OBJ,
		setupContext: null,
		suspense,
		suspenseId: suspense ? suspense.pendingId : 0,
		asyncDep: null,
		asyncResolved: false,
		isMounted: false,
		isUnmounted: false,
		isDeactivated: false,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		bda: null,
		ba: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	if (!!(process.env.NODE_ENV !== "production")) instance.ctx = createDevRenderContext(instance);
	else instance.ctx = { _: instance };
	instance.root = parent ? parent.root : instance;
	instance.emit = emit$1.bind(null, instance);
	if (vnode.ce) vnode.ce(instance);
	return instance;
}
/**
* @internal
*/
function validateComponentName(name, { isNativeTag }) {
	if (isBuiltInTag(name) || isNativeTag(name)) warn$1("Do not use built-in or reserved HTML elements as component id: " + name);
}
function isStatefulComponent(instance) {
	return instance.vnode.shapeFlag & 4;
}
function setupComponent$1(instance, isSSR = false, optimized = false) {
	isSSR && setInSSRSetupState(isSSR);
	const { props, children, vi } = instance.vnode;
	const isStateful = isStatefulComponent(instance);
	if (isVaporInteropEnabled && vi) vi(instance);
	else {
		initProps(instance, props, isStateful, isSSR);
		initSlots(instance, children, optimized || isSSR);
	}
	const setupResult = isStateful ? setupStatefulComponent(instance, isSSR) : void 0;
	isSSR && setInSSRSetupState(false);
	return setupResult;
}
function setupStatefulComponent(instance, isSSR) {
	const Component = instance.type;
	if (!!(process.env.NODE_ENV !== "production")) {
		if (Component.name) validateComponentName(Component.name, instance.appContext.config);
		if (Component.components) {
			const names = Object.keys(Component.components);
			for (let i = 0; i < names.length; i++) validateComponentName(names[i], instance.appContext.config);
		}
		if (Component.directives) {
			const names = Object.keys(Component.directives);
			for (let i = 0; i < names.length; i++) validateDirectiveName(names[i]);
		}
		if (Component.compilerOptions && isRuntimeOnly()) warn$1("\"compilerOptions\" is only supported when using a build of Vue that includes the runtime compiler. Since you are using a runtime-only build, the options should be passed via your build tool config instead.");
	}
	instance.accessCache = Object.create(null);
	instance.proxy = new Proxy(instance.ctx, PublicInstanceProxyHandlers);
	if (!!(process.env.NODE_ENV !== "production")) exposePropsOnRenderContext(instance);
	const { setup } = Component;
	if (setup) {
		const prevSub = setActiveSub();
		const setupContext = instance.setupContext = setup.length > 1 ? createSetupContext(instance) : null;
		const prev = setCurrentInstance(instance);
		const setupResult = callWithErrorHandling(setup, instance, 0, [!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ shallowReadonly(instance.props) : instance.props, setupContext]);
		const isAsyncSetup = isPromise(setupResult);
		setActiveSub(prevSub);
		restoreCurrentInstance(prev);
		if ((isAsyncSetup || instance.sp) && !isAsyncWrapper(instance)) markAsyncBoundary(instance);
		if (isAsyncSetup) {
			const unsetCurrentInstance = () => {
				setCurrentInstance(null, void 0);
			};
			setupResult.then(unsetCurrentInstance, unsetCurrentInstance);
			if (isSSR) return setupResult.then((resolvedResult) => {
				setInSSRSetupState(true);
				try {
					handleSetupResult$1(instance, resolvedResult, isSSR);
				} finally {
					setInSSRSetupState(false);
				}
			}).catch((e) => {
				handleError(e, instance, 0, void 0, true);
				instance.ssrRender = (_, push) => push("<!---->");
			});
			else {
				instance.asyncDep = setupResult;
				if (!!(process.env.NODE_ENV !== "production") && !instance.suspense) warn$1(`Component <${formatComponentName(instance, Component)}>: setup function returned a promise, but no <Suspense> boundary was found in the parent component tree. A component with async setup() must be nested in a <Suspense> in order to be rendered.`);
			}
		} else handleSetupResult$1(instance, setupResult, isSSR);
	} else finishComponentSetup(instance, isSSR);
}
function handleSetupResult$1(instance, setupResult, isSSR) {
	if (isFunction(setupResult)) {
		if (instance.type.__ssrInlineRender) instance.ssrRender = setupResult;
		else instance.render = setupResult;
	} else if (isObject(setupResult)) {
		if (!!(process.env.NODE_ENV !== "production") && isVNode(setupResult)) warn$1("setup() should not return VNodes directly - return a render function instead.");
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) instance.devtoolsRawSetupState = setupResult;
		instance.setupState = proxyRefs(setupResult);
		if (!!(process.env.NODE_ENV !== "production")) exposeSetupStateOnRenderContext(instance);
	} else if (!!(process.env.NODE_ENV !== "production") && setupResult !== void 0) warn$1(`setup() should return an object. Received: ${setupResult === null ? "null" : typeof setupResult}`);
	finishComponentSetup(instance, isSSR);
}
let compile$1;
let installWithProxy;
/**
* For runtime-dom to register the compiler.
* Note the exported method uses any to avoid d.ts relying on the compiler types.
*/
function registerRuntimeCompiler(_compile) {
	compile$1 = _compile;
	installWithProxy = (i) => {
		if (i.render._rc) i.withProxy = new Proxy(i.ctx, RuntimeCompiledPublicInstanceProxyHandlers);
	};
}
const isRuntimeOnly = () => !compile$1;
function finishComponentSetup(instance, isSSR, skipOptions) {
	const Component = instance.type;
	if (!instance.render) {
		if (!isSSR && compile$1 && !Component.render) {
			const template = Component.template || __VUE_OPTIONS_API__ && resolveMergedOptions(instance).template;
			if (template) {
				if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `compile`);
				const { isCustomElement, compilerOptions } = instance.appContext.config;
				const { delimiters, compilerOptions: componentCompilerOptions } = Component;
				const finalCompilerOptions = extend$1(extend$1({
					isCustomElement,
					delimiters
				}, compilerOptions), componentCompilerOptions);
				Component.render = compile$1(template, finalCompilerOptions);
				if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `compile`);
			}
		}
		instance.render = Component.render || NOOP;
		if (installWithProxy) installWithProxy(instance);
	}
	if (__VUE_OPTIONS_API__ && true) {
		const prevInstance = setCurrentInstance(instance);
		const prevSub = setActiveSub();
		try {
			applyOptions(instance);
		} finally {
			setActiveSub(prevSub);
			restoreCurrentInstance(prevInstance);
		}
	}
	if (!!(process.env.NODE_ENV !== "production") && !Component.render && instance.render === NOOP && !isSSR) {
		if (!compile$1 && Component.template)
 /* v8 ignore start */
		warn$1("Component provided template option but runtime compilation is not supported in this build of Vue. Configure your bundler to alias \"vue\" to \"vue/dist/vue.esm-bundler.js\".");
		else warn$1(`Component is missing template or render function: `, Component);
	}
}
/**
* Read through the setup context `attrs` proxy to get the raw attrs object.
* @internal
*/
const rawAttrsKey = Symbol();
const attrsProxyHandlers = !!(process.env.NODE_ENV !== "production") ? {
	get(target, key) {
		markAttrsAccessed();
		track(target, "get", "");
		return key === rawAttrsKey ? target : target[key];
	},
	set() {
		warn$1(`setupContext.attrs is readonly.`);
		return false;
	},
	deleteProperty() {
		warn$1(`setupContext.attrs is readonly.`);
		return false;
	}
} : { get(target, key) {
	track(target, "get", "");
	return key === rawAttrsKey ? target : target[key];
} };
/**
* Dev-only
*/
function getSlotsProxy(instance) {
	return new Proxy(instance.slots, { get(target, key) {
		track(instance, "get", "$slots");
		return target[key];
	} });
}
function createSetupContext(instance) {
	if (!!(process.env.NODE_ENV !== "production")) {
		let attrsProxy;
		let slotsProxy;
		return Object.freeze({
			get attrs() {
				return attrsProxy || (attrsProxy = new Proxy(instance.attrs, attrsProxyHandlers));
			},
			get slots() {
				return slotsProxy || (slotsProxy = getSlotsProxy(instance));
			},
			get emit() {
				return (event, ...args) => instance.emit(event, ...args);
			},
			expose: (exposed) => expose(instance, exposed)
		});
	} else return {
		attrs: new Proxy(instance.attrs, attrsProxyHandlers),
		slots: instance.slots,
		emit: instance.emit,
		expose: (exposed) => expose(instance, exposed)
	};
}
/**
* @internal
*/
function expose(instance, exposed) {
	if (!!(process.env.NODE_ENV !== "production")) {
		if (instance.exposed) warn$1(`expose() should be called only once per setup().`);
		if (exposed != null) {
			let exposedType = typeof exposed;
			if (exposedType === "object") {
				if (isArray(exposed)) exposedType = "array";
				else if (/* @__PURE__ */ isRef(exposed)) exposedType = "ref";
			}
			if (exposedType !== "object") warn$1(`expose() should be passed a plain object, received ${exposedType}.`);
		}
	}
	instance.exposed = exposed || {};
}
function getComponentPublicInstance(instance) {
	if (instance.exposed) return instance.exposeProxy || (instance.exposeProxy = new Proxy(proxyRefs(markRaw(instance.exposed)), {
		get(target, key) {
			if (key in target) return target[key];
			else {
				const publicPropertiesMap = getPublicPropertiesMap(!!instance.vapor);
				if (key in publicPropertiesMap) return publicPropertiesMap[key](instance);
			}
		},
		has(target, key) {
			return key in target || key in getPublicPropertiesMap(!!instance.vapor);
		}
	}));
	else return instance.proxy;
}
const classifyRE = /(?:^|[-_])\w/g;
const classify = (str) => str.replace(classifyRE, (c) => c.toUpperCase()).replace(/[-_]/g, "");
function getComponentName(Component, includeInferred = true) {
	return isFunction(Component) ? Component.displayName || Component.name : Component.name || includeInferred && Component.__name;
}
function formatComponentName(instance, Component, isRoot = false) {
	let name = getComponentName(Component);
	if (!name && Component.__file) {
		const match = Component.__file.match(/([^/\\]+)\.\w+$/);
		if (match) name = match[1];
	}
	if (!name && instance) {
		const inferFromRegistry = (registry) => {
			for (const key in registry) if (registry[key] === Component) return key;
		};
		name = inferFromRegistry(instance.components) || instance.parent && inferFromRegistry(instance.parent.type.components) || inferFromRegistry(instance.appContext.components);
	}
	return name ? classify(name) : isRoot ? `App` : `Anonymous`;
}
function isClassComponent(value) {
	return isFunction(value) && "__vccOpts" in value;
}
// packages/runtime-core/src/apiComputed.ts
const computed = (getterOrOptions, debugOptions) => {
	return /* @__PURE__ */ computed$1(getterOrOptions, debugOptions, isInSSRComponentSetup);
};
// packages/runtime-core/src/helpers/useInstanceInfo.ts
function isHydrating$1(i) {
	return i.hydrating ? i.hydrating() : hasHydrationRenderer && !i.isMounted && !!i.vnode.el;
}
function collectRoots(i, roots) {
	if (!i.isMounted && !isHydrating$1(i)) return;
	if (i.rootEls) return i.rootEls(roots);
	if (i.isMounted) collectElements(i.subTree, roots);
	else if (hasHydrationRenderer) collectHydrationElements(i.vnode.el, roots);
}
function collectElements(vnode, roots) {
	const { shapeFlag, type, children } = vnode;
	if (shapeFlag & 6) {
		if (vnode.component) collectRoots(vnode.component, roots);
	} else if (shapeFlag & 128) {
		const suspense = vnode.suspense;
		const branch = suspense.activeBranch || (suspense.isHydrating ? suspense.pendingBranch : null);
		if (branch) collectElements(branch, roots);
	} else if (type === Fragment) {
		if (isArray(children)) for (const child of children) collectElements(child, roots);
	} else if (type === Static || isVaporInteropEnabled && type === VaporSlot) {
		let node = vnode.el;
		while (node) {
			if (node.nodeType === 1) roots.push(node);
			if (node === vnode.anchor) break;
			node = node.nextSibling;
		}
	} else if (shapeFlag & 1) roots.push(vnode.el);
}
/**
* @internal
*/
let hasInstanceInfo = false;
/**
* Read-only data about the current component, vdom or vapor. Returns `null`
* when there is no current instance.
*/
function useInstanceInfo() {
	hasInstanceInfo = true;
	const i = getCurrentGenericInstance();
	if (!i) return null;
	return {
		get uid() {
			return i.uid;
		},
		get type() {
			return i.type;
		},
		get ce() {
			return i.ce || null;
		},
		get el() {
			const els = [];
			collectRoots(i, els);
			return els.length > 1 ? els : els[0] || null;
		},
		get isVapor() {
			return !!(i.vapor || i.type.__vapor);
		},
		get isHydrating() {
			return isHydrating$1(i);
		},
		get rawPropKeys() {
			return (i.rawKeys ? i.rawKeys() : Object.keys(i.vnode.props || EMPTY_OBJ)).filter((key) => !isReservedProp(key));
		}
	};
}
// packages/runtime-core/src/h.ts
function h(type, propsOrChildren, children) {
	try {
		setBlockTracking(-1);
		const l = arguments.length;
		if (l === 2) {
			if (isObject(propsOrChildren) && !isArray(propsOrChildren)) {
				if (isVNode(propsOrChildren)) return createVNode(type, null, [propsOrChildren]);
				return createVNode(type, propsOrChildren);
			} else return createVNode(type, null, propsOrChildren);
		} else {
			if (l > 3) children = Array.prototype.slice.call(arguments, 2);
			else if (l === 3 && isVNode(children)) children = [children];
			return createVNode(type, propsOrChildren, children);
		}
	} finally {
		setBlockTracking(1);
	}
}
// packages/runtime-core/src/customFormatter.ts
function initCustomFormatter() {
	if (!!!(process.env.NODE_ENV !== "production") || typeof window === "undefined") return;
	const vueStyle = { style: "color:#3ba776" };
	const numberStyle = { style: "color:#1677ff" };
	const stringStyle = { style: "color:#f5222d" };
	const keywordStyle = { style: "color:#eb2f96" };
	const formatter = {
		__vue_custom_formatter: true,
		header(obj) {
			if (!isObject(obj)) return null;
			if (obj.__isVue) return [
				"div",
				vueStyle,
				`VueInstance`
			];
			else if (/* @__PURE__ */ isRef(obj)) {
				const prevSub = setActiveSub();
				const value = obj.value;
				setActiveSub(prevSub);
				return [
					"div",
					{},
					[
						"span",
						vueStyle,
						genRefFlag(obj)
					],
					"<",
					formatValue(value),
					`>`
				];
			} else if (/* @__PURE__ */ isReactive(obj)) return [
				"div",
				{},
				[
					"span",
					vueStyle,
					/* @__PURE__ */ isShallow(obj) ? "ShallowReactive" : "Reactive"
				],
				"<",
				formatValue(obj),
				`>${/* @__PURE__ */ isReadonly(obj) ? ` (readonly)` : ``}`
			];
			else if (/* @__PURE__ */ isReadonly(obj)) return [
				"div",
				{},
				[
					"span",
					vueStyle,
					/* @__PURE__ */ isShallow(obj) ? "ShallowReadonly" : "Readonly"
				],
				"<",
				formatValue(obj),
				">"
			];
			return null;
		},
		hasBody(obj) {
			return obj && obj.__isVue;
		},
		body(obj) {
			if (obj && obj.__isVue) return [
				"div",
				{},
				...formatInstance(obj.$)
			];
		}
	};
	function formatInstance(instance) {
		const blocks = [];
		if (instance.type.props && instance.props) blocks.push(createInstanceBlock("props", /* @__PURE__ */ toRaw(instance.props)));
		if (instance.setupState !== EMPTY_OBJ) blocks.push(createInstanceBlock("setup", instance.setupState));
		if (instance.data !== EMPTY_OBJ) blocks.push(createInstanceBlock("data", /* @__PURE__ */ toRaw(instance.data)));
		const computed = extractKeys(instance, "computed");
		if (computed) blocks.push(createInstanceBlock("computed", computed));
		const injected = extractKeys(instance, "inject");
		if (injected) blocks.push(createInstanceBlock("injected", injected));
		blocks.push([
			"div",
			{},
			[
				"span",
				{ style: keywordStyle.style + ";opacity:0.66" },
				"$ (internal): "
			],
			["object", { object: instance }]
		]);
		return blocks;
	}
	function createInstanceBlock(type, target) {
		target = extend$1({}, target);
		if (!Object.keys(target).length) return ["span", {}];
		return [
			"div",
			{ style: "line-height:1.25em;margin-bottom:0.6em" },
			[
				"div",
				{ style: "color:#476582" },
				type
			],
			[
				"div",
				{ style: "padding-left:1.25em" },
				...Object.keys(target).map((key) => {
					return [
						"div",
						{},
						[
							"span",
							keywordStyle,
							key + ": "
						],
						formatValue(target[key], false)
					];
				})
			]
		];
	}
	function formatValue(v, asRaw = true) {
		if (typeof v === "number") return [
			"span",
			numberStyle,
			v
		];
		else if (typeof v === "string") return [
			"span",
			stringStyle,
			JSON.stringify(v)
		];
		else if (typeof v === "boolean") return [
			"span",
			keywordStyle,
			v
		];
		else if (isObject(v)) return ["object", { object: asRaw ? /* @__PURE__ */ toRaw(v) : v }];
		else return [
			"span",
			stringStyle,
			String(v)
		];
	}
	function extractKeys(instance, type) {
		const Comp = instance.type;
		if (isFunction(Comp)) return;
		const extracted = {};
		for (const key in instance.ctx) if (isKeyOfType(Comp, key, type)) extracted[key] = instance.ctx[key];
		return extracted;
	}
	function isKeyOfType(Comp, key, type) {
		const opts = Comp[type];
		if (isArray(opts) && opts.includes(key) || isObject(opts) && key in opts) return true;
		if (Comp.extends && isKeyOfType(Comp.extends, key, type)) return true;
		if (Comp.mixins && Comp.mixins.some((m) => isKeyOfType(m, key, type))) return true;
	}
	function genRefFlag(v) {
		if (/* @__PURE__ */ isShallow(v)) return `ShallowRef`;
		if (v.effect) return `ComputedRef`;
		return `Ref`;
	}
	if (window.devtoolsFormatters) window.devtoolsFormatters.push(formatter);
	else window.devtoolsFormatters = [formatter];
}
// packages/runtime-core/src/helpers/withMemo.ts
function withMemo(memo, render, cache, index) {
	const cached = cache[index];
	if (cached && isMemoSame(cached, memo)) return cached;
	const ret = render();
	ret.memo = memo.slice();
	ret.cacheIndex = index;
	return cache[index] = ret;
}
function isMemoSame(cached, memo) {
	const prev = cached.memo;
	if (prev.length != memo.length) return false;
	for (let i = 0; i < prev.length; i++) if (hasChanged(prev[i], memo[i])) return false;
	if (isBlockTreeEnabled > 0 && currentBlock) currentBlock.push(cached);
	return true;
}
// packages/runtime-core/src/index.ts
const version = "3.6.0-rc.20";
const warn = !!(process.env.NODE_ENV !== "production") ? warn$1 : NOOP;
/**
* Runtime error messages. Only exposed in dev or esm builds.
* @internal
*/
const ErrorTypeStrings = ErrorTypeStrings$1;
const devtools = (process.env.NODE_ENV, devtools$1);
const setDevtoolsHook = (process.env.NODE_ENV, setDevtoolsHook$1);
/**
* SSR utils for \@vue/server-renderer. Only exposed in ssr-possible builds.
* @internal
*/
const ssrUtils = {
	createComponentInstance,
	setupComponent: setupComponent$1,
	renderComponentRoot,
	setCurrentRenderingInstance,
	isVNode,
	normalizeVNode,
	getComponentPublicInstance,
	ensureValidVNode,
	pushWarningContext,
	popWarningContext,
	VaporSlot,
	rawVaporSlotKey,
	invokeSlotFallback,
	filterSingleRoot,
	setBlockTrackingState,
	setDeferElementSlots
};
/**
* @internal only exposed in compat builds
*/
const resolveFilter = null;
/**
* @internal only exposed in compat builds.
*/
const compatUtils = null;
const DeprecationTypes = null;
// packages/runtime-dom/src/nodeOps.ts
let policy = void 0;
const tt = typeof window !== "undefined" && window.trustedTypes;
if (tt) try {
	policy = /*@__PURE__*/ tt.createPolicy("vue", { createHTML: (val) => val });
} catch (e) {
	process.env.NODE_ENV !== "production" && warn(`Error creating trusted types policy: ${e}`);
}
const unsafeToTrustedHTML = policy ? (val) => policy.createHTML(val) : (val) => val;
const svgNS = "http://www.w3.org/2000/svg";
const mathmlNS = "http://www.w3.org/1998/Math/MathML";
const doc = typeof document !== "undefined" ? document : null;
const templateContainer = doc && /*@__PURE__*/ doc.createElement("template");
const nodeOps = {
	insert: (child, parent, anchor) => {
		parent.insertBefore(child, anchor || null);
	},
	remove: (child) => {
		const parent = child.parentNode;
		if (parent) parent.removeChild(child);
	},
	createElement: (tag, namespace, is, props) => {
		const el = namespace === "svg" ? doc.createElementNS(svgNS, tag) : namespace === "mathml" ? doc.createElementNS(mathmlNS, tag) : is ? doc.createElement(tag, { is }) : doc.createElement(tag);
		if (tag === "select" && props && props.multiple != null) el.setAttribute("multiple", props.multiple);
		return el;
	},
	createText: (text) => doc.createTextNode(text),
	createComment: (text) => doc.createComment(text),
	setText: (node, text) => {
		node.nodeValue = text;
	},
	setElementText: (el, text) => {
		el.textContent = text;
	},
	parentNode: (node) => node.parentNode,
	nextSibling: (node) => node.nextSibling,
	querySelector: (selector) => doc.querySelector(selector),
	setScopeId(el, id) {
		el.setAttribute(id, "");
	},
	insertStaticContent(content, parent, anchor, namespace, start, end) {
		const before = anchor ? anchor.previousSibling : parent.lastChild;
		if (start && (start === end || start.nextSibling)) while (true) {
			parent.insertBefore(start.cloneNode(true), anchor);
			if (start === end || !(start = start.nextSibling)) break;
		}
		else {
			templateContainer.innerHTML = unsafeToTrustedHTML(namespace === "svg" ? `<svg>${content}</svg>` : namespace === "mathml" ? `<math>${content}</math>` : content);
			const template = templateContainer.content;
			if (namespace === "svg" || namespace === "mathml") {
				const wrapper = template.firstChild;
				while (wrapper.firstChild) template.appendChild(wrapper.firstChild);
				template.removeChild(wrapper);
			}
			parent.insertBefore(template, anchor);
		}
		return [before ? before.nextSibling : parent.firstChild, anchor ? anchor.previousSibling : parent.lastChild];
	}
};
// packages/runtime-dom/src/components/Transition.ts
const TRANSITION = "transition";
const ANIMATION = "animation";
const vtcKey = Symbol("_vtc");
const DOMTransitionPropsValidators = {
	name: String,
	type: String,
	css: {
		type: Boolean,
		default: true
	},
	duration: [
		String,
		Number,
		Object
	],
	enterFromClass: String,
	enterActiveClass: String,
	enterToClass: String,
	appearFromClass: String,
	appearActiveClass: String,
	appearToClass: String,
	leaveFromClass: String,
	leaveActiveClass: String,
	leaveToClass: String
};
const TransitionPropsValidators = /*@__PURE__*/ extend$1({}, BaseTransitionPropsValidators, DOMTransitionPropsValidators);
/**
* Wrap logic that attaches extra properties to Transition in a function
* so that it can be annotated as pure
*/
const decorate$2 = (t) => {
	t.displayName = "Transition";
	t.props = TransitionPropsValidators;
	return t;
};
/**
* DOM Transition is a higher-order-component based on the platform-agnostic
* base Transition component, with DOM-specific logic.
*/
const Transition = /*@__PURE__*/ decorate$2((props, { slots }) => h(BaseTransition, resolveTransitionProps(props), slots));
/**
* #3227 Incoming hooks may be merged into arrays when wrapping Transition
* with custom HOCs.
*/
const callHook = (hook, args = []) => {
	if (isArray(hook)) hook.forEach((h) => h(...args));
	else if (hook) hook(...args);
};
/**
* Check if a hook expects a callback (2nd arg), which means the user
* intends to explicitly control the end of the transition.
*/
const hasExplicitCallback = (hook) => {
	return hook ? isArray(hook) ? hook.some((h) => h.length > 1) : hook.length > 1 : false;
};
function resolveTransitionProps(rawProps) {
	const baseProps = {};
	for (const key in rawProps) if (!(key in DOMTransitionPropsValidators)) baseProps[key] = rawProps[key];
	if (rawProps.css === false) return baseProps;
	const { name = "v", type, duration, enterFromClass = `${name}-enter-from`, enterActiveClass = `${name}-enter-active`, enterToClass = `${name}-enter-to`, appearFromClass = enterFromClass, appearActiveClass = enterActiveClass, appearToClass = enterToClass, leaveFromClass = `${name}-leave-from`, leaveActiveClass = `${name}-leave-active`, leaveToClass = `${name}-leave-to` } = rawProps;
	const durations = normalizeDuration(duration);
	const enterDuration = durations && durations[0];
	const leaveDuration = durations && durations[1];
	const { onBeforeEnter, onEnter, onEnterCancelled, onLeave, onLeaveCancelled, onBeforeAppear = onBeforeEnter, onAppear = onEnter, onAppearCancelled = onEnterCancelled } = baseProps;
	const finishEnter = (el, isAppear, done, isCancelled) => {
		el._enterResolve = void 0;
		el._enterCancelled = isCancelled;
		removeTransitionClass(el, isAppear ? appearToClass : enterToClass);
		removeTransitionClass(el, isAppear ? appearActiveClass : enterActiveClass);
		done && done();
	};
	const finishLeave = (el, done) => {
		el._leaveResolve = void 0;
		el._isLeaving = false;
		removeTransitionClass(el, leaveFromClass);
		removeTransitionClass(el, leaveToClass);
		removeTransitionClass(el, leaveActiveClass);
		done && done();
	};
	const makeEnterHook = (isAppear) => {
		return (el, done) => {
			const hook = isAppear ? onAppear : onEnter;
			const resolve = () => {
				if (el._enterResolve === resolve) finishEnter(el, isAppear, done);
			};
			el._enterResolve = resolve;
			callHook(hook, [el, resolve]);
			nextFrame(() => {
				removeTransitionClass(el, isAppear ? appearFromClass : enterFromClass);
				if (el._enterResolve !== resolve) return;
				addTransitionClass(el, isAppear ? appearToClass : enterToClass);
				if (!hasExplicitCallback(hook)) whenTransitionEnds(el, type, enterDuration, resolve);
			});
		};
	};
	return extend$1(baseProps, {
		onBeforeEnter(el) {
			callHook(onBeforeEnter, [el]);
			addTransitionClass(el, enterFromClass);
			addTransitionClass(el, enterActiveClass);
		},
		onBeforeAppear(el) {
			callHook(onBeforeAppear, [el]);
			addTransitionClass(el, appearFromClass);
			addTransitionClass(el, appearActiveClass);
		},
		onEnter: makeEnterHook(false),
		onAppear: makeEnterHook(true),
		onLeave(el, done) {
			el._isLeaving = true;
			const resolve = () => {
				if (el._leaveResolve === resolve) finishLeave(el, done);
			};
			el._leaveResolve = resolve;
			addTransitionClass(el, leaveFromClass);
			if (!el._enterCancelled) {
				forceReflow(el);
				addTransitionClass(el, leaveActiveClass);
			} else {
				addTransitionClass(el, leaveActiveClass);
				forceReflow(el);
			}
			nextFrame(() => {
				if (el._leaveResolve !== resolve) return;
				removeTransitionClass(el, leaveFromClass);
				addTransitionClass(el, leaveToClass);
				if (!hasExplicitCallback(onLeave)) whenTransitionEnds(el, type, leaveDuration, resolve);
			});
			callHook(onLeave, [el, resolve]);
		},
		onEnterCancelled(el) {
			finishEnter(el, false, void 0, true);
			callHook(onEnterCancelled, [el]);
		},
		onAppearCancelled(el) {
			finishEnter(el, true, void 0, true);
			callHook(onAppearCancelled, [el]);
		},
		onLeaveCancelled(el) {
			finishLeave(el);
			callHook(onLeaveCancelled, [el]);
		}
	});
}
function normalizeDuration(duration) {
	if (duration == null) return null;
	else if (isObject(duration)) return [NumberOf(duration.enter), NumberOf(duration.leave)];
	else {
		const n = NumberOf(duration);
		return [n, n];
	}
}
function NumberOf(val) {
	const res = toNumber(val);
	if (!!(process.env.NODE_ENV !== "production")) assertNumber(res, "<transition> explicit duration");
	return res;
}
function addTransitionClass(el, cls) {
	cls.split(/\s+/).forEach((c) => c && el.classList.add(c));
	(el[vtcKey] || (el[vtcKey] = /* @__PURE__ */ new Set())).add(cls);
}
function removeTransitionClass(el, cls) {
	cls.split(/\s+/).forEach((c) => c && el.classList.remove(c));
	const _vtc = el[vtcKey];
	if (_vtc) {
		_vtc.delete(cls);
		if (!_vtc.size) el[vtcKey] = void 0;
	}
	const updateClass = el.$hoverUpdateClass;
	if (updateClass) updateClass();
}
function nextFrame(cb) {
	requestAnimationFrame(() => {
		requestAnimationFrame(cb);
	});
}
let endId = 0;
function whenTransitionEnds(el, expectedType, explicitTimeout, resolve) {
	const id = el._endId = ++endId;
	const resolveIfNotStale = () => {
		if (id === el._endId) resolve();
	};
	if (explicitTimeout != null) return setTimeout(resolveIfNotStale, explicitTimeout);
	const { type, timeout, propCount } = getTransitionInfo(el, expectedType);
	if (!type) return resolve();
	const endEvent = type + "end";
	let ended = 0;
	const end = () => {
		el.removeEventListener(endEvent, onEnd);
		resolveIfNotStale();
	};
	const onEnd = (e) => {
		if (e.target === el && ++ended >= propCount) end();
	};
	setTimeout(() => {
		if (ended < propCount) end();
	}, timeout + 1);
	el.addEventListener(endEvent, onEnd);
}
function getTransitionInfo(el, expectedType) {
	const styles = window.getComputedStyle(el);
	const getStyleProperties = (key) => (styles[key] || "").split(", ");
	const transitionDelays = getStyleProperties(`${TRANSITION}Delay`);
	const transitionDurations = getStyleProperties(`${TRANSITION}Duration`);
	const transitionTimeout = getTimeout(transitionDelays, transitionDurations);
	const animationDelays = getStyleProperties(`${ANIMATION}Delay`);
	const animationDurations = getStyleProperties(`${ANIMATION}Duration`);
	const animationTimeout = getTimeout(animationDelays, animationDurations);
	let type = null;
	let timeout = 0;
	let propCount = 0;
	if (expectedType === TRANSITION) {
		if (transitionTimeout > 0) {
			type = TRANSITION;
			timeout = transitionTimeout;
			propCount = transitionDurations.length;
		}
	} else if (expectedType === ANIMATION) {
		if (animationTimeout > 0) {
			type = ANIMATION;
			timeout = animationTimeout;
			propCount = animationDurations.length;
		}
	} else {
		timeout = Math.max(transitionTimeout, animationTimeout);
		type = timeout > 0 ? transitionTimeout > animationTimeout ? TRANSITION : ANIMATION : null;
		propCount = type ? type === TRANSITION ? transitionDurations.length : animationDurations.length : 0;
	}
	const hasTransform = type === TRANSITION && /\b(?:transform|all)(?:,|$)/.test(getStyleProperties(`${TRANSITION}Property`).toString());
	return {
		type,
		timeout,
		propCount,
		hasTransform
	};
}
function getTimeout(delays, durations) {
	while (delays.length < durations.length) delays = delays.concat(delays);
	return Math.max(...durations.map((d, i) => toMs(d) + toMs(delays[i])));
}
function toMs(s) {
	if (s === "auto") return 0;
	return Number(s.slice(0, -1).replace(",", ".")) * 1e3;
}
function forceReflow(el) {
	return (el ? el.ownerDocument : document).body.offsetHeight;
}
// packages/runtime-dom/src/modules/class.ts
function patchClass(el, value, isSVG) {
	const transitionClasses = el[vtcKey];
	if (transitionClasses) value = (value ? [value, ...transitionClasses] : [...transitionClasses]).join(" ");
	if (value == null) el.removeAttribute("class");
	else if (isSVG) el.setAttribute("class", value);
	else el.className = value;
}
// packages/runtime-dom/src/directives/vShow.ts
const vShowOriginalDisplay = Symbol("_vod");
const vShowHidden = Symbol("_vsh");
const vShow = {
	name: "show",
	beforeMount(el, { value }, vnode) {
		el[vShowOriginalDisplay] = resolveOriginalDisplay(el, vnode);
		const { transition } = vnode;
		if (transition && value) transition.beforeEnter(el);
		else setDisplay$1(el, value);
	},
	mounted(el, { value }, { transition }) {
		if (transition && value) transition.enter(el);
	},
	updated(el, { value, oldValue }, { transition }) {
		if (!value === !oldValue) return;
		if (transition) {
			if (value) {
				transition.beforeEnter(el);
				setDisplay$1(el, true);
				transition.enter(el);
			} else transition.leave(el, () => {
				setDisplay$1(el, false);
			});
		} else setDisplay$1(el, value);
	},
	beforeUnmount(el, { value }) {
		setDisplay$1(el, value);
	}
};
function setDisplay$1(el, value) {
	el.style.display = value ? el[vShowOriginalDisplay] : "none";
	el[vShowHidden] = !value;
}
let scratch;
function resolveOriginalDisplay(el, { props }) {
	let display = el.style.display;
	const style = props && props.style;
	if (display === "none" && style) {
		patchStyle(scratch || (scratch = document.createElement("div")), null, style);
		display = scratch.style.display;
		scratch.style.cssText = "";
	}
	return display === "none" ? "" : display;
}
function initVShowForSSR() {
	vShow.getSSRProps = ({ value }) => {
		if (!value) return { style: { display: "none" } };
	};
}
// packages/runtime-dom/src/helpers/useCssVars.ts
const CSS_VAR_TEXT = Symbol(!!(process.env.NODE_ENV !== "production") ? "CSS_VAR_TEXT" : "");
/**
* Runtime helper for SFC's CSS variable injection feature.
* @private
*/
function useCssVars(getter) {
	const instance = getCurrentInstance();
	/* v8 ignore start */
	if (!instance) {
		process.env.NODE_ENV !== "production" && warn(`useCssVars is called without current active component instance.`);
		return;
	}
	/* v8 ignore stop */
	const getVars = () => getter(instance.proxy);
	if (!!(process.env.NODE_ENV !== "production")) instance.getCssVars = getVars;
	const updateTeleports = (vars = getVars()) => {
		Array.from(document.querySelectorAll(`[data-v-owner="${instance.uid}"]`)).forEach((node) => setVarsOnNode(node, vars));
	};
	const owner = {
		uid: String(instance.uid),
		update: updateTeleports
	};
	onScopeDispose(() => owner.update = void 0);
	instance.ut = (start, end) => {
		if (start) {
			start[TELEPORT_KEY] = [end, owner];
			observeTeleport(start);
			markTeleport(start);
		}
		updateTeleports();
	};
	const applyCssVars = (vars = getVars()) => {
		if (instance.ce) setVarsOnNode(instance.ce, vars);
		else setVarsOnVNode(instance.subTree, vars);
		updateTeleports(vars);
	};
	onBeforeUpdate(() => {
		queuePostFlushCb(applyCssVars);
	});
	onMounted(() => {
		watch(() => {
			const vars = getVars();
			extend$1({}, vars);
			applyCssVars(vars);
		}, NOOP, { flush: "post" });
		const ob = new MutationObserver(() => applyCssVars());
		ob.observe(instance.subTree.el.parentNode, { childList: true });
		onUnmounted(() => ob.disconnect());
	});
}
const TELEPORT_KEY = Symbol(!!(process.env.NODE_ENV !== "production") ? "TELEPORT_KEY" : "");
function markTeleport(start, added) {
	const [end, owner] = start[TELEPORT_KEY];
	let update;
	if (owner.update) {
		for (let node = start; node && node !== end; node = node.nextSibling) if (node.nodeType === 1 && (!added || (added === true || added.has(node)) && (node.getAttribute("data-v-owner") || owner.uid) === owner.uid)) {
			node.setAttribute("data-v-owner", owner.uid);
			update = owner.update;
		}
	}
	return update;
}
function observeTeleport(start) {
	const container = start.parentNode;
	if (container) {
		let starts = container[TELEPORT_KEY];
		if (!starts) {
			starts = container[TELEPORT_KEY] = /* @__PURE__ */ new Set();
			new MutationObserver(onTeleportMutations).observe(container, { childList: true });
		}
		starts.add(start);
	}
}
function onTeleportMutations(records, ob) {
	const container = records[0].target;
	const starts = container[TELEPORT_KEY];
	const added = /* @__PURE__ */ new Set();
	for (const { addedNodes } of records) addedNodes.forEach((node) => added.add(node));
	const updates = /* @__PURE__ */ new Set();
	starts.forEach((start) => {
		if (start.parentNode !== container) {
			starts.delete(start);
			observeTeleport(start);
			updates.add(markTeleport(start, true));
		} else if (added.size) updates.add(markTeleport(start, added));
	});
	updates.forEach((update) => update && update());
	if (!starts.size) {
		ob.disconnect();
		container[TELEPORT_KEY] = void 0;
	}
}
function setVarsOnVNode(vnode, vars) {
	if (vnode.shapeFlag & 128) {
		const suspense = vnode.suspense;
		vnode = suspense.activeBranch;
		if (suspense.pendingBranch && !suspense.isHydrating) suspense.effects.push(() => {
			setVarsOnVNode(suspense.activeBranch, vars);
		});
	}
	while (vnode.component) {
		const component = vnode.component;
		if (isVaporInteropEnabled && component.vapor) {
			component.appContext.vapor.applyCssVars(vnode, vars);
			return;
		}
		vnode = vnode.component.subTree;
	}
	if (vnode.shapeFlag & 1 && vnode.el) setVarsOnNode(vnode.el, vars);
	else if (isVaporInteropEnabled && vnode.vb) vnode.ctx.appContext.vapor.applyCssVars(vnode, vars);
	else if (vnode.type === Fragment) vnode.children.forEach((c) => setVarsOnVNode(c, vars));
	else if (vnode.type === Static) {
		let { el, anchor } = vnode;
		while (el) {
			setVarsOnNode(el, vars);
			if (el === anchor) break;
			el = el.nextSibling;
		}
	}
}
/**
* @internal
* shared between vdom and vapor
*/
function setVarsOnNode(el, vars) {
	if (el.nodeType === 1) {
		const style = el.style;
		let cssText = "";
		for (const key in vars) {
			const value = normalizeRpx(normalizeCssVarValue(vars[key]));
			style.setProperty(`--${key}`, value);
			cssText += `--${key}: ${value};`;
		}
		style[CSS_VAR_TEXT] = cssText;
	}
}
// packages/runtime-dom/src/modules/style.ts
const displayRE = /(?:^|;)\s*display\s*:/;
function patchStyle(el, prev, next) {
	const style = el.style;
	const isCssString = isString(next);
	let hasControlledDisplay = false;
	if (next && !isCssString) {
		if (prev) {
			if (!isString(prev)) {
				for (const key in prev) if (next[key] == null) setStyle$1(style, key, "");
			} else for (const prevStyle of prev.split(";")) {
				const key = prevStyle.slice(0, prevStyle.indexOf(":")).trim();
				if (next[key] == null) setStyle$1(style, key, "");
			}
		}
		for (const key in next) {
			if (key === "display") hasControlledDisplay = true;
			const value = next[key];
			if (value != null) {
				if (!shouldPreserveTextareaResizeStyle(el, key, !isString(prev) && prev ? prev[key] : void 0, value)) setStyle$1(style, key, value);
			} else setStyle$1(style, key, "");
		}
	} else if (isCssString) {
		if (prev !== next) {
			const cssVarText = style[CSS_VAR_TEXT];
			if (cssVarText) next += ";" + cssVarText;
			style.cssText = normalizeRpx(next);
			hasControlledDisplay = displayRE.test(next);
		}
	} else if (prev) {
		const cssVarText = style[CSS_VAR_TEXT];
		if (cssVarText) style.cssText = cssVarText;
		else el.removeAttribute("style");
	}
	if (vShowOriginalDisplay in el) {
		if (!isCssString || prev !== next) el[vShowOriginalDisplay] = hasControlledDisplay ? style.display : "";
		if (el[vShowHidden]) style.display = "none";
	}
}
const semicolonRE = /[^\\];\s*$/;
const importantRE = /\s*!important$/;
function setStyle$1(style, name, rawVal) {
	if (isArray(rawVal)) rawVal.forEach((v) => setStyle$1(style, name, v));
	else {
		const val = rawVal == null ? "" : normalizeRpx(String(rawVal));
		if (!!(process.env.NODE_ENV !== "production")) {
			if (semicolonRE.test(val)) warn(`Unexpected semicolon at the end of '${name}' style value: '${val}'`);
		}
		if (name.startsWith("--")) {
			if (importantRE.test(val)) style.setProperty(name, val.replace(importantRE, ""), "important");
			else style.setProperty(name, val);
		} else {
			const prefixed = autoPrefix(style, name);
			if (importantRE.test(val)) style.setProperty(hyphenate(prefixed), val.replace(importantRE, ""), "important");
			else style[prefixed] = val;
		}
	}
}
const prefixes = [
	"Webkit",
	"Moz",
	"ms"
];
const prefixCache = {};
function autoPrefix(style, rawName) {
	const cached = prefixCache[rawName];
	if (cached) return cached;
	let name = camelize(rawName);
	if (name !== "filter" && name in style) return prefixCache[rawName] = name;
	name = capitalize$1(name);
	for (let i = 0; i < prefixes.length; i++) {
		const prefixed = prefixes[i] + name;
		if (prefixed in style) return prefixCache[rawName] = prefixed;
	}
	return rawName;
}
/**
* Browsers update textarea width/height directly during native resize.
* Only special-case this common textarea path for now; other resize scenarios
* still follow normal vnode style patching.
*/
function shouldPreserveTextareaResizeStyle(el, key, prev, next) {
	return el.tagName === "TEXTAREA" && (key === "width" || key === "height") && isString(next) && prev === next;
}
// packages/runtime-dom/src/modules/attrs.ts
const xlinkNS = "http://www.w3.org/1999/xlink";
function patchAttr(el, key, value, isSVG, isBoolean = isSpecialBooleanAttr(key)) {
	if (isSVG && key.startsWith("xlink:")) {
		if (value == null) el.removeAttributeNS(xlinkNS, key.slice(6));
		else el.setAttributeNS(xlinkNS, key, value);
	} else if (value == null || isBoolean && !includeBooleanAttr(value)) el.removeAttribute(key);
	else el.setAttribute(key, isBoolean ? "" : isSymbol(value) ? String(value) : value);
}
// packages/runtime-dom/src/modules/props.ts
function patchDOMProp(el, key, value, parentComponent, attrName) {
	if (key === "innerHTML" || key === "textContent") {
		if (value != null) el[key] = key === "innerHTML" ? unsafeToTrustedHTML(value) : value;
		return;
	}
	const tag = el.tagName;
	if (key === "value" && canSetValueDirectly(tag)) {
		const oldValue = tag === "OPTION" ? el.getAttribute("value") || "" : el.value;
		const newValue = value == null ? el.type === "checkbox" ? "on" : "" : String(value);
		if (oldValue !== newValue || !("_value" in el)) el.value = newValue;
		if (value == null) el.removeAttribute(key);
		el._value = value;
		return;
	}
	let needRemove = false;
	if (value === "" || value == null) {
		const type = typeof el[key];
		if (type === "boolean") value = includeBooleanAttr(value);
		else if (value == null && type === "string") {
			value = "";
			needRemove = true;
		} else if (type === "number") {
			value = 0;
			needRemove = true;
		}
	}
	try {
		el[key] = value;
	} catch (e) {
		if (!!(process.env.NODE_ENV !== "production") && !needRemove) warn(`Failed setting prop "${key}" on <${tag.toLowerCase()}>: value ${value} is invalid.`, e);
	}
	needRemove && el.removeAttribute(attrName || key);
}
// packages/runtime-dom/src/modules/events.ts
function addEventListener$1(el, event, handler, options) {
	el.addEventListener(event, handler, options);
}
function removeEventListener(el, event, handler, options) {
	el.removeEventListener(event, handler, options);
}
const veiKey = Symbol("_vei");
function patchEvent(el, rawName, prevValue, nextValue, instance = null) {
	const invokers = el[veiKey] || (el[veiKey] = {});
	const existingInvoker = invokers[rawName];
	if (nextValue && existingInvoker) existingInvoker.value = !!(process.env.NODE_ENV !== "production") ? sanitizeEventValue(nextValue, rawName) : nextValue;
	else {
		const [name, options] = parseEventName(rawName);
		if (nextValue) addEventListener$1(el, name, invokers[rawName] = createInvoker$1(!!(process.env.NODE_ENV !== "production") ? sanitizeEventValue(nextValue, rawName) : nextValue, instance), options);
		else if (existingInvoker) {
			removeEventListener(el, name, existingInvoker, options);
			invokers[rawName] = void 0;
		}
	}
}
const optionsModifierRE = /(Once|Passive|Capture)$/;
const optionsModifierEventRE = /^on:?(?:Once|Passive|Capture)$/;
function parseEventName(name) {
	let options;
	let m;
	while ((m = name.match(optionsModifierRE)) && !optionsModifierEventRE.test(name)) {
		if (!options) options = {};
		name = name.slice(0, name.length - m[1].length);
		options[m[1].toLowerCase()] = true;
	}
	return [name[2] === ":" ? name.slice(3) : hyphenate(name.slice(2)), options];
}
let cachedNow = 0;
const p = /*@__PURE__*/ Promise.resolve();
const getNow = () => cachedNow || (p.then(() => cachedNow = 0), cachedNow = Date.now());
function createInvoker$1(initialValue, instance) {
	const invoker = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= invoker.attached) return;
		const value = invoker.value;
		if (isArray(value)) {
			const originalStop = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				originalStop.call(e);
				e._stopped = true;
			};
			const handlers = value.slice();
			const args = [e];
			for (let i = 0; i < handlers.length; i++) {
				if (e._stopped) break;
				const handler = handlers[i];
				if (handler) callWithAsyncErrorHandling(handler, instance, 5, args);
			}
		} else callWithAsyncErrorHandling(value, instance, 5, [e]);
	};
	invoker.value = initialValue;
	invoker.attached = getNow();
	return invoker;
}
function sanitizeEventValue(value, propName) {
	if (isFunction(value) || isArray(value)) return value;
	warn(`Wrong type passed as event handler to ${propName} - did you forget @ or : in front of your prop?\nExpected function or array of functions, received type ${typeof value}.`);
	return NOOP;
}
// packages/runtime-dom/src/patchProp.ts
const patchProp = (el, key, prevValue, nextValue, namespace, parentComponent) => {
	const isSVG = namespace === "svg";
	if (key === "class") patchClass(el, nextValue, isSVG);
	else if (key === "style") patchStyle(el, prevValue, nextValue);
	else if (isOn(key)) {
		if (!isModelListener(key)) patchEvent(el, key, prevValue, nextValue, parentComponent);
	} else if (key[0] === "." ? (key = key.slice(1), true) : key[0] === "^" ? (key = key.slice(1), false) : shouldSetAsProp(el, key, nextValue, isSVG)) {
		patchDOMProp(el, key, nextValue, parentComponent);
		if (!el.tagName.includes("-") && (key === "value" || key === "checked" || key === "selected")) patchAttr(el, key, nextValue, isSVG, key !== "value");
	} else if (el._isVueCE && (shouldSetAsPropForVueCE(el, key) || el._def.__asyncLoader && (/[A-Z]/.test(key) || !isString(nextValue)))) patchDOMProp(el, camelize$1(key), nextValue, parentComponent, key);
	else {
		if (key === "true-value") el._trueValue = nextValue;
		else if (key === "false-value") el._falseValue = nextValue;
		patchAttr(el, key, nextValue, isSVG);
	}
};
function shouldSetAsProp(el, key, value, isSVG) {
	if (isSVG) {
		if (key === "innerHTML" || key === "textContent") return true;
		if (key in el && isNativeOn(key) && isFunction(value)) return true;
		return false;
	}
	if (shouldSetAsAttr(el.tagName, key)) return false;
	if (isNativeOn(key) && isString(value)) return false;
	return key in el;
}
function shouldSetAsPropForVueCE(el, key) {
	const props = el._def.props;
	if (!props) return false;
	const camelKey = camelize$1(key);
	return Array.isArray(props) ? props.some((prop) => camelize$1(prop) === camelKey) : Object.keys(props).some((prop) => camelize$1(prop) === camelKey);
}
// packages/runtime-dom/src/apiCustomElement.ts
const REMOVAL = {};
/*@__NO_SIDE_EFFECTS__*/
function defineCustomElement(options, extraOptions, _createApp) {
	let Comp = /* @__PURE__ */ defineComponent(options, extraOptions);
	if (isPlainObject(Comp)) Comp = extend$1({}, Comp, extraOptions);
	class VueCustomElement extends VueElement {
		constructor(initialProps) {
			super(Comp, initialProps, _createApp);
		}
	}
	VueCustomElement.def = Comp;
	return VueCustomElement;
}
const defineSSRCustomElement = /* @__NO_SIDE_EFFECTS__ */ ((options, extraOptions) => {
	return /* @__PURE__ */ defineCustomElement(options, extraOptions, createSSRApp);
});
const BaseClass = typeof HTMLElement !== "undefined" ? HTMLElement : class {};
/**
* @internal
*/
let isCustomElementDefined = false;
var VueElementBase = class VueElementBase extends BaseClass {
	constructor(def, props = {}, createAppFn) {
		super();
		this._isVueCE = true;
		this._instance = null;
		this._app = null;
		this._connected = false;
		this._resolved = false;
		this._numberProps = null;
		this._styleChildren = /* @__PURE__ */ new WeakSet();
		this._styleAnchors = /* @__PURE__ */ new WeakMap();
		this._patching = false;
		this._dirty = false;
		this._ob = null;
		isCustomElementDefined = true;
		this._def = def;
		this._props = props;
		this._createApp = createAppFn;
		this._nonce = def.nonce;
		if (this._needsHydration()) this._root = this.shadowRoot;
		else if (def.shadowRoot !== false) {
			this.attachShadow(extend$1({}, def.shadowRootOptions, { mode: "open" }));
			this._root = this.shadowRoot;
		} else this._root = this;
	}
	connectedCallback() {
		if (!this.isConnected) return;
		if (!this.shadowRoot && !this._resolved) this._parseSlots();
		this._connected = true;
		let parent = this;
		while (parent = parent && (parent.assignedSlot || parent.parentNode || parent.host)) if (parent instanceof VueElementBase) {
			this._parent = parent;
			break;
		}
		if (!this._instance) {
			if (this._resolved) this._mountComponent(this._def);
			else if (parent && parent._pendingResolve) this._pendingResolve = parent._pendingResolve.then(() => {
				this._pendingResolve = void 0;
				if (this.isConnected) return this._resolveDef();
			});
			else this._resolveDef();
		}
	}
	disconnectedCallback() {
		this._connected = false;
		nextTick(() => {
			if (!this._connected) {
				if (this._ob) {
					this._ob.disconnect();
					this._ob = null;
				}
				this._unmount();
				if (this._teleportTargets) {
					this._teleportTargets.clear();
					this._teleportTargets = void 0;
				}
			}
		});
	}
	_setParent(parent = this._parent) {
		if (parent && this._instance) {
			this._instance.parent = parent._instance;
			this._inheritParentContext(parent);
		}
	}
	_inheritParentContext(parent = this._parent) {
		if (parent && this._app) Object.setPrototypeOf(this._app._context.provides, parent._instance.provides);
	}
	_processMutations(mutations) {
		for (const m of mutations) this._setAttr(m.attributeName);
	}
	/**
	* resolve inner component definition (handle possible async component)
	*/
	_resolveDef() {
		if (this._pendingResolve) return this._pendingResolve;
		for (let i = 0; i < this.attributes.length; i++) this._setAttr(this.attributes[i].name);
		this._ob = new MutationObserver(this._processMutations.bind(this));
		this._ob.observe(this, { attributes: true });
		const resolve = (def) => {
			this._resolved = true;
			this._pendingResolve = void 0;
			const { props, styles } = def;
			let numberProps;
			if (props && !isArray(props)) for (const key in props) {
				const opt = props[key];
				if (opt === Number || opt && opt.type === Number) {
					if (key in this._props) this._props[key] = toNumber(this._props[key]);
					(numberProps || (numberProps = Object.create(null)))[camelize$1(key)] = true;
				}
			}
			this._numberProps = numberProps;
			this._resolveProps(def);
			if (this.shadowRoot) this._applyStyles(styles);
			else if (!!(process.env.NODE_ENV !== "production") && styles) warn("Custom element style injection is not supported when using shadowRoot: false");
			if (this._connected) this._mountComponent(def);
		};
		const asyncDef = this._def.__asyncLoader;
		if (asyncDef) {
			const { configureApp } = this._def;
			this._pendingResolve = asyncDef().then((def) => {
				def.configureApp = configureApp;
				this._def = def;
				resolve(def);
			});
			return this._pendingResolve;
		} else resolve(this._def);
	}
	_mountComponent(def) {
		this._mount(def);
		this._processExposed();
	}
	_processExposed() {
		const exposed = this._instance && this._instance.exposed;
		if (!exposed) return;
		for (const key in exposed) if (!hasOwn(this, key)) Object.defineProperty(this, key, { get: () => unref(exposed[key]) });
		else if (!!(process.env.NODE_ENV !== "production")) warn(`Exposed property "${key}" already exists on custom element.`);
	}
	_processInstance() {
		this._instance.ce = this;
		this._instance.isCE = true;
		if (!!(process.env.NODE_ENV !== "production")) this._instance.ceReload = (newStyles) => {
			if (this._styles) {
				this._styles.forEach((s) => this._root.removeChild(s));
				this._styles.length = 0;
			}
			this._styleAnchors.delete(this._def);
			this._applyStyles(newStyles);
			this._instance = null;
			this._update();
		};
		const dispatch = (event, args) => {
			this.dispatchEvent(new CustomEvent(event, isPlainObject(args[0]) ? extend$1({ detail: args }, args[0]) : { detail: args }));
		};
		this._instance.emit = (event, ...args) => {
			dispatch(event, args);
			if (hyphenate(event) !== event) dispatch(hyphenate(event), args);
		};
		this._setParent();
	}
	_resolveProps(def) {
		const { props } = def;
		const declaredPropKeys = isArray(props) ? props : Object.keys(props || {});
		for (const key of Object.keys(this)) if (key[0] !== "_" && declaredPropKeys.includes(key)) this._setProp(key, this[key]);
		for (const key of declaredPropKeys.map(camelize$1)) {
			if (!!(process.env.NODE_ENV !== "production") && key in Object.getPrototypeOf(this)) warn(`Custom element prop "${key}" conflicts with an existing property on the element and will overwrite it.`);
			Object.defineProperty(this, key, {
				get() {
					return this._getProp(key);
				},
				set(val) {
					this._setProp(key, val, true, !this._patching);
				}
			});
		}
	}
	_setAttr(key) {
		if (key.startsWith("data-v-")) return;
		const has = this.hasAttribute(key);
		let value = has ? this.getAttribute(key) : REMOVAL;
		const camelKey = camelize$1(key);
		if (has && this._numberProps && this._numberProps[camelKey]) value = toNumber(value);
		this._setProp(camelKey, value, false, true);
	}
	/**
	* @internal
	*/
	_getProp(key) {
		return this._props[key];
	}
	/**
	* @internal
	*/
	_setProp(key, val, shouldReflect = true, shouldUpdate = false) {
		if (val !== this._props[key]) {
			this._dirty = true;
			if (val === REMOVAL) delete this._props[key];
			else {
				this._props[key] = val;
				if (key === "key" && this._app && this._app._ceVNode) this._app._ceVNode.key = val;
			}
			if (shouldUpdate && this._instance) this._update();
			if (shouldReflect) {
				const ob = this._ob;
				if (ob) {
					this._processMutations(ob.takeRecords());
					ob.disconnect();
				}
				if (val === true) this.setAttribute(hyphenate(key), "");
				else if (typeof val === "string" || typeof val === "number") this.setAttribute(hyphenate(key), val + "");
				else if (!val) this.removeAttribute(hyphenate(key));
				ob && ob.observe(this, { attributes: true });
			}
		}
	}
	_applyStyles(styles, owner, parentComp) {
		if (!styles) return;
		if (owner) {
			if (owner === this._def || this._styleChildren.has(owner)) return;
			this._styleChildren.add(owner);
		}
		const nonce = this._nonce;
		const root = this.shadowRoot;
		const insertionAnchor = parentComp ? this._getStyleAnchor(parentComp) || this._getStyleAnchor(this._def) : this._getRootStyleInsertionAnchor(root);
		let last = null;
		for (let i = styles.length - 1; i >= 0; i--) {
			const s = document.createElement("style");
			if (nonce) s.setAttribute("nonce", nonce);
			s.textContent = styles[i];
			root.insertBefore(s, last || insertionAnchor);
			last = s;
			if (i === 0) {
				if (!parentComp) this._styleAnchors.set(this._def, s);
				if (owner) this._styleAnchors.set(owner, s);
			}
			if (!!(process.env.NODE_ENV !== "production")) {
				if (owner) {
					if (owner.__hmrId) {
						if (!this._childStyles) this._childStyles = /* @__PURE__ */ new Map();
						let entry = this._childStyles.get(owner.__hmrId);
						if (!entry) this._childStyles.set(owner.__hmrId, entry = []);
						entry.push(s);
					}
				} else (this._styles || (this._styles = [])).push(s);
			}
		}
	}
	_getStyleAnchor(comp) {
		if (!comp) return null;
		const anchor = this._styleAnchors.get(comp);
		if (anchor && anchor.parentNode === this.shadowRoot) return anchor;
		if (anchor) this._styleAnchors.delete(comp);
		return null;
	}
	_getRootStyleInsertionAnchor(root) {
		for (let i = 0; i < root.childNodes.length; i++) {
			const node = root.childNodes[i];
			if (!(node instanceof HTMLStyleElement)) return node;
		}
		return null;
	}
	/**
	* Only called when shadowRoot is false
	*/
	_parseSlots() {
		const slots = this._slots = {};
		let n;
		while (n = this.firstChild) {
			const slotName = n.nodeType === 1 && n.getAttribute("slot") || "default";
			(slots[slotName] || (slots[slotName] = [])).push(n);
			this.removeChild(n);
		}
	}
	/**
	* Only called when shadowRoot is false
	*/
	_renderSlots() {
		const outlets = this._getSlots();
		const scopeId = this._instance.type.__scopeId;
		for (let i = 0; i < outlets.length; i++) {
			const o = outlets[i];
			const slotName = o.getAttribute("name") || "default";
			const content = this._slots[slotName];
			const parent = o.parentNode;
			if (content) for (const n of content) {
				if (scopeId && n.nodeType === 1) {
					const id = scopeId + "-s";
					const walker = document.createTreeWalker(n, 1);
					n.setAttribute(id, "");
					let child;
					while (child = walker.nextNode()) child.setAttribute(id, "");
				}
				parent.insertBefore(n, o);
			}
			else while (o.firstChild) parent.insertBefore(o.firstChild, o);
			parent.removeChild(o);
		}
	}
	/**
	* @internal
	*/
	_getSlots() {
		const roots = [this];
		if (this._teleportTargets) roots.push(...this._teleportTargets);
		const slots = /* @__PURE__ */ new Set();
		for (const root of roots) {
			const found = root.querySelectorAll("slot");
			for (let i = 0; i < found.length; i++) slots.add(found[i]);
		}
		return Array.from(slots);
	}
	/**
	* @internal
	*/
	_injectChildStyle(comp, parentComp) {
		this._applyStyles(comp.styles, comp, parentComp);
	}
	/**
	* @internal
	*/
	_beginPatch() {
		this._patching = true;
		this._dirty = false;
	}
	/**
	* @internal
	*/
	_endPatch() {
		this._patching = false;
		if (this._dirty && this._instance) this._update();
	}
	/**
	* @internal
	*/
	_hasShadowRoot() {
		return this._root !== this;
	}
	/**
	* @internal
	*/
	_removeChildStyle(comp) {
		if (!!(process.env.NODE_ENV !== "production")) {
			this._styleChildren.delete(comp);
			this._styleAnchors.delete(comp);
			if (this._childStyles && comp.__hmrId) {
				const oldStyles = this._childStyles.get(comp.__hmrId);
				if (oldStyles) {
					oldStyles.forEach((s) => this._root.removeChild(s));
					oldStyles.length = 0;
				}
			}
		}
	}
};
var VueElement = class extends VueElementBase {
	constructor(def, props = {}, createAppFn = createApp) {
		super(def, props, createAppFn);
	}
	_needsHydration() {
		if (this.shadowRoot && this._createApp !== createApp) return true;
		else if (!!(process.env.NODE_ENV !== "production") && this.shadowRoot) warn("Custom element has pre-rendered declarative shadow root but is not defined as hydratable. Use `defineSSRCustomElement`.");
		return false;
	}
	_mount(def) {
		if ((!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) && !def.name) def.name = "VueElement";
		this._app = this._createApp(def);
		this._inheritParentContext();
		if (def.configureApp) def.configureApp(this._app);
		this._app._ceVNode = this._createVNode();
		this._app.mount(this._root);
	}
	_update() {
		if (!this._app) return;
		const vnode = this._createVNode();
		vnode.appContext = this._app._context;
		render(vnode, this._root);
	}
	_unmount() {
		if (this._app) this._app.unmount();
		if (this._instance && this._instance.ce) this._instance.ce = void 0;
		this._app = this._instance = null;
	}
	_createVNode() {
		const baseProps = {};
		if (!this.shadowRoot) baseProps.onVnodeMounted = baseProps.onVnodeUpdated = this._renderSlots.bind(this);
		const vnode = createVNode(this._def, extend$1(baseProps, this._props));
		if (!this._instance) vnode.ce = (instance) => {
			this._instance = instance;
			this._processInstance();
		};
		return vnode;
	}
};
function useHost(caller) {
	const instance = useInstanceInfo();
	const el = instance && instance.ce;
	if (el) return el;
	else if (!!(process.env.NODE_ENV !== "production")) {
		if (!instance) warn(`${caller || "useHost"} called without an active component instance.`);
		else warn(`${caller || "useHost"} can only be used in components defined via defineCustomElement.`);
	}
	return null;
}
/**
* Retrieve the shadowRoot of the current custom element. Only usable in setup()
* of a `defineCustomElement` component.
*/
function useShadowRoot() {
	const el = !!(process.env.NODE_ENV !== "production") ? useHost("useShadowRoot") : useHost();
	return el && el.shadowRoot;
}
// packages/runtime-dom/src/helpers/useCssModule.ts
function useCssModule(name = "$style") {
	{
		const instance = useInstanceInfo();
		if (!instance) {
			process.env.NODE_ENV !== "production" && warn(`useCssModule must be called inside setup()`);
			return EMPTY_OBJ;
		}
		const modules = instance.type.__cssModules;
		if (!modules) {
			process.env.NODE_ENV !== "production" && warn(`Current instance does not have CSS modules injected.`);
			return EMPTY_OBJ;
		}
		const mod = modules[name];
		if (!mod) {
			process.env.NODE_ENV !== "production" && warn(`Current instance does not have CSS module named "${name}".`);
			return EMPTY_OBJ;
		}
		return mod;
	}
}
// packages/runtime-dom/src/components/TransitionGroup.ts
const positionMap = /* @__PURE__ */ new WeakMap();
const newPositionMap = /* @__PURE__ */ new WeakMap();
const moveCbKey = Symbol("_moveCb");
const enterCbKey$1 = Symbol("_enterCb");
const pendingGroups = /* @__PURE__ */ new WeakMap();
/**
* Wrap logic that modifies TransitionGroup properties in a function
* so that it can be annotated as pure
*/
const decorate$1 = (t) => {
	delete t.props.mode;
	return t;
};
const TransitionGroup = /*@__PURE__*/ withTransitionEnabled(/* @__PURE__ */ decorate$1({
	name: "TransitionGroup",
	props: /*@__PURE__*/ extend$1({}, TransitionPropsValidators, {
		tag: String,
		moveClass: String
	}),
	setup(props, { slots }) {
		const instance = getCurrentInstance();
		const state = useTransitionState();
		const group = {
			props: {},
			state,
			instance
		};
		let prevChildren;
		let children;
		let origins;
		let moves;
		const recordPosition = (node, child) => {
			const el = node;
			if (el[vShowHidden]) return;
			if (child) setTransitionHooks(child, resolveTransitionHooks(child, group.props, state, instance));
			prevChildren.push(el);
			positionMap.set(el, getPosition(el));
		};
		const willMove = () => {
			if (moves === void 0) moves = prevChildren.length > 0 && hasCSSTransform(prevChildren[0], instance.vnode.el, resolveMoveClass(props));
			return moves;
		};
		onUpdated(() => {
			pendingGroups.delete(instance);
			if (!willMove()) {
				prevChildren = [];
				origins = void 0;
				return;
			}
			const moveClass = resolveMoveClass(props);
			prevChildren.forEach(callPendingCbs);
			const shift = origins && getOriginShift(origins, instance.vnode.el);
			origins = void 0;
			prevChildren.forEach((el) => newPositionMap.set(el, getPosition(el, shift)));
			const movedChildren = prevChildren.filter(applyTranslation);
			forceReflow(instance.vnode.el);
			movedChildren.forEach((el) => handleMovedChildren(el, moveClass));
			prevChildren = [];
		});
		return () => {
			const rawProps = /* @__PURE__ */ toRaw(props);
			const cssTransitionProps = group.props = resolveTransitionProps(rawProps);
			let tag = rawProps.tag || Fragment;
			prevChildren = [];
			moves = void 0;
			if (children) for (let i = 0; i < children.length; i++) {
				const child = children[i];
				if (child.el && child.el instanceof Element) recordPosition(child.el, child);
				else if (isVaporInteropEnabled && (child.component || child.vs && child.vb) && instance.appContext.vapor) instance.appContext.vapor.forEachGroupChild(child, recordPosition);
			}
			children = slots.default ? getTransitionRawChildren(slots.default()) : [];
			for (let i = 0; i < children.length; i++) {
				const child = children[i];
				if (isVaporInteropEnabled && child.vs) child.vs.group = group;
				else if (child.key != null) setTransitionHooks(child, resolveTransitionHooks(child, cssTransitionProps, state, instance));
				else if (!!(process.env.NODE_ENV !== "production") && child.type !== Text$1) warn(`<TransitionGroup> children must be keyed.`);
			}
			if (prevChildren.length) {
				const root = instance.vnode.el;
				origins = getOrigins(instance, root);
				pendingGroups.set(instance, {
					root,
					willMove
				});
			}
			return createVNode(tag, null, children);
		};
	}
}));
function callPendingCbs(el) {
	if (el[moveCbKey]) el[moveCbKey]();
	if (el[enterCbKey$1]) el[enterCbKey$1]();
}
function resolveMoveClass(props) {
	return props.moveClass || `${props.name || "v"}-move`;
}
function applyTranslation(el) {
	return baseApplyTranslation(positionMap.get(el), newPositionMap.get(el), el);
}
function baseApplyTranslation(oldPos, newPos, el) {
	const dx = oldPos.left - newPos.left;
	const dy = oldPos.top - newPos.top;
	if (dx || dy) {
		const s = el.style;
		const rect = el.getBoundingClientRect();
		let scaleX = 1;
		let scaleY = 1;
		if (el.offsetWidth) scaleX = rect.width / el.offsetWidth;
		if (el.offsetHeight) scaleY = rect.height / el.offsetHeight;
		if (!Number.isFinite(scaleX) || scaleX === 0) scaleX = 1;
		if (!Number.isFinite(scaleY) || scaleY === 0) scaleY = 1;
		if (Math.abs(scaleX - 1) < .01) scaleX = 1;
		if (Math.abs(scaleY - 1) < .01) scaleY = 1;
		s.transform = s.webkitTransform = `translate(${dx / scaleX}px,${dy / scaleY}px)`;
		s.transitionDuration = "0s";
		return true;
	}
	return false;
}
function getPosition(el, shift) {
	const rect = el.getBoundingClientRect();
	return {
		left: rect.left - (shift ? shift.left : 0),
		top: rect.top - (shift ? shift.top : 0)
	};
}
function getOrigins(instance, root) {
	let origins;
	for (let group = instance.parent; group; group = group.parent) {
		const pending = pendingGroups.get(group);
		if (pending) {
			const item = findItem(pending.root, root);
			if (item) (origins || (origins = [])).push(extend$1(getPosition(item), {
				item,
				willMove: pending.willMove
			}));
		}
	}
	return origins;
}
function findItem(root, node) {
	const container = root.nodeType === 1 || root.nodeType === 11 ? root : root.parentNode;
	if (!container) return;
	while (node && node.parentNode !== container) node = node.parentNode;
	if (node && node.nodeType === 1) return node;
}
function getOriginShift(origins, root) {
	const origin = origins.find((o) => o.willMove() && o.item.contains(root));
	return origin && getPosition(origin.item, origin);
}
function hasCSSTransform(el, root, moveClass) {
	const clone = el.cloneNode();
	const _vtc = el[vtcKey];
	if (_vtc) _vtc.forEach((cls) => {
		cls.split(/\s+/).forEach((c) => c && clone.classList.remove(c));
	});
	moveClass.split(/\s+/).forEach((c) => c && clone.classList.add(c));
	clone.style.display = "none";
	const container = root.nodeType === 1 || root.nodeType === 11 ? root : root.parentNode;
	if (!container) return false;
	container.appendChild(clone);
	const { hasTransform } = getTransitionInfo(clone);
	container.removeChild(clone);
	return hasTransform;
}
const handleMovedChildren = (el, moveClass) => {
	const style = el.style;
	addTransitionClass(el, moveClass);
	style.transform = style.webkitTransform = style.transitionDuration = "";
	const cb = el[moveCbKey] = (e) => {
		if (e && e.target !== el) return;
		if (!e || e.propertyName.endsWith("transform")) {
			el.removeEventListener("transitionend", cb);
			el[moveCbKey] = null;
			removeTransitionClass(el, moveClass);
		}
	};
	el.addEventListener("transitionend", cb);
};
// packages/runtime-dom/src/directives/vModel.ts
const getModelAssigner = (vnode) => {
	const fn = vnode.props["onUpdate:modelValue"] || false;
	return isArray(fn) ? (value) => invokeArrayFns(fn, value) : fn;
};
function onCompositionStart(e) {
	e.target.composing = true;
}
function onCompositionEnd(e) {
	const target = e.target;
	if (target.composing) {
		target.composing = false;
		target.dispatchEvent(new Event("input"));
	}
}
const assignKey = Symbol("_assign");
const initialValueKey = Symbol("_initialValue");
const vModelText = {
	created(el, { modifiers: { lazy, trim, number } }, vnode) {
		if (el.parentNode) {
			if (el.type === "text") el[initialValueKey] = el.defaultValue.replace(/[\r\n]/g, "");
			else if (el.type === "textarea") el[initialValueKey] = el.defaultValue.replace(/\r\n?/g, "\n");
		}
		el[assignKey] = getModelAssigner(vnode);
		vModelTextInit(el, trim, number || !!(vnode.props && vnode.props.type === "number"), lazy);
	},
	mounted(el, { value, modifiers: { trim, number } }) {
		const newValue = value == null ? "" : value;
		const initialValue = el[initialValueKey];
		delete el[initialValueKey];
		if (initialValue !== void 0 && (el.type === "text" || el.type === "textarea") && el.value !== initialValue) el[assignKey](castValue(el.value, trim, number));
		else el.value = newValue;
	},
	beforeUpdate(el, { value, oldValue, modifiers: { lazy, trim, number } }, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		vModelTextUpdate(el, oldValue, value, trim, number, lazy);
	}
};
function castValue(value, trim, number) {
	if (trim) value = value.trim();
	if (number) value = looseToNumber(value);
	return value;
}
/**
* @internal
*/
const vModelTextInit = (el, trim, number, lazy, set) => {
	addEventListener$1(el, lazy ? "change" : "input", (e) => {
		if (e.target.composing) return;
		(set || el[assignKey])(castValue(el.value, trim, number || el.type === "number"));
	});
	if (trim || number || el.type === "number") addEventListener$1(el, "change", () => {
		el.value = castValue(el.value, trim, number || el.type === "number");
	});
	if (!lazy) {
		addEventListener$1(el, "compositionstart", onCompositionStart);
		addEventListener$1(el, "compositionend", onCompositionEnd);
		addEventListener$1(el, "change", onCompositionEnd);
	}
};
/**
* @internal
*/
const vModelTextUpdate = (el, oldValue, value, trim, number, lazy) => {
	if (el.composing) return;
	const elValue = (number || el.type === "number") && !/^0\d/.test(el.value) ? looseToNumber(el.value) : el.value;
	const newValue = value == null ? "" : value;
	if (elValue === newValue) return;
	const rootNode = el.getRootNode();
	if ((rootNode instanceof Document || rootNode instanceof ShadowRoot) && rootNode.activeElement === el && el.type !== "range") {
		if (lazy && value === oldValue) return;
		if (trim && el.value.trim() === newValue) return;
	}
	el.value = newValue;
};
const vModelCheckbox = {
	deep: true,
	created(el, _, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		vModelCheckboxInit(el);
	},
	mounted(el, binding, vnode) {
		vModelCheckboxUpdate(el, binding.oldValue, binding.value, vnode.props.value);
	},
	beforeUpdate(el, binding, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		vModelCheckboxUpdate(el, binding.oldValue, binding.value, vnode.props.value);
	}
};
/**
* @internal
*/
const vModelCheckboxInit = (el, set) => {
	addEventListener$1(el, "change", () => {
		const assign = set || el[assignKey];
		const modelValue = el._modelValue;
		const elementValue = getValue(el);
		const checked = el.checked;
		if (isArray(modelValue)) {
			const index = looseIndexOf(modelValue, elementValue);
			const found = index !== -1;
			if (checked && !found) assign(modelValue.concat(elementValue));
			else if (!checked && found) {
				const filtered = [...modelValue];
				filtered.splice(index, 1);
				assign(filtered);
			}
		} else if (isSet(modelValue)) {
			const cloned = new Set(modelValue);
			if (checked) cloned.add(elementValue);
			else cloned.delete(elementValue);
			assign(cloned);
		} else assign(getCheckboxValue(el, checked));
	});
};
/**
* @internal
*/
const vModelCheckboxUpdate = (el, oldValue, value, rawValue = getValue(el)) => {
	el._modelValue = value;
	let checked;
	if (isArray(value)) checked = looseIndexOf(value, rawValue) > -1;
	else if (isSet(value)) checked = value.has(rawValue);
	else {
		if (value === oldValue) return;
		checked = looseEqual(value, getCheckboxValue(el, true));
	}
	if (el.checked !== checked) el.checked = checked;
};
const vModelRadio = {
	created(el, { value }, vnode) {
		el.checked = looseEqual(value, vnode.props.value);
		el[assignKey] = getModelAssigner(vnode);
		addEventListener$1(el, "change", () => {
			el[assignKey](getValue(el));
		});
	},
	beforeUpdate(el, { value, oldValue }, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		if (value !== oldValue) el.checked = looseEqual(value, vnode.props.value);
	}
};
const vModelSelect = {
	deep: true,
	created(el, { value, modifiers: { number } }, vnode) {
		vModelSelectInit(el, value, number);
		el[assignKey] = getModelAssigner(vnode);
	},
	mounted(el, { value, modifiers: { number } }) {
		vModelSetSelected(el, value, number);
	},
	beforeUpdate(el, { value }, vnode) {
		el._modelValue = value;
		el[assignKey] = getModelAssigner(vnode);
	},
	updated(el, { value, modifiers: { number } }) {
		vModelSetSelected(el, value, number);
	}
};
/**
* @internal
*/
const vModelSelectInit = (el, value, number, set) => {
	el._modelValue = value;
	addEventListener$1(el, "change", () => {
		const selectedVal = Array.prototype.filter.call(el.options, (o) => o.selected).map((o) => number ? looseToNumber(getValue(o)) : getValue(o));
		const multiple = el.multiple;
		const assignedValue = multiple ? isSet(el._modelValue) ? new Set(selectedVal) : selectedVal : selectedVal[0];
		const pending = el._pendingValue = [multiple, multiple ? isArray(assignedValue) ? selectedVal.slice() : selectedVal : assignedValue];
		try {
			(set || el[assignKey])(assignedValue);
		} finally {
			nextTick(() => {
				if (el._pendingValue === pending) el._pendingValue = void 0;
			});
		}
	});
};
function isSameSelectValue(value, assignedValue, multiple) {
	if (!multiple) return looseEqual(value, assignedValue);
	if (isArray(value)) return looseEqual(value, assignedValue);
	if (isSet(value)) {
		if (value.size !== assignedValue.length) return false;
		for (const item of assignedValue) if (!value.has(item)) return false;
		return true;
	}
	return false;
}
/**
* @internal
*/
const vModelSetSelected = (el, value, number = false) => {
	el._modelValue = value;
	const pending = el._pendingValue;
	el._pendingValue = void 0;
	if (pending && pending[0] === el.multiple && isSameSelectValue(value, pending[1], pending[0])) return;
	setSelected(el, value, number);
};
function setSelected(el, value, number) {
	const isMultiple = el.multiple;
	const isArrayValue = isArray(value);
	if (isMultiple && !isArrayValue && !isSet(value)) {
		process.env.NODE_ENV !== "production" && warn(`<select multiple v-model> expects an Array or Set value for its binding, but got ${Object.prototype.toString.call(value).slice(8, -1)}.`);
		return;
	}
	for (let i = 0, l = el.options.length; i < l; i++) {
		const option = el.options[i];
		const optionValue = getValue(option);
		if (isMultiple) {
			if (isArrayValue) {
				const optionType = typeof optionValue;
				if (optionType === "string" || optionType === "number") option.selected = value.some((v) => String(v) === String(optionValue));
				else option.selected = looseIndexOf(value, optionValue) > -1;
			} else option.selected = value.has(optionValue) || number && typeof optionValue === "string" && value.has(looseToNumber(optionValue));
		} else if (looseEqual(getValue(option), value)) {
			if (el.selectedIndex !== i) el.selectedIndex = i;
			return;
		}
	}
	if (!isMultiple && el.selectedIndex !== -1) el.selectedIndex = -1;
}
/**
* @internal retrieve raw value set via :value bindings
*/
function getValue(el) {
	return "_value" in el ? el._value : el.value;
}
function getCheckboxValue(el, checked) {
	const key = checked ? "_trueValue" : "_falseValue";
	if (key in el) return el[key];
	const attr = checked ? "true-value" : "false-value";
	if (el.hasAttribute(attr)) return el.getAttribute(attr);
	return checked;
}
const vModelDynamic = {
	created(el, binding, vnode) {
		callModelHook(el, binding, vnode, null, "created");
	},
	mounted(el, binding, vnode) {
		callModelHook(el, binding, vnode, null, "mounted");
	},
	beforeUpdate(el, binding, vnode, prevVNode) {
		callModelHook(el, binding, vnode, prevVNode, "beforeUpdate");
	},
	updated(el, binding, vnode, prevVNode) {
		callModelHook(el, binding, vnode, prevVNode, "updated");
	}
};
function resolveDynamicModel(tagName, type) {
	switch (tagName) {
		case "SELECT": return vModelSelect;
		case "TEXTAREA": return vModelText;
		default: switch (type) {
			case "checkbox": return vModelCheckbox;
			case "radio": return vModelRadio;
			default: return vModelText;
		}
	}
}
function callModelHook(el, binding, vnode, prevVNode, hook) {
	const fn = resolveDynamicModel(el.tagName, vnode.props && vnode.props.type)[hook];
	fn && fn(el, binding, vnode, prevVNode);
}
function initVModelForSSR() {
	vModelText.getSSRProps = ({ value }) => ({ value });
	vModelRadio.getSSRProps = ({ value }, vnode) => {
		if (vnode.props && looseEqual(vnode.props.value, value)) return { checked: true };
	};
	vModelCheckbox.getSSRProps = ({ value }, vnode) => {
		if (isArray(value)) {
			if (vnode.props && looseIndexOf(value, vnode.props.value) > -1) return { checked: true };
		} else if (isSet(value)) {
			if (vnode.props && value.has(vnode.props.value)) return { checked: true };
		} else if (value) return { checked: true };
	};
	vModelDynamic.getSSRProps = (binding, vnode) => {
		if (typeof vnode.type !== "string") return;
		const modelToUse = resolveDynamicModel(vnode.type.toUpperCase(), vnode.props && vnode.props.type);
		if (modelToUse.getSSRProps) return modelToUse.getSSRProps(binding, vnode);
	};
}
// packages/runtime-dom/src/directives/vOn.ts
const systemModifiers = [
	"ctrl",
	"shift",
	"alt",
	"meta"
];
const modifierGuards = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, modifiers) => systemModifiers.some((m) => e[`${m}Key`] && !modifiers.includes(m))
};
/**
* @private
*/
const withModifiers = (fn, modifiers) => {
	if (!fn) return fn;
	const cache = fn._withMods || (fn._withMods = {});
	const cacheKey = modifiers.join(".");
	const wrapped = cache[cacheKey] || (cache[cacheKey] = ((event, ...args) => {
		for (let i = 0; i < modifiers.length; i++) {
			const guard = modifierGuards[modifiers[i]];
			if (guard && guard(event, modifiers)) return;
		}
		return fn(event, ...args);
	}));
	if (fn.__wwe) wrapped.__wwe = true;
	return wrapped;
};
const keyNames = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
};
/**
* @private
*/
const withKeys = (fn, modifiers) => {
	const cache = fn._withKeys || (fn._withKeys = {});
	const cacheKey = modifiers.join(".");
	const cached = cache[cacheKey];
	if (cached) {
		if (fn.__wwe) cached.__wwe = true;
		return cached;
	}
	const hasButtonModifier = modifiers.some((m) => m === "left" || m === "right");
	const wrapped = cache[cacheKey] = ((event) => {
		if (!("key" in event)) {
			if (hasButtonModifier) return fn(event);
			return;
		}
		const eventKey = hyphenate(event.key);
		if (modifiers.some((k) => k === eventKey || keyNames[k] === eventKey)) return fn(event);
	});
	if (fn.__wwe) wrapped.__wwe = true;
	return wrapped;
};
// packages/runtime-dom/src/index.ts
const rendererOptions = /*@__PURE__*/ extend$1({ patchProp }, nodeOps);
let renderer;
let enabledHydration = false;
function ensureRenderer() {
	return renderer || (renderer = createRenderer(rendererOptions));
}
function ensureHydrationRenderer() {
	renderer = enabledHydration ? renderer : createHydrationRenderer(rendererOptions);
	enabledHydration = true;
	return renderer;
}
const render = ((...args) => {
	ensureRenderer().render(...args);
});
const hydrate = ((...args) => {
	ensureHydrationRenderer().hydrate(...args);
});
const createApp = ((...args) => {
	const app = ensureRenderer().createApp(...args);
	if (!!(process.env.NODE_ENV !== "production")) {
		injectNativeTagCheck(app);
		injectCompilerOptionsCheck(app);
	}
	const { mount } = app;
	app.mount = (containerOrSelector) => {
		const container = normalizeContainer(containerOrSelector);
		if (!container) return;
		const component = app._component;
		if (!isFunction(component) && !component.render && !component.template) component.template = container.innerHTML;
		if (container.nodeType === 1) container.textContent = "";
		const proxy = mount(container, false, resolveRootNamespace(container));
		if (container instanceof Element) {
			container.removeAttribute("v-cloak");
			container.setAttribute("data-v-app", "");
		}
		return proxy;
	};
	return app;
});
const createSSRApp = ((...args) => {
	setIsHydratingEnabled(true);
	const app = ensureHydrationRenderer().createApp(...args);
	if (!!(process.env.NODE_ENV !== "production")) {
		injectNativeTagCheck(app);
		injectCompilerOptionsCheck(app);
	}
	const { mount } = app;
	app.mount = (containerOrSelector) => {
		const container = normalizeContainer(containerOrSelector);
		if (container) return mount(container, true, resolveRootNamespace(container));
	};
	return app;
});
function resolveRootNamespace(container) {
	if (container instanceof SVGElement) return "svg";
	if (typeof MathMLElement === "function" && container instanceof MathMLElement) return "mathml";
}
function injectNativeTagCheck(app) {
	Object.defineProperty(app.config, "isNativeTag", {
		value: (tag) => isHTMLTag(tag) || isSVGTag(tag) || isMathMLTag(tag),
		writable: false
	});
}
function injectCompilerOptionsCheck(app) {
	if (isRuntimeOnly()) {
		const isCustomElement = app.config.isCustomElement;
		Object.defineProperty(app.config, "isCustomElement", {
			get() {
				return isCustomElement;
			},
			set() {
				warn("The `isCustomElement` config option is deprecated. Use `compilerOptions.isCustomElement` instead.");
			}
		});
		const compilerOptions = app.config.compilerOptions;
		const msg = "The `compilerOptions` config option is only respected when using a build of Vue.js that includes the runtime compiler (aka \"full build\"). Since you are using the runtime-only build, `compilerOptions` must be passed to `@vue/compiler-dom` in the build setup instead.\n- For vue-loader: pass it via vue-loader's `compilerOptions` loader option.\n- For vue-cli: see https://cli.vuejs.org/guide/webpack.html#modifying-options-of-a-loader\n- For vite: pass it via @vitejs/plugin-vue options. See https://github.com/vitejs/vite-plugin-vue/tree/main/packages/plugin-vue#example-for-passing-options-to-vuecompiler-sfc";
		Object.defineProperty(app.config, "compilerOptions", {
			get() {
				warn(msg);
				return compilerOptions;
			},
			set() {
				warn(msg);
			}
		});
	}
}
/**
* @internal
*/
function normalizeContainer(container) {
	if (isString(container)) {
		const res = document.querySelector(container);
		if (!!(process.env.NODE_ENV !== "production") && !res) warn(`Failed to mount app: mount target selector "${container}" returned null.`);
		return res;
	}
	if (!!(process.env.NODE_ENV !== "production") && window.ShadowRoot && container instanceof window.ShadowRoot && container.mode === "closed") warn(`mounting on a ShadowRoot with \`{mode: "closed"}\` may lead to unpredictable bugs`);
	return container;
}
let ssrDirectiveInitialized = false;
/**
* @internal
*/
const initDirectivesForSSR = (0, () => {
	if (!ssrDirectiveInitialized) {
		ssrDirectiveInitialized = true;
		initVModelForSSR();
		initVShowForSSR();
	}
});
// packages/vue/src/dev.ts
function initDev() {
	initCustomFormatter();
}
// packages/vue/src/runtime.ts
if (!!(process.env.NODE_ENV !== "production")) initDev();
const compile = (_template) => {
	if (!!(process.env.NODE_ENV !== "production")) warn("Runtime compilation is not supported in this build of Vue. Configure your bundler to alias \"vue\" to \"vue/dist/vue.esm-bundler.js\".");
	return NOOP;
};
// packages/runtime-vapor/src/refCleanup.ts
/**
* Stores ref cleanup functions keyed by the element/component they are set on.
*/
const refCleanups = /*@__PURE__*/ new WeakMap();
let pendingSetRefs = 0;
/**
* Defined while function ref calls wait for their targets to be inserted.
* Whatever inserts a block calls it with that block; `cancel` drops the call
* instead of making it.
*/
let flushPendingSetRef;
function queuePendingSetRef(c, set) {
	if (!c.set) pendingSetRefs++;
	c.set = set;
	flushPendingSetRef = flushSetRef;
}
function flushSetRef(el, cancel) {
	const c = refCleanups.get(el);
	if (c && c.set) {
		const set = c.set;
		c.set = void 0;
		if (!--pendingSetRefs) flushPendingSetRef = void 0;
		if (!cancel) set();
	}
}
function invalidatePendingRef(el) {
	const c = refCleanups.get(el);
	if (c) {
		if (flushPendingSetRef && c.set) flushPendingSetRef(el, true);
		if (c.job) {
			c.job.flags = c.job.flags | 4;
			c.job = void 0;
		}
	}
}
// packages/runtime-vapor/src/insertionState.ts
let insertionParent;
let insertionAnchor;
let insertionIndex;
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
function setInsertionState(parent, anchor) {
	insertionParent = parent;
	if (typeof anchor === "number") {
		insertionAnchor = void 0;
		insertionIndex = anchor;
	} else {
		insertionAnchor = anchor;
		insertionIndex = void 0;
	}
}
function resetInsertionState() {
	insertionParent = insertionAnchor = insertionIndex = void 0;
}
// packages/runtime-vapor/src/dom/hydrationState.ts
let isHydrating = false;
let isHydratingEnabled$1 = false;
function setIsHydratingEnabled$1(value) {
	isHydratingEnabled$1 = value;
}
function setHydrating(value) {
	const prev = isHydrating;
	isHydrating = value;
	return prev;
}
// packages/runtime-vapor/src/dom/node.ts
const SVG_NS = "http://www.w3.org/2000/svg";
const MATHML_NS = "http://www.w3.org/1998/Math/MathML";
/*@__NO_SIDE_EFFECTS__*/
function createElement(tagName, ns) {
	const el = ns ? document.createElementNS(ns === 1 ? SVG_NS : MATHML_NS, tagName) : document.createElement(tagName);
	if (!!(process.env.NODE_ENV !== "production")) setElementOwner(el);
	return el;
}
let t;
function parseTemplate(html, ns) {
	t = t || document.createElement("template");
	if (ns) html = (ns === 1 ? "<svg>" : "<math>") + html;
	t.innerHTML = unsafeToTrustedHTML(html);
	const first = /* @__PURE__ */ _child(t.content);
	return ns ? /* @__PURE__ */ _child(first) : first;
}
/*@__NO_SIDE_EFFECTS__*/
function createTextNode(value = "") {
	return document.createTextNode(value);
}
/*@__NO_SIDE_EFFECTS__*/
function createComment(data) {
	return document.createComment(data);
}
/*@__NO_SIDE_EFFECTS__*/
function querySelector(selectors) {
	return document.querySelector(selectors);
}
/* @__NO_SIDE_EFFECTS__ */
function parentNode(node) {
	return node.parentNode;
}
/*@__NO_SIDE_EFFECTS__*/
function txt(node) {
	if (isHydrating) return hydrateTextChild(node);
	return node.firstChild;
}
/*@__NO_SIDE_EFFECTS__*/
function child(node, isText) {
	if (isHydrating) {
		const n = skipUntrackedAnchors(/* @__PURE__ */ _child(node));
		return isText ? resolveBlankTextTarget(n, node) : n;
	}
	return node.firstChild;
}
/*@__NO_SIDE_EFFECTS__*/
function nthChild(node, i, isText) {
	if (isHydrating) {
		const n = locateChildByLogicalIndex(node, i);
		return isText ? resolveBlankTextTarget(n, node) : n;
	}
	return node.childNodes[i];
}
/*@__NO_SIDE_EFFECTS__*/
function next(node, isText) {
	if (isHydrating) {
		let result = nextLogicalSibling(node);
		const parent = node.parentNode;
		if (isText) result = resolveBlankTextTarget(result, parent);
		if (parent) updateLastLocatedLogicalChild(parent, node, result, 1);
		return result;
	}
	return node.nextSibling;
}
/*@__NO_SIDE_EFFECTS__*/
function _child(node) {
	return node.firstChild;
}
/*@__NO_SIDE_EFFECTS__*/
function _next(node) {
	return node.nextSibling;
}
const cachedParents = [];
function setLastLocatedLogicalChild(parent, child, logicalIndex) {
	if (parent.$llc === void 0) cachedParents.push(parent);
	parent.$llc = child;
	parent.$lli = logicalIndex;
}
function releaseLocatorCache() {
	for (let i = 0; i < cachedParents.length; i++) cachedParents[i].$llc = void 0;
	cachedParents.length = 0;
}
function locateChildByLogicalIndex(parent, logicalIndex) {
	let child;
	let fromIndex;
	if (parent.$llc) {
		child = parent.$llc;
		fromIndex = parent.$lli;
	} else {
		child = skipUntrackedAnchors(parent.firstChild);
		fromIndex = 0;
	}
	if (logicalIndex < fromIndex) {
		child = skipUntrackedAnchors(parent.firstChild);
		fromIndex = 0;
	}
	while (child) {
		if (fromIndex === logicalIndex) {
			if (logicalIndex > 0) setLastLocatedLogicalChild(parent, child, logicalIndex);
			return child;
		}
		child = nextLogicalSibling(child);
		fromIndex++;
	}
	return null;
}
function updateLastLocatedLogicalChild(parent, from, to, logicalIndexOffset = 0) {
	const insertionParent = parent;
	if (insertionParent.$llc === from) {
		insertionParent.$llc = to;
		insertionParent.$lli += logicalIndexOffset;
	}
}
function setElementOwner(node) {
	if (currentInstance && node.nodeType === 1) def(node, "__vueParentComponent", currentInstance, true);
}
// packages/runtime-vapor/src/renderContext.ts
let currentRenderContext = {
	slotOwner: null,
	slotBoundary: null,
	slotScopeIds: null,
	suspense: null,
	nested: null
};
function setRenderContext(ctx) {
	const prev = currentRenderContext;
	currentRenderContext = ctx;
	return prev;
}
function withRenderContext(ctx, fn, instance = currentInstance) {
	const owner = ctx.slotOwner;
	const prevOwner = instance && instance.slotOwner;
	const syncOwner = instance && (prevOwner || null) !== owner;
	if (!syncOwner && ctx === currentRenderContext) return fn();
	const prev = setRenderContext(ctx);
	if (syncOwner) instance.slotOwner = owner;
	try {
		return fn();
	} finally {
		currentRenderContext = prev;
		if (syncOwner) instance.slotOwner = prevOwner;
	}
}
function deriveRenderContext(base, slotOwner, slotBoundary, slotScopeIds, suspense, nested = base.nested) {
	return slotOwner === base.slotOwner && slotBoundary === base.slotBoundary && slotScopeIds === base.slotScopeIds && suspense === base.suspense && nested === base.nested ? base : {
		slotOwner,
		slotBoundary,
		slotScopeIds,
		suspense,
		nested
	};
}
function deriveSlotOwner(base, slotOwner) {
	return deriveRenderContext(base, slotOwner, base.slotBoundary, base.slotScopeIds, base.suspense);
}
function deriveSlotBoundary(base, slotBoundary) {
	return deriveRenderContext(base, base.slotOwner, slotBoundary, base.slotScopeIds, base.suspense);
}
function deriveSlotScopeIds(base, slotScopeIds) {
	return deriveRenderContext(base, base.slotOwner, base.slotBoundary, slotScopeIds, base.suspense);
}
function deriveSuspense(base, suspense) {
	return deriveRenderContext(base, base.slotOwner, base.slotBoundary, base.slotScopeIds, suspense);
}
function deriveNested(base, nested) {
	return deriveRenderContext(base, base.slotOwner, base.slotBoundary, base.slotScopeIds, base.suspense, nested);
}
// packages/runtime-vapor/src/dom/scopeIdStamp.ts
function setElementScopeIds(el, scopeIds) {
	for (let i = 0; i < scopeIds.length; i++) el.setAttribute(scopeIds[i], "");
}
function setElementScopeIdsDeep(el, scopeIds) {
	setElementScopeIds(el, scopeIds);
	let child = el.firstElementChild;
	while (child) {
		setElementScopeIdsDeep(child, scopeIds);
		child = child.nextElementSibling;
	}
}
const stampedTemplates = /* @__PURE__ */ new WeakMap();
function getStampedTemplate(prototype, scopeIds) {
	if (prototype.nodeType !== 1) return prototype;
	let variants = stampedTemplates.get(prototype);
	if (!variants) stampedTemplates.set(prototype, variants = /* @__PURE__ */ new WeakMap());
	let stamped = variants.get(scopeIds);
	if (!stamped) {
		stamped = prototype.cloneNode(true);
		setElementScopeIdsDeep(stamped, scopeIds);
		variants.set(scopeIds, stamped);
	}
	return stamped;
}
// packages/runtime-vapor/src/scopeIdState.ts
let isScopeIdEnabled = false;
function enableScopeId() {
	isScopeIdEnabled = true;
}
// packages/runtime-vapor/src/slotState.ts
let isSlotOutletEnabled = false;
function enableSlotOutlet() {
	isSlotOutletEnabled = true;
}
let isSlotFragmentEnabled = false;
function enableSlotFragment() {
	isSlotFragmentEnabled = true;
}
let isDynamicSlotsEnabled = false;
let isolateSlotSourcesImpl;
let collectSlotSourcesImpl;
let commitSlotSourcesImpl;
let resolveDynamicSlotImpl;
let getDynamicSlotKeysImpl;
function registerDynamicSlots(isolate, collect, commit, resolve, ownKeys) {
	isDynamicSlotsEnabled = true;
	isolateSlotSourcesImpl = isolate;
	collectSlotSourcesImpl = collect;
	commitSlotSourcesImpl = commit;
	resolveDynamicSlotImpl = resolve;
	getDynamicSlotKeysImpl = ownKeys;
}
let resolveSlotPropsImpl;
function registerSlotProps(impl) {
	resolveSlotPropsImpl = impl;
}
let diffDynamicSlotPropsImpl;
function registerDynamicSlotProps(impl) {
	diffDynamicSlotPropsImpl = impl;
}
// packages/runtime-vapor/src/vdomInteropState.ts
let isInteropEnabled = false;
function setInteropEnabled() {
	isInteropEnabled = true;
}
const interopKey = Symbol(`interop`);
/**
* Carries the live VDOM slots ref on the raw-slots object handed to a vapor
* component mounted from VDOM. Replaces the old overloaded `_` key, which
* elsewhere means SlotFlags (vdom slots) or VaporSlotStability (slot
* functions).
*/
const interopSlotsKey = Symbol(`interopSlots`);
// packages/runtime-vapor/src/dom/hydration.ts
const START_TAG_RE = /^<([^\s/>]+)/;
let currentHydrationNode = null;
let currentHydrationParent = null;
function setIsHydrating(value) {
	if (!isHydratingEnabled$1 && !isHydratingEnabled) return false;
	return setHydrating(value);
}
function runWithoutHydration(fn) {
	const prev = setIsHydrating(false);
	try {
		return fn();
	} finally {
		setIsHydrating(prev);
	}
}
let hydratingSlotFallback = null;
function withHydratingSlotFallback(range, fn) {
	const prev = hydratingSlotFallback;
	hydratingSlotFallback = range;
	try {
		runWithoutHydration(fn);
	} finally {
		hydratingSlotFallback = prev;
	}
}
let isOptimized$1 = false;
let hydrationDepth = 0;
let afterHydration;
const cursorStack = [];
/**
* Runs `cb` once the outermost hydration pass has ended, or now outside one.
*/
function queueAfterHydration(cb) {
	if (hydrationDepth) (afterHydration || (afterHydration = [])).push(cb);
	else cb();
}
function performHydration(fn, container, node, boundary) {
	if (!isOptimized$1) {
		Comment.prototype.$fe = void 0;
		Node.prototype.$llc = void 0;
		Node.prototype.$lli = void 0;
		Node.prototype.$vha = 0;
		Node.prototype.$rcn = void 0;
		isOptimized$1 = true;
	}
	const prev = setIsHydrating(true);
	const prevNode = currentHydrationNode;
	const prevParent = currentHydrationParent;
	const prevStackLen = cursorStack.length;
	const boundaryFlags = boundary ? boundary.$vha : void 0;
	hydrationDepth++;
	try {
		if (container) {
			currentHydrationNode = null;
			currentHydrationParent = container;
			setInsertionState(container);
		} else {
			blockDepth++;
			if (boundary) claimAnchor(boundary);
			setCurrentHydrationNode(node || null, node ? node.parentNode : null);
		}
		return fn();
	} finally {
		if (container) resetInsertionState();
		else {
			blockDepth--;
			if (boundary) boundary.$vha = boundaryFlags;
		}
		if (!!(process.env.NODE_ENV !== "production") && cursorStack.length > prevStackLen) warn(`${cursorStack.length - prevStackLen >> 1} hydration cursor(s) were never exited. This is likely a Vue internal bug.`);
		cursorStack.length = prevStackLen;
		currentHydrationNode = prevNode;
		currentHydrationParent = prevParent;
		setIsHydrating(prev);
		if (--hydrationDepth === 0) {
			currentMismatch = null;
			releaseLocatorCache();
			const cbs = afterHydration;
			if (cbs) {
				afterHydration = void 0;
				for (let i = 0; i < cbs.length; i++) cbs[i]();
			}
		}
	}
}
function withHydration(container, fn) {
	performHydration(fn, container);
}
function hydrateNode(node, fn, boundary) {
	return performHydration(fn, null, node, boundary);
}
const isRangeStart = (node) => node.nodeType === 8 && isHydrationRangeStart(node.data);
const isRangeEnd = (node) => isComment(node, "]");
const isComment = (node, data) => node.nodeType === 8 && node.data === data;
/** An SSR marker bounding a unit: a fragment, a slot fallback or a teleport. */
const isBoundaryMarker = (node) => isRangeStart(node) || isRangeEnd(node) || isComment(node, "teleport start") || isComment(node, "teleport end");
/**
* Consume a `<!--[-->` or `<!--[!-->` range start under the cursor and return
* it, or null when the cursor is not on one.
*/
function claimFragmentStart(allowFallback) {
	const node = currentHydrationNode;
	if (node && (isComment(node, "[") || allowFallback && isComment(node, "[!"))) {
		setCurrentHydrationNode(node.nextSibling);
		return node;
	}
	return null;
}
let currentComponentRange = null;
let blockDepth = 0;
function enterComponentRange(range) {
	range.depth = blockDepth;
	range.stackLen = cursorStack.length;
	range.prev = currentComponentRange;
	currentComponentRange = range;
}
function exitComponentRange(range) {
	restoreCursorStack(range.stackLen, range.depth);
	currentComponentRange = range.prev;
}
function restoreCursorStack(targetLen, targetDepth) {
	if (cursorStack.length > targetLen) {
		currentHydrationNode = skipUntrackedAnchors(cursorStack[targetLen]);
		currentHydrationParent = cursorStack[targetLen + 1];
		cursorStack.length = targetLen;
	}
	blockDepth = targetDepth;
}
/**
* Whether a component created now is the single root of the component
* around it: what the compiler says, or under a wrapper what the wrapper is.
*/
function isSingleRootHere(single) {
	const range = currentComponentRange;
	return range && range.single !== void 0 ? range.single : single;
}
/**
* A vdom component, vnode or deferred render renders in place of a single
* root: release the shared `<!--[$-->` back to the owning component as its
* unit so the inner render claims it from its open.
*/
function releaseSharedRange() {
	const range = locateSharedRange();
	const node = currentHydrationNode;
	const open = range && node && node.previousSibling;
	if (open && isComment(open, "[$") && open.$fe === range.close) {
		range.close = null;
		range.unit = open;
		setCurrentHydrationNode(open);
	}
}
function locateSharedRange() {
	for (let range = currentComponentRange; range; range = range.prev) {
		if (range.close) return range;
		if (range.unit) break;
	}
	return null;
}
/**
* A root of the component being hydrated reads the cursor. Past the one unit
* the server rendered for the component, the client renders more roots than
* the server did: wrap that unit in a synthetic `<!--[$-->...<!--]-->` range
* so trailing roots insert in front of its close inside the parent.
*/
function locateComponentRoot() {
	const range = currentComponentRange;
	if (range && range.unit && range.depth === blockDepth && currentHydrationNode !== range.unit) {
		const unit = range.unit;
		const parent = unit.parentNode;
		if (!isRecreatedNode(unit)) warnHydrationNodeMismatch(unit, `more root nodes`);
		const open = /* @__PURE__ */ createComment("[$");
		const close = claimAnchor(/* @__PURE__ */ createComment("]"));
		markRecreatedNode(open);
		markRecreatedNode(close);
		parent.insertBefore(close, nextLogicalSibling(unit));
		parent.insertBefore(open, unit);
		open.$fe = close;
		updateLastLocatedLogicalChild(parent, unit, open);
		replaceComponentUnit(unit, open, range.prev);
		range.unit = null;
		range.close = close;
		setCurrentHydrationNode(close, parent);
	}
}
/**
* The components that share the server unit `from` now have `to` for it.
*/
function replaceComponentUnit(from, to, range = currentComponentRange) {
	for (; range; range = range.prev) if (range.unit === from) range.unit = to;
}
function setCurrentHydrationNode(node, parent) {
	currentHydrationNode = skipUntrackedAnchors(node);
	if (parent !== void 0) currentHydrationParent = parent;
	else if (currentHydrationNode && currentHydrationNode.parentNode) currentHydrationParent = currentHydrationNode.parentNode;
}
function advanceHydrationNode(node) {
	currentHydrationNode = skipUntrackedAnchors(node.nextSibling);
}
function captureHydrationCursor() {
	if (!insertionParent) return false;
	cursorStack.push(currentHydrationNode, currentHydrationParent);
	blockDepth++;
	return true;
}
function enterHydrationCursor(isBlankText) {
	const pushed = captureHydrationCursor();
	locateHydrationNode(isBlankText);
	return pushed;
}
function exitHydrationCursor(cursor) {
	if (cursor) {
		blockDepth--;
		currentHydrationParent = cursorStack.pop();
		currentHydrationNode = skipUntrackedAnchors(cursorStack.pop());
	}
}
/**
* Adopt the server unit under the cursor for `template`, or recover from the
* mismatch, and move the cursor past it.
*/
function adoptTemplate(node, template, ns, nested, target) {
	if (target.blank) node = resolveBlankTextTarget(node, node && /* @__PURE__ */ parentNode(node) || currentHydrationParent);
	else if (!node || !matchesAdoptTarget(node, target)) {
		const newNode = template[0] !== "<" ? /* @__PURE__ */ createTextNode(template) : parseTemplate(template, ns).cloneNode(true);
		node = replaceMismatch(node, newNode, template, nested);
	} else if (target.type === 3) hydrateTextNode(node, template);
	advanceHydrationNode(node);
	if (!!(process.env.NODE_ENV !== "production")) setElementOwner(node);
	return node;
}
/**
* Adopt a single dynamic element tag (`createPlainElement`, `TransitionGroup`)
* directly without formatting and regex-parsing a synthetic template string.
*/
function adoptElement(node, tag, ns, nested = false) {
	if (!node || node.nodeType !== 1 || !matchesTag(node, tag)) node = replaceMismatch(node, /* @__PURE__ */ createElement(tag, ns), `<${tag}/>`, nested);
	advanceHydrationNode(node);
	if (!!(process.env.NODE_ENV !== "production")) setElementOwner(node);
	return node;
}
/**
* Hydrate children inside an element, trimming any unclaimed server tail and
* restoring the outer cursor when done.
*/
function hydrateElementChildren(el, fn) {
	const nextNode = currentHydrationNode;
	const prevParent = currentHydrationParent;
	const prevStackLen = cursorStack.length;
	const prevDepth = blockDepth++;
	setCurrentHydrationNode(el.firstChild, el);
	try {
		const res = fn();
		const cur = currentHydrationNode;
		if (cur && cur.parentNode === el) cleanupHydrationTail(cur, el);
		return res;
	} catch (err) {
		restoreCursorStack(prevStackLen, prevDepth);
		throw err;
	} finally {
		blockDepth = prevDepth;
		setCurrentHydrationNode(nextNode, prevParent);
	}
}
/**
* The last node of the server unit `node` opens: a range, a teleport or the
* node by itself.
*/
function locateUnitEnd(node) {
	if (node.nodeType === 8) {
		const data = node.data;
		if (isHydrationRangeStart(data)) return locateEndAnchor(node);
		else if (data === "teleport start") return locateEndAnchor(node, data, "teleport end");
	}
	return node;
}
/**
* Collect the server unit starting at `start` (a single node or all nodes up
* through its closing range/teleport marker) for deferred async/Suspense
* ownership.
*/
function collectUnitNodes(start) {
	const last = locateUnitEnd(start);
	if (start === last) return start;
	const nodes = [start];
	for (let node = start; node !== last;) nodes.push(node = node.nextSibling);
	return nodes;
}
function nextLogicalSibling(node) {
	return skipUntrackedAnchors(locateUnitEnd(node).nextSibling);
}
/** Advance past anchors that occupy no SSR logical position. */
function skipUntrackedAnchors(node) {
	while (node !== null && node.$vha & 2) node = node.nextSibling;
	return node;
}
function locateHydrationNode(isBlankText) {
	let node;
	let parent;
	if (insertionAnchor !== void 0) {
		parent = insertionParent;
		node = insertionAnchor;
	} else if (insertionParent) {
		parent = insertionParent;
		node = insertionIndex ? locateChildByLogicalIndex(insertionParent, insertionIndex) : skipUntrackedAnchors(/* @__PURE__ */ _child(insertionParent));
		if (!node && isBlankText) node = resolveBlankTextTarget(null, insertionParent);
	} else {
		locateComponentRoot();
		node = currentHydrationNode;
		parent = currentHydrationParent;
	}
	resetInsertionState();
	setCurrentHydrationNode(node, parent);
}
/**
* The end anchor of the SSR fragment starting at `node`, or null when `node`
* is not a fragment start.
*/
function locateFragmentEnd(node) {
	return node && isRangeStart(node) ? locateEndAnchor(node) : null;
}
function locateEndAnchor(node, open, close = "]") {
	if (node.$fe) return node.$fe;
	const stack = [node];
	while ((node = /* @__PURE__ */ _next(node)) && stack.length > 0) if (node.nodeType === 8) {
		const data = node.data;
		if (open ? data === open : isHydrationRangeStart(data)) {
			if (node.$fe) node = node.$fe;
			else stack.push(node);
		} else if (data === close) {
			const matchingOpen = stack.pop();
			matchingOpen.$fe = node;
			if (stack.length === 0) return node;
		}
	}
	return null;
}
/**
* The close marker of a claimed range once its content hydrated. The cursor
* normally rests on it, so only a mismatch pays for the walk from `start`.
*/
function locateClaimedEnd(start) {
	if (start.$fe) return start.$fe;
	const node = currentHydrationNode;
	if (node && isRangeEnd(node) && !isClaimedAnchor(node)) return start.$fe = node;
	return locateEndAnchor(start);
}
/**
* Claim the SSR range for a `v-if` / `v-if-chain` branch:
* - A `<!--[-->` when `isMultiRoot`, or a matching `<!--[i-->` when `index >= 0`:
*   consumes the open marker and returns it (`isRangeEnd` false).
* - A different `<!--[j-->` branch marker: warns, drops the server branch,
*   advances past its close, and returns the claimed close (`isRangeEnd` true).
* - Otherwise returns `null`.
*/
function hydrateIfBranch(isMultiRoot, index) {
	if (isMultiRoot) {
		const open = claimFragmentStart();
		if (open) return open;
	}
	if (index < 0) return null;
	const node = currentHydrationNode;
	if (!node || node.nodeType !== 8 || !isVaporBranchStart(node.data)) return null;
	const start = node;
	if (+start.data.slice(1) === index) {
		setCurrentHydrationNode(start.nextSibling);
		return start;
	}
	warnHydrationNodeMismatch(start, `branch ${index} of the v-if chain`);
	const close = locateEndAnchor(start);
	removeFragmentNodes(start, close);
	advanceHydrationNode(close);
	return claimAnchor(close);
}
function renderOtherBranch(fn) {
	const block = runWithoutHydration(fn);
	const root = getRootElement(block);
	if (root) markRecreatedNode(root);
	return block;
}
function warnAndCheckPreserve(node, container, expected) {
	if (!isRecreatedNode(container) && !isRecreatedNode(node)) warnHydrationNodeMismatch(node, expected, container instanceof Element ? container : null);
	return !node || isClaimedAnchor(node) || isRangeEnd(node);
}
/**
* Warn on a hydration mismatch at `node`, remove the stale server unit (unless
* `node` is a preserved boundary), run `mount` outside hydration to insert the
* replacement, update logical-child bookkeeping, and advance the cursor.
*
* When `mount` returns a trailing anchor node (e.g. a `v-for` or `Teleport`
* end anchor), that node stands in for the replaced logical slot while nodes
* inserted before it are marked untracked.
*/
function replaceHydrationUnit(node, expected, mount) {
	const container = node && /* @__PURE__ */ parentNode(node) || currentHydrationParent;
	const shouldPreserve = warnAndCheckPreserve(node, container, expected);
	const next = shouldPreserve ? node : removeHydrationNode(node);
	const prevSibling = next ? next.previousSibling : container.lastChild;
	const tracked = runWithoutHydration(() => mount(container, next));
	const firstInserted = prevSibling ? prevSibling.nextSibling : container.firstChild;
	if (!shouldPreserve) {
		claimAnchor(tracked);
		updateLastLocatedLogicalChild(container, node, tracked);
		replaceComponentUnit(node, tracked);
	} else claimUntrackedAnchor(tracked);
	markUntrackedRange(firstInserted, tracked);
	setCurrentHydrationNode(next, container);
}
function replaceMismatch(node, newNode, expected, nested) {
	const container = node && /* @__PURE__ */ parentNode(node) || currentHydrationParent;
	const shouldPreserve = warnAndCheckPreserve(node, container, expected);
	const next = shouldPreserve ? node : removeHydrationNode(node);
	if (newNode.nodeType === 1) {
		if (nested) {
			const descendants = newNode.querySelectorAll("*");
			for (let i = 0; i < descendants.length; i++) markRecreatedNode(descendants[i]);
		}
		if (isScopeIdEnabled && (isSlotOutletEnabled || isInteropEnabled)) {
			const slotScopeIds = currentRenderContext.slotScopeIds;
			if (slotScopeIds) setElementScopeIdsDeep(newNode, slotScopeIds);
		}
	}
	markRecreatedNode(newNode);
	container.insertBefore(newNode, next);
	if (!shouldPreserve) {
		updateLastLocatedLogicalChild(container, node, newNode);
		replaceComponentUnit(node, newNode);
	}
	if (!nested) {
		currentMismatch = newNode;
		setIsHydrating(false);
	}
	return newNode;
}
function parseAdoptTarget(template, isStatic = false, ns) {
	let type;
	let tag = null;
	let blank = false;
	if (template[0] !== "<") {
		type = 3;
		blank = !isStatic && (template === " " || template === "");
	} else if (template[1] === "!") type = 8;
	else {
		type = 1;
		const match = START_TAG_RE.exec(template);
		if (match) tag = ns ? match[1] : match[1].toUpperCase();
	}
	return {
		type,
		tag,
		blank
	};
}
function matchesTag(el, tag) {
	const tagName = el.tagName;
	return tagName === tag || tagName.toLowerCase() === tag.toLowerCase();
}
function matchesAdoptTarget(node, target) {
	if (node.nodeType !== target.type) return false;
	if (target.type !== 1) return !isClaimedAnchor(node) && (target.type === 3 || !isBoundaryMarker(node));
	return !target.tag || matchesTag(node, target.tag);
}
function hydrateTextNode(text, expected) {
	if (text.data === expected) return;
	const parent = text.parentElement;
	if (parent && !isMismatchAllowed(parent, 0)) {
		(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warnHydrationTextMismatch(text, expected);
		logMismatchError();
	}
	text.data = expected;
}
function warnHydrationTextMismatch(node, expected) {
	warn(`Hydration text mismatch in`, node.parentNode, `\n  - rendered on server: ${JSON.stringify(node.data)}\n  - expected on client: ${JSON.stringify(expected)}`);
}
function warnHydrationNodeMismatch(node, expected, parent = node ? node.parentElement : null) {
	if (!isMismatchAllowed(parent, 1)) {
		(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn(`Hydration node mismatch:\n- rendered on server:`, node, node ? node.nodeType === 3 ? `(text)` : isRangeStart(node) ? `(start of fragment)` : `` : ``, `\n- expected on client:`, expected);
		logMismatchError();
	}
}
function removeFragmentNodes(node, end) {
	const parent = /* @__PURE__ */ parentNode(node);
	if (!parent) return;
	while (true) {
		const next = /* @__PURE__ */ _next(node);
		if (next && next !== end) remove(next, parent);
		else break;
	}
}
/**
* Remove the server unit `node` opens — a range, a teleport or the node by
* itself — keeping `close` in place, and return the node that followed it.
*/
function removeHydrationNode(node, close = null) {
	const parent = /* @__PURE__ */ parentNode(node);
	if (!parent) return null;
	const last = locateUnitEnd(node);
	const end = last !== node ? last : null;
	const next = /* @__PURE__ */ _next(end || node);
	if (end) {
		removeFragmentNodes(node, end);
		if (end !== close) remove(end, parent);
	}
	remove(node, parent);
	return next;
}
/**
* Removes unclaimed server-rendered nodes and reports a children mismatch.
* Trims `node` alone when neither `container` nor `close` is given, the rest
* of `container`'s child list when `container` is given, or the logical
* siblings up to `close` when leaving a hydration boundary (moving the cursor
* onto `close`). Keeps claimed hydration anchors in place.
*/
function cleanupHydrationTail(node, container, close = null) {
	if (!container && !close) {
		if (node.parentElement) warnHydrationChildrenMismatch(node.parentElement);
		removeHydrationNode(node);
		return;
	}
	let current = node;
	let warned = false;
	while (current && current !== close && (!container || current.parentNode === container)) {
		const next = nextLogicalSibling(current);
		if (!isClaimedAnchor(current)) {
			if (!warned) {
				warned = true;
				const mismatchContainer = container || current.parentElement;
				if (mismatchContainer instanceof Element) warnHydrationChildrenMismatch(mismatchContainer);
			}
			removeHydrationNode(current, close);
		}
		current = next;
	}
	if (close) setCurrentHydrationNode(close);
}
function claimAnchor(node) {
	node.$vha = 1;
	return node;
}
function claimUntrackedAnchor(node) {
	node.$vha = 3;
	return node;
}
function isClaimedAnchor(node) {
	return !!node && !!(node.$vha & 1);
}
function markUntrackedRange(from, until) {
	for (let n = from; n && n !== until; n = n.nextSibling) n.$vha |= 2;
}
let currentMismatch = null;
function hydrateBlock(fn, close) {
	const prevStackLen = cursorStack.length;
	const prevDepth = blockDepth++;
	try {
		const block = fn();
		return currentMismatch ? finishMismatchRecovery(block, close) : block;
	} catch (err) {
		restoreCursorStack(prevStackLen, prevDepth);
		throw err;
	} finally {
		blockDepth = prevDepth;
		if (currentMismatch) {
			currentMismatch = null;
			setIsHydrating(true);
		}
	}
}
function hydrateBlockWithErrorHandling(fn, instance, type, args) {
	const prevStackLen = cursorStack.length;
	const prevDepth = blockDepth;
	try {
		const block = callWithErrorHandlingOnce(fn, instance, type, args);
		return currentMismatch ? finishMismatchRecovery(block) : block;
	} finally {
		restoreCursorStack(prevStackLen, prevDepth);
		if (currentMismatch) {
			currentMismatch = null;
			setIsHydrating(true);
		}
	}
}
function finishMismatchRecovery(block, close) {
	const root = currentMismatch;
	if (root && block) {
		if (isArray(block)) {
			const parent = root.parentNode;
			const next = root.nextSibling;
			let i = block.indexOf(root) + 1;
			if (!!(process.env.NODE_ENV !== "production") && i === 0) warn("Hydration mismatch recovery: the recreated root is not a root of the block that reported it. This is likely a Vue internal bug.");
			for (; i < block.length; i++) insert(block[i], parent, next);
			markUntrackedRange(root.nextSibling, next);
		}
		if (close) trimHydrationBoundary(close);
	}
	return block;
}
function markRecreatedNode(node) {
	node.$rcn = 1;
	return node;
}
function isRecreatedNode(node) {
	return !!node && node.$rcn === 1;
}
function resolveBlankTextTarget(node, parent) {
	node = skipUntrackedAnchors(node);
	if (node && node.nodeType === 3 && !isClaimedAnchor(node)) return node;
	const text = /* @__PURE__ */ createTextNode();
	parent.insertBefore(text, node);
	if (node) updateLastLocatedLogicalChild(parent, node, text);
	return text;
}
function hydrateTextChild(node) {
	const n = /* @__PURE__ */ _child(node);
	if (!n) return node.appendChild(/* @__PURE__ */ createTextNode());
	if (n.nodeType === 3) {
		if (n.nextSibling) cleanupHydrationTail(n.nextSibling, node);
		return n;
	}
	if (!isRecreatedNode(node) && !isRecreatedNode(n)) warnHydrationNodeMismatch(n, "text node");
	const text = markRecreatedNode(/* @__PURE__ */ createTextNode());
	node.textContent = "";
	return node.appendChild(text);
}
function warnHydrationChildrenMismatch(container) {
	if (container && !isMismatchAllowed(container, 1)) {
		(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn(`Hydration children mismatch on`, container, `\nServer rendered element contains more child nodes than client nodes.`);
		logMismatchError();
	}
}
/** Trim the unclaimed SSR nodes left between the cursor and `close`. */
function trimHydrationBoundary(close) {
	const node = currentHydrationNode;
	if (close && node && node !== close && node !== close.nextSibling && node.parentNode === close.parentNode && !(close.compareDocumentPosition(node) & 4)) cleanupHydrationTail(node, void 0, close);
}
// packages/runtime-vapor/src/fragmentRefState.ts
let isFragmentRefEnabled = false;
function enableFragmentRef() {
	isFragmentRefEnabled = true;
}
// packages/runtime-vapor/src/dynamicFragmentState.ts
let isDynamicFragmentEnabled = false;
function enableDynamicFragment() {
	isDynamicFragmentEnabled = true;
}
// packages/runtime-vapor/src/fragmentFlags.ts
/**
* A slot outlet at a root position of a Transition's content: vdom flattens
* its fragment into the Transition's child, so the effective-root chain
* passes through it.
*/
const SLOT_FLATTENED = 1024;
/**
* A slot outlet whose slot is resolved once: it renders at creation and never
* updates, so it creates no anchor of its own.
*/
const SLOT_STATIC = 2048;
/**
* Set during hydration on a non-empty fragment whose branch adopted attached
* DOM with a lazy anchor, so enclosing fragments confirm attachment in O(1)
* without recursively descending to leaf nodes.
*/
const HYDRATED_ATTACHED = 4096;
const KEYED = 8192;
const EVER_UPDATED = 16384;
const LEAVING = 32768;
const WAS_VALID = 65536;
const UNCACHED = 1 << 17;
// packages/runtime-vapor/src/componentEmits.ts
/**
* The logic from core isn't too reusable so it's better to duplicate here
*/
function normalizeEmitsOptions(comp) {
	const cached = comp.__emitsOptions;
	if (cached) return cached;
	const raw = comp.emits;
	if (!raw) return null;
	let normalized;
	if (isArray(raw)) {
		normalized = {};
		for (const key of raw) normalized[key] = null;
	} else normalized = raw;
	return comp.__emitsOptions = normalized;
}
function builtInEmit(instance, event, ...rawArgs) {
	const payload = rawArgs[0];
	if (rawArgs.length !== 1 || typeof CustomEvent === "undefined" || !(payload instanceof CustomEvent) || !Object.isExtensible(payload) || hasOwn(payload, "target") || hasOwn(payload, "currentTarget") || payload.target !== null) {
		emit(instance, event, ...rawArgs);
		return;
	}
	const target = instance.block && getRootElement(instance.block) || null;
	let currentTarget = target;
	Object.defineProperties(payload, {
		target: {
			configurable: true,
			value: target
		},
		currentTarget: {
			configurable: true,
			get: () => currentTarget
		}
	});
	try {
		emit(instance, event, payload);
	} finally {
		currentTarget = null;
	}
}
function emit(instance, event, ...rawArgs) {
	const vnode = isInteropEnabled && instance.interopVNode;
	baseEmit(instance, vnode ? vnode.props || EMPTY_OBJ : instance.rawValues, defaultPropGetter, event, ...rawArgs);
}
// packages/runtime-vapor/src/once.ts
/**
* Whether the code running now belongs to a v-once region: slot content or
* fallback rendered by a `<slot v-once>`, or a compiled v-once directive.
* While set, renderEffect runs its function once instead of creating an
* effect. Every component boundary resets it (Vapor setup, vdom mount), and
* deferred work captures it at creation. Call sites test `inOnce` first so
* the common path pays neither the closure nor the call.
*/
let inOnce = false;
let runWithOnce;
function withOnce(fn, value = true) {
	runWithOnce = withOnce;
	if (inOnce === value) return fn();
	const prev = inOnce;
	try {
		inOnce = value;
		return fn();
	} finally {
		inOnce = prev;
	}
}
// packages/runtime-vapor/src/suspense.ts
let isSuspenseEnabled$1 = false;
let currentUnmountSuspense;
function enableSuspense() {
	isSuspenseEnabled$1 = true;
}
function setCurrentUnmountSuspense(suspense) {
	try {
		return currentUnmountSuspense;
	} finally {
		currentUnmountSuspense = suspense;
	}
}
/**
* Establishes `suspense` as the active unmount pass's boundary around `fn`.
* The single entry point for the ambient: unmountComponent and the interop
* vnode unmount re-enter through this when their explicit argument differs
* from the active pass.
*/
function runWithUnmountSuspense(suspense, fn) {
	const prev = setCurrentUnmountSuspense(suspense);
	try {
		return fn();
	} finally {
		setCurrentUnmountSuspense(prev);
	}
}
/**
* The effective boundary for a teardown reached without a parameter channel —
* scope-disposal callbacks and block removal: the active unmount pass's
* boundary when one is set, the caller's fallback otherwise.
*/
function resolveUnmountSuspense(fallback) {
	return currentUnmountSuspense === void 0 ? fallback : currentUnmountSuspense;
}
const deferredEnters = /* @__PURE__ */ new WeakMap();
function deferEnter(suspense, target) {
	const container = suspense.hiddenContainer;
	const targets = deferredEnters.get(container);
	if (targets) targets.add(target);
	else deferredEnters.set(container, /* @__PURE__ */ new Set([target]));
}
function takeDeferredEnters(suspense) {
	const container = suspense.hiddenContainer;
	const targets = deferredEnters.get(container);
	if (targets) deferredEnters.delete(container);
	return targets;
}
// packages/runtime-vapor/src/vdomSlotOwner.ts
const vdomOwners = /* @__PURE__ */ new WeakMap();
/**
* Registers a vdom instance that renders vapor slots: the effects created
* under it from now on re-render it.
*/
function initVdomOwner(owner) {
	if (vdomOwners.has(owner)) return;
	owner.vf |= 4;
	const state = {
		stale: false,
		updating: false,
		update: () => {
			if (state.stale && owner.effect.active) owner.update();
		}
	};
	state.update.i = owner;
	state.update.flags |= 2;
	vdomOwners.set(owner, state);
	(owner.bu || (owner.bu = [])).push(() => {
		state.stale = false;
	});
}
/**
* Runs or patches content of the owner inside its render window (slot patch,
* teleport children): what that notifies belongs to a render of the owner.
*/
function runVdomOwnerContent(owner, run) {
	const state = owner && vdomOwners.get(owner);
	if (!state) return run();
	const prev = state.updating;
	state.updating = true;
	try {
		return run();
	} finally {
		state.updating = prev;
	}
}
function runVdomOwned() {
	const state = vdomOwners.get(this.i);
	const prev = state.updating;
	state.updating = true;
	try {
		RenderEffect.prototype.run.call(this);
	} finally {
		state.updating = prev;
	}
}
function notifyVdomOwner() {
	RenderEffect.prototype.notify.call(this);
	if (this.flags & 256) return;
	const owner = this.i;
	const state = vdomOwners.get(owner);
	if (owner.isMounted && !state.updating) {
		state.stale = true;
		queueJob(state.update, owner.uid);
	}
}
/**
* Makes a RenderEffect created under a registered vdom owner re-render it.
*/
function adoptVdomOwnedEffect(effect, owner) {
	if (vdomOwners.has(owner)) {
		effect.notify = notifyVdomOwner;
		effect.run = runVdomOwned;
	}
}
// packages/runtime-vapor/src/renderEffect.ts
const measuringInstances = /*@__PURE__*/ new Set();
function runRender(ctx, render) {
	ctx ? withRenderContext(ctx, render) : render();
}
function renderInContext(ctx, render, instance) {
	return () => withRenderContext(ctx, render, instance);
}
var RenderEffect = class extends ReactiveEffect {
	constructor(render, noLifecycle = false) {
		const instance = currentInstance;
		const ctx = currentRenderContext.slotOwner && currentRenderContext;
		super(noLifecycle ? ctx ? renderInContext(ctx, render, instance) : render : void 0);
		this.render = render;
		const vdomOwner = isInteropEnabled && instance && !instance.vapor ? instance : null;
		if (vdomOwner && !vdomOwner.effectCount) vdomOwner.effectCount = 1;
		this.order = instance ? instance.effectCount++ : 0;
		if (hasServerPrefetch && !ctx && instance && instance.sp) ensureSetupBoundary(instance);
		if (!!(process.env.NODE_ENV !== "production") && !this.subs && !isVaporComponent(instance)) warn("renderEffect called without active EffectScope or Vapor instance.");
		if (!!(process.env.NODE_ENV !== "production") && instance && !noLifecycle) {
			this.onTrack = instance.rtc ? (e) => invokeArrayFns(instance.rtc, e) : void 0;
			this.onTrigger = instance.rtg ? (e) => invokeArrayFns(instance.rtg, e) : void 0;
		}
		this.i = instance;
		this.ctx = ctx;
		this.job = void 0;
		this.flags |= 128;
		if (vdomOwner) adoptVdomOwnedEffect(this, vdomOwner);
	}
	fn() {
		const instance = this.i;
		const scope = this.subs ? this.subs.sub : instance ? instance.scope : void 0;
		const hasUpdateHooks = instance && (instance.bu || instance.u || instance.vf & 2);
		let measuring = false;
		if (!!(process.env.NODE_ENV !== "production") && instance) {
			pushWarningContext(instance);
			if (!measuringInstances.has(instance)) {
				measuringInstances.add(instance);
				measuring = true;
				startMeasure(instance, `renderEffect`);
			}
		}
		const ctx = this.ctx;
		const prevInstance = currentInstance;
		const prevScope = getCurrentScope();
		if (!!!(process.env.NODE_ENV !== "production") && scope === prevScope && instance === prevInstance && !hasUpdateHooks) {
			runRender(ctx, this.render);
			return;
		}
		if (scope !== prevScope) setCurrentScope(scope);
		if (instance !== prevInstance) simpleSetCurrentInstance(instance);
		try {
			if (hasUpdateHooks && instance.isMounted && !(instance.vf & 4)) {
				instance.vf |= 4;
				try {
					instance.bu && invokeArrayFns(instance.bu);
					instance.vf & 2 && invokeComponentVNodeHook(instance, "onVnodeBeforeUpdate");
					runRender(ctx, this.render);
				} catch (err) {
					instance.vf &= -5;
					throw err;
				}
				queuePostRenderEffect(this.updateJob || (this.updateJob = createUpdateJob(instance)), void 0, instance.suspense);
			} else runRender(ctx, this.render);
		} finally {
			if (getCurrentScope() !== prevScope) setCurrentScope(prevScope);
			if (currentInstance !== prevInstance) simpleSetCurrentInstance(prevInstance);
			if (!!(process.env.NODE_ENV !== "production") && instance) {
				if (measuring) {
					measuringInstances.delete(instance);
					endMeasure(instance, `renderEffect`);
				}
				popWarningContext();
			}
		}
	}
	notify() {
		if (!(this.flags & 256)) queueJob(this.job || createEffectJob(this), this.i ? this.i.uid : void 0, false, this.order);
	}
};
let onSelectEffect;
function createEffectJob(effect) {
	const job = () => {
		if (!(effect.flags & 256) && effect.dirty) {
			if (isSuspenseEnabled$1) {
				const deferred = effect.i && effect.i.deferredRootUpdates;
				if (deferred) {
					deferred.effects.push(job);
					return;
				}
			}
			if (onSelectEffect && effect.i && effect.i.vf & 32) onSelectEffect(effect.i);
			effect.run();
		}
	};
	if (effect.i) job.i = effect.i;
	job.flags |= 2;
	return effect.job = job;
}
function createUpdateJob(instance) {
	return () => {
		instance.vf &= -5;
		instance.u && invokeArrayFns(instance.u);
		instance.vf & 2 && invokeComponentVNodeHook(instance, "onVnodeUpdated");
	};
}
function renderEffect(fn, noLifecycle = false) {
	if (inOnce) return fn();
	new RenderEffect(fn, noLifecycle).run();
}
function queueSelectUpdate(el) {
	const update = el.$selectUpdate;
	if (update) {
		cancelSelectSync(el);
		queueSelectJob(update, update.i);
	}
}
function queueSelectJob(job, owner) {
	const suspense = isSuspenseEnabled$1 && owner.suspense;
	if (suspense && suspense.pendingBranch && owner.suspenseId === suspense.pendingId) {
		if (job.pendingId === suspense.pendingId) return;
		job.pendingId = suspense.pendingId;
		queuePostRenderEffect(job, -2, suspense);
	} else queuePostFlushCb(job, -2);
}
function registerLocalSelectUpdate(el, update) {
	update.i = currentInstance;
	el.$selectUpdate = update;
	onScopeDispose(() => {
		update.flags |= 4;
		cancelSelectSync(el);
		el.$selectUpdate = void 0;
	});
}
function requestSelectSync(el) {
	const update = el.$selectUpdate;
	if (!update || el.$selectSync || update.flags & 1) return;
	const owner = update.i;
	if (isInteropEnabled && !owner.vapor) (owner.bu || (owner.bu = [])).push(el.$selectSync = () => queueSelectJob(update, owner));
	else if (owner.vf & 4) queueSelectJob(update, owner);
	else {
		el.$selectSync = update;
		addSelectUpdate(owner, update);
	}
}
function cancelSelectSync(el) {
	const sync = el.$selectSync;
	if (!sync) return;
	const owner = el.$selectUpdate.i;
	if (isInteropEnabled && !owner.vapor) {
		remove$1(owner.bu, sync);
		if (!owner.bu.length) owner.bu = null;
	} else deleteSelectUpdate(owner, sync);
	el.$selectSync = void 0;
}
const selectUpdatesMap = /*@__PURE__*/ new WeakMap();
function addSelectUpdate(instance, update) {
	onSelectEffect = queueSelectUpdates;
	let updates = selectUpdatesMap.get(instance);
	if (!updates) {
		selectUpdatesMap.set(instance, updates = /* @__PURE__ */ new Set());
		instance.vf |= 32;
	}
	updates.add(update);
}
function deleteSelectUpdate(instance, update) {
	const updates = selectUpdatesMap.get(instance);
	if (updates && updates.delete(update) && !updates.size) {
		selectUpdatesMap.delete(instance);
		instance.vf &= -33;
	}
}
function registerSelectUpdate(update, fromModel) {
	const instance = currentInstance;
	if (isInteropEnabled && !instance.vapor) {
		let active = true;
		const hook = () => {
			if (active) update();
		};
		const hooks = instance.u || (instance.u = []);
		hooks.unshift(hook);
		onScopeDispose(() => {
			active = false;
			remove$1(hooks, hook);
		});
		if (!fromModel && instance.isMounted) queueSelectJob(hook, instance);
	} else {
		addSelectUpdate(instance, update);
		onScopeDispose(() => deleteSelectUpdate(instance, update));
		if (!fromModel && instance.isMounted) queueSelectUpdates(instance);
	}
}
function queueSelectUpdates(instance) {
	const updates = selectUpdatesMap.get(instance);
	queueSelectJob(updates.job || (updates.job = () => {
		for (const update of updates) update();
	}), instance);
}
// packages/runtime-vapor/src/keepAlive.ts
let isKeepAliveEnabled$1 = false;
function enableKeepAlive() {
	isKeepAliveEnabled$1 = true;
}
function withKeepAliveEnabled$1(value) {
	enableKeepAlive();
	return value;
}
function getKeepAliveContext(instance) {
	return instance && instance.vapor && isKeepAlive(instance) ? instance.ctx : null;
}
// packages/runtime-vapor/src/externalClasses.ts
function normalizeExternalClasses(value) {
	const normalized = normalizeClass$1(value);
	return normalized ? "^" + normalized.replace(/\s+/g, " ^") : "";
}
function usesScope(bindings, id) {
	return !!(bindings.own && bindings.own.scopes.includes(id) || bindings.attrs && bindings.attrs.scopes.includes(id) || bindings.hover && bindings.hover.scopes.includes(id));
}
function retainRootScopeIds(el, ids) {
	const bindings = el.$externalClass;
	if (!bindings) return;
	for (const key in bindings) {
		const binding = bindings[key];
		if (!binding) continue;
		const scopes = binding.scopes;
		for (let i = scopes.length - 1; i >= 0; i--) if (ids.includes(scopes[i])) scopes.splice(i, 1);
	}
}
function releaseScopes(el, bindings, scopes) {
	for (const id of scopes) if (!usesScope(bindings, id)) el.removeAttribute(id);
}
function resolveExternalClass(el, value, source = "own") {
	const bindings = el.$externalClass;
	const cached = bindings && bindings[source];
	if (!value || value.indexOf("^") === -1) {
		if (bindings && cached) {
			bindings[source] = void 0;
			releaseScopes(el, bindings, cached.scopes);
			if (!bindings.own && !bindings.attrs && !bindings.hover) el.$externalClass = void 0;
		}
		return value;
	}
	const effect = activeSub;
	const owner = effect && effect.ctx && effect.ctx.slotOwner || getScopeOwner();
	if (cached && cached.raw === value && cached.owner === owner) return cached.value;
	let maxLevel = 0;
	const classes = value.split(/\s+/);
	let length = 0;
	for (let i = 0; i < classes.length; i++) {
		const cls = classes[i];
		let level = 0;
		while (cls.charCodeAt(level) === 94) level++;
		if (cls.length > level) {
			if (level > maxLevel) maxLevel = level;
			classes[length++] = level ? cls.slice(level) : cls;
		}
	}
	classes.length = length;
	const result = classes.join(" ");
	if (cached && cached.owner === owner && cached.level === maxLevel) {
		cached.raw = value;
		cached.value = result;
		return result;
	}
	const active = bindings || (el.$externalClass = Object.create(null));
	const scopes = classes;
	scopes.length = 0;
	let current = owner && owner.uniScopeOwner;
	let count = 0;
	while (current && count < maxLevel) {
		const id = current.type.__scopeId;
		if (id) {
			if (!el.hasAttribute(id)) {
				el.setAttribute(id, "");
				scopes.push(id);
			} else if (usesScope(active, id)) scopes.push(id);
			count++;
		}
		current = current.uniScopeOwner;
	}
	active[source] = {
		raw: value,
		value: result,
		owner,
		level: maxLevel,
		scopes
	};
	if (cached) releaseScopes(el, active, cached.scopes);
	return result;
}
function resolveExternalClassProp(propsValues, key, value) {
	const previous = propsValues[key];
	if (isObject(value)) {
		const cached = previous;
		if (cached && cached._externalClassSource === value) return cached;
		const result = /* @__PURE__ */ computed$1(() => normalizeExternalClasses(value));
		result._externalClassSource = value;
		return result;
	}
	return normalizeExternalClasses(value);
}
// packages/runtime-vapor/src/asyncComponentState.ts
let isAsyncComponentEnabled = false;
function enableAsyncComponent() {
	isAsyncComponentEnabled = true;
}
function getAsyncWrapperInner(instance) {
	const frag = instance.block;
	if (frag && frag.__vf & 2 && frag.current !== void 0 && instance.type.__asyncResolved) return frag.nodes;
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/typeof.js
function _typeof(o) {
	"@babel/helpers - typeof";
	return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof(o);
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/toPrimitive.js
function toPrimitive(t, e) {
	if ("object" != _typeof(t) || !t) return t;
	var r;
	if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) {
		var i = r.call(t, e || "default");
		if ("object" != _typeof(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === e ? String : Number)(t);
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/toPropertyKey.js
function toPropertyKey(t) {
	var i = toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/defineProperty.js
function _defineProperty(e, r, t) {
	return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[r] = t, e;
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/objectSpread2.js
function ownKeys(e, r) {
	var t = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var o = Object.getOwnPropertySymbols(e);
		r && (o = o.filter(function(r) {
			return Object.getOwnPropertyDescriptor(e, r).enumerable;
		})), t.push.apply(t, o);
	}
	return t;
}
function _objectSpread2(e) {
	for (var r = 1; r < arguments.length; r++) {
		var t = null != arguments[r] ? arguments[r] : {};
		r % 2 ? ownKeys(Object(t), !0).forEach(function(r) {
			_defineProperty(e, r, t[r]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function(r) {
			Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
		});
	}
	return e;
}
// packages/runtime-vapor/src/componentProps.ts
const fallthroughOnlyKey = Symbol(!!(process.env.NODE_ENV !== "production") ? "fallthrough only" : "");
const listenerGetters = Symbol(!!(process.env.NODE_ENV !== "production") ? "Listener getters" : "");
function readSource(source) {
	return isFunction(source) ? source() : source;
}
const isPropGetter = (props, key, val) => isFunction(val) && (!isOn(key) || !!props[listenerGetters]);
function normalizePropValue(key, value, prevValue) {
	if (key === "class") return value && !isString(value) ? normalizeClass$1(value) : value;
	return key === "style" && isObject(value) ? stabilizeDynamicSourceValue(prevValue, normalizeStyle$1([value])) : value;
}
function stabilizeDynamicSourceValue(oldValue, value) {
	if (!isPlainObject(oldValue) || !isPlainObject(value)) return value;
	const oldKeys = Object.keys(oldValue);
	const newKeys = Object.keys(value);
	if (oldKeys.length !== newKeys.length) return value;
	for (const key of newKeys) if (!hasOwn(oldValue, key) || hasChanged(oldValue[key], value[key])) return value;
	return oldValue;
}
function createReadonlyProxyHandlers(get, has, ownKeys) {
	return {
		get,
		has,
		ownKeys,
		getOwnPropertyDescriptor(target, key) {
			if (has(target, key)) return {
				configurable: true,
				enumerable: true,
				get: () => get(target, key)
			};
		}
	};
}
function createTrackedRecordProxyHandlers(getValues, track, match, keysKey, filterKeys, readClass) {
	const get = (target, key) => {
		if (match(key)) {
			track(target, key);
			const values = getValues(target);
			if (hasOwn(values, key)) return readClass && key === "class" ? readClass(target) : values[key];
		}
		return Object.prototype[key];
	};
	const has = (target, key) => {
		if (!match(key)) return false;
		track(target, key);
		return hasOwn(getValues(target), key);
	};
	return createReadonlyProxyHandlers(get, has, (target) => {
		track(target, keysKey);
		const keys = Object.keys(getValues(target));
		return filterKeys ? keys.filter(match) : keys;
	});
}
function getPropsProxyHandlers(comp) {
	if (comp.__propsHandlers) return comp.__propsHandlers;
	const propsOptions = normalizePropsOptions(comp)[0];
	const propKeys = propsOptions ? Object.keys(propsOptions) : EMPTY_ARR;
	const isProp = propsOptions ? (key) => isString(key) && hasOwn(propsOptions, key) : NO;
	const isAttr = (key) => isString(key) && !isProp(key);
	const getProp = (target, key) => {
		if (key === "__v_isReactive" || key === "__v_isShallow") return true;
		if (isProp(key)) {
			const instance = target.i;
			trackPropsValue(instance, key);
			return instance.propsValues[key];
		}
		return Object.prototype[key];
	};
	const externalClasses = comp.__externalClasses;
	const propsHandlers = propsOptions ? createReadonlyProxyHandlers(externalClasses ? (target, key) => {
		const value = getProp(target, key);
		return /* @__PURE__ */ isRef(value) && isString(key) && externalClasses.has(key) ? value.value : value;
	} : getProp, (_, key) => isProp(key), () => propKeys) : null;
	if (!!(process.env.NODE_ENV !== "production") && propsHandlers) Object.assign(propsHandlers, {
		set: propsSetDevTrap,
		deleteProperty: propsDeleteDevTrap
	});
	const attrsHandlers = createTrackedRecordProxyHandlers((target) => target.i.propsValues, (target, key) => trackPropsValue(target.i, key), isAttr, ATTR_KEYS, !!propsOptions, (target) => readAttrValue(target.i, "class"));
	if (!!(process.env.NODE_ENV !== "production")) Object.assign(attrsHandlers, {
		set: propsSetDevTrap,
		deleteProperty: propsDeleteDevTrap
	});
	return comp.__propsHandlers = [propsHandlers, attrsHandlers];
}
const MARKED_CLASS = Symbol();
function readAttrValue(instance, key, toElement = false) {
	const values = instance.propsValues;
	const value = values[key];
	if (key === "class" && instance.scopeId && isString(value) && (!toElement || value.indexOf("^") !== -1)) {
		const cached = values[MARKED_CLASS];
		if (cached !== void 0) return cached;
		const externalClasses = instance.type.__externalClasses;
		if (!externalClasses || !externalClasses.has(key)) return values[MARKED_CLASS] = normalizeExternalClasses(value);
	}
	return value;
}
function readFallthroughAttrs(instance, toElement) {
	trackPropsValue(instance, ATTRS);
	const propsOptions = normalizePropsOptions(instance.type)[0];
	const values = instance.propsValues;
	let attrs;
	for (const key in values) if (!propsOptions || !hasOwn(propsOptions, key)) {
		if (!attrs) attrs = Object.create(null);
		if (!propsOptions || !isModelListener(key) || !(key.slice(9) in propsOptions)) attrs[key] = readAttrValue(instance, key, toElement);
	}
	return attrs || EMPTY_OBJ;
}
function normalizePropsOptions(comp) {
	const cached = comp.__propsOptions;
	if (cached) return cached;
	const raw = comp.props;
	if (!raw) return EMPTY_ARR;
	const normalized = {};
	const needCastKeys = [];
	baseNormalizePropsOptions(raw, normalized, needCastKeys);
	if (comp.externalClasses) {
		comp.__externalClasses = new Set(comp.externalClasses.map(camelize$1));
		for (const key of comp.__externalClasses) {
			const prop = normalized[key];
			if (prop && prop.type) prop.skipCheck = true;
		}
	}
	return comp.__propsOptions = [normalized, needCastKeys];
}
function resolveDefault(factory, instance) {
	const prev = setCurrentInstance(instance);
	try {
		return factory.call(null, instance.props);
	} finally {
		restoreCurrentInstance(prev);
	}
}
function getFallthroughKind(comp, rawProps) {
	let res = 0;
	if (comp.inheritAttrs === false) return res;
	if (isInteropEnabled && rawProps[interopKey] || rawProps.$) return 2;
	const propsOptions = normalizePropsOptions(comp)[0];
	const emitsOptions = normalizeEmitsOptions(comp);
	for (const key in rawProps) if (!(propsOptions && hasOwn(propsOptions, camelize$1(key))) && !isReservedProp(key) && !isEmitListener(emitsOptions, key)) {
		if (isPropGetter(rawProps, key, rawProps[key])) return 2;
		res = 1;
	}
	return res;
}
function getStaticBindingKeys(props) {
	const keys = [];
	for (const key in props) if (key !== "$" && isPropGetter(props, key, props[key])) keys.push(key);
	if (props.$) {
		for (const source of props.$) if (!isFunction(source)) {
			for (const key in source) if (isPropGetter(source, key, source[key])) keys.push(key);
		}
	}
	return keys;
}
function propsSetDevTrap(_, key) {
	warn(`Attempt to mutate prop ${JSON.stringify(key)} failed. Props are readonly.`);
	return true;
}
function propsDeleteDevTrap(_, key) {
	warn(`Attempt to delete prop ${JSON.stringify(key)} failed. Props are readonly.`);
	return true;
}
const RAW_VALUES_KEY = Symbol(!!(process.env.NODE_ENV !== "production") ? "Raw values" : "");
let isRawValuesTracked = false;
const ATTR_KEYS = Symbol(!!(process.env.NODE_ENV !== "production") ? "Attr keys" : "");
const ATTRS = Symbol(!!(process.env.NODE_ENV !== "production") ? "Attrs" : "");
const INITIAL_RAW_VALUES = {};
function trackDepKey(deps, target, key) {
	let dep = deps.get(key);
	if (!dep) deps.set(key, dep = new Dep(deps, key));
	trackDep(dep, target, key);
}
function triggerDepKey(deps, target, key, newValue, oldValue) {
	if (deps) {
		const dep = deps.get(key);
		if (dep) triggerDep(dep, target, key, newValue, oldValue);
	}
}
function trackPropsValue(instance, key) {
	if (!(instance.vf & 1) || activeSub === void 0) return;
	trackDepKey(instance.propsDeps || (instance.propsDeps = /* @__PURE__ */ new Map()), instance.propsValues, key);
}
function triggerPropsValue(instance, key, newValue, oldValue) {
	if (key === "class") {
		const values = instance.propsValues;
		if (values[MARKED_CLASS] !== void 0) values[MARKED_CLASS] = void 0;
	}
	triggerDepKey(instance.propsDeps, instance.propsValues, key, newValue, oldValue);
}
function trackRawValues(instance) {
	isRawValuesTracked = true;
	trackPropsValue(instance, RAW_VALUES_KEY);
	return instance.rawValues;
}
function initInputs(instance, once = false) {
	const scope = isKeepAliveEnabled$1 && instance.inputScope || instance.scope;
	const prevEffect = isKeepAliveEnabled$1 && instance.inputEffect;
	if (prevEffect) prevEffect.stop();
	const parent = instance.parent || instance;
	const rawProps = instance.rawProps;
	const cells = isDynamicSlotsEnabled ? instance.slotSources : void 0;
	const prev = setCurrentInstance(parent, scope);
	try {
		const dynamicSources = rawProps.$;
		const isInterop = isInteropEnabled && !!rawProps[interopKey];
		const canRebind = isKeepAliveEnabled$1 && !!instance.inputScope;
		const hasGetters = !isInterop && hasDynamicPropsSource(rawProps);
		if (once || !cells && (isInterop || !canRebind && !hasGetters)) {
			if (!once && isInterop) instance.vf |= 1;
			else instance.vf &= -2;
			deliverInputs(instance, isInterop || !hasGetters && !cells && !rawProps.class && !rawProps.style ? rawProps : collectInputs(rawProps, cells), cells);
			return;
		}
		if (!isDynamicSlotsEnabled || canRebind || hasGetters) instance.vf |= 1;
		else instance.vf &= -2;
		const hasStaticKeys = !dynamicSources;
		let hasDelivered = false;
		const effect = new RenderEffect(() => {
			const prevRawValues = instance.rawValues;
			const prevInner = setCurrentInstance(parent, scope);
			let rawValues;
			let propsToUpdate;
			try {
				if (!hasDelivered || instance.vf & 1) {
					if (hasDelivered && hasStaticKeys) propsToUpdate = collectPropsToUpdate(rawProps, prevRawValues, true);
					else {
						rawValues = collectProps(rawProps, prevRawValues.style);
						if (hasDelivered && stabilizeDynamicSourceValue(prevRawValues, rawValues) === prevRawValues) rawValues = void 0;
					}
				}
				if (isDynamicSlotsEnabled && cells) collectSlotSourcesImpl(cells);
			} finally {
				restoreCurrentInstance(prevInner);
			}
			if (effect.active) {
				hasDelivered = false;
				if (rawValues || propsToUpdate || cells) deliverInputs(instance, rawValues, cells, propsToUpdate);
				hasDelivered = true;
			}
		}, true);
		if (canRebind) instance.inputEffect = effect;
		if (!prevEffect) {
			effect.run();
			if (!effect.deps && !canRebind) {
				effect.stop();
				instance.vf &= -2;
			}
		} else {
			if (scope.flags & 256) effect.pause();
			effect.notify();
		}
	} finally {
		restoreCurrentInstance(prev);
	}
}
function collectInputs(rawProps, cells, target, isSlotProps) {
	const prevSub = setActiveSub();
	try {
		const rawValues = collectProps(rawProps, void 0, target, isSlotProps);
		if (isDynamicSlotsEnabled && cells) collectSlotSourcesImpl(cells);
		return rawValues;
	} finally {
		setActiveSub(prevSub);
	}
}
function deliverInputs(instance, rawValues, cells, propsToUpdate) {
	let changed = false;
	const prevSub = setActiveSub();
	startBatch();
	try {
		if (instance && (rawValues || propsToUpdate)) changed = updateProps(instance, rawValues || instance.rawValues, propsToUpdate);
		if (isDynamicSlotsEnabled && cells) changed = commitSlotSourcesImpl(cells) || changed;
	} finally {
		try {
			endBatch();
		} finally {
			setActiveSub(prevSub);
		}
	}
	return changed;
}
function hasDynamicPropsSource(rawProps) {
	if (rawProps.$) return true;
	for (const key in rawProps) if (isPropGetter(rawProps, key, rawProps[key])) return true;
	return false;
}
function collectProps(rawProps, prevStyle, target, isSlotProps) {
	const rawValues = target || Object.create(null);
	const dynamicSources = rawProps.$ || EMPTY_ARR;
	const attrs = !isSlotProps && rawProps[fallthroughOnlyKey] ? dynamicSources[0]() : void 0;
	const isMerging = !isSlotProps && (attrs ? attrs !== EMPTY_OBJ : dynamicSources.length > 0);
	for (let i = -1; i < dynamicSources.length; i++) {
		const source = i < 0 ? rawProps : dynamicSources[i];
		const isDynamic = isFunction(source);
		const resolved = attrs && i === 0 ? attrs : isDynamic ? source() : source;
		for (const key in resolved) {
			if (i < 0 && key === "$") continue;
			const raw = resolved[key];
			const value = !isDynamic && isPropGetter(resolved, key, raw) ? raw() : raw;
			if (!isMerging) rawValues[key] = value;
			else if (key === "class") {
				if (rawValues.class !== value) rawValues.class = normalizeClass$1([rawValues.class, value]);
			} else if (key === "style") rawValues.style = normalizeStyle$1([rawValues.style, value]);
			else if (isOn(key)) {
				const existing = rawValues[key];
				if (value && existing !== value && !(isArray(existing) && existing.includes(value))) rawValues[key] = existing ? [].concat(existing, value) : value;
				else if (value == null && existing == null && !isModelListener(key)) rawValues[key] = value;
			} else if (key !== "") rawValues[key] = value;
		}
	}
	if (!isSlotProps) {
		if (isMerging) {
			if (rawValues.style) rawValues.style = stabilizeDynamicSourceValue(prevStyle, rawValues.style);
		} else {
			if (rawValues.class) rawValues.class = normalizePropValue("class", rawValues.class);
			if (rawValues.style) rawValues.style = normalizePropValue("style", rawValues.style, prevStyle);
		}
	}
	return rawValues;
}
function collectPropsToUpdate(rawProps, prevRawValues, normalize) {
	let propsToUpdate;
	for (const key in rawProps) {
		const source = rawProps[key];
		if (isPropGetter(rawProps, key, source)) {
			const prevValue = prevRawValues[key];
			const raw = source();
			const value = normalize ? normalizePropValue(key, raw, prevValue) : raw;
			if (hasChanged(value, prevValue)) (propsToUpdate || (propsToUpdate = [])).push(key, value);
		}
	}
	return propsToUpdate;
}
function updateProps(instance, rawValues, propsToUpdate) {
	const propsValues = instance.propsValues;
	const [options, needCastKeys] = normalizePropsOptions(instance.type);
	const emitsOptions = normalizeEmitsOptions(instance.type);
	const prevRawValues = instance.rawValues;
	const isInitial = prevRawValues === INITIAL_RAW_VALUES;
	if (propsToUpdate) for (let i = 0; i < propsToUpdate.length; i += 2) rawValues[propsToUpdate[i]] = propsToUpdate[i + 1];
	else if (!isInitial) rawValues = stabilizeDynamicSourceValue(prevRawValues, rawValues);
	instance.rawValues = rawValues;
	if (isRawValuesTracked && (propsToUpdate || !isInitial && rawValues !== prevRawValues)) triggerPropsValue(instance, RAW_VALUES_KEY);
	if (isInteropEnabled) {
		const vnode = instance.interopVNode;
		if (vnode && vnode.vi) vnode.props = _objectSpread2({}, rawValues);
	}
	const hasCastKeys = !!(needCastKeys && needCastKeys.length);
	const present = propsToUpdate || isInitial ? void 0 : Object.create(null);
	let rawCastValues;
	const keys = propsToUpdate || Object.keys(rawValues);
	for (let i = 0; i < keys.length; i += propsToUpdate ? 2 : 1) {
		let key = keys[i];
		if (isReservedProp(key)) {
			if (isOn(key) && !(isAsyncComponentEnabled && isAsyncWrapper(instance))) instance.vf |= 2;
			continue;
		}
		const value = propsToUpdate ? keys[i + 1] : rawValues[key];
		const camelKey = camelize$1(key);
		const isAttr = !options || !hasOwn(options, camelKey);
		if (!isAttr) {
			key = camelKey;
			if (hasCastKeys && needCastKeys.includes(key)) {
				if (!rawCastValues) rawCastValues = Object.create(null);
				rawCastValues[key] = value;
				continue;
			}
		} else if (isEmitListener(emitsOptions, key)) continue;
		if (present) present[key] = true;
		setPropValue(instance, key, value, isInitial, isAttr);
	}
	if (hasCastKeys && (rawCastValues || !propsToUpdate)) for (let i = 0; i < needCastKeys.length; i++) {
		const key = needCastKeys[i];
		const isAbsent = !rawCastValues || !hasOwn(rawCastValues, key);
		if (isAbsent && propsToUpdate) continue;
		setPropValue(instance, key, resolvePropValue(options, key, isAbsent ? void 0 : rawCastValues[key], instance, resolveDefault, isAbsent), isInitial, false, isAbsent);
		if (present) present[key] = true;
	}
	if (!propsToUpdate) {
		for (const key in options) if (present ? !present[key] : !hasOwn(propsValues, key)) {
			setPropValue(instance, key, void 0, isInitial, false, true);
			if (present) present[key] = true;
		}
		if (present) {
			let deleted = false;
			for (const key in propsValues) if (!present[key]) {
				const oldValue = propsValues[key];
				delete propsValues[key];
				triggerPropsValue(instance, key, void 0, oldValue);
				deleted = true;
			}
			if (deleted) {
				triggerPropsValue(instance, ATTR_KEYS);
				triggerPropsValue(instance, ATTRS);
			}
		}
	}
	if (!!(process.env.NODE_ENV !== "production") && options) {
		pushWarningContext(instance);
		try {
			validateProps(rawValues, instance.props, options);
		} finally {
			popWarningContext();
		}
	}
	return !!propsToUpdate || rawValues !== prevRawValues;
}
function setPropValue(instance, key, value, isInitial, isAttr, isAbsent = false) {
	const propsValues = instance.propsValues;
	const externalClasses = instance.type.__externalClasses;
	if (!isAbsent && externalClasses && externalClasses.has(key)) {
		value = resolveExternalClassProp(propsValues, key, value);
		if (value === propsValues[key]) return;
	}
	if (isInitial) {
		propsValues[key] = value;
		return;
	}
	const hadKey = hasOwn(propsValues, key);
	const oldValue = propsValues[key];
	propsValues[key] = value;
	if (!hadKey) {
		triggerPropsValue(instance, key, value);
		triggerPropsValue(instance, ATTR_KEYS);
	} else if (hasChanged(value, oldValue)) triggerPropsValue(instance, key, value, oldValue);
	else return;
	if (isAttr) triggerPropsValue(instance, ATTRS);
}
// packages/runtime-vapor/src/transition.ts
let applyTransitionHooks;
let applyTransitionLeaveHooks;
let awaitLeavingRoot;
let deferBranchUpdateDuringLeave;
let removeBranchWithLeave;
let isTransitionEnabled = false;
let isTransitionModeEnabled = false;
let isTransitionDefined = false;
function markTransitionDefined() {
	isTransitionDefined = true;
}
function enableTransition(applyHooks) {
	isTransitionEnabled = true;
	applyTransitionHooks = applyHooks;
}
function registerTransitionHooks(applyHooks, applyLeaveHooks, deferBranchUpdate, removeBranch, awaitLeaving) {
	isTransitionEnabled = isTransitionModeEnabled = true;
	applyTransitionHooks = applyHooks;
	applyTransitionLeaveHooks = applyLeaveHooks;
	deferBranchUpdateDuringLeave = deferBranchUpdate;
	removeBranchWithLeave = removeBranch;
	awaitLeavingRoot = awaitLeaving;
}
function enableGroupTransition(applyHooks) {
	isTransitionEnabled = true;
	if (!applyTransitionHooks) applyTransitionHooks = applyHooks;
}
function setApplyTransitionHooks(applyHooks) {
	applyTransitionHooks = applyHooks;
}
function isVaporTransitionHooks(hooks) {
	return !!hooks && hooks.__vapor === true;
}
let hasSlotFallbackBlock = false;
let slotFallbackBlocks;
function markSlotFallbackBlock(block) {
	hasSlotFallbackBlock = true;
	(slotFallbackBlocks || (slotFallbackBlocks = /* @__PURE__ */ new WeakSet())).add(block);
}
function isSlotFallbackBlock(block) {
	return !!slotFallbackBlocks && slotFallbackBlocks.has(block);
}
let settlingNotify = null;
function setSettlingNotify(notify) {
	const prev = settlingNotify;
	settlingNotify = notify;
	return prev;
}
const displayName = "VaporTransition";
function isVaporTransition(component) {
	return component.displayName === displayName;
}
const groupName = "VaporTransitionGroup";
function isVaporTransitionGroup(component) {
	return component.name === groupName;
}
// packages/runtime-vapor/src/slotBoundary.ts
function withSlotBoundary(boundary, fn) {
	return withRenderContext(deriveSlotBoundary(currentRenderContext, boundary), fn);
}
// packages/runtime-vapor/src/slotFragment.ts
function isHoldingSlotContent(state) {
	return !!state.$transition && (!!state.activeFallback || isTransitionModeEnabled && (state.held === "leaving" || state.held === "entering"));
}
function placeSlotContent(state, parent, anchor, parentSuspense, moveType, parentComponent) {
	const content = state.getContent();
	if (moveType === void 0) insert(content, parent, anchor, parentSuspense);
	else move(content, parent, anchor, moveType, parentComponent, parentSuspense);
	insertActiveSlotFallback(state, moveType, parent, anchor, parentComponent, parentSuspense);
}
function beforeExpose(state, block) {
	const outlet = ownerFragment(state);
	if (outlet) outlet.nodes = block;
	const owner = isTransitionEnabled && state.fallthrough;
	const isFallback = isTransitionEnabled && block === state.activeFallback;
	if (owner && (outlet || isFallback)) {
		const scope = isFallback ? state.fallbackScope : outlet.scope;
		state.boundary.run(() => applyFallthroughAttrs(block, owner, scope));
	}
	if (isScopeIdEnabled && isTransitionEnabled && outlet) applyRootScopeIds(block, outlet.rootScopeIds);
	const bm = state.bm;
	if (bm) for (let i = 0; i < bm.length; i++) bm[i](block);
}
/**
* The winning exposed branch for a slot host: the committed fallback while one
* is active, the resolved content otherwise. Every host's `syncNodes` points
* its exposed nodes here.
*/
function resolveExposedSlotNodes(state) {
	if (isTransitionModeEnabled && state.held === "entering") return state.getContent();
	return state.activeFallback || state.getContent();
}
function markSlotResolutionDirty(state) {
	if (state.disposed || state.ownerScope && !state.ownerScope.active) return;
	if (state.isUpdating || isTransitionModeEnabled && state.boundary.markDirty === settlingNotify) {
		state.pendingRecheck = true;
		return;
	}
	recheckSlotResolution(state);
}
function clearSlotFallback(state, parentNode = state.getParentNode()) {
	if (state.fallbackScope) {
		state.fallbackScope.stop();
		state.fallbackScope = void 0;
	}
	const fallback = state.activeFallback;
	if (fallback) {
		remove(fallback, parentNode || void 0);
		state.activeFallback = null;
	}
	if (isInteropEnabled && state.skippedFallbacks) state.skippedFallbacks = void 0;
}
function leaveSlotFallback(state, hooks, afterLeave, unpaired) {
	const fallback = state.activeFallback;
	const leaving = isTransitionModeEnabled && !!fallback && applyTransitionLeaveHooks(fallback, hooks, afterLeave, unpaired);
	clearSlotFallback(state);
	return leaving;
}
function insertActiveSlotFallback(state, moveType, parentNode, anchor, parentComponent, parentSuspense) {
	const fallback = state.activeFallback;
	if (isHydrating || !fallback || !parentNode) return;
	if (isTransitionModeEnabled && state.held === "entering") return;
	if (hydratingSlotFallback && hydratingSlotFallback.adopted === fallback) {
		if (isInteropEnabled && isInteropFragment(fallback)) fallback.insert(parentNode, anchor);
		return;
	}
	if (moveType === void 0) insert(fallback, parentNode, anchor, parentSuspense);
	else move(fallback, parentNode, anchor, moveType, parentComponent, parentSuspense);
}
function renderAndCommitSlotFallback(state) {
	const getFallback = isInteropEnabled && state.getFallback;
	const first = getFallback ? getFallback(0) : state.fallback;
	if (state.fallbackDirty) state.fallbackDirty = false;
	if (!first) {
		if (state.activeFallback) clearSlotFallback(state);
		return;
	}
	const owner = state.ownerScope;
	const scope = owner && owner.active ? owner.run(() => new EffectScope()) : new EffectScope(true);
	const boundary = state.boundary;
	const body = isTransitionEnabled && boundary.isHolding !== boundary.isHeld ? extend$1({}, boundary, { isHolding: boundary.isHeld }) : boundary;
	let block;
	let skipped;
	try {
		block = renderFallback(first, 0);
		if (getFallback) for (let depth = 1; !isValidSlot(block); depth++) {
			const next = getFallback(depth);
			if (!next) break;
			(skipped || (skipped = [])).push(block);
			block = renderFallback(next, depth);
		}
	} catch (err) {
		scope.stop();
		throw err;
	}
	function renderFallback(render, depth) {
		const range = hydratingSlotFallback;
		const adopt = range && range.boundary === boundary && (!isInteropEnabled || depth === (range.depth || 0)) && range.adopt;
		const run = adopt ? () => adopt(render) : isHydrating ? () => hydrateBlock(render) : render;
		return boundary.run(() => withSlotBoundary(body, run), scope);
	}
	if (state.activeFallback) clearSlotFallback(state);
	state.activeFallback = block;
	state.fallbackScope = scope;
	if (skipped) state.skippedFallbacks = skipped;
	if (isTransitionEnabled) {
		if (block !== EMPTY_BLOCK) markSlotFallbackBlock(block);
		if (state.boundary.isHeld()) return;
		const hooks = state.$transition;
		if (hooks) {
			applySlotTransitionHooks(state, block, hooks);
			if (isTransitionModeEnabled && isVaporTransitionHooks(hooks) && (hooks.state.props || hooks.props).mode === "out-in" && awaitLeavingRoot(block, state, () => placeAfterLeave(state))) {
				state.held = "entering";
				return;
			}
		}
	}
	exposeSlotFallback(state, block);
}
function exposeSlotFallback(state, block) {
	beforeExpose(state, block);
	insertActiveSlotFallback(state, void 0, state.getParentNode(), state.getAnchor());
}
function applySlotTransitionHooks(state, block, hooks) {
	const owner = ownerFragment(state);
	if (isInteropEnabled && hooks.g && !owner && !state.awaitLeavingRoot) hooks.g(block);
	else {
		const applied = applyTransitionHooks(block, hooks, owner);
		if (!hooks.g) state.$transition = applied;
	}
}
function ownerFragment(state) {
	const frag = state;
	return frag.__vf ? frag : void 0;
}
function shouldSwitchFallback(state) {
	const skipped = state.skippedFallbacks;
	return !!(skipped && skipped.some(isValidSlot) || !isValidSlot(state.activeFallback) && state.getFallback((skipped ? skipped.length : 0) + 1));
}
function disposeSlotResolution(state, parentNode) {
	clearSlotFallback(state, parentNode || null);
	state.pendingRecheck = false;
	state.lastNodesValid = void 0;
}
function recheckSlotResolution(state) {
	if (state.isReconciling) {
		state.pendingRecheck = true;
		return;
	}
	do {
		state.pendingRecheck = false;
		state.isReconciling = true;
		try {
			recheckSlotResolutionNow(state);
		} finally {
			state.isReconciling = false;
		}
	} while (state.pendingRecheck);
}
function leaveActiveFallbackForTransition(state, transition, leaveOnDefault) {
	const mode = isVaporTransitionHooks(transition) ? (transition.state.props || transition.props).mode : void 0;
	if (mode === "out-in" && state.activeFallback && !transition.persisted) {
		state.held = "leaving";
		if (leaveSlotFallback(state, transition, () => placeAfterLeave(state), true) && state.held === "leaving") return true;
		if (leaveOnDefault) state.held = void 0;
	} else if (mode === "in-out" || leaveOnDefault) leaveSlotFallback(state, transition, NOOP, mode === "in-out");
	return false;
}
function exposeSlotContent(state) {
	const content = state.getContent();
	let place = false;
	const transition = isTransitionEnabled ? state.$transition : void 0;
	if (transition && !isHydrating && !state.boundary.isHeld()) {
		if (isTransitionModeEnabled && leaveActiveFallbackForTransition(state, transition)) return true;
		if (!state.awaitLeavingRoot) {
			applySlotTransitionHooks(state, content, transition);
			place = true;
		}
	}
	beforeExpose(state, content);
	clearSlotFallback(state);
	if (isTransitionModeEnabled) state.held = void 0;
	if (place) {
		const parentNode = state.getParentNode();
		if (parentNode) insert(content, parentNode, state.getAnchor());
	}
	return false;
}
function placeAfterLeave(state) {
	state.held = "placing";
	markSlotResolutionDirty(state);
}
function recheckSlotResolutionNow(state) {
	let placing = false;
	if (isTransitionModeEnabled && state.held) {
		if (state.held === "leaving") return;
		if (state.held === "entering") {
			if (state.isContentValid()) clearSlotFallback(state);
			return;
		}
		placing = true;
	}
	const prevFallback = state.activeFallback;
	const contentValid = state.isContentValid();
	if (contentValid) {
		if ((prevFallback || placing) && exposeSlotContent(state)) return;
	} else {
		if (placing) state.held = void 0;
		if (!prevFallback || state.fallbackDirty || isInteropEnabled && state.getFallback && shouldSwitchFallback(state)) {
			if (isTransitionEnabled && state.fallbackDirty && prevFallback) {
				const transition = state.$transition;
				if (transition && !transition.g && !isHydrating && !state.boundary.isHeld()) {
					state.fallbackDirty = false;
					if (isTransitionModeEnabled) {
						if (leaveActiveFallbackForTransition(state, transition, true)) return;
					} else clearSlotFallback(state);
				}
			}
			renderAndCommitSlotFallback(state);
		} else if (placing) exposeSlotFallback(state, prevFallback);
	}
	state.syncNodes();
	if (state.notifyParent) {
		var _state$lastNodesValid;
		const prev = (_state$lastNodesValid = state.lastNodesValid) !== null && _state$lastNodesValid !== void 0 ? _state$lastNodesValid : contentValid;
		const valid = state.activeFallback ? isValidSlot(state.activeFallback) : contentValid;
		state.lastNodesValid = valid;
		if (prev !== valid) state.notifyParent();
	}
}
// packages/runtime-vapor/src/dom/hydrateFragment.ts
let currentSlotStart = null;
/**
* The close marker of that range, for a block rendered inside the boundary.
*/
function locateSlotEndAnchor() {
	return currentSlotStart ? locateEndAnchor(currentSlotStart) : null;
}
/** Locates the boundary's SSR range and consumes its opening marker. */
function withHydratingSlotBoundary(fn, open) {
	if (open === void 0) {
		locateHydrationNode();
		open = claimFragmentStart();
	}
	const node = currentHydrationNode;
	if (open && node && isRangeEnd(node)) open.$fe = node;
	const prev = currentSlotStart;
	currentSlotStart = open;
	try {
		return fn();
	} finally {
		currentSlotStart = prev;
		trimHydrationBoundary(open ? locateClaimedEnd(open) : null);
	}
}
/**
* Insert an anchor at a position resolved during the hydration pass. Untracked
* anchors hold no SSR logical position, so traversal steps over them.
*/
function insertUntrackedAnchor(parentNode$1, nextNode, anchor) {
	parentNode$1.insertBefore(anchor, nextNode && /* @__PURE__ */ parentNode(nextNode) === parentNode$1 ? nextNode : null);
}
/**
* Resolve `frag.anchor` during hydration:
* 1. If `frag` owns an SSR range (`<!--[-->…<!--]-->`), adopt its close marker.
* 2. If `frag` rendered non-empty attached DOM and is not a `SlotFragment`,
*    leave `frag.anchor` unset — it will be materialized lazily on the first
*    post-hydration update (zero DOM mutations on clean hydration).
* 3. Otherwise (empty branch, node-less block, or bare `SlotFragment`), adopt
*    a matching SSR `<!---->` placeholder or insert a runtime anchor.
*/
function hydrateDynamicFragmentAnchor(frag, isEmpty = false) {
	const isSlot = !!(frag.__vf & 4);
	const open = isSlot ? currentSlotStart : frag.hydrationStart;
	if (!isSlot) frag.hydrationStart = void 0;
	if (open) {
		const close = locateClaimedEnd(open);
		if (close) {
			frag.anchor = adoptOrCreateAfter(close, frag.anchorLabel);
			return;
		}
	}
	if (!isEmpty && hasHydratedNode(frag.nodes)) {
		if (isSlotFragmentEnabled && frag.__vf & 256) {
			const { parentNode, nextNode } = findBlockBoundary(frag.nodes);
			if (parentNode) frag.anchor = insertNewAnchor(parentNode, nextNode, frag.anchorLabel);
		} else frag.__vf |= HYDRATED_ATTACHED;
		return;
	}
	if (isSlot) {
		const node = currentHydrationNode;
		if (node && !isComment(node, "") && !isComment(node, "teleport anchor") && !isRangeEnd(node)) {
			const { parentNode, nextNode } = findBlockBoundary(frag.nodes);
			if (parentNode) frag.anchor = insertNewAnchor(parentNode, nextNode, frag.anchorLabel);
			return;
		}
	}
	const anchor = resolveEmptyAnchor(frag.anchorLabel, frag);
	if (anchor) frag.anchor = anchor;
}
function hasHydratedNode(block) {
	if (!block) return false;
	if (block instanceof Node) return !!block.parentNode;
	if (isArray(block)) {
		for (let i = block.length - 1; i >= 0; i--) if (hasHydratedNode(block[i])) return true;
		return false;
	}
	if (isVaporComponent(block)) return hasHydratedNode(block.pendingBlock || block.block);
	return !!(block.__vf & 4096 || block.anchor && block.anchor.parentNode || hasHydratedNode(block.nodes));
}
/**
* Hydrate a `v-once` `v-if` / `v-if-chain` branch without instantiating a
* throwaway `DynamicFragment`.
*/
function hydrateOnceIf(render, branch) {
	if (branch && isRangeEnd(branch)) return render ? renderOtherBranch(() => {
		const block = render();
		insert(block, branch.parentNode, branch);
		return block;
	}) : [branch];
	const open = branch;
	if (!render) {
		const close = open ? locateClaimedEnd(open) : null;
		return [close ? adoptOrCreateAfter(close, "if") : resolveEmptyAnchor("if")];
	}
	const block = hydrateBlock(render);
	if (open) {
		const close = locateClaimedEnd(open);
		trimHydrationBoundary(close);
		advanceHydrationNode(close);
	}
	return block;
}
/**
* Hydrate a reactive `v-if` / `v-if-chain` branch into `frag`.
*/
function updateHydratingIf(frag, branch, render, key, noScope, renderArg) {
	if (branch && isRangeEnd(branch)) {
		frag.anchor = branch;
		renderOtherBranch(() => {
			frag.update(render, key, noScope, void 0, renderArg);
			return frag;
		});
	} else {
		frag.hydrationStart = branch;
		frag.update(render, key, noScope, void 0, renderArg);
	}
}
function resolveEmptyAnchor(label, frag) {
	const node = currentHydrationNode;
	if (!node) return currentHydrationParent ? insertNewAnchor(currentHydrationParent, null, label) : null;
	if (isComment(node, "")) return adoptOrCreateAfter(node, label);
	const parent = /* @__PURE__ */ parentNode(node);
	if (!parent) return null;
	if (isComment(node, "teleport anchor")) {
		claimAnchor(node);
		return insertNewAnchor(parent, node, label);
	}
	if (isRangeEnd(node) || isClaimedAnchor(node)) return insertNewAnchor(parent, node, label);
	const next = nextLogicalSibling(node);
	if (frag) frag.nodes = EMPTY_BLOCK;
	if (next) trimHydrationBoundary(next);
	else {
		cleanupHydrationTail(node);
		setCurrentHydrationNode(null, parent);
	}
	const anchor = claimAnchor(!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment(label !== null && label !== void 0 ? label : "") : /* @__PURE__ */ createTextNode());
	insertUntrackedAnchor(parent, next, anchor);
	updateLastLocatedLogicalChild(parent, node, anchor);
	replaceComponentUnit(node, anchor);
	return anchor;
}
function adoptOrCreateAfter(node, label) {
	const parent = /* @__PURE__ */ parentNode(node);
	if (isClaimedAnchor(node) && parent) return insertNewAnchor(parent, node.nextSibling, label);
	claimAnchor(node);
	if (currentHydrationNode !== node) trimHydrationBoundary(node);
	if (currentHydrationNode === node) advanceHydrationNode(node);
	return node;
}
function insertNewAnchor(parent, next, label) {
	const anchor = claimUntrackedAnchor(!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment(label !== null && label !== void 0 ? label : "") : /* @__PURE__ */ createTextNode());
	insertUntrackedAnchor(parent, next, anchor);
	return anchor;
}
/**
* Hydrate a slot outlet (both plain DynamicFragment outlets and SlotFragment
* outlets). The range marker the server emitted tells us what it rendered:
* - `<!--[--><!--]-->`: nothing;
* - `<!--[!-->` (for SlotFragment): the fallback, with none of the content;
* - anything else: the slot content.
*/
function hydrateSlotOutlet(frag, render, key) {
	locateHydrationNode();
	const isResolver = isSlotFragmentEnabled && !!(frag.__vf & 256);
	const isStatic = !!(frag.__vf & SLOT_STATIC);
	const open = claimFragmentStart(true);
	const close = currentHydrationNode;
	if (open && open.data === "[" && close && isRangeEnd(close)) {
		frag.anchor = claimAnchor(close);
		runWithoutHydration(() => {
			if (isSlotFragmentEnabled && isResolver) {
				frag.updateContent(render, key);
				recheckSlotResolution(frag);
			} else frag.update(render, key, isStatic);
		});
		for (let node = open.nextSibling; node !== close; node = node.nextSibling) if (node.nodeType === 1 || node.nodeType === 3 && node.data.trim()) {
			warnHydrationNodeMismatch(open, `slot content`);
			break;
		}
		advanceHydrationNode(close);
	} else if (isResolver && open && open.data === "[!") {
		const slotFrag = frag;
		const end = slotFrag.anchor = claimAnchor(locateEndAnchor(open));
		hydrateSlotFallbackRange({
			first: open.nextSibling,
			close: end,
			boundary: slotFrag.boundary,
			getContent: () => slotFrag.getContent()
		}, () => {
			slotFrag.updateContent(render, key);
			recheckSlotResolution(slotFrag);
		});
		advanceHydrationNode(end);
	} else if (isResolver) {
		const slotFrag = frag;
		const startNode = open || currentHydrationNode;
		const parent = startNode ? startNode.parentElement : null;
		withHydratingSlotBoundary(() => {
			slotFrag.updateContent(render, key);
			if (isValidSlot(slotFrag.getContent())) {
				recheckSlotResolution(slotFrag);
				hydrateDynamicFragmentAnchor(slotFrag, !isValidBlock(slotFrag.nodes));
			} else {
				if (startNode && !isRecreatedNode(startNode)) warnHydrationNodeMismatch(startNode, `slot fallback`, parent);
				slotFrag.syncNodes();
				hydrateDynamicFragmentAnchor(slotFrag, true);
				runWithoutHydration(() => recheckSlotResolution(slotFrag));
			}
		}, open);
	} else withHydratingSlotBoundary(() => frag.update(render, key, isStatic), open);
}
function hydrateSlotFallbackRange(range, createContent) {
	const first = range.first;
	const last = range.close.previousSibling;
	let before;
	if (first !== range.close) range.adopt = (render) => {
		range.adopt = void 0;
		before = first.previousSibling;
		const stop = nextLogicalSibling(last);
		return range.adopted = hydrateNode(first, () => hydrateBlock(render, stop));
	};
	withHydratingSlotFallback(range, () => {
		createContent();
		if (before && range.getContent) insert(range.getContent(), before.parentNode, before.nextSibling);
	});
	if (range.boundary && range.adopt) {
		warnHydrationNodeMismatch(first, `slot content`);
		removeFragmentNodes(first.previousSibling, last.nextSibling);
	}
}
// packages/runtime-vapor/src/componentSlots.ts
function normalizeUniTextBlock(block) {
	if (block instanceof Node) normalizeUniTextNode(block);
	else if (isFragment(block)) normalizeUniTextBlock(block.nodes);
	else if (isArray(block)) for (let i = 0; i < block.length; i++) {
		const child = block[i];
		if (child instanceof Node) normalizeUniTextNode(child);
	}
	return block;
}
function normalizeUniTextNode(node) {
	if (node.nodeType !== Node.TEXT_NODE) return;
	const value = node.nodeValue;
	if (value && value.indexOf("\\") !== -1) node.nodeValue = normalizeUniText$1(value);
}
let renderCustomElementSlot;
function registerCustomElementSlot(fn) {
	renderCustomElementSlot = fn;
}
const slotOwnerKey = Symbol(!!(process.env.NODE_ENV !== "production") ? "Slot owner" : "");
const slotTargetKey = Symbol(!!(process.env.NODE_ENV !== "production") ? "Raw slots" : "");
const slotWrappersKey = Symbol(!!(process.env.NODE_ENV !== "production") ? "Slot wrappers" : "");
function normalizeRawSlots(rawSlots) {
	if (!rawSlots) return rawSlots;
	if (rawSlots === EMPTY_OBJ) return;
	const normalized = isFunction(rawSlots) ? { default: rawSlots } : rawSlots;
	const target = normalized[slotTargetKey];
	if (target) return target;
	if (normalized[slotOwnerKey] === void 0) normalized[slotOwnerKey] = getScopeOwner();
	return normalized;
}
var SlotSourceCell = class extends Dep {
	constructor(source) {
		super();
		this.source = source;
		this.committed = void 0;
		this.next = void 0;
	}
	get value() {
		trackDep(this);
		return this.committed;
	}
};
/**
* A dynamic slot descriptor is the parent's expression, like a prop getter:
* replace each function source with a reader of the cell the input effect
* commits it to. Slot functions keep their closure semantics. Returns the
* isolated slots with their cells, or nothing when no source is a function.
*/
function isolateSlotSources(rawSlots) {
	const dynamicSources = rawSlots.$;
	if (!dynamicSources) return;
	let cells;
	let isolatedSources;
	for (let i = 0; i < dynamicSources.length; i++) {
		const source = dynamicSources[i];
		if (isFunction(source)) {
			const cell = new SlotSourceCell(source);
			(cells || (cells = [])).push(cell);
			(isolatedSources || (isolatedSources = dynamicSources.slice()))[i] = (() => cell.value);
		}
	}
	if (cells) return [extend$1({}, rawSlots, { $: isolatedSources }), cells];
}
function collectSlotSources(cells) {
	for (let i = 0; i < cells.length; i++) {
		const cell = cells[i];
		cell.next = cell.source();
	}
}
function commitSlotSources(cells) {
	let changed = false;
	for (let i = 0; i < cells.length; i++) {
		const cell = cells[i];
		const next = stabilizeDynamicSourceValue(cell.committed, cell.next);
		cell.next = void 0;
		if (hasChanged(next, cell.committed)) {
			changed = true;
			cell.committed = next;
			triggerDep(cell);
		}
	}
	return changed;
}
function getDynamicSlotKeys(target) {
	const dynamicSources = target.$;
	const keys = new Set(Object.keys(target));
	keys.delete("$");
	for (const source of dynamicSources) if (isFunction(source)) {
		const slot = source();
		if (slot instanceof Map) for (const name of slot.keys()) keys.add(name);
		else if (slot) keys.add(String(slot.name));
	} else for (const key of Object.keys(source)) keys.add(key);
	return [...keys];
}
function resolveDynamicSlot(target, key, resolveDynamicSource) {
	const dynamicSources = target.$;
	let i = dynamicSources.length;
	while (i--) {
		const source = dynamicSources[i];
		if (isFunction(source)) {
			const slot = resolveDynamicSource ? withSlotOwner(target, () => resolveDynamicSource(source, i)) : source();
			if (slot instanceof Map) {
				const match = slot.get(key);
				if (match) return match;
			} else if (slot && String(slot.name) === key) return slot;
		} else if (hasOwn(source, key)) return source[key];
	}
}
function enableDynamicSlots() {
	enableSlotFragment();
	if (!isDynamicSlotsEnabled) registerDynamicSlots(isolateSlotSources, collectSlotSources, commitSlotSources, resolveDynamicSlot, getDynamicSlotKeys);
}
function createDynamicSlots(slots) {
	enableDynamicSlots();
	return slots;
}
function markNonStableSlot(fn) {
	enableSlotFragment();
	fn._ = 1;
	return fn;
}
function markTextSlot(fn) {
	fn.returnType = "string";
	return fn;
}
function createDynamicSlot(name, rawProps, fallback, flags = 0) {
	enableSlotFragment();
	return createSlot(name, rawProps, fallback, flags);
}
function getRawSlotsOwner(slots) {
	return slots ? slots[slotOwnerKey] : void 0;
}
function withSlotOwner(slots, fn) {
	return withRenderContext(deriveSlotOwner(currentRenderContext, slots[slotOwnerKey]), fn);
}
const dynamicSlotsProxyHandlers = {
	get: (target, key) => key === slotTargetKey ? target : isString(key) && getSlot(target, key) || Object.prototype[key],
	has: (target, key) => isString(key) && !!resolveSlot(target, key),
	getOwnPropertyDescriptor(target, key) {
		const slot = isString(key) ? getSlot(target, key) : void 0;
		if (slot) return {
			configurable: true,
			enumerable: true,
			value: slot
		};
	},
	ownKeys(target) {
		return isDynamicSlotsEnabled && target.$ ? getDynamicSlotKeysImpl(target) : Object.keys(target);
	},
	set: NO,
	deleteProperty: NO
};
function getSlot(slots, key, resolveDynamicSource) {
	const entry = resolveSlot(slots, key, resolveDynamicSource);
	if (!entry) return;
	const wrappers = slots[slotWrappersKey] || (slots[slotWrappersKey] = /* @__PURE__ */ new WeakMap());
	let wrapped = wrappers.get(entry);
	if (!wrapped) {
		const slot = isFunction(entry) ? entry : entry.fn;
		wrapped = ((...args) => withSlotOwner(slots, () => slot(...args)));
		if (slot.returnType) wrapped.returnType = slot.returnType;
		wrapped._ = slot._;
		wrappers.set(entry, wrapped);
	}
	return wrapped;
}
function resolveSlot(target, key, resolveDynamicSource) {
	if (key === "$") return;
	if (isDynamicSlotsEnabled && target.$) {
		const match = resolveDynamicSlotImpl(target, key, resolveDynamicSource);
		if (match) return match;
	}
	if (hasOwn(target, key)) return target[key];
}
/**
* Get the effective slot instance for accessing rawSlots and scopeId.
* Prefers the slot owner (if inside a slot), falls back to currentInstance.
* A vdom instance owns the slots it passes to a vapor child, and is current
* when a vapor component is created from vdom code.
*/
function getScopeOwner() {
	return currentRenderContext.slotOwner || currentInstance;
}
function isHotUpdatable(instance) {
	for (; instance; instance = instance.parent) if (instance.type.__hmrId) return true;
	return false;
}
const SLOT_PROP_KEYS = Symbol(!!(process.env.NODE_ENV !== "production") ? "Slot prop keys" : "");
function trackSlotProp(store, key) {
	if (activeSub === void 0) return;
	trackDepKey(store.d || (store.d = /* @__PURE__ */ new Map()), store.v, key);
}
function diffDynamicSlotProps(store, nextValues) {
	const cur = store.v;
	const prevKeys = Object.keys(cur);
	const nextKeys = Object.keys(nextValues);
	let keysChanged = prevKeys.length !== nextKeys.length;
	store.v = nextValues;
	for (let i = 0; i < nextKeys.length; i++) {
		const key = nextKeys[i];
		if (prevKeys[i] !== key) keysChanged = true;
		const value = nextValues[key];
		if (!hasOwn(cur, key) || hasChanged(value, cur[key])) triggerDepKey(store.d, nextValues, key, value, cur[key]);
	}
	for (let i = 0; i < prevKeys.length; i++) {
		const key = prevKeys[i];
		if (!hasOwn(nextValues, key)) triggerDepKey(store.d, nextValues, key, void 0, cur[key]);
	}
	if (keysChanged) triggerDepKey(store.d, nextValues, SLOT_PROP_KEYS);
}
function resolveSlotProps(rawProps, owner, once) {
	if (!hasDynamicPropsSource(rawProps)) return extend$1(createInternalObject(), rawProps);
	if (once || inOnce) {
		const prev = setCurrentInstance(owner);
		try {
			return collectInputs(rawProps, void 0, createInternalObject(), true);
		} finally {
			restoreCurrentInstance(prev);
		}
	}
	const scope = getCurrentScope();
	const store = {
		v: EMPTY_OBJ,
		d: void 0
	};
	const hasStaticKeys = !(diffDynamicSlotPropsImpl && rawProps.$);
	let hasDelivered = false;
	const effect = new RenderEffect(() => {
		const prev = setCurrentInstance(owner, scope);
		let nextValues;
		let updates;
		try {
			if (hasDelivered && hasStaticKeys) updates = collectPropsToUpdate(rawProps, store.v);
			else nextValues = collectProps(rawProps, void 0, void 0, true);
		} finally {
			restoreCurrentInstance(prev);
		}
		if (!effect.active) return;
		if (!hasDelivered) {
			store.v = nextValues;
			hasDelivered = true;
			return;
		}
		if (!updates && !(diffDynamicSlotPropsImpl && nextValues)) return;
		const prevSub = setActiveSub();
		startBatch();
		try {
			if (!diffDynamicSlotPropsImpl || updates) {
				const cur = store.v;
				for (let i = 0; i < updates.length; i += 2) {
					const key = updates[i];
					const value = updates[i + 1];
					const oldValue = cur[key];
					cur[key] = value;
					triggerDepKey(store.d, cur, key, value, oldValue);
				}
			} else diffDynamicSlotPropsImpl(store, nextValues);
		} finally {
			try {
				endBatch();
			} finally {
				setActiveSub(prevSub);
			}
		}
	}, true);
	try {
		effect.run();
	} catch (err) {
		effect.stop();
		throw err;
	}
	if (!effect.deps) {
		effect.stop();
		return extend$1(createInternalObject(), store.v);
	}
	return new Proxy(store, slotPropsProxyHandlers);
}
function createSlotProps(rawProps) {
	if (!resolveSlotPropsImpl) registerSlotProps(resolveSlotProps);
	return rawProps;
}
function createDynamicSlotProps(source) {
	if (!resolveSlotPropsImpl) registerSlotProps(resolveSlotProps);
	if (!diffDynamicSlotPropsImpl) registerDynamicSlotProps(diffDynamicSlotProps);
	return { $: [source] };
}
let slotPropsProto;
const getSlotPropsProto = () => slotPropsProto || (slotPropsProto = Object.getPrototypeOf(createInternalObject()));
const slotPropsProxyHandlers = /*@__PURE__*/ extend$1(/*@__PURE__*/ createTrackedRecordProxyHandlers((store) => store.v, trackSlotProp, isString, SLOT_PROP_KEYS), { getPrototypeOf: getSlotPropsProto });
const createRefSlot = (name, rawProps, fallback, flags) => {
	enableFragmentRef();
	if (fallback && isFunction(name)) enableSlotFragment();
	return createSlot(name, rawProps, fallback, flags);
};
function createSlot(name = "default", rawProps, fallback, flags = 0) {
	enableSlotOutlet();
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	if (!isHydrating) resetInsertionState();
	let hydrationCursor = false;
	const instance = getScopeOwner();
	const rawSlots = instance.rawSlots;
	const contentRoot = isTransitionEnabled && isTransitionContentRoot(_insertionParent);
	const flattened = isTransitionDefined && contentRoot && isVaporTransition(currentInstance.type) ? SLOT_FLATTENED : 0;
	const scopeId = isScopeIdEnabled && !(flags & 1) && !contentRoot && instance.type.__scopeId;
	const outerSlotScopeIds = isScopeIdEnabled ? currentRenderContext.slotScopeIds : null;
	const slotScopeIds = scopeId ? outerSlotScopeIds ? [...outerSlotScopeIds, `${scopeId}-s`] : getRootSlotScopeIds(scopeId) : outerSlotScopeIds;
	const once = !!(flags & 2);
	const textMode = !!(flags & 256);
	const slotProps = resolveSlotPropsImpl && rawProps ? resolveSlotPropsImpl(rawProps, instance, once) : EMPTY_OBJ;
	if (once && fallback) {
		const originalFallback = fallback;
		fallback = () => withOnce(originalFallback);
	}
	let fragment;
	const interopSlotsSource = isInteropEnabled && rawSlots[interopSlotsKey];
	const ctx = currentRenderContext;
	if (renderCustomElementSlot && !interopSlotsSource) {
		const ce = instance.ce || isAsyncComponentEnabled && instance.parent && isAsyncWrapper(instance.parent) && instance.parent.ce;
		if (ce && ce._hasShadowRoot()) {
			const ceCtx = deriveRenderContext(ctx, ctx.slotOwner, null, slotScopeIds, ctx.suspense);
			const isStatic = !isFunction(name) && !(isDynamicSlotsEnabled && rawSlots.$) && !(!!(process.env.NODE_ENV !== "production") && !_insertionParent && isHotUpdatable(instance));
			return renderCustomElementSlot(name, slotProps, fallback, once, isStatic, ceCtx, flattened, _insertionParent, _insertionAnchor);
		}
	}
	const boundary = isSlotFragmentEnabled && isForwardedSlot(flags) ? ctx.slotBoundary : null;
	const outletCtx = deriveRenderContext(ctx, ctx.slotOwner, boundary, slotScopeIds, ctx.suspense);
	if (interopSlotsSource) {
		if (isHydrating) hydrationCursor = enterHydrationCursor();
		fragment = withRenderContext(outletCtx, () => instance.appContext.vdom.slot(interopSlotsSource, name, slotProps, instance, {
			fallback,
			flags,
			adoptAnchor: _insertionAnchor || void 0,
			insertionParent: _insertionParent
		}));
		if (isHydrating) fragment.hydrate();
	} else {
		if (isHydrating) hydrationCursor = captureHydrationCursor();
		const dynamicName = isFunction(name);
		const staticOnly = !(isDynamicSlotsEnabled && rawSlots.$);
		const isStatic = !dynamicName && staticOnly;
		const staticSlot = isStatic ? resolveSlot(rawSlots, name) : void 0;
		const needsSlotFragment = isSlotFragmentEnabled && !!(boundary || fallback && (isStatic ? staticSlot && staticSlot._ === 1 : rawSlots !== EMPTY_OBJ));
		const outlet = withRenderContext(outletCtx, () => needsSlotFragment ? new SlotFragment(flags, _insertionAnchor, _insertionParent, flattened) : new DynamicFragment(132 | flattened | (isStatic && !(!!(process.env.NODE_ENV !== "production") && !_insertionParent && isHotUpdatable(instance)) ? SLOT_STATIC : 0), !!(process.env.NODE_ENV !== "production") ? "slot" : void 0, false, false, _insertionAnchor, _insertionParent));
		fragment = outlet;
		const renderSlot = () => {
			const slotName = dynamicName ? String(name()) : name;
			const entry = isStatic ? staticSlot : resolveSlot(rawSlots, slotName);
			const key = staticOnly ? slotName : entry || slotName;
			if (key === outlet.current) return;
			if (isTransitionEnabled || dynamicName) {
				if (isSlotFragmentEnabled && needsSlotFragment && outlet.slotName !== slotName) {
					const frag = outlet;
					if (frag.activeFallback) frag.fallbackDirty = true;
				}
				outlet.slotName = slotName;
			}
			let render;
			if (entry) {
				const slot = isFunction(entry) ? entry : entry.fn;
				const invoke = () => slot(slotProps, textMode);
				const run = () => withSlotOwner(rawSlots, invoke);
				render = once ? () => withOnce(run) : run;
			}
			if (isSlotFragmentEnabled && needsSlotFragment) outlet.updateSlot(render, fallback, key);
			else if (isHydrating) hydrateSlotOutlet(outlet, render || fallback, key);
			else outlet.update(render || fallback, key, isStatic);
		};
		if (once || isStatic) renderSlot();
		else renderEffect(renderSlot);
	}
	finishBlockCreation(fragment, fragment.anchor, hydrationCursor, _insertionParent, _insertionAnchor);
	return fragment;
}
const rootSlotScopeIds = /*@__PURE__*/ new Map();
function getRootSlotScopeIds(scopeId) {
	let ids = rootSlotScopeIds.get(scopeId);
	if (!ids) rootSlotScopeIds.set(scopeId, ids = [`${scopeId}-s`]);
	return ids;
}
// packages/runtime-vapor/src/scopeId.ts
function getCurrentScopeId() {
	const scopeOwner = getScopeOwner();
	return scopeOwner ? scopeOwner.type.__scopeId : void 0;
}
function getCurrentScopeIds() {
	const scopeId = getCurrentScopeId();
	const slotScopeIds = currentRenderContext.slotScopeIds;
	const uniScopeIds = getUniScopeIds();
	if (uniScopeIds) return [
		...scopeId ? [scopeId] : [],
		...uniScopeIds,
		...slotScopeIds || []
	];
	return scopeId ? slotScopeIds ? [scopeId, ...slotScopeIds] : [scopeId] : slotScopeIds;
}
let rootIds;
const rootIdsVisitor = {};
function inheritFragmentRootIds(frag) {
	if ((isInteropEnabled || isSlotOutletEnabled) && endsRootChain(frag)) return true;
	frag.rootScopeIds = mergeScopeIds(frag.rootScopeIds, rootIds);
}
function inheritComponentRootIds(instance) {
	if (isKeepAliveEnabled$1 && instance.shapeFlag & 512) return true;
	if (!!(process.env.NODE_ENV !== "production") || isSuspenseEnabled$1 && instance.asyncDep && !instance.asyncResolved) {
		const own = instance.rootScopeIds;
		instance.rootScopeIds = mergeScopeIds(own && own.slice(), rootIds);
	}
}
function inheritRootIds(frag) {
	if (isSlotOutletFragment(frag)) {
		if (!(isTransitionEnabled && frag.__vf & 1024)) return true;
		frag.rootScopeIds = mergeScopeIds(frag.rootScopeIds, rootIds);
	} else if (frag.vnode) setVNodeVaporScopeIds(frag.vnode, rootIds);
	return !!frag.vnode;
}
/**
* Hands root-only ids down the effective-root chain of `block`: its element
* takes them now, and the components and fragments on the way keep them for
* the roots they render later (a pending setup, a branch switch).
*
* Every component does so as soon as it is set up. A chain is therefore
* stamped innermost first, as in vdom, and before it is inserted, where a
* custom element observes it.
*/
function applyRootScopeIds(block, ids) {
	if (!ids) return;
	let visitor;
	if (isDynamicFragmentEnabled) (visitor = rootIdsVisitor).onDynamicFragment = inheritFragmentRootIds;
	if (!!(process.env.NODE_ENV !== "production") || isKeepAliveEnabled$1 || isSuspenseEnabled$1) (visitor = rootIdsVisitor).onComponent = inheritComponentRootIds;
	if (isInteropEnabled) (visitor = rootIdsVisitor).onInteropFragment = inheritRootIds;
	if (visitor) rootIds = ids;
	const root = getRootElement(block, visitor);
	if (visitor) rootIds = null;
	if (root) retainRootScopeIds(root, ids);
	if (root && (!isHydrating || isRecreatedNode(root))) {
		if (ids.includes(UNI_APP_SCOPE_ID)) {
			for (let i = 0; i < ids.length; i++) if (!root.hasAttribute(ids[i])) root.setAttribute(ids[i], "");
		} else setElementScopeIds(root, ids);
	}
}
function mergeScopeIds(own, ids) {
	if (!own) return ids.slice();
	for (let i = 0; i < ids.length; i++) if (!own.includes(ids[i])) own.push(ids[i]);
	return own;
}
function setVNodeVaporScopeIds(vnode, scopeIds) {
	vnode.vaporScopeIds = mergeScopeIds(vnode.vaporScopeIds, scopeIds);
	if (vnode.ssContent) setVNodeVaporScopeIds(vnode.ssContent, scopeIds);
	if (vnode.ssFallback) setVNodeVaporScopeIds(vnode.ssFallback, scopeIds);
}
const appScopeIds = [UNI_APP_SCOPE_ID];
const emptyPageScope = {
	ids: [],
	inherited: appScopeIds
};
let pageScopeCache = /* @__PURE__ */ new WeakMap();
function getUniScopeIds(owner = getScopeOwner()) {
	if (!owner) return null;
	const isolation = owner.type.styleIsolation;
	if (isolation !== "app" && isolation !== "app-shared" && isolation !== "app-and-page") return null;
	return isolation === "app-and-page" ? getPageScope(owner).inherited : appScopeIds;
}
function getPageScopeIds(owner = getScopeOwner()) {
	if (!owner) return null;
	const ids = getPageScope(owner).ids;
	return ids.length ? ids : null;
}
function getPageScope(owner) {
	let scope = pageScopeCache.get(owner);
	if (scope) return scope;
	let current = owner;
	while (current && !current.$pageInstance) current = current.parent;
	const page = current && current.$pageInstance;
	const pageId = page && page.type.__scopeId;
	scope = page && pageScopeCache.get(page) || emptyPageScope;
	if (page && pageId && scope === emptyPageScope && pageId !== UNI_APP_SCOPE_ID) {
		scope = {
			ids: [pageId],
			inherited: [UNI_APP_SCOPE_ID, pageId]
		};
		pageScopeCache.set(page, scope);
	}
	pageScopeCache.set(owner, scope);
	return scope;
}
function resetUniScopeIds() {
	pageScopeCache = /* @__PURE__ */ new WeakMap();
}
// packages/runtime-vapor/src/fragment.ts
var VaporFragment = class {
	constructor(nodes, flags = 1) {
		this.nodes = nodes;
		this.__vf = flags;
	}
};
var RenderContextFragment = class extends VaporFragment {
	constructor(nodes, flags, nested) {
		super(nodes, flags);
		this.renderInstance = currentInstance;
		this.ctx = isTransitionEnabled && nested ? nestedContentContext() : currentRenderContext;
		if (isKeepAliveEnabled$1) {
			const keepAliveCtx = this.keepAliveCtx = getKeepAliveContext(currentInstance);
			if (keepAliveCtx && (nested || flags & 128 || keepAliveCtx.inUncachedBranch)) this.__vf |= UNCACHED;
		}
	}
};
function inTransitionContent() {
	if (!currentInstance) return false;
	const type = currentInstance.type;
	return isTransitionDefined && isVaporTransition(type) || isVaporTransitionGroup(type);
}
function nestedContentContext() {
	return inTransitionContent() ? deriveNested(currentRenderContext, currentInstance) : currentRenderContext;
}
function isTransitionContentRoot(insertionParent) {
	return !insertionParent && inTransitionContent() && currentRenderContext.nested !== currentInstance;
}
function isTransitionChildRoot(insertionParent) {
	return !insertionParent && !!currentInstance && isVaporTransition(currentInstance.type) && currentRenderContext.nested !== currentInstance;
}
function runWithRenderCtx(fragment, fn, scope) {
	if (isKeepAliveEnabled$1 && fragment.__vf & 131072) {
		const keepAliveCtx = fragment.keepAliveCtx;
		if (!keepAliveCtx.inUncachedBranch) {
			keepAliveCtx.inUncachedBranch = true;
			try {
				return runWithRenderCtx(fragment, fn, scope);
			} finally {
				keepAliveCtx.inUncachedBranch = false;
			}
		}
	}
	if (scope === void 0 && currentInstance === fragment.renderInstance) return withRenderContext(fragment.ctx, fn);
	const prevInstance = setCurrentInstance(fragment.renderInstance, scope);
	try {
		return withRenderContext(fragment.ctx, fn);
	} finally {
		restoreCurrentInstance(prevInstance);
	}
}
/**
* The one construction point for a slot host's boundary context, shared by
* SlotFragment and both vdom-interop slot hosts. `run` always comes from the
* host fragment's render seam.
*/
function createSlotBoundary(fragment, markDirty, isHoldingContent) {
	const isHeld = !isTransitionEnabled ? NO : () => {
		const enclosing = fragment.ctx.slotBoundary;
		return !!enclosing && enclosing.isHolding();
	};
	return {
		run: (fn, scope) => runWithRenderCtx(fragment, fn, scope),
		markDirty,
		isHolding: isHoldingContent ? () => isHoldingContent() || isHeld() : isHeld,
		isHeld
	};
}
var ForFragment = class extends VaporFragment {
	constructor(nodes) {
		super(nodes, 8);
	}
	onReset(fn) {
		(this.resetListeners || (this.resetListeners = [])).push(fn);
	}
};
var ForBlock = class extends EffectScope {
	constructor(nodes, item, key, index, renderKey) {
		super(true);
		this.__vf = 16;
		this.nodes = nodes;
		this.itemRef = item;
		this.keyRef = key;
		this.indexRef = index;
		this.key = renderKey;
	}
	get scope() {
		return this;
	}
};
function isBranchHeld(frag) {
	return frag.__vf & 256 ? frag.boundary.isHolding() : !!(frag.__vf & 512) && frag.ctx.slotBoundary.isHolding();
}
var DynamicFragment = class extends RenderContextFragment {
	constructor(flags = 0, anchorLabel, keyed = false, slotRoot = false, adoptAnchor, insertionParent) {
		super(EMPTY_BLOCK, 2 | flags | (keyed ? KEYED : 0) | (isSlotFragmentEnabled && slotRoot && currentRenderContext.slotBoundary ? 512 : 0), insertionParent);
		this.anchor = void 0;
		if (!!(process.env.NODE_ENV !== "production")) this.anchorLabel = anchorLabel;
		enableDynamicFragment();
		if (!isHydrating && (adoptAnchor && adoptAnchor.nodeType === 8 || isSlotFragmentEnabled && !!(flags & 256) || !!(process.env.NODE_ENV !== "production") && !insertionParent && (flags & 2052) === 4)) this.anchor = resolveFragmentAnchor(adoptAnchor, anchorLabel);
	}
	update(render, key = render, noScope = false, branchKey, renderArg) {
		const everUpdated = this.__vf & EVER_UPDATED;
		this.__vf |= EVER_UPDATED;
		if (key === this.current) {
			if (isHydrating && !(this.__vf & 256)) hydrateDynamicFragmentAnchor(this, true);
			return;
		}
		const transition = isTransitionEnabled ? this.$transition : void 0;
		const prevKey = this.current;
		const wasMounted = prevKey !== void 0;
		this.current = key;
		const prevSub = setActiveSub();
		try {
			if (wasMounted && !this.anchor && !isHydrating && !(this.__vf & 2048)) ensureLazyAnchor(this);
			const anchor = this.anchor;
			const liveParent = isHydrating || !anchor ? null : anchor.parentNode;
			const parent = liveParent && isTransitionEnabled && isSlotFragmentEnabled && isBranchHeld(this) ? null : liveParent;
			const isUpdate = wasMounted || !!everUpdated && !isHydrating;
			if (isUpdate) {
				if (isSlotFragmentEnabled && this.__vf & 512) {
					if (isValidSlot(this)) this.__vf |= WAS_VALID;
					else this.__vf &= -65537;
				}
				if (this.bu) invokeArrayFns(this.bu, this.nodes);
			}
			if (isTransitionModeEnabled && transition && parent && isVaporTransitionHooks(transition) && deferBranchUpdateDuringLeave(this, render, key, noScope, branchKey, prevKey, renderArg)) return;
			let removePrevious;
			if (isTransitionModeEnabled && this.__vf & 32768) {
				this.__vf &= -32769;
				this.pending = void 0;
			} else if (wasMounted) {
				const scope = this.scope;
				const previous = this.nodes;
				const removeBranch = () => remove(previous, liveParent || void 0);
				if (scope) scope.stop();
				if (isTransitionModeEnabled && transition && parent && isVaporTransitionHooks(transition) && removeBranchWithLeave(this, transition, parent, render, key, noScope, branchKey, renderArg)) return;
				if (isKeepAliveEnabled$1 && this.keepAliveCtx && !(this.__vf & 131072) && this.keepAliveCtx.shouldDeferRemoval(this)) removePrevious = removeBranch;
				else removeBranch();
			}
			this.renderBranch(render, isTransitionModeEnabled ? transition && this.$transition : transition, parent, key, noScope, isUpdate, removePrevious, branchKey, renderArg);
		} finally {
			setActiveSub(prevSub);
		}
		if (isHydrating && !(this.__vf & 256)) hydrateDynamicFragmentAnchor(this, render == null);
	}
	renderBranch(render, transition, parent, key, noScope, notifyUpdated, removePrevious, branchKey, renderArg) {
		this.branchKey = this.__vf & 8192 ? key : branchKey;
		if (render) {
			const keepAliveCtx = isKeepAliveEnabled$1 && !(this.__vf & 131072) ? this.keepAliveCtx : null;
			const useScope = !noScope || !!this.fallthrough;
			if (keepAliveCtx) keepAliveCtx.runBranchRender(this, () => renderDynamicNodes(this, render, useScope, parent, transition, renderArg), useScope, removePrevious);
			else {
				this.scope = useScope ? new EffectScope() : void 0;
				renderDynamicNodes(this, render, useScope, parent, transition, renderArg);
			}
			if (isScopeIdEnabled) applyRootScopeIds(this.nodes, this.rootScopeIds);
			if (parent) {
				insert(this.nodes, parent, this.anchor, this.ctx.suspense);
				if (keepAliveCtx) keepAliveCtx.cacheBlock();
			}
		} else {
			this.scope = void 0;
			this.nodes = EMPTY_BLOCK;
			if (isKeepAliveEnabled$1 && removePrevious) removePrevious();
		}
		if (notifyUpdated) {
			if (isSlotFragmentEnabled && this.__vf & 512 && isValidSlot(this) !== !!(this.__vf & 65536)) this.ctx.slotBoundary.markDirty();
			if (this.u) invokeArrayFns(this.u, this.nodes);
		}
	}
};
function hydrateDynamicBranch(frag, render, useScope, renderArg) {
	const invoke = renderArg !== void 0 ? () => render(renderArg) : render;
	const run = () => hydrateBlock(invoke);
	return useScope ? frag.scope.run(run) : run();
}
function renderDynamicNodes(frag, render, useScope, parent, transition, renderArg) {
	try {
		frag.nodes = runWithRenderCtx(frag, () => {
			let nodes;
			if (isHydrating) nodes = hydrateDynamicBranch(frag, render, useScope, renderArg);
			else if (useScope) {
				const prevScope = setCurrentScope(frag.scope);
				try {
					nodes = renderArg !== void 0 ? render(renderArg) : render();
				} finally {
					setCurrentScope(prevScope);
				}
			} else nodes = renderArg !== void 0 ? render(renderArg) : render();
			nodes = nodes || EMPTY_BLOCK;
			if (parent && frag.fallthrough) applyFallthroughAttrs(nodes, frag.fallthrough, frag.scope);
			return nodes;
		});
	} finally {
		if (isTransitionEnabled && transition) frag.$transition = applyTransitionHooks(frag.nodes, transition, frag);
	}
	if (frag.bm) invokeArrayFns(frag.bm, frag.nodes);
}
var SlotFragment = class extends DynamicFragment {
	constructor(flags = 0, adoptAnchor, insertionParent, flattened = 0) {
		super(388 | flattened, !!(process.env.NODE_ENV !== "production") ? "slot" : void 0, false, false, adoptAnchor, insertionParent);
		this.content = EMPTY_BLOCK;
		this.ownerScope = getCurrentScope();
		if (this.ctx.slotBoundary && slotNotifiesBoundary(flags)) this.notifyParent = this.ctx.slotBoundary.markDirty;
		this.boundary = createSlotBoundary(this, () => markSlotResolutionDirty(this), isTransitionEnabled ? () => isHoldingSlotContent(this) : void 0);
		this.contentCtx = deriveSlotBoundary(this.ctx, this.boundary);
	}
	renderBranch(render, transition, parent, key, noScope, notifyUpdated, removePrevious, branchKey, renderArg) {
		super.renderBranch(render, transition, parent, key, noScope, notifyUpdated, removePrevious, branchKey, renderArg);
		if (!this.isUpdating) {
			this.content = this.nodes;
			recheckSlotResolution(this);
		}
	}
	insert(parent, anchor, parentSuspense) {
		this.disposed = false;
		placeSlotContent(this, parent, anchor, parentSuspense);
	}
	move(parent, anchor, moveType, parentComponent, parentSuspense) {
		placeSlotContent(this, parent, anchor, parentSuspense, moveType, parentComponent);
	}
	remove(parent) {
		this.disposed = true;
		remove(this.content, parent);
		disposeSlotResolution(this, parent);
	}
	updateContent(render, key) {
		const exposed = this.nodes;
		this.nodes = this.content;
		this.update(render, key);
		this.content = this.nodes;
		if (isTransitionModeEnabled && this.held === "leaving") this.nodes = exposed;
	}
	updateSlot(render, fallback, key = render || fallback) {
		this.fallback = fallback;
		const slotRender = render ? () => withRenderContext(this.contentCtx, render) : () => EMPTY_BLOCK;
		this.isUpdating = true;
		try {
			if (isHydrating) hydrateSlotOutlet(this, slotRender, key);
			else {
				this.updateContent(slotRender, key);
				recheckSlotResolution(this);
			}
		} finally {
			this.pendingRecheck = false;
			this.isUpdating = false;
		}
	}
	getContent() {
		return this.content;
	}
	getParentNode() {
		return this.anchor ? this.anchor.parentNode : null;
	}
	getAnchor() {
		return this.anchor || null;
	}
	isContentValid() {
		return isValidSlot(this.content);
	}
	syncNodes() {
		this.nodes = resolveExposedSlotNodes(this);
		if (isFragmentRefEnabled && this.refUpdates) {
			const prevSub = setActiveSub();
			try {
				invokeArrayFns(this.refUpdates);
			} finally {
				setActiveSub(prevSub);
			}
		}
	}
};
/**
* Adopt the template `<!>` placeholder passed through the insertion state as
* the fragment anchor instead of creating (and later inserting) a runtime
* anchor. Restricted to comments: adopting any other node would remove user
* DOM on removeFragment. Callers detect adoption by identity: the returned
* node is the adopted anchor iff it equals the passed one.
*/
function resolveFragmentAnchor(adopt, anchorLabel) {
	if (adopt && adopt.nodeType === 8) {
		if (!!(process.env.NODE_ENV !== "production") && anchorLabel) adopt.data = anchorLabel;
		return claimUntrackedAnchor(adopt);
	}
	return claimUntrackedAnchor(!!(process.env.NODE_ENV !== "production") && anchorLabel ? /* @__PURE__ */ createComment(anchorLabel) : /* @__PURE__ */ createTextNode());
}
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
function finishBlockCreation(block, anchor, cursor, insertionParent, insertionAnchor, force) {
	if (isHydrating) exitHydrationCursor(cursor);
	else if (insertionParent && (force || !insertionAnchor || anchor !== insertionAnchor)) insert(block, insertionParent, insertionAnchor);
	if (insertionParent) registerNestedVDOMCleanup(block);
}
function isFragment(val) {
	return !!(val && val.__vf);
}
function isInteropFragment(val) {
	return !!(val && val.__vf & 64);
}
function isSlotOutletFragment(val) {
	return !!(val && val.__vf & 128);
}
function endsRootChain(frag) {
	const vf = frag.__vf;
	return !!(vf & 128) && (vf & 1028) !== 1028;
}
function isDynamicFragment(val) {
	return !!(val && val.__vf & 2);
}
/**
* The key a fragment hands to its branch root as default: a declared key
* (static key on a dynamic component) or the current branch key (keyed
* fragment, dynamic component `:key`, v-if branch index).
*/
function getFragmentKey(frag) {
	var _frag$$key;
	return (_frag$$key = frag.$key) !== null && _frag$$key !== void 0 ? _frag$$key : frag.branchKey;
}
function isForFragment(val) {
	return !!(val && val.__vf & 8);
}
function isForBlock(val) {
	return !!(val && val.__vf & 16);
}
function isVaporSlotOutlet(val) {
	return !!(val && val.__vf & 4);
}
// packages/runtime-vapor/src/teleport.ts
let isTeleportEnabled = false;
function enableTeleport(value) {
	isTeleportEnabled = true;
	return value;
}
function isVaporTeleport(value) {
	return !!(value && value.__isTeleport && value.__vapor);
}
function isTeleportFragment(value) {
	return !!(value && value.__vf & 32);
}
let connectTeleports;
function setConnectTeleports(fn) {
	connectTeleports = fn;
}
// packages/runtime-vapor/src/vShowState.ts
let isVShowEnabled = false;
function enableVShow() {
	isVShowEnabled = true;
}
// packages/runtime-vapor/src/block.ts
const EMPTY_BLOCK = EMPTY_ARR;
function isBlock(val) {
	return val instanceof Node || isArray(val) || isVaporComponent(val) || isFragment(val);
}
function isValidBlock(block, componentAsValid = false) {
	if (!block) return false;
	else if (block instanceof Node) return !(block instanceof Comment) && !isClaimedAnchor(block);
	else if (isVaporComponent(block)) return componentAsValid || isValidBlock(block.block, componentAsValid);
	else if (isArray(block)) return block.length > 0 && block.some((block) => isValidBlock(block, componentAsValid));
	else {
		if (isInteropEnabled && block.isBlockValid) return block.isBlockValid(componentAsValid);
		if (isTeleportEnabled && componentAsValid && isTeleportFragment(block)) return true;
		if (isTransitionModeEnabled && block.__vf & 32768) {
			const pending = block.pending;
			if (pending && !pending.render) return false;
		}
		return isValidBlock(block.nodes, componentAsValid);
	}
}
function isValidSlot(block) {
	return isValidBlock(block, true);
}
function insert(block, parent, anchor = null, parentSuspense) {
	if (block instanceof Node) {
		insertNode(block, parent, anchor, parentSuspense);
		return;
	}
	if (isVaporComponent(block)) {
		if (isKeepAliveEnabled$1 && block.shapeFlag & 512 || !block.isMounted) mountComponent(block, parent, anchor);
		else insert(block.block, parent, anchor, parentSuspense);
	} else if (isArray(block)) for (const b of block) insert(b, parent, anchor, parentSuspense);
	else insertFragment(block, parent, anchor, parentSuspense);
}
function insertNode(block, parent, anchor = null, parentSuspense) {
	if (!isHydrating) {
		const transition = isTransitionEnabled && block instanceof Element ? block.$transition : void 0;
		if (transition) {
			const insert = () => parent.insertBefore(block, anchor);
			if (isVShowEnabled && isVShowMountEnter(block, transition)) {
				block.$vshow &= -3;
				transition.beforeEnter(block);
				insert();
				queuePostRenderEffect(() => transition.enter(block), void 0, parentSuspense);
			} else if (isVShowEnabled && block.$vshow & 8) {
				block.$vshow &= -9;
				insert();
			} else {
				if (isSuspenseEnabled$1 && parentSuspense && parentSuspense.pendingBranch && !transition.persisted) deferEnter(parentSuspense, block);
				performTransitionEnter(block, transition, insert, parentSuspense);
			}
		} else if (block !== anchor) parent.insertBefore(block, anchor);
		if (isTeleportEnabled && connectTeleports && block.$tp) connectTeleports(block, parent);
		if (flushPendingSetRef) flushPendingSetRef(block);
	}
}
function isVShowMountEnter(el, transition) {
	const flags = el.$vshow;
	return transition.persisted && !!(flags & 1) && (!el[vShowHidden] || !!(flags & 2));
}
function settleMountShown(block, hooks, allowMountHidden = true) {
	const flags = block.$vshow;
	if (flags & 2) {
		block[vShowHidden] = true;
		block.style.display = "none";
	} else if (allowMountHidden && flags & 1 && block[vShowHidden] && !hooks.persisted && hooks.state && !hooks.state.isMounted && hooks.props && hooks.props.appear) block.$vshow |= 8;
}
function ensureLazyAnchor(block, parent, anchor) {
	const last = findLastChild(block.nodes);
	if (parent ? last && last.parentNode === parent : !last || !last.parentNode) return;
	(parent || last.parentNode).insertBefore(block.anchor = !!(process.env.NODE_ENV !== "production") ? resolveFragmentAnchor(void 0, block.anchorLabel) : resolveFragmentAnchor(), parent ? anchor || null : last.nextSibling);
}
function insertFragment(block, parent, anchor = null, parentSuspense) {
	const blockAnchor = block.anchor;
	if (blockAnchor) {
		insertNode(blockAnchor, parent, anchor, parentSuspense);
		anchor = blockAnchor;
	}
	if (isTransitionModeEnabled && block.__vf & 32768) return;
	if (block.insert) {
		if (isSuspenseEnabled$1 && isInteropEnabled && parentSuspense && parentSuspense.pendingBranch && isInteropFragment(block)) deferEnter(parentSuspense, block);
		block.insert(parent, anchor, parentSuspense, block.$transition);
	} else {
		insert(block.nodes, parent, anchor, parentSuspense);
		if (isDynamicFragmentEnabled && !isHydrating && !blockAnchor && (block.__vf & 2050) === 2 && !(block.nodes instanceof Node)) ensureLazyAnchor(block, parent, anchor);
	}
	if (flushPendingSetRef) flushPendingSetRef(block);
}
function move(block, parent, anchor = null, moveType = 1, parentComponent, parentSuspense) {
	if (block instanceof Node) {
		if (isTransitionEnabled && !block.parentNode) return;
		if (isTransitionEnabled && block instanceof Element && block.$transition && moveType !== 2) {
			if (moveType === 0) performTransitionEnter(block, block.$transition, () => parent.insertBefore(block, anchor), parentSuspense, true);
			else performTransitionLeave(block, block.$transition, () => {
				if (moveType === 1 && parentComponent && parentComponent.isUnmounted) block.remove();
				else if (!anchor || anchor.parentNode === parent) parent.insertBefore(block, anchor);
			}, true, true);
		} else parent.insertBefore(block, anchor);
	} else if (isVaporComponent(block)) {
		if (block.isMounted) move(block.block, parent, anchor, moveType, parentComponent, parentSuspense);
		else if (!isTransitionEnabled || block.vf & 16) mountComponent(block, parent, anchor);
	} else if (isArray(block)) for (const b of block) move(b, parent, anchor, moveType, parentComponent, parentSuspense);
	else {
		const isLazyLeave = isTransitionEnabled ? isDynamicFragmentEnabled && moveType === 1 && !block.anchor && (block.__vf & 2050) === 2 : false;
		if (isLazyLeave && block.$transition) {
			const lazy = block.anchor = !!(process.env.NODE_ENV !== "production") ? resolveFragmentAnchor(void 0, block.anchorLabel) : resolveFragmentAnchor();
			parent.insertBefore(lazy, anchor);
			anchor = lazy;
		} else if (block.anchor) {
			move(block.anchor, parent, anchor, moveType, parentComponent, parentSuspense);
			anchor = block.anchor;
		}
		if (isTransitionModeEnabled && block.__vf & 32768) return;
		if (block.move) block.move(parent, anchor, moveType, parentComponent, parentSuspense, block.$transition);
		else {
			move(block.nodes, parent, anchor, moveType, parentComponent, parentSuspense);
			if (isLazyLeave && !block.anchor) ensureLazyAnchor(block, parent, anchor);
		}
	}
}
function remove(block, parent) {
	if (block instanceof Node) removeNode(block, parent);
	else if (isVaporComponent(block)) unmountComponent(block, parent, isSuspenseEnabled$1 && isInteropEnabled ? resolveUnmountSuspense(block.suspense) : block.suspense);
	else if (isArray(block)) for (let i = 0; i < block.length; i++) remove(block[i], parent);
	else removeFragment(block, parent);
}
function keepRenderedHooks(block, hooks) {
	block.$rendered = hooks;
	queuePostFlushCb(() => block.$rendered = void 0);
}
function leaveHooks(block) {
	const hooks = block.$transition;
	return hooks && isInteropEnabled && block.$rendered || hooks;
}
function removeNode(block, parent) {
	if (isTransitionEnabled && block.$transition && block instanceof Element && block.parentNode) {
		const el = block;
		if (el.$removing) return;
		const hooks = leaveHooks(el);
		el.$removing = hooks;
		if (isVShowEnabled || isInteropEnabled) {
			const flags = block.$vshow;
			if (block[vShowHidden] || flags & 4) {
				block.$vshow = flags & -5;
				block[vShowHidden] = true;
				block.style.display = "none";
			}
		}
		performTransitionLeave(block, hooks, () => {
			el.$removing = void 0;
			const current = block.parentNode;
			if (parent && current) current.removeChild(block);
		});
	} else if (parent) {
		const current = block.parentNode;
		if (current) current.removeChild(block);
	}
}
function removeFragment(block, parent) {
	const bum = isInteropEnabled && block.bum;
	if (bum) for (let i = 0; i < bum.length; i++) bum[i]();
	if (block.remove) block.remove(parent, isTransitionEnabled || isInteropEnabled ? leaveHooks(block) : void 0);
	else remove(block.nodes, parent);
	if (block.anchor) removeNode(block.anchor, parent);
	if (block.scope) block.scope.stop();
}
/**
* Block removal doesn't descend into elements, so it never reaches a block
* mounted into one. Unmount the vdom components in its tree synchronously when
* its owner scope is disposed, as vdom does for an element's children.
*/
function registerNestedVDOMCleanup(block) {
	if (isInteropEnabled && !(block instanceof Node) && !isVaporComponent(block)) onScopeDispose(() => unmountVDOM(block), true);
}
/**
* Unmounts the vdom components in a block tree, leaving their DOM: an
* enclosing owner removes it, or the block's own removal does afterwards.
*/
function unmountVDOM(block) {
	if (!block || block instanceof Node || isVaporComponent(block)) return;
	if (isArray(block)) for (let i = 0; i < block.length; i++) unmountVDOM(block[i]);
	else if (isInteropFragment(block)) block.remove();
	else unmountVDOM(block.nodes);
}
/**
* dev / test only
*/
function normalizeBlock(block) {
	if (!!!(process.env.NODE_ENV !== "production") && true) throw new Error("normalizeBlock should not be used in production code paths");
	const nodes = [];
	if (block instanceof Node) nodes.push(block);
	else if (isArray(block)) block.forEach((child) => nodes.push(...normalizeBlock(child)));
	else if (isVaporComponent(block)) nodes.push(...normalizeBlock(block.block));
	else if (isTeleportEnabled && isTeleportFragment(block)) nodes.push(block.placeholder, block.anchor);
	else {
		nodes.push(...normalizeBlock(block.nodes));
		block.anchor && nodes.push(block.anchor);
	}
	return nodes;
}
/**
* First node of a block as it appears in its own container, or `undefined`
* when the block has no node there: an empty array of blocks, an async setup
* component not mounted yet, or a block whose content lives elsewhere (a
* teleport target) and has no marker left.
*/
function getBlockFirstNode(block) {
	if (block instanceof Node) return block;
	else if (isArray(block)) {
		for (let i = 0; i < block.length; i++) {
			const anchor = getBlockFirstNode(block[i]);
			if (anchor) return anchor;
		}
		return;
	} else if (isVaporComponent(block)) {
		const physicalBlock = getComponentPhysicalBlock(block);
		return physicalBlock ? getBlockFirstNode(physicalBlock) : void 0;
	} else {
		if (isTeleportEnabled && isTeleportFragment(block)) {
			const marker = block.placeholder || block.anchor;
			if (marker) return marker;
		}
		if (isTransitionModeEnabled && block.__vf & 32768) return block.anchor;
		const anchor = block.anchor;
		if ((isSlotFragmentEnabled || isInteropEnabled) && block.getContent) {
			const content = block.getContent();
			if (content !== block.nodes) {
				const first = getBlockFirstNode(content);
				if (first && (!anchor || first.parentNode === anchor.parentNode)) {
					const fallback = getBlockFirstNode(block.nodes);
					return fallback && fallback.parentNode === first.parentNode && first.compareDocumentPosition(fallback) & 2 ? fallback : first;
				}
			}
		}
		const node = getBlockFirstNode(block.nodes);
		return node && (!anchor || node.parentNode === anchor.parentNode) ? node : anchor;
	}
}
function findBlockBoundary(block) {
	const lastChild = findLastChild(block);
	return lastChild ? {
		parentNode: lastChild.parentNode,
		nextNode: lastChild.nextSibling
	} : {
		parentNode: null,
		nextNode: null
	};
}
function findLastChild(node) {
	if (!node || node instanceof Node) return node;
	if (isArray(node)) for (let i = node.length - 1; i >= 0; i--) {
		const last = findLastChild(node[i]);
		if (last) return last;
	}
	else return isVaporComponent(node) ? findLastChild(getComponentPhysicalBlock(node)) : node.anchor || (isInteropEnabled && isInteropFragment(node) && node.vnode ? findLastVNodeNode(node.vnode) : null) || findLastChild(node.nodes);
}
function findLastVNodeNode(vnode) {
	while (true) {
		if (vnode.suspense) {
			const branch = vnode.suspense.activeBranch;
			if (branch) {
				vnode = branch;
				continue;
			}
		}
		if (vnode.shapeFlag & 6) {
			const comp = vnode.component;
			if (!comp) return null;
			if (isVaporComponent(comp)) return vnode.anchor || findLastChild(getComponentPhysicalBlock(comp));
			if (!comp.subTree) return null;
			vnode = comp.subTree;
			continue;
		}
		if (vnode.anchor) return vnode.anchor;
		if (vnode.vb) return findLastChild(vnode.vb);
		return vnode.el;
	}
}
function getComponentPhysicalBlock(instance) {
	return isSuspenseEnabled$1 && instance.pendingBlock || instance.block;
}
// packages/runtime-vapor/src/dom/event.ts
let nativeEventNormalizer;
function setNativeEventNormalizer(normalize) {
	nativeEventNormalizer = normalize;
}
function addEventListener(el, event, handler, options) {
	el.addEventListener(event, handler, options);
	return () => el.removeEventListener(event, handler, options);
}
function on(el, event, handler, options) {
	if (isArray(handler)) handler.forEach((fn) => on(el, event, fn, options));
	else {
		if (!handler) return;
		el.addEventListener(event, createInvoker(handler, true), options);
	}
}
function onBinding(el, event, handler, options) {
	if (inOnce) return on(el, event, handler, options);
	if (isArray(handler)) {
		handler.forEach((fn) => onBinding(el, event, fn, options));
		return;
	}
	if (!handler) return;
	if (options && options.once) {
		const firedKey = `$evtonce_${options.capture ? 1 : 0}_${event}`;
		if (el[firedKey]) return;
		const invoker = handler;
		handler = (...args) => {
			el[firedKey] = true;
			return invoker(...args);
		};
		handler.__wwe = invoker.__wwe;
	}
	const cleanup = addEventListener(el, event, createInvoker(handler, true), options);
	const effect = activeSub;
	onEffectCleanup(() => {
		if (effect.active) cleanup();
	});
}
/**
* A dynamic listener keeps one native listener per key across effect re-runs,
* like a vdom invoker. A root's own `on*` binding and the fallthrough one are
* two layers of it: the own handlers run first, then the fallthrough ones not
* already among them, so re-binding either layer keeps that order. #15635
*/
function setListener(el, key, value) {
	const invokers = el.$vei || (el.$vei = {});
	const invoker = invokers[key] || (invokers[key] = {});
	invoker[isApplyingFallthroughProps ? "attrs" : "own"] = value;
	const { own, attrs } = invoker;
	const handlers = invoker.handlers = isArray(own) ? own.filter(Boolean) : own ? [own] : [];
	if (attrs) {
		const ownCount = handlers.length;
		for (const fn of isArray(attrs) ? attrs : [attrs]) if (fn) {
			const at = handlers.indexOf(fn);
			if (at < 0 || at >= ownCount) handlers.push(fn);
		}
	}
	if (handlers.length ? !invoker.listener && !invoker.fired : invoker.listener) {
		const [event, options] = parseEventName(key);
		if (handlers.length) {
			const i = currentInstance;
			el.addEventListener(event, invoker.listener = (e) => {
				if (options && options.once) invoker.fired = true;
				const active = invoker.handlers;
				if (active.length > 1) {
					const originalStop = e.stopImmediatePropagation;
					e.stopImmediatePropagation = () => {
						originalStop.call(e);
						e._stopped = true;
					};
				}
				const args = [e];
				let normalizedArgs;
				for (const handler of active) {
					if (e._stopped) break;
					callWithAsyncErrorHandling(handler, i, 5, nativeEventNormalizer && !handler.__wwe ? normalizedArgs || (normalizedArgs = [nativeEventNormalizer(e)]) : args);
				}
			}, options);
		} else {
			el.removeEventListener(event, invoker.listener, options);
			invoker.listener = void 0;
		}
	}
}
function delegate(el, event, handler) {
	const key = `$evt${event}`;
	const existing = el[key];
	const invoker = createInvoker(handler, true);
	if (existing) {
		if (isArray(existing) && existing.__v_evt) existing.push(invoker);
		else {
			const list = [existing.__v_invoker ? existing : createInvokerWithInstance(existing, el.$evti || null), invoker];
			list.__v_evt = true;
			el[key] = list;
		}
	} else el[key] = invoker;
}
/**
* Event delegation borrowed from solid
*/
const delegatedEvents = /*@__PURE__*/ Object.create(null);
const delegateEvents = (...names) => {
	for (const name of names) if (!delegatedEvents[name]) {
		delegatedEvents[name] = true;
		document.addEventListener(name, delegatedEventHandler);
	}
};
function invokeDelegated(handler, node, e) {
	if (handler.__v_invoker) handler(e);
	else callWithAsyncErrorHandling(handler, node.$evti || null, 5, [nativeEventNormalizer && !handler.__wwe ? nativeEventNormalizer(e) : e]);
}
const delegatedEventHandler = (e) => {
	const target = e.target;
	let node = target && target.shadowRoot && e.composedPath ? e.composedPath()[0] || target : target;
	if (target !== node) Object.defineProperty(e, "target", {
		configurable: true,
		value: node
	});
	const key = `$evt${e.type}`;
	let hasCurrentTarget = false;
	while (node !== null) {
		const handlers = node[key];
		if (handlers && !node.disabled) {
			if (!hasCurrentTarget) {
				hasCurrentTarget = true;
				Object.defineProperty(e, "currentTarget", {
					configurable: true,
					get() {
						return node || document;
					}
				});
			}
			if (isArray(handlers)) {
				if (handlers.__v_evt) for (let i = 0; i < handlers.length; i++) {
					invokeDelegated(handlers[i], node, e);
					if (e.cancelBubble) return;
				}
				else if (nativeEventNormalizer) {
					invokeNativeArray(handlers, node.$evti || null, e, nativeEventNormalizer);
					if (e.cancelBubble) return;
				} else {
					callWithAsyncErrorHandling(handlers, node.$evti || null, 5, [e]);
					if (e.cancelBubble) return;
				}
			} else {
				invokeDelegated(handlers, node, e);
				if (e.cancelBubble) return;
			}
		}
		node = node.nodeType === 11 && node.host && node.host !== node ? node.host : node.parentNode;
	}
};
function getEventOwner() {
	return currentInstance;
}
function withVaporModifiers(fn, modifiers, native = false) {
	return createInvoker(typeof fn === "function" ? withModifiers(fn, modifiers) : fn, native);
}
function withVaporKeys(fn, modifiers, native = false) {
	return createInvoker(typeof fn === "function" ? withKeys(fn, modifiers) : fn, native);
}
function invokeNativeArray(handlers, i, event, normalize) {
	const args = [event];
	let normalizedArgs;
	const values = [];
	for (const fn of handlers) values.push(callWithAsyncErrorHandling(fn, i, 5, fn && fn.__wwe ? args : normalizedArgs || (normalizedArgs = [normalize(event)])));
	return values;
}
function createInvokerWithInstance(handler, i, native = true) {
	const isRaw = handler && handler.__wwe;
	const normalize = native && !isRaw && handler && nativeEventNormalizer;
	const invoker = normalize && isArray(handler) ? (event) => invokeNativeArray(handler, i, event, normalize) : (...args) => {
		if (normalize) args[0] = normalize(args[0]);
		return callWithAsyncErrorHandling(handler, i, 5, args);
	};
	if (isRaw) invoker.__wwe = true;
	invoker.__v_invoker = true;
	return invoker;
}
function createInvoker(handler, native = false) {
	return createInvokerWithInstance(handler, currentInstance, native);
}
// packages/runtime-vapor/src/customElementState.ts
let isCustomElementPropEnabled = false;
function enableCustomElementProp() {
	isCustomElementPropEnabled = true;
}
// packages/runtime-vapor/src/dom/prop.ts
const shouldSkipFallthroughKey = (el, key) => {
	if (isApplyingFallthroughProps || !el.$root) return false;
	const instance = currentInstance;
	return !!instance.hasFallthrough && key in instance.attrs && (!shouldUseFunctionalFallthrough(instance.type) || isFunctionalFallthroughKey(key));
};
function setProp(el, key, value) {
	if (key in el) setDOMProp(el, key, value);
	else setAttr(el, key, value);
}
const getPropCache = (el, key) => el[key] || (el[key] = {});
function skipHydratedProp(el, key, value, forceHydrate, cache) {
	if (!isRecreatedNode(el)) {
		(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && attributeHasMismatch(el, key, value);
		if (skipHydratedWrite(el, key, value, forceHydrate)) {
			cache[key] = value;
			return true;
		}
	}
	return false;
}
function setAttr(el, key, value, isSVG = false, forceHydrate = true, removed = false) {
	if (shouldSkipFallthroughKey(el, key)) return;
	if ((key[0] === "d" || key[0] === "D") && key.slice(0, 5).toLowerCase() === "data-") {
		const dataset = el.dataset;
		if (dataset instanceof Map) {
			if (removed) dataset.delete(key);
			else dataset.set(key, value);
		}
	}
	if (key === "true-value") el._trueValue = value;
	else if (key === "false-value") el._falseValue = value;
	const cache = getPropCache(el, "$ac");
	if (isHydrating && skipHydratedProp(el, key, value, forceHydrate, cache)) return;
	if (value !== cache[key] || !(key in cache)) {
		cache[key] = value;
		patchAttr(el, key, value, isSVG);
	}
}
function setDOMProp(el, key, value, forceHydrate = true, attrName) {
	if (shouldSkipFallthroughKey(el, key)) return;
	const cache = getPropCache(el, "$pc");
	if (isHydrating && skipHydratedProp(el, key, value, forceHydrate, cache)) return;
	if (value === cache[key] && key in cache) return;
	cache[key] = value;
	let needRemove = false;
	if (value === "" || value == null) {
		const type = typeof el[key];
		if (type === "boolean") value = includeBooleanAttr(value);
		else if (value == null && type === "string") {
			value = "";
			needRemove = true;
		} else if (type === "number") {
			value = 0;
			needRemove = true;
		}
	}
	try {
		el[key] = value;
	} catch (e) {
		if (!!(process.env.NODE_ENV !== "production") && !needRemove) warn(`Failed setting prop "${key}" on <${el.tagName.toLowerCase()}>: value ${value} is invalid.`, e);
	}
	needRemove && el.removeAttribute(attrName || key);
	if ((key === "checked" || key === "selected") && !el.tagName.includes("-")) patchAttr(el, key, value, false, true);
}
function setClass(el, value, isSVG = false, isNormalized = false) {
	const skipInitialEmpty = isNormalized || value == null;
	if (!isNormalized) value = normalizeClass$1(value);
	const cacheKey = el.$root ? isApplyingFallthroughProps ? "$clsi$" : "$clsi" : "$cls";
	const source = cacheKey === "$clsi$" ? "attrs" : "own";
	if (value !== el[cacheKey] && value && value.indexOf("^") !== -1 || el.$externalClass && el.$externalClass[source]) value = resolveExternalClass(el, value, source);
	const isRoot = !!el.$root;
	if (isRoot) {
		const layer = isApplyingFallthroughProps ? "$clsi$" : "$clsi";
		const prev = el[layer];
		if (value === prev) return;
		el[layer] = value;
		if (!isHydrating || isRecreatedNode(el)) {
			value = mergeClassLayers(el, isApplyingFallthroughProps && prev === void 0);
			isSVG = true;
		}
	}
	if (isHydrating && !isRecreatedNode(el)) {
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) {
			if (!isRoot && isClonedSlotContent()) queuePostFlushCb(() => classHasMismatch(el, value, !!el.$root));
			else classHasMismatch(el, value, isRoot);
		}
		el.$cls = isRoot ? null : value;
		return;
	}
	const prevClass = el.$cls;
	if (value !== prevClass) {
		if (skipInitialEmpty && value === "" && prevClass === void 0) return;
		el.$cls = value;
		if (el.$hoverUpdateClass) el.$hoverUpdateClass();
		else if (isTransitionEnabled) patchClass(el, value, isSVG);
		else if (value === void 0) el.removeAttribute("class");
		else if (isSVG) el.setAttribute("class", value);
		else el.className = value;
	}
}
function mergeClassLayers(el, isInitial) {
	const own = isInitial ? el.getAttribute("class") : el.$clsi !== void 0 ? el.$clsi : el.$root().cls;
	const attrs = el.$clsi$;
	return own && attrs && own !== attrs ? `${own} ${attrs}` : own || (attrs == null ? own : attrs);
}
function setClassName(el, flags, cls, prefix = "", suffix = "") {
	if (flags === el.$clsFlags) return;
	if (!(!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && isHydrating && !el.$root && !el.$tpl && !isRecreatedNode(el)) {
		el.$cls = null;
		el.$clsFlags = flags;
		return;
	}
	const single = isString(cls);
	let value = prefix;
	if (single) {
		if (flags & 1) value += cls;
	} else for (let i = 0, bit = 1; i < cls.length; i++, bit <<= 1) if (flags & bit) value += cls[i];
	if (!prefix && value.charCodeAt(0) === 32) value = value.slice(1);
	if (suffix) value = value ? `${value} ${suffix}` : suffix;
	setClass(el, value, false, !single);
	el.$clsFlags = flags;
}
function shouldDeferCheckStyleMismatch(el) {
	return hasCssVarsInOwnerChain(currentInstance) || hasCssVars(el.style);
}
function hasCssVarsInOwnerChain(instance) {
	while (instance) {
		if (instance.getCssVars) return true;
		instance = instance.parent;
	}
	return false;
}
function hasCssVars(style) {
	for (let i = 0; i < style.length; i++) if (style.item(i).startsWith("--")) return true;
	return false;
}
function isClonedSlotContent() {
	if (!isInteropEnabled) return false;
	const boundary = currentRenderContext.slotBoundary;
	const owner = boundary && boundary.fallthroughOwner;
	return !!owner && owner.instance === currentInstance;
}
function checkHydrationStyleMismatch(el, value, normalizedValue, isIncremental) {
	if (shouldDeferCheckStyleMismatch(el)) {
		const instance = currentInstance;
		queuePostFlushCb(() => {
			if (!!(process.env.NODE_ENV !== "production") && instance) pushWarningContext(instance);
			try {
				styleHasMismatch(el, value, normalizedValue, isIncremental, instance);
			} finally {
				if (!!(process.env.NODE_ENV !== "production") && instance) popWarningContext();
			}
		});
	} else if (!(vShowOriginalDisplay in el) && el.style.display === "none") {
		const actual = el.getAttribute("style");
		const instance = currentInstance;
		queueAfterHydration(() => {
			if (!!(process.env.NODE_ENV !== "production") && instance) pushWarningContext(instance);
			styleHasMismatch(el, value, normalizedValue, isIncremental, instance, actual);
			if (!!(process.env.NODE_ENV !== "production") && instance) popWarningContext();
		});
	} else styleHasMismatch(el, value, normalizedValue, isIncremental);
}
const textLinesVar = "--uni-text-max-lines";
function setTextMaxLines(el, value) {
	if (shouldSkipFallthroughKey(el, "max-lines")) return;
	const lines = typeof value === "number" && Number.isInteger(value) && value > 0 ? value : 0;
	const prev = el.$textMaxLines;
	if (prev === lines && !isApplyingFallthroughProps) return;
	if (!lines) {
		if (prev || isHydrating || isApplyingFallthroughProps) {
			el.removeAttribute("max-lines");
			el.style.removeProperty(textLinesVar);
		}
		if (prev) el.$textMaxLines = 0;
		return;
	}
	if (prev === void 0) {
		const style = el.style;
		let cssVars = style[CSS_VAR_TEXT] || "";
		Object.defineProperty(style, CSS_VAR_TEXT, {
			configurable: true,
			get() {
				const lines = el.$textMaxLines;
				return lines ? cssVars + "--uni-text-max-lines:" + lines + ";" : cssVars;
			},
			set(value) {
				cssVars = value;
			}
		});
	}
	el.$textMaxLines = lines;
	const lineValue = String(lines);
	if (prev !== lines) el.setAttribute("max-lines", lineValue);
	if (prev !== lines || el.style.getPropertyValue(textLinesVar) !== lineValue) el.style.setProperty(textLinesVar, lineValue);
}
function setStyle(el, value) {
	if (isHydrating && /* @__PURE__ */ isReactive(value)) for (const key in value) value[key];
	const normalizedValue = normalizeStyle$1(value);
	const isRoot = !!el.$root;
	const next = isRoot ? layerStyle(el, normalizedValue) : normalizedValue;
	if (isHydrating && !isRecreatedNode(el)) {
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) {
			if (isRoot) {
				if (!shouldSkipFallthroughKey(el, "style")) checkHydrationStyleMismatch(el, next, next, true);
			} else if (isClonedSlotContent()) {
				const instance = currentInstance;
				queuePostFlushCb(() => "$styi$" in el || styleHasMismatch(el, value, next, !!el.$root, instance));
			} else checkHydrationStyleMismatch(el, value, next, false);
		}
		el.$sty = next;
		if (onHydrateStyleVShow) onHydrateStyleVShow(el);
		return;
	}
	patchStyle(el, el.$sty, el.$sty = next);
}
function layerStyle(el, value) {
	if (isString(value)) value = parseStringStyle(value);
	el[isApplyingFallthroughProps ? "$styi$" : "$styi"] = value;
	if (!("$styi$" in el)) return value;
	const own = el.$styi !== void 0 ? el.$styi : el.$root().sty;
	return own ? extend$1({}, own, el.$styi$) : el.$styi$ || {};
}
let onHydrateStyleVShow;
function registerVShowStyleHydration(fn) {
	onHydrateStyleVShow = fn;
}
function enableSelectSync(el) {
	el.$syncSelect = syncDynamicSelect;
}
function bindSelectValue(el, register) {
	if (!inOnce && !shouldSkipFallthroughKey(el, "value")) {
		if (el.$valueBound === void 0 && !("_modelValue" in el)) register(() => {
			if (el.$valueBound && !("_modelValue" in el)) {
				const value = el._value == null ? "" : String(el._value);
				if (el.value !== value) el.value = value;
			}
		});
		el.$valueBound = true;
	}
}
function syncDynamicSelect(el, key, props) {
	if (props) {
		if ((key === "value" || key === ".value") && !("value" in props) && !(".value" in props) && !shouldSkipFallthroughKey(el, "value")) el.$valueBound = false;
	} else bindSelectValue(el, registerSelectUpdate);
}
function setSelectValue(el, value, local = false) {
	if (!local) el.$syncSelect = syncDynamicSelect;
	bindSelectValue(el, local ? (update) => registerLocalSelectUpdate(el, update) : registerSelectUpdate);
	setValue(el, value);
}
function setValue(el, value, forceHydrate = true) {
	if (shouldSkipFallthroughKey(el, "value")) return;
	const { tagName } = el;
	const valueDep = el._valueDep;
	const oldRawValue = valueDep && ("_value" in el ? el._value : el.value);
	el._value = value;
	if (valueDep && hasChanged(value, oldRawValue)) triggerDep(valueDep, el, "_value", value, oldRawValue);
	if (isHydrating && !isRecreatedNode(el)) {
		(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && attributeHasMismatch(el, "value", isString(value) ? getClientText(el, value) : value);
		if (skipHydratedWrite(el, "value", value, forceHydrate)) return;
	}
	const oldValue = tagName === "OPTION" ? el.getAttribute("value") : el.value;
	const newValue = value == null ? "" : String(value);
	if (oldValue !== newValue) el.value = newValue;
	if (value == null) el.removeAttribute("value");
	else el.setAttribute("value", newValue);
}
function hydrateText(el, value, cache) {
	const parent = !isRecreatedNode(el) ? el.parentNode : null;
	if (parent && !isRecreatedNode(parent)) {
		const clientText = getClientText(parent, value);
		if (el.data == clientText) {
			if (cache) el.$txt = clientText;
			return true;
		}
		if (parent.nodeType === 1 && !isMismatchAllowed(parent, 0)) {
			(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warnHydrationTextMismatch(el, value);
			logMismatchError();
		}
	}
	return false;
}
/**
* Only called on text nodes!
* Compiler should also ensure value passed here is already converted by
* `toDisplayString`
*/
function setText(el, value) {
	if (isHydrating && hydrateText(el, value, true)) return;
	if (el.$txt !== value) el.data = el.$txt = value;
}
/**
* One-time text initialization for text nodes that never update reactively
* (e.g. v-for key-only bindings). Skips the `$txt` expando cache while keeping
* SSR hydration mismatch handling.
*/
function setTextOnce(el, value) {
	if (isHydrating && hydrateText(el, value, false)) return;
	el.data = value;
}
/**
* Used by setDynamicProps and `textContent` bindings. Like vdom, the value is
* assigned as it is: the dom property turns it into a string.
*/
function setElementText(el, value, forceHydrate = true) {
	if (isHydrating && !isRecreatedNode(el)) {
		const clientText = getClientText(el, value == null ? "" : String(value));
		if (el.textContent === clientText) {
			el.$txt = value;
			return;
		}
		if (!isMismatchAllowed(el, 0)) {
			(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn(`Hydration text content mismatch on`, el, `\n  - rendered on server: ${el.textContent}\n  - expected on client: ${clientText}`);
			logMismatchError();
		}
		if (skipHydratedWrite(el, "textContent", value, forceHydrate)) {
			el.$txt = value;
			return;
		}
	}
	if (el.$txt !== value) el.textContent = el.$txt = value;
}
function setHtml(el, value, forceHydrate = true) {
	value = value == null ? "" : value;
	if (isHydrating && !isRecreatedNode(el) && (skipHydratedWrite(el, "innerHTML", value, forceHydrate) || el.innerHTML === `${value}`)) {
		el.$html = value;
		return;
	}
	if (el.$html !== value) el.innerHTML = unsafeToTrustedHTML(el.$html = value);
}
function setDynamicProps(el, args, staticKeys, isSVG) {
	patchDynamicProps(el, args.length > 1 ? mergeProps(...args) : extend$1({}, args[0]), isSVG, staticKeys);
}
function syncSelectValue(el, staticKeys) {
	el.$syncSelect = syncDynamicSelect;
	const props = el.$dprops;
	if (!props) return;
	if ("value" in props || ".value" in props) bindSelectValue(el, registerSelectUpdate);
	let key = ".value" in props ? ".value" : void 0;
	if ("value" in props && !(isHydrating && !isRecreatedNode(el) && skipHydratedWrite(el, "value", props.value, !!(staticKeys && staticKeys.includes("value"))))) key = "value";
	if (!key || shouldSkipFallthroughKey(el, "value")) return;
	const value = props[key] == null ? "" : String(props[key]);
	if (el.value !== value) el.value = value;
}
function setDynamicEvents(el, events) {
	patchDynamicProps(el, toHandlers(events, true));
}
function patchDynamicProps(el, props, isSVG, staticKeys) {
	if ((isCustomElementPropEnabled || isCustomElementDefined) && el._isVueCE) {
		el._beginPatch();
		try {
			doPatchDynamicProps(el, props, isSVG, staticKeys);
		} finally {
			el._endPatch();
		}
	} else doPatchDynamicProps(el, props, isSVG, staticKeys);
}
function doPatchDynamicProps(el, props, isSVG, staticKeys) {
	const cacheKey = isApplyingFallthroughProps ? "$dprops$" : "$dprops";
	const prevProps = el[cacheKey];
	if (prevProps) {
		for (const key in prevProps) if (!(key in props) && !isReservedProp(key)) {
			setDynamicProp(el, key, null, isSVG, false, true);
			if (el.$syncSelect) el.$syncSelect(el, key, props);
		}
	}
	for (const key of Object.keys(props)) {
		if (isReservedProp(key) || key === "value") continue;
		const value = props[key];
		if (prevProps && key in prevProps && !isOn(key) && (value == null || typeof value !== "object") && Object.is(prevProps[key], value)) continue;
		setDynamicProp(el, key, value, isSVG, isHydrating ? !!(staticKeys && staticKeys.includes(key)) : false);
	}
	if ("value" in props) setDynamicProp(el, "value", props.value, isSVG, isHydrating ? !!(staticKeys && staticKeys.includes("value")) : false);
	el[cacheKey] = props;
}
/**
* @internal
*/
function setDynamicProp(el, key, value, isSVG = false, forceHydrate = false, removed = false) {
	const rawKey = key;
	if (key === "class") {
		const omit = value == null && !isApplyingFallthroughProps && (!isHydrating || isRecreatedNode(el));
		setClass(el, omit ? void 0 : value, isSVG, omit);
	} else if (key === "style") setStyle(el, value);
	else if (isOn(key)) setListener(el, key, value);
	else if (key[0] === "." ? (key = key.slice(1), forceHydrate = true) : key[0] === "^" ? (key = key.slice(1), false) : shouldSetAsProp(el, key, value, isSVG)) {
		if (key === "innerHTML") setHtml(el, value, forceHydrate);
		else if (key === "textContent") setElementText(el, value, forceHydrate);
		else if (key === "value" && canSetValueDirectly(el.tagName)) {
			if (el.$syncSelect) el.$syncSelect(el);
			setValue(el, value, forceHydrate);
		} else {
			if (isNativeOn(rawKey)) getPropCache(el, "$ac")[key] = value;
			setDOMProp(el, key, value, forceHydrate);
		}
	} else if ((isCustomElementPropEnabled || isCustomElementDefined) && el._isVueCE && (shouldSetAsPropForVueCE(el, key) || el._def.__asyncLoader && (/[A-Z]/.test(key) || !isString(value)))) setDOMProp(el, camelize$1(key), value, forceHydrate, key);
	else {
		if (isNativeOn(rawKey)) getPropCache(el, "$pc")[key] = value;
		setAttr(el, key, value, isSVG, forceHydrate, removed);
	}
}
function adoptRoot(el, attrs) {
	if (el.$root) return;
	const isHydrated = isHydrating && !isRecreatedNode(el);
	const tpl = isHydrated ? el.$tpl : void 0;
	const merged = isHydrated && attrs ? attrs : EMPTY_OBJ;
	const meta = {};
	if (el.$cls != null) el.$clsi = el.$cls;
	else if (!tpl) {
		let cls = el.getAttribute("class");
		if (cls && merged.class) {
			const classes = merged.class.split(/\s+/);
			cls = cls.split(/\s+/).filter((c) => !classes.includes(c)).join(" ");
		}
		meta.cls = cls || void 0;
	}
	if (hasOwn(el, "$sty")) el.$styi = isString(el.$sty) ? parseStringStyle(el.$sty) : el.$sty;
	else if (!tpl) {
		const style = el.getAttribute("style");
		if (style !== null) {
			const sty = meta.sty = parseStringStyle(style);
			for (const key in merged.style) delete sty[key.startsWith("--") ? key : hyphenate(key)];
			if (el.$textMaxLines !== void 0) delete sty[textLinesVar];
			if (vShowOriginalDisplay in el) {
				const display = el[vShowOriginalDisplay];
				if (display) sty.display = display;
				else delete sty.display;
			}
		}
	}
	el.$root = tpl || (() => meta);
}
let isOptimized = false;
/**
* Optimize property lookup for cache properties on Element and Text nodes
*/
function optimizePropertyLookup() {
	if (isOptimized) return;
	isOptimized = true;
	const proto = Element.prototype;
	proto.$transition = proto.$key = proto.$evtclick = proto.$evti = proto.$vei = proto.$root = proto.$cls = proto.$clsFlags = proto.$html = void 0;
	proto.$sty = "";
	Text.prototype.$txt = void 0;
}
function classHasMismatch(el, expected, isIncremental) {
	const actual = el.getAttribute("class");
	const actualClassSet = toClassSet(actual || "");
	const expectedClassSet = toClassSet(expected);
	let hasMismatch = false;
	if (isIncremental) {
		if (expected) hasMismatch = Array.from(expectedClassSet).some((cls) => !actualClassSet.has(cls));
	} else hasMismatch = !isSetEqual(actualClassSet, expectedClassSet);
	if (hasMismatch) {
		if (warnPropMismatch(el, "class", 2, actual, expected)) {
			logMismatchError();
			return true;
		}
	}
	return false;
}
function styleHasMismatch(el, value, normalizedValue, isIncremental, instance = currentInstance, actual = el.getAttribute("style")) {
	const actualStyleMap = toStyleMap(actual || "");
	const expected = normalizeRpx(isString(value) ? value : stringifyStyle(normalizedValue));
	const expectedStyleMap = toStyleMap(expected);
	if (el.$textMaxLines) expectedStyleMap.set(textLinesVar, String(el.$textMaxLines));
	if (el[vShowHidden]) expectedStyleMap.set("display", "none");
	if (!!(process.env.NODE_ENV !== "production") && isVaporComponent(instance)) resolveCssVars$1(instance, el, expectedStyleMap);
	let hasMismatch = false;
	if (isIncremental) {
		if (expected) hasMismatch = Array.from(expectedStyleMap.entries()).some(([key, val]) => actualStyleMap.get(key) !== val);
	} else hasMismatch = !isMapEqual(actualStyleMap, expectedStyleMap);
	if (hasMismatch) {
		if (warnPropMismatch(el, "style", 3, actual, expected)) {
			logMismatchError();
			return true;
		}
	}
	return false;
}
/**
* dev only
*/
function resolveCssVars$1(instance, block, expectedMap) {
	if (!instance.isMounted) return;
	const rootBlocks = normalizeBlock(instance);
	const nodes = normalizeBlock(block);
	const isRoot = nodes.every((b) => rootBlocks.includes(b));
	if (instance.getCssVars && (isRoot || isTeleportRoot(instance.block, nodes))) {
		const cssVars = instance.getCssVars();
		for (const key in cssVars) {
			const value = normalizeRpx(normalizeCssVarValue(cssVars[key]));
			expectedMap.set(`--${getEscapedCssVarName(key, false)}`, value);
		}
	}
	if (isRoot && instance.parent) {
		if (isVaporComponent(instance.parent)) resolveCssVars$1(instance.parent, instance.block, expectedMap);
		else if (isInteropEnabled && instance.interopVNode) resolveCssVars(instance.parent, instance.interopVNode, expectedMap);
	}
}
/**
* dev only. The roots of a teleport on the root chain carry the owner's css
* vars too.
*/
function isTeleportRoot(block, nodes) {
	if (isArray(block)) return block.some((b) => isTeleportRoot(b, nodes));
	if (isTeleportEnabled && isTeleportFragment(block)) {
		const roots = normalizeBlock(block.nodes);
		return nodes.every((n) => roots.includes(n)) || isTeleportRoot(block.nodes, nodes);
	}
	return isFragment(block) && isTeleportRoot(block.nodes, nodes);
}
function attributeHasMismatch(el, key, value) {
	if (isValidHtmlOrSvgAttribute(el, key)) {
		const { actual, expected } = getAttributeMismatch(el, key, value);
		if (actual !== expected) {
			if (warnPropMismatch(el, key, 4, actual, expected)) {
				logMismatchError();
				return true;
			}
		}
	}
	return false;
}
function getClientText(el, value) {
	if (value.indexOf("\r") !== -1) value = value.replace(/\r\n?/g, "\n");
	if (value[0] === "\n" && (el.tagName === "PRE" || el.tagName === "TEXTAREA")) value = value.slice(1);
	return value;
}
function skipHydratedWrite(el, key, value, forceHydrate) {
	return !forceHydrate && !shouldForceHydrate(el, key) || isUnchangedResourceProp(el, key, value);
}
function shouldForceHydrate(el, key) {
	const { tagName } = el;
	return (tagName === "INPUT" || tagName === "OPTION") && (key.endsWith("value") || key === "indeterminate") || tagName.includes("-");
}
// packages/runtime-vapor/src/helpers/useCssVars.ts
/**
* Css vars are root-inherited state: the owner writes its root chain before
* insertion, containers on that chain write the content they produce later
* (`bm` hooks; `u` for vdom-owned interop content), and teleports are written
* directly as outlets since their content leaves the chain.
*/
function useVaporCssVars(getter) {
	const instance = currentInstance;
	const ctx = {
		__proto__: instance.props,
		$props: instance.props,
		$attrs: instance.attrs,
		$slots: instance.slots
	};
	const getVars = () => getter(ctx);
	if (!!(process.env.NODE_ENV !== "production")) instance.getCssVars = getVars;
	let vars = EMPTY_OBJ;
	const apply = instance.applyCssVars = (nodes, outlet) => {
		if (outlet) {
			(instance.cssVarOutlets || (instance.cssVarOutlets = [])).push(outlet);
			onScopeDispose(() => remove$1(instance.cssVarOutlets, outlet), true);
		}
		if (!isHydrating) setVarsOnBlock(nodes, vars);
		registerCssVarApply(nodes, apply);
	};
	const watchVars = () => watch(() => {
		vars = extend$1({}, getVars());
		if (instance.ce) setVarsOnNode(instance.ce, vars);
		else setVarsOnBlock(instance.block, vars);
		const outlets = instance.cssVarOutlets;
		if (outlets) for (let i = 0; i < outlets.length; i++) setVarsOnBlock(outlets[i].nodes, vars);
	}, NOOP, { flush: "post" });
	onBeforeMount(() => {
		if (!instance.ce) registerCssVarApply(instance.block, apply);
	});
	if (isHydrating) onMounted(watchVars);
	else onBeforeMount(watchVars);
}
function setVarsOnBlock(block, vars) {
	if (block instanceof Node) setVarsOnNode(block, vars);
	else if (isArray(block)) for (let i = 0; i < block.length; i++) setVarsOnBlock(block[i], vars);
	else if (isVaporComponent(block)) setVarsOnBlock(block.block, vars);
	else if (isFragment(block) && !(isTeleportEnabled && isTeleportFragment(block))) setVarsOnBlock(block.nodes, vars);
}
function registerCssVarApply(block, apply) {
	if (isArray(block)) for (let i = 0; i < block.length; i++) registerCssVarApply(block[i], apply);
	else if (isVaporComponent(block)) {
		if (block.block) registerCssVarApply(block.block, apply);
		else (block.bm || (block.bm = [])).push(() => apply(block.block));
	} else if (isFragment(block) && !(isTeleportEnabled && isTeleportFragment(block))) {
		const hooks = isInteropEnabled && isInteropFragment(block) ? block.u || (block.u = []) : isDynamicFragment(block) || isForFragment(block) ? block.bm || (block.bm = []) : void 0;
		if (hooks && !hooks.includes(apply)) hooks.push(apply);
		registerCssVarApply(block.nodes, apply);
	}
}
function applyComponentCssVars(instance) {
	let current = instance;
	while (current && current.vapor) {
		const owner = current;
		if (owner.applyCssVars && !owner.ce) owner.applyCssVars(owner.block);
		current = current.parent;
	}
}
// packages/runtime-vapor/src/hmr.ts
function hmrRerender(instance) {
	resetUniScopeIds();
	if (!instance.scope.active) return;
	if (!instance.type.render) {
		let parent = instance.parent;
		while (parent && !parent.vapor) parent = parent.parent;
		if (parent) return parent.hmrRerender();
		if (!instance.parent && !instance.ce) return instance.hmrReload(instance.type);
	}
	const [parent, anchor] = findPlace(instance);
	if (!parent) {
		let owner = instance.parent;
		while (owner && !owner.vapor) owner = owner.parent;
		return owner.hmrRerender();
	}
	if (instance.renderScope) instance.renderScope.stop();
	const transitions = isTransitionEnabled ? /* @__PURE__ */ new Map() : void 0;
	if (transitions) takeTransitionHooks(instance.block, transitions);
	remove(instance.block, parent);
	const prev = setCurrentInstance(instance);
	pushWarningContext(instance);
	try {
		withRenderContext(deriveSlotScopeIds(currentRenderContext, null), () => {
			runDevRender(instance);
			applyComponentFallthrough(instance);
		});
	} finally {
		popWarningContext();
		restoreCurrentInstance(prev);
	}
	if (isScopeIdEnabled) applyRootScopeIds(instance.block, instance.rootScopeIds);
	applyComponentCssVars(instance);
	const hooks = instance.hmrRootHooks;
	if (hooks) for (const hook of hooks) hook(instance.block);
	insert(instance.block, parent, anchor);
	if (transitions) transitions.forEach((hooks, state) => {
		if (hooks.g) {
			if (!state || !state.isUnmounting) {
				if (state && state.refresh) state.refresh(hooks);
				else hooks.g(instance.block);
			}
		} else if (!state) {
			const root = getRootElement(instance.block);
			if (root) root.$transition = hooks;
		} else if (!state.isUnmounting) state.refresh(hooks);
	});
}
function findPlace(instance) {
	const { parentNode, nextNode } = findBlockBoundary(instance.block);
	if (parentNode) return [parentNode, nextNode];
	const vnode = isInteropEnabled && instance.interopVNode;
	if (vnode) return [vnode.anchor.parentNode, vnode.anchor];
	return [instance.parent ? null : instance.appContext.app._container, null];
}
function takeTransitionHooks(block, taken) {
	if (isArray(block)) for (const b of block) takeTransitionHooks(b, taken);
	else if (isVaporComponent(block)) {
		if (block.block) takeTransitionHooks(block.block, taken);
	} else {
		const hooks = block.$transition;
		if (hooks) {
			block.$transition = void 0;
			taken.set(hooks.state, hooks);
		}
		if (isFragment(block)) takeTransitionHooks(block.nodes, taken);
	}
}
function hmrReload(instance, newComp) {
	resetUniScopeIds();
	const parentInstance = instance.parent;
	if (parentInstance) {
		parentInstance.hmrRerender();
		return;
	}
	const [parentNode, anchor] = findPlace(instance);
	const parent = parentNode;
	unmountComponent(instance, parent);
	const prev = setCurrentInstance(parentInstance);
	let newInstance;
	try {
		newInstance = createComponent(newComp, instance.rawProps, instance.rawSlots, instance.isSingleRoot, void 0, instance.appContext, true);
	} finally {
		restoreCurrentInstance(prev);
	}
	mountComponent(newInstance, parent, anchor);
	const app = instance.appContext.app;
	if (app && app._instance === instance) app._instance = newInstance;
}
// packages/runtime-vapor/src/component.ts
function useVdomInterop(component, appContext) {
	return !!appContext.vdom && !component.__vapor;
}
function resolveFallthroughOwner(isSingleRoot, insertionParent) {
	if (isInteropEnabled && isSingleRoot === 2) {
		const boundary = currentRenderContext.slotBoundary;
		const owner = boundary && boundary.fallthroughOwner;
		if (owner && owner.instance === currentInstance) return owner;
	}
	const instance = currentInstance;
	if (isVaporComponent(instance) && instance.hasFallthrough) {
		if (isSingleRoot === true || isSingleRoot === 3) return instance;
		if (isTransitionDefined && isTransitionChildRoot(insertionParent)) return instance;
		if (isKeepAliveEnabled$1 && isSingleRoot === 2 && isKeepAlive(instance) && currentRenderContext.slotOwner === getRawSlotsOwner(instance.rawSlots)) return instance;
	}
}
function withFallthroughSource(rawProps, owner) {
	const source = () => resolveFallthroughAttrs(owner);
	const props = extend$1({}, rawProps);
	if (props.$) props.$ = props.$.concat(source);
	else {
		props.$ = [source];
		props[fallthroughOnlyKey] = true;
	}
	return props;
}
function createComponent(component, rawProps, rawSlots, isSingleRoot, once, appContext = currentInstance && currentInstance.appContext || emptyContext, managedMount = false, ce) {
	if (!!(process.env.NODE_ENV !== "production") && /* @__PURE__ */ isProxy(component)) {
		component = /* @__PURE__ */ toRaw(component);
		warn("Vue received a Component that was made a reactive object. This can lead to unnecessary performance overhead and should be avoided by marking the component with `markRaw` or using `shallowRef` instead of `ref`.", `\nComponent that was made reactive: `, component);
	}
	if (!!(process.env.NODE_ENV !== "production") && !managedMount) {
		const transform = appContext.transformVaporComponent;
		if (transform) component = transform(component, getScopeOwner());
	}
	const wasInOnce = inOnce;
	if (wasInOnce && !managedMount) once = true;
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	let hydration = null;
	let pendingAsyncHydration = false;
	if (isHydrating) {
		const wraps = wrapsComponent(component);
		const vdom = isInteropEnabled && useVdomInterop(component, appContext);
		hydration = enterComponentHydration(!wraps && !vdom, isSingleRoot === true, wraps);
		if (vdom && hydration.shared) releaseSharedRange();
	} else resetInsertionState();
	const prevCtx = currentRenderContext;
	try {
		if (isSuspenseEnabled$1 && !prevCtx.suspense && currentInstance && currentInstance.suspense) setRenderContext(deriveSuspense(prevCtx, currentInstance.suspense));
		const owner = !(isInteropEnabled && rawProps && rawProps[interopKey]) && resolveFallthroughOwner(isSingleRoot, _insertionParent);
		if (owner) rawProps = withFallthroughSource(rawProps, owner);
		const key = (isKeepAliveEnabled$1 || isTransitionEnabled) && rawProps ? readSource(rawProps.key) : void 0;
		const kaCtx = isKeepAliveEnabled$1 && !_insertionParent && !isFunction(component) && !component.__isTeleport ? getKeepAliveContext(currentInstance) : null;
		const keepAliveCtx = kaCtx && !kaCtx.inUncachedBranch ? kaCtx : null;
		if (keepAliveCtx) {
			const cached = !managedMount && keepAliveCtx.getCachedComponent(component, key);
			if (cached) {
				if (isVaporComponent(cached)) {
					if (cached.inputScope) {
						cached.rawProps = rawProps || EMPTY_OBJ;
						initInputs(cached);
					}
					const scope = getCurrentScope();
					if (cached.unmountScope !== scope) {
						cached.unmountScope = scope;
						registerUnmount(cached);
					}
				}
				return cached;
			}
		}
		let asyncBoundary = false;
		if (isAsyncComponentEnabled && !isHydrating && !(!!(process.env.NODE_ENV !== "production") && appContext.transformVaporComponent)) {
			const resolved = component.__asyncResolved;
			if (resolved && !(isInteropEnabled && useVdomInterop(resolved, appContext))) {
				component = resolved;
				asyncBoundary = true;
			}
		}
		if (isTeleportEnabled && isVaporTeleport(component)) {
			const frag = component.process(rawProps, normalizeRawSlots(rawSlots), _insertionParent, _insertionAnchor, key);
			if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) {
				trackDevtoolsTeleport(frag);
				onScopeDispose(() => untrackDevtoolsTeleport(frag), true);
			}
			if (isInteropEnabled && _insertionParent) registerNestedVDOMCleanup(frag);
			return frag;
		}
		let inputScope;
		if (keepAliveCtx && !once && !managedMount) inputScope = new EffectScope(true);
		if (hasServerPrefetch && currentInstance) ensureSetupBoundary(currentInstance);
		if (isInteropEnabled && useVdomInterop(component, appContext)) {
			const frag = appContext.vdom.mount(component, currentInstance, rawProps, normalizeRawSlots(rawSlots), once, inputScope);
			if (key !== void 0) {
				frag.$key = key;
				if (frag.vnode) frag.vnode.key = key;
			}
			if (_insertionParent) registerNestedVDOMCleanup(frag);
			if (!isHydrating) {
				if (_insertionParent) insert(frag, _insertionParent, _insertionAnchor, currentRenderContext.suspense);
			} else frag.hydrate();
			return frag;
		}
		const instance = new VaporComponentInstance(component, rawProps, rawSlots, appContext, ce);
		if (isScopeIdEnabled && !managedMount) instance.rootScopeIds = getCurrentScopeIds();
		if (hydration) instance.hydrationStart = hydration.start;
		if (key !== void 0) instance.$key = key;
		if (inputScope) {
			instance.inputScope = inputScope;
			if (component.inheritAttrs !== false) instance.hasFallthrough = 2;
		}
		if (asyncBoundary) markAsyncBoundary(instance);
		if (isAsyncComponentEnabled && isAsyncWrapper(instance)) markAsyncBoundary(instance);
		let hasWarningContext = false;
		let hasInitMeasure = false;
		try {
			if (!!(process.env.NODE_ENV !== "production")) {
				registerHMR(instance);
				instance.isSingleRoot = isSingleRoot;
				instance.hmrRerender = hmrRerender.bind(null, instance);
				instance.hmrReload = hmrReload.bind(null, instance);
				pushWarningContext(instance);
				hasWarningContext = true;
				startMeasure(instance, `init`);
				hasInitMeasure = true;
				instance.propsOptions = normalizePropsOptions(component);
				instance.emitsOptions = normalizeEmitsOptions(component);
			}
			try {
				initInputs(instance, once);
			} catch (error) {
				if (!!(process.env.NODE_ENV !== "production")) unregisterHMR(instance);
				instance.scope.stop();
				if (inputScope) inputScope.stop();
				throw error;
			}
			const outerCtx = currentRenderContext;
			setRenderContext(deriveRenderContext(outerCtx, null, outerCtx.slotBoundary, null, outerCtx.suspense));
			if (isHydrating && isAsyncComponentEnabled && isAsyncWrapper(instance) && component.__asyncHydrate) {
				if (hydration.shared) releaseSharedRange();
				const target = ensureDeferredHydrationNode(currentHydrationNode);
				const setup = () => setupComponent(instance, component);
				component.__asyncHydrate(target, instance, wasInOnce ? () => runWithOnce(setup, false) : setup);
			} else {
				if (wasInOnce) runWithOnce(() => setupComponent(instance, component), false);
				else setupComponent(instance, component);
				if (isHydrating && isSuspenseEnabled$1 && instance.suspense && instance.asyncDep) {
					let node = hydration.start;
					if (hydration.shared) {
						releaseSharedRange();
						node = currentHydrationNode;
					}
					node = ensureDeferredHydrationNode(node);
					if (node) {
						const pending = instance.pendingBlock = collectUnitNodes(node);
						advanceHydrationNode(isArray(pending) ? pending[pending.length - 1] : pending);
					}
					pendingAsyncHydration = true;
				}
			}
		} finally {
			if (hydration) instance.hydrationStart = void 0;
			if (!!(process.env.NODE_ENV !== "production")) {
				if (hasWarningContext) popWarningContext();
				if (hasInitMeasure) endMeasure(instance, "init");
			}
		}
		if (!managedMount) {
			if (isKeepAliveEnabled$1 && getKeepAliveContext(currentInstance)) instance.unmountScope = getCurrentScope();
			registerUnmount(instance);
			if (isHydrating || _insertionParent) mountComponent(instance, _insertionParent, _insertionAnchor);
		}
		return instance;
	} finally {
		setRenderContext(prevCtx);
		if (hydration) exitComponentHydration(hydration, !pendingAsyncHydration);
	}
}
function ensureDeferredHydrationNode(node) {
	return node || currentHydrationParent && currentHydrationParent.appendChild(/* @__PURE__ */ createTextNode());
}
/**
* Open a component's SSR range. The server renders several roots in a range,
* `<!--[$-->`, and a sole root as it is, so the single root of a component
* (`single`: the only node its template renders) renders where that
* component does: in the range it claimed, or as the same unit. Any other
* component, if it `claims`, takes a range under the cursor with its close,
* or else the node there as the one unit of its render.
*/
function enterComponentHydration(claims, single, wraps) {
	const cursor = enterHydrationCursor();
	let start = currentHydrationNode;
	let close = null;
	let unit = null;
	single = isSingleRootHere(single);
	const shared = single && !!locateSharedRange();
	if (shared) start = start ? start.previousSibling : null;
	if (claims && !shared && start) {
		if (isComment(start, "[$")) {
			setCurrentHydrationNode(start.nextSibling);
			if (close = locateEndAnchor(start)) claimAnchor(close);
		} else if (!isClaimedAnchor(start) && !isRangeEnd(start)) unit = start;
	}
	const hydration = {
		cursor,
		start,
		close,
		unit,
		single: wraps ? single : void 0,
		depth: 0,
		stackLen: 0,
		prev: null,
		shared
	};
	enterComponentRange(hydration);
	return hydration;
}
/**
* A runtime wrapper around a user component (the async wrapper, KeepAlive,
* Transition): its server render is the component's inside.
*/
function wrapsComponent(component) {
	return isAsyncComponentEnabled && !!component.__asyncLoader || isKeepAliveEnabled$1 && !!component.__isKeepAlive || isTransitionDefined && isVaporTransition(component);
}
/**
* Hand the cursor back; with `finalizeBoundary` the unclaimed tail of the
* range is trimmed first and the cursor moves past the close marker.
*/
function exitComponentHydration(hydration, finalizeBoundary) {
	exitComponentRange(hydration);
	const close = hydration.close;
	if (finalizeBoundary) {
		trimHydrationBoundary(close);
		if (close && currentHydrationNode === close) advanceHydrationNode(close);
	}
	exitHydrationCursor(hydration.cursor);
}
function setupComponent(instance, component) {
	const prevInstance = setCurrentInstance(instance);
	const prevSub = setActiveSub();
	const setupFn = isFunction(component) ? component : component.setup;
	const setupResult = setupFn ? (isHydrating ? hydrateBlockWithErrorHandling(setupFn, instance, 0, [instance.props, instance]) : callWithErrorHandlingOnce(setupFn, instance, 0, [instance.props, instance])) || EMPTY_OBJ : component.__cssModules || EMPTY_OBJ;
	const isAsyncSetup = isPromise(setupResult);
	if (hasServerPrefetch && instance.sp || isAsyncSetup) markSetupBoundary(instance);
	if (isAsyncSetup) {
		instance.asyncDep = setupResult;
		if (!!(process.env.NODE_ENV !== "production") && !instance.suspense) {
			var _getComponentName;
			const name = (_getComponentName = getComponentName(component)) !== null && _getComponentName !== void 0 ? _getComponentName : "Anonymous";
			warn(`Component <${name}>: setup function returned a promise, but no <Suspense> boundary was found in the parent component tree. A component with async setup() must be nested in a <Suspense> in order to be rendered.`);
		}
	} else handleSetupResult(setupResult, component, instance);
	setActiveSub(prevSub);
	restoreCurrentInstance(prevInstance);
}
function markSetupBoundary(instance) {
	if (!(instance.vf & 8) && !(isAsyncComponentEnabled && isAsyncWrapper(instance))) {
		markAsyncBoundary(instance);
		instance.vf |= 8;
	}
}
/**
* On the server, a component with `onServerPrefetch` is the `useId` boundary
* of its children after its setup. An inline template creates the children
* inside setup, so the boundary is marked before the first of them, vapor or
* vdom, takes the `useId` state of its parent.
*/
function ensureSetupBoundary(parent) {
	if (parent.sp && isVaporComponent(parent)) markSetupBoundary(parent);
}
let isApplyingFallthroughProps = false;
function shouldUseFunctionalFallthrough(component) {
	return isFunction(component) && !component.props && !(isTransitionDefined && isVaporTransition(component));
}
/**
* The single source of truth for the attrs a component may fall through to
* its effective root — used both for the root element render effect and for
* forwarding into a root component's props. Functional components without
* declared props only pass class / style / event listeners; v-model
* listeners with a corresponding declared prop never fall through (the
* component handles the v-model itself — #1543, #1643, #1989). Never
* returns undefined so consumers can always diff away stale keys.
*
* VDOM decides whether to merge props before filtering model listeners.
* EMPTY_OBJ skips merging; an empty filtered object still requires it.
*/
function resolveFallthroughAttrs(owner, toElement = false) {
	const attrs = isInteropEnabled && !isVaporComponent(owner) ? owner.attrs : readFallthroughAttrs(owner, toElement);
	return shouldUseFunctionalFallthrough(owner.type) ? getFunctionalFallthrough(attrs) || EMPTY_OBJ : attrs;
}
let resolveFallthroughPatch;
function setFallthroughResolver(resolve) {
	resolveFallthroughPatch = resolve;
}
function applyFallthroughProps(el, attrs, isSVG, patch = patchDynamicProps) {
	isApplyingFallthroughProps = true;
	try {
		patch(el, attrs, isSVG);
	} finally {
		isApplyingFallthroughProps = false;
	}
}
/**
* dev only
*/
function createDevSetupStateProxy(setupState, instance) {
	const config = instance.appContext.config;
	return new Proxy(setupState, { get(target, key) {
		if (isString(key) && !key.startsWith("__v") && !hasOwn(/* @__PURE__ */ toRaw(setupState), key)) {
			if (hasOwn(instance.props, key)) return instance.props[key];
			warn(config.globalProperties && hasOwn(config.globalProperties, key) ? `Property ${JSON.stringify(key)} is provided via app.config.globalProperties, which is not supported in Vapor components.` : `Property ${JSON.stringify(key)} was accessed during render but is not defined on instance.`);
		}
		return Reflect.get(target, key);
	} });
}
function callRender(render, instance, ctx, setupState = ctx) {
	const args = [
		ctx,
		instance.props,
		instance.emit,
		instance.attrs,
		instance.slots,
		setupState
	];
	return isHydrating ? hydrateBlockWithErrorHandling(render, instance, 1, args) : callWithErrorHandlingOnce(render, instance, 1, args);
}
/**
* dev only
* Runs devRender with everything it creates owned by a fresh per-render
* scope, so HMR rerender can tear down one generation by stopping the
* scope - including components nested inside elements, which the block
* graph cannot reach.
*/
function runDevRender(instance) {
	instance.accessedAttrs = isFunction(instance.type) && !instance.type.props;
	(instance.renderScope = new EffectScope()).run(() => devRender(instance));
}
/**
* dev only
*/
function devRender(instance) {
	if (instance.type.render) {
		const setupState = instance.setupState || EMPTY_OBJ;
		instance.block = callRender(instance.type.render, instance, createDevSetupStateProxy(setupState, instance), setupState) || [];
	} else instance.block = callWithErrorHandlingOnce(isFunction(instance.type) ? instance.type : instance.type.setup, instance, 0, [instance.props, {
		slots: instance.slots,
		attrs: instance.attrs,
		emit: instance.emit,
		expose: instance.expose
	}]) || [];
}
const emptyContext = {
	app: null,
	config: {},
	provides: /*@__PURE__*/ Object.create(null)
};
var VaporComponentInstance = class {
	get proxy() {
		var _instance$setupContex;
		const instance = this;
		const ctx = instance.ctx || (instance.ctx = {});
		ctx._ = instance;
		instance.data || (instance.data = EMPTY_OBJ);
		instance.setupState || (instance.setupState = EMPTY_OBJ);
		(_instance$setupContex = instance.setupContext) !== null && _instance$setupContex !== void 0 || (instance.setupContext = null);
		instance.accessCache || (instance.accessCache = Object.create(null));
		const proxy = new Proxy(ctx, PublicInstanceProxyHandlers);
		Object.defineProperty(instance, "proxy", {
			configurable: true,
			value: proxy
		});
		return proxy;
	}
	getRootElement() {
		return this.block ? getBlockFirstNode(this.block) : void 0;
	}
	get attrs() {
		if (!!(process.env.NODE_ENV !== "production") && !this._attrs && !(isFunction(this.type) && !this.type.props)) {
			const attrs = new Proxy({ i: this }, getPropsProxyHandlers(this.type)[1]);
			return this._attrs = new Proxy(attrs, { get: (target, key, receiver) => {
				this.accessedAttrs = true;
				return Reflect.get(target, key, receiver);
			} });
		}
		return this._attrs || (this._attrs = new Proxy({ i: this }, getPropsProxyHandlers(this.type)[1]));
	}
	get slots() {
		return this._slots || (this._slots = this.rawSlots === EMPTY_OBJ ? EMPTY_OBJ : new Proxy(this.rawSlots, dynamicSlotsProxyHandlers));
	}
	constructor(comp, rawProps, rawSlots, appContext, ce) {
		this.effectCount = 0;
		this.vapor = true;
		this.uid = nextUid();
		this.type = comp;
		this.parent = currentInstance;
		if (currentInstance) {
			this.root = currentInstance.root;
			this.$pageInstance = currentInstance.$pageInstance;
			this.page = currentInstance.page;
			this.appContext = currentInstance.appContext;
			this.provides = currentInstance.provides;
			this.ids = currentInstance.ids;
		} else {
			this.root = this;
			this.appContext = appContext || emptyContext;
			this.provides = Object.create(this.appContext.provides);
			this.ids = [
				"",
				0,
				0
			];
		}
		this.block = null;
		this.scope = new EffectScope(true);
		const rootElement = comp.rootElement;
		this.emit = (rootElement && rootElement.class ? builtInEmit : emit).bind(null, this);
		this.expose = exposeVapor.bind(null, this);
		this.refs = EMPTY_OBJ;
		this.emitted = this.exposed = this.exposeProxy = this.propsDefaults = this.rootScopeIds = this.suspense = this.asyncDep = null;
		this.suspenseId = 0;
		if (isSuspenseEnabled$1) {
			const suspense = this.suspense = currentRenderContext.suspense;
			this.suspenseId = suspense ? suspense.pendingId : 0;
		}
		this.asyncResolved = this.isMounted = this.isUnmounted = this.isDeactivated = false;
		this.propsValues = Object.create(null);
		this.rawValues = INITIAL_RAW_VALUES;
		this.propsDeps = void 0;
		this.vf = 1;
		this.rawProps = rawProps || EMPTY_OBJ;
		this.hasFallthrough = getFallthroughKind(comp, this.rawProps);
		this.props = comp.props ? new Proxy({ i: this }, getPropsProxyHandlers(comp)[0]) : isFunction(comp) ? this.attrs : EMPTY_OBJ;
		if (!!(process.env.NODE_ENV !== "production") && isFunction(comp) && !comp.props) this.accessedAttrs = true;
		const slots = normalizeRawSlots(rawSlots);
		const isolated = isDynamicSlotsEnabled && slots ? isolateSlotSourcesImpl(slots) : void 0;
		this.rawSlots = isolated ? isolated[0] : slots || EMPTY_OBJ;
		if (isolated) this.slotSources = isolated[1];
		this.scopeId = getCurrentScopeId();
		this.uniScopeOwner = getScopeOwner();
		if (ce) ce(this);
	}
	rawKeys() {
		const vnode = isInteropEnabled && this.interopVNode;
		return Object.keys(vnode ? vnode.props || EMPTY_OBJ : this.rawValues);
	}
	rootEls(roots) {
		if (hasInstanceInfo) {
			if (this.block) collectRootElements(this.block, roots);
			else if (isHydrating && this.hydrationStart) collectHydrationElements(this.hydrationStart, roots);
		}
	}
	hydrating() {
		return hasInstanceInfo ? isHydrating && !this.isMounted : false;
	}
};
function isVaporComponent(value) {
	return value instanceof VaporComponentInstance;
}
function collectRootElements(block, roots) {
	if (block instanceof Element) roots.push(block);
	else if (isVaporComponent(block)) collectRootElements(block.block, roots);
	else if (isArray(block)) for (let i = 0; i < block.length; i++) collectRootElements(block[i], roots);
	else if (isFragment(block) && !(isTeleportEnabled && isTeleportFragment(block))) collectRootElements(block.nodes, roots);
}
/**
* Resolve an asset component by name before passing it to the fallback helper;
* a string passed directly to `createComponentWithFallback` is plain element
* fallback, not a component name.
*/
function createAssetComponent(name, rawProps, rawSlots, isSingleRoot, once, maybeSelfReference, ns, appContext) {
	return createComponentWithFallback(resolveComponent(name, maybeSelfReference), rawProps, rawSlots, isSingleRoot, once, ns, appContext);
}
/**
* Used when a component cannot be resolved at compile time
* and needs rely on runtime resolution - where it might fallback to a plain
* element if the resolution fails.
*/
function createComponentWithFallback(comp, rawProps, rawSlots, isSingleRoot, once, ns, appContext) {
	if (comp === NULL_DYNAMIC_COMPONENT) {
		if (isHydrating && currentHydrationNode && isComment(currentHydrationNode, "")) {
			const node = currentHydrationNode;
			advanceHydrationNode(node);
			return node;
		}
		return !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment("ndc") : /* @__PURE__ */ createTextNode("");
	}
	if (!isString(comp)) return createComponent(comp, rawProps, rawSlots, isSingleRoot, once, appContext);
	if (comp.includes("-")) enableCustomElementProp();
	return createPlainElement(comp, rawProps, rawSlots, isSingleRoot, once, ns);
}
const getEmptyRootMeta = () => EMPTY_OBJ;
function createCustomElement(comp, rawProps, rawSlots, isSingleRoot, once, ns) {
	enableCustomElementProp();
	return createPlainElement(comp, rawProps, rawSlots, isSingleRoot, once, ns);
}
function createPlainElement(comp, rawProps, rawSlots, isSingleRoot, once, ns) {
	if (comp === "svg") ns = 1;
	else if (comp === "math") ns = 2;
	rawSlots = normalizeRawSlots(rawSlots);
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	let hydrationCursor = false;
	let el;
	if (isHydrating) {
		hydrationCursor = enterHydrationCursor();
		el = adoptElement(currentHydrationNode, comp, ns, !!_insertionParent);
		if (!isHydrating) {
			exitHydrationCursor(hydrationCursor);
			hydrationCursor = false;
		}
	} else {
		resetInsertionState();
		el = /* @__PURE__ */ createElement(comp, ns);
	}
	if (el.tagName === "SELECT") enableSelectSync(el);
	if (isSingleRoot === true || isSingleRoot === 3) el.$root = getEmptyRootMeta;
	if ((isKeepAliveEnabled$1 || isTransitionEnabled) && rawProps) {
		const key = readSource(rawProps.key);
		if (key !== void 0) el.$key = key;
	}
	if (isScopeIdEnabled) applyRootScopeIds(el, getCurrentScopeIds());
	if (rawProps) {
		const isSVG = ns === 1;
		let warnedVNodeHook = false;
		const setFn = () => {
			const props = collectProps(rawProps);
			if (!!(process.env.NODE_ENV !== "production") && !warnedVNodeHook) {
				for (const key in props) if (isOn(key) && isReservedProp(key)) {
					warnedVNodeHook = true;
					warn(`@vue:xxx per-element lifecycle events are not supported in Vapor mode and will be ignored on <${comp}>.`);
					break;
				}
			}
			patchDynamicProps(el, props, isSVG, isHydrating ? getStaticBindingKeys(rawProps) : void 0);
		};
		if (once) setFn();
		else renderEffect(setFn);
	}
	if (rawSlots) {
		if (isHydrating && isRecreatedNode(el)) runWithoutHydration(() => renderPlainElementChildren(el, rawSlots));
		else renderPlainElementChildren(el, rawSlots);
	}
	finishBlockCreation(el, void 0, hydrationCursor, _insertionParent, _insertionAnchor);
	return el;
}
function renderPlainElementChildren(el, rawSlots) {
	const outerCtx = setRenderContext(deriveSlotBoundary(isTransitionEnabled ? nestedContentContext() : currentRenderContext, null));
	const render = () => {
		if (isDynamicSlotsEnabled && rawSlots.$) {
			const frag = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "slot" : void 0);
			const prevSlots = [];
			renderEffect(() => frag.update(getSlot(rawSlots, "default", (source, i) => prevSlots[i] = stabilizeDynamicSourceValue(prevSlots[i], source()))));
			if (!isHydrating) insert(frag, el);
			registerNestedVDOMCleanup(frag);
		} else {
			const slot = getSlot(rawSlots, "default");
			if (slot) {
				const block = isHydrating ? hydrateBlock(slot) : slot();
				if (!isHydrating) insert(block, el);
				registerNestedVDOMCleanup(block);
			}
		}
	};
	if (isHydrating) hydrateElementChildren(el, render);
	else render();
	setRenderContext(outerCtx);
}
function mountComponent(instance, parent, anchor) {
	if (isSuspenseEnabled$1 && instance.suspense && instance.asyncDep && !instance.asyncResolved) {
		if (instance.vf & 16) {
			if (instance.pendingBlock) insert(instance.pendingBlock, parent, anchor);
			else if (instance.block) insert(instance.block, parent, anchor);
			return;
		}
		const suspense = instance.suspense;
		const hydrating = isHydrating;
		if (!hydrating) {
			instance.block = /* @__PURE__ */ createComment("");
			insert(instance.block, parent, anchor);
		}
		instance.vf |= 16;
		if (flushPendingSetRef) flushPendingSetRef(instance);
		const component = instance.type;
		const finishAsyncSetup = (setupResult) => {
			instance.asyncResolved = true;
			const handleResult = () => {
				const prevInstance = setCurrentInstance(instance);
				const prevSub = setActiveSub();
				try {
					handleSetupResult(setupResult, component, instance);
				} finally {
					setActiveSub(prevSub);
					restoreCurrentInstance(prevInstance);
				}
			};
			try {
				const pendingBlock = hydrating ? instance.pendingBlock : instance.block;
				const { parentNode, nextNode } = findBlockBoundary(pendingBlock);
				const renderAndMount = () => {
					handleResult();
					if (hydrating) instance.pendingBlock = void 0;
					mountComponent(instance, parentNode, nextNode);
				};
				if (hydrating) hydrateNode(getBlockFirstNode(pendingBlock), () => {
					const hydration = enterComponentHydration(true, false, false);
					instance.hydrationStart = hydration.start;
					try {
						renderAndMount();
					} finally {
						instance.hydrationStart = void 0;
						exitComponentHydration(hydration, true);
					}
				}, isInteropEnabled ? getInteropHydrationBoundary(instance, parentNode) : null);
				else {
					renderAndMount();
					if (!isDynamicFragmentEnabled || findLastChild(instance.block)) remove(pendingBlock, parentNode);
					else instance.block = [instance.block, pendingBlock];
				}
			} finally {
				if (hydrating) instance.pendingBlock = void 0;
			}
		};
		let state;
		const release = () => {
			if (!state || state.pendingRoot !== instance) return;
			state.pendingRoot = void 0;
			if (!state.effects.length) settleDeferredRootUpdates(state);
			else queuePostRenderEffect(state.flushJob, void 0, suspense);
		};
		let parked = false;
		suspense.registerDep(instance, (setupResult) => {
			if (parked) {
				finishAsyncSetup(setupResult);
				release();
			} else {
				release();
				finishAsyncSetup(setupResult);
			}
		});
		queueAfterHydration(() => {
			if (state = deferRootChainRenderEffects(instance)) instance.asyncDep.catch(NOOP).then(() => {
				parked = true;
				if (!instance.scope.active || suspense.isUnmounted) release();
			});
		});
		return;
	}
	if (isKeepAliveEnabled$1 && instance.shapeFlag & 512 && instance.isMounted) {
		instance.parent.ctx.activate(instance, parent, anchor);
		return;
	}
	if (isCustomElementDefined) {
		const { root, type } = instance;
		if (root && root.ce && root.ce._hasShadowRoot()) root.ce._injectChildStyle(type, instance.parent ? instance.parent.type : void 0);
	}
	if (!!(process.env.NODE_ENV !== "production")) startMeasure(instance, `mount`);
	if (instance.bm) invokeArrayFns(instance.bm);
	if (instance.vf & 2) invokeComponentVNodeHook(instance, "onVnodeBeforeMount");
	if (!isHydrating) insert(instance.block, parent, anchor, instance.suspense);
	if (instance.m) queuePostRenderEffect(instance.m, void 0, instance.suspense);
	if (instance.vf & 2) queuePostRenderEffect(() => invokeComponentVNodeHook(instance, "onVnodeMounted"), void 0, instance.suspense);
	if ((isKeepAliveEnabled$1 || isInteropEnabled) && (instance.ba || instance.a) && (isKeepAliveEnabled$1 && instance.shapeFlag & 256 || (isAsyncComponentEnabled || isInteropEnabled) && isKeptAliveAsyncWrapper(instance.parent))) {
		if (instance.ba) invokeKeepAliveHooks(instance.ba);
		if (instance.a) queuePostRenderEffect(instance.a, void 0, instance.suspense);
	}
	instance.isMounted = true;
	if (flushPendingSetRef) flushPendingSetRef(instance);
	if (!!(process.env.NODE_ENV !== "production")) endMeasure(instance, `mount`);
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentAdded(instance);
}
function isKeptAliveAsyncWrapper(parent) {
	return !!(parent && isAsyncWrapper(parent) && (parent.vapor ? parent.shapeFlag : parent.vnode.shapeFlag) & 256);
}
/**
* Fires a `@vue:xxx` listener of the component. It is read on firing, like
* an emit listener. A vapor parent has no vnode to pass; a vdom parent's
* hooks get the vnode it rendered.
*/
function invokeComponentVNodeHook(instance, name) {
	const hook = instance.rawValues[name];
	if (hook) {
		let vnode = isInteropEnabled && instance.interopVNode;
		if (isInteropEnabled && isAsyncComponentEnabled) {
			let parent = instance.parent;
			while (!vnode && parent && parent.vapor && isAsyncWrapper(parent)) {
				vnode = parent.interopVNode;
				parent = parent.parent;
			}
		}
		callWithAsyncErrorHandling(hook, instance.parent, 7, vnode ? [vnode] : void 0);
	}
}
function trackDevtoolsTeleport(frag) {
	var _ref;
	const owner = frag.renderInstance;
	if (!owner || !owner.vapor) return;
	((_ref = owner).teleports || (_ref.teleports = /* @__PURE__ */ new Set())).add(frag);
}
function untrackDevtoolsTeleport(frag) {
	const owner = frag.renderInstance;
	if (owner && owner.teleports) owner.teleports.delete(frag);
}
function registerUnmount(instance) {
	const scope = isKeepAliveEnabled$1 && instance.unmountScope;
	onScopeDispose(() => {
		if (scope && instance.unmountScope === scope) instance.unmountScope = void 0;
		unmountComponent(instance, void 0, isInteropEnabled ? resolveUnmountSuspense(instance.suspense) : instance.suspense);
	}, true);
}
function unmountComponent(instance, parentNode, parentSuspense = instance.suspense) {
	if (isSuspenseEnabled$1 && isInteropEnabled && currentUnmountSuspense !== parentSuspense) {
		runWithUnmountSuspense(parentSuspense, () => unmountComponent(instance, parentNode, parentSuspense));
		return;
	}
	if (isKeepAliveEnabled$1 && instance.shapeFlag & 256) {
		const keepAliveCtx = getKeepAliveContext(instance.parent);
		if (keepAliveCtx && keepAliveCtx.isCached(instance)) {
			if (parentNode) keepAliveCtx.deactivate(instance, parentSuspense);
			return;
		}
	}
	const pendingAsyncSetup = isSuspenseEnabled$1 ? !!instance.asyncDep && !instance.asyncResolved : false;
	if (instance.scope.active) {
		const hasLifecycle = instance.isMounted || pendingAsyncSetup;
		if (!!(process.env.NODE_ENV !== "production")) unregisterHMR(instance);
		if (hasLifecycle) {
			invalidateMount(instance.m);
			if (isKeepAliveEnabled$1 || isInteropEnabled) invalidateMount(instance.a);
			if (instance.vf & 2) invokeComponentVNodeHook(instance, "onVnodeBeforeUnmount");
			if (instance.bum) invokeArrayFns(instance.bum);
		}
		if (isKeepAliveEnabled$1) {
			const inputScope = instance.inputScope;
			if (inputScope) inputScope.stop();
		}
		instance.scope.stop();
		if (isInteropEnabled) unmountVDOM(instance.block);
		if (hasLifecycle) {
			if (instance.um) queuePostRenderEffect(instance.um, void 0, parentSuspense);
			if (instance.vf & 2) queuePostRenderEffect(() => invokeComponentVNodeHook(instance, "onVnodeUnmounted"), void 0, parentSuspense);
		}
		const markUnmounted = () => instance.isUnmounted = true;
		markUnmounted.flags = 8;
		queuePostRenderEffect(markUnmounted, void 0, parentSuspense);
		if ((!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) && instance.isMounted) devtoolsComponentRemoved(instance);
	}
	if (isSuspenseEnabled$1 && pendingAsyncSetup) {
		if (instance.pendingBlock) {
			if (parentNode) {
				const pendingBlock = instance.pendingBlock;
				const { parentNode: blockParent } = findBlockBoundary(pendingBlock);
				const removePending = () => blockParent && remove(pendingBlock, blockParent);
				const hooks = isTransitionEnabled && (instance.$transition || isInteropEnabled && instance.interopVNode && instance.interopVNode.transition);
				if (hooks) performTransitionLeave(pendingBlock, hooks, removePending, pendingBlock instanceof Element);
				else removePending();
				instance.pendingBlock = void 0;
			}
		} else if (instance.block instanceof Comment) {
			const blockParent = instance.block.parentNode;
			if (blockParent) remove(instance.block, blockParent);
		}
	} else if (parentNode && instance.block) remove(instance.block, parentNode);
}
function exposeVapor(instance, exposed) {
	instance.exposeProxy = null;
	expose(instance, exposed);
}
function getExposed(instance) {
	if (instance.exposed) {
		const publicPropertiesMap = getPublicPropertiesMap(true);
		return instance.exposeProxy || (instance.exposeProxy = new Proxy(markRaw(instance.exposed), {
			get: (target, key) => {
				if (key in target) return unref(target[key]);
				else if (key in publicPropertiesMap) return publicPropertiesMap[key](instance);
			},
			has: (target, key) => key in target || key in publicPropertiesMap,
			set: (target, key, value, receiver) => {
				const oldValue = target[key];
				if (/* @__PURE__ */ isRef(oldValue) && !/* @__PURE__ */ isRef(value)) {
					oldValue.value = value;
					return true;
				}
				return Reflect.set(target, key, value, receiver);
			}
		}));
	} else return instance.proxy;
}
function getRootElement(block, visitor) {
	if (block instanceof Element) return block;
	if (isVaporComponent(block)) {
		if (visitor) {
			if (visitor.onComponent && visitor.onComponent(block)) return;
			if (visitor.stopAtComponent) return;
		}
		return getRootElement(block.block, visitor);
	}
	if (isFragment(block) && !(isTeleportEnabled && isTeleportFragment(block))) {
		if (visitor) {
			if (isInteropEnabled && visitor.excludeSlotOutlets && endsRootChain(block)) return;
			if (isDynamicFragmentEnabled && isDynamicFragment(block) && visitor.onDynamicFragment && visitor.onDynamicFragment(block)) return;
			if (isInteropEnabled && visitor.onInteropFragment && isInteropFragment(block) && visitor.onInteropFragment(block)) return;
		}
		return getRootElement(block.nodes, visitor);
	}
	if (isArray(block)) {
		let single;
		let hasComment = false;
		for (const b of block) if (b instanceof Comment) hasComment = true;
		else if (single) return;
		else single = b;
		if (hasComment && single) return getRootElement(single, visitor);
	}
}
/**
* Hooks a disposed binding left on its root chain. A kept-alive chain outlives
* the branch render that bound it, so the next binding to register takes
* their place.
*/
const staleRootHooks = /* @__PURE__ */ new WeakSet();
function registerRootHook(hooks, hook) {
	if (hooks.includes(hook)) return;
	const i = isKeepAliveEnabled$1 ? hooks.findIndex((h) => staleRootHooks.has(h)) : -1;
	if (i < 0) hooks.push(hook);
	else hooks[i] = hook;
}
function handleSetupResult(setupResult, component, instance) {
	if (!!(process.env.NODE_ENV !== "production")) pushWarningContext(instance);
	if (isBlock(setupResult)) instance.block = setupResult;
	else if (isSuspenseEnabled$1 && isFunction(setupResult) && instance.asyncDep) instance.block = (isHydrating ? hydrateBlockWithErrorHandling(setupResult, instance, 1) : callWithErrorHandlingOnce(setupResult, instance, 1)) || [];
	else if (isFunction(component) || !component.render) {
		if (!!(process.env.NODE_ENV !== "production")) warn(isFunction(component) ? `Functional vapor component must return a block directly.` : `Vapor component setup() returned non-block value, and has no render function.`);
		instance.block = [];
	} else {
		if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) instance.devtoolsRawSetupState = setupResult;
		if (!!(process.env.NODE_ENV !== "production")) {
			instance.setupState = proxyRefs(setupResult);
			runDevRender(instance);
		} else {
			const setupState = component.setup ? proxyRefs(setupResult) : setupResult;
			instance.block = callRender(component.render, instance, setupState) || [];
		}
	}
	applyComponentFallthrough(instance);
	if (isScopeIdEnabled) {
		applyRootScopeIds(instance.block, instance.rootScopeIds);
		if (!!!(process.env.NODE_ENV !== "production")) instance.rootScopeIds = null;
	}
	if (!!(process.env.NODE_ENV !== "production")) popWarningContext();
}
function applyComponentFallthrough(instance) {
	if (instance.hasFallthrough) applyFallthroughAttrs(instance.block, instance, !!(process.env.NODE_ENV !== "production") ? instance.renderScope : void 0);
}
function applyFallthroughAttrs(block, owner, scope) {
	let root;
	let frag;
	let enclosingScope;
	let hasSlotOutlet = false;
	if (block instanceof Element) root = block;
	else {
		if (isDynamicFragmentEnabled) {
			fallthroughVisitor.onDynamicFragment = fallthroughOnDynamicFragment;
			fallthroughOwner = owner;
			fallthroughScope = scope;
			fallthroughFrag = void 0;
		}
		if (isInteropEnabled) fallthroughVisitor.onInteropFragment = fallthroughOnInteropFragment;
		if (!!(process.env.NODE_ENV !== "production")) fallthroughHasSlotOutlet = false;
		root = getRootElement(block, fallthroughVisitor);
		if (isDynamicFragmentEnabled) {
			frag = fallthroughFrag;
			enclosingScope = fallthroughScope;
			fallthroughOwner = fallthroughScope = fallthroughFrag = void 0;
		}
		if (!!(process.env.NODE_ENV !== "production")) hasSlotOutlet = fallthroughHasSlotOutlet;
	}
	if (root) {
		if (isDynamicFragmentEnabled && frag) {
			var _frag;
			scope = isTransitionEnabled && frag.nodes === frag.activeFallback ? frag.fallbackScope : (_frag = frag).scope || (_frag.scope = enclosingScope ? enclosingScope.run(() => new EffectScope()) : new EffectScope());
		}
		if (isInteropEnabled && !isVaporComponent(owner)) adoptRoot(root, owner.attrs);
		else if (isTransitionDefined && isVaporTransition(owner.type)) adoptRoot(root);
		const isSVG = root.namespaceURI === svgNS;
		const patch = resolveFallthroughPatch && !isSVG && isVaporComponent(owner) && resolveFallthroughPatch(root, owner.rawProps.$ || owner.inputScope ? void 0 : owner.rawProps) || patchDynamicProps;
		const apply = () => applyFallthroughProps(root, resolveFallthroughAttrs(owner, true), isSVG, patch);
		const run = owner.hasFallthrough === 1 ? apply : () => renderEffect(apply);
		scope ? scope.run(run) : run();
	} else if (!!(process.env.NODE_ENV !== "production")) {
		if (Object.keys(resolveFallthroughAttrs(owner)).length && (hasSlotOutlet || frag && isArray(frag.nodes) && frag.nodes.some((child) => !(child instanceof Comment)) || isTeleportEnabled && containsTeleportFragment(block) || !owner.accessedAttrs && (block instanceof Text || isArray(block) && block.length))) warnExtraneousAttributes(owner.attrs);
	}
}
let fallthroughOwner;
let fallthroughScope;
let fallthroughFrag;
let fallthroughHasSlotOutlet = false;
const fallthroughVisitor = { stopAtComponent: true };
function fallthroughOnDynamicFragment(frag) {
	if ((isInteropEnabled || isSlotOutletEnabled) && endsRootChain(frag)) {
		if (!!(process.env.NODE_ENV !== "production")) fallthroughHasSlotOutlet = true;
		return true;
	}
	frag.fallthrough || (frag.fallthrough = fallthroughOwner);
	if (fallthroughFrag && fallthroughFrag.scope) fallthroughScope = fallthroughFrag.scope;
	fallthroughFrag = frag;
}
function fallthroughOnInteropFragment(frag) {
	if (isSlotOutletFragment(frag)) {
		if (!!(process.env.NODE_ENV !== "production") && !(frag.__vf & 1024)) fallthroughHasSlotOutlet = true;
		return true;
	}
	return !!frag.vnode;
}
function containsTeleportFragment(block) {
	if (isTeleportFragment(block)) return true;
	if (isArray(block)) return block.some((child) => !(child instanceof Comment) && containsTeleportFragment(child));
	return isFragment(block) && containsTeleportFragment(block.nodes);
}
function settleDeferredRootUpdates(state) {
	const { effects, owners } = state;
	state.effects = [];
	state.owners = [];
	for (let i = 0; i < owners.length; i++) if (owners[i].deferredRootUpdates === state) owners[i].deferredRootUpdates = void 0;
	if (effects.length > 1) effects.sort((a, b) => {
		if (a.order !== b.order) return a.order - b.order;
		const subA = a.subOrder || 0;
		const subB = b.subOrder || 0;
		return subA === subB ? 0 : subA - subB;
	});
	for (let i = 0; i < effects.length; i++) {
		const job = effects[i];
		callWithErrorHandling(job, job.i, job.i ? 15 : 14);
	}
}
function deferRootChainRenderEffects(instance) {
	const suspense = instance.suspense;
	const owners = [];
	let child = instance;
	let owner = instance.parent;
	while (owner && owner.vapor && owner.suspense === suspense) {
		const vaporOwner = owner;
		let root = vaporOwner.block;
		while (isDynamicFragment(root) && !(root.__vf & 4)) root = root.nodes;
		if (root !== child) break;
		owners.push(vaporOwner);
		child = vaporOwner;
		owner = vaporOwner.parent;
	}
	if (!owners.length) return;
	const holder = owners[owners.length - 1];
	let deferred = holder.deferredRootUpdates;
	if (!deferred) {
		const flushJob = () => {
			if (suspense.pendingBranch && !suspense.isUnmounted) {
				queuePostRenderEffect(flushJob, void 0, suspense);
				return;
			}
			if (holder.deferredRootUpdates !== state || state.pendingRoot) return;
			settleDeferredRootUpdates(state);
		};
		flushJob.flags = 24;
		const state = {
			effects: [],
			owners: [],
			flushJob
		};
		deferred = state;
	}
	deferred.pendingRoot = instance;
	for (let i = 0; i < owners.length; i++) {
		const owner = owners[i];
		if (owner.deferredRootUpdates !== deferred) {
			owner.deferredRootUpdates = deferred;
			deferred.owners.push(owner);
		}
	}
	return deferred;
}
function getInteropHydrationBoundary(instance, parent) {
	let owner = instance;
	while (owner && owner.vapor) {
		const vnode = owner.interopVNode;
		if (vnode) {
			const anchor = vnode.anchor;
			return anchor.parentNode === parent ? anchor : null;
		}
		owner = owner.parent;
	}
	return null;
}
// packages/runtime-vapor/src/apiCreateApp.ts
let _createApp;
const rootInstances = /* @__PURE__ */ new WeakMap();
/**
* Installs an app-local component type transform for test-utils. The transform
* applies only in development, to child components created by the Vapor
* client runtime (not to SSR). It receives the effective scope owner for
* alias lookup and must return a stable type for each type and owner.
*/
function installVaporComponentTransform(app, transform) {
	if (!!(process.env.NODE_ENV !== "production")) app._context.transformVaporComponent = transform;
}
const createRootComponent = (app) => {
	const prev = setCurrentInstance(null);
	try {
		return createComponent(app._component, app._props, null, false, false, app._context, true);
	} finally {
		restoreCurrentInstance(prev);
	}
};
const mountApp = (app, container) => {
	optimizePropertyLookup();
	if (container.nodeType === 1) {
		if (!!(process.env.NODE_ENV !== "production") && container.childNodes.length) warn("mount target container is not empty and will be cleared.");
		container.textContent = "";
	}
	let instance;
	const mount = () => {
		instance = app._ceComponent || createRootComponent(app);
		mountComponent(instance, container);
	};
	if (app._ceComponent) mount();
	else flushOnAppMount(mount, getNextUid());
	rootInstances.set(app, instance);
	return instance;
};
let _hydrateApp;
const hydrateApp = (app, container) => {
	if (!container.hasChildNodes()) {
		(process.env.NODE_ENV !== "production" || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && warn("Attempting to hydrate existing markup but container is empty. Performing full mount instead.");
		return mountApp(app, container);
	}
	optimizePropertyLookup();
	let instance;
	const hydrate = () => {
		withHydration(container, () => {
			instance = app._ceComponent || createRootComponent(app);
			mountComponent(instance, container);
		});
	};
	if (app._ceComponent) hydrate();
	else flushOnAppMount(hydrate, getNextUid());
	rootInstances.set(app, instance);
	return instance;
};
const unmountApp = (app) => {
	const instance = !!(process.env.NODE_ENV !== "production") && app._instance || rootInstances.get(app);
	flushOnAppMount(() => {
		unmountComponent(instance, app._container);
	}, getNextUid());
	rootInstances.delete(app);
};
function prepareApp() {
	initFeatureFlags();
	const target = getGlobalThis();
	target.__VUE__ = true;
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) setDevtoolsHook(target.__VUE_DEVTOOLS_GLOBAL_HOOK__, target);
}
function postPrepareApp(app) {
	app.vapor = true;
	const mount = app.mount;
	app.mount = (container, ...args) => {
		container = normalizeContainer(container);
		if (!container) return;
		const proxy = mount(container, ...args);
		if (container instanceof Element) {
			container.removeAttribute("v-cloak");
			container.setAttribute("data-v-app", "");
		}
		return proxy;
	};
}
const createVaporApp$1 = (comp, props) => {
	prepareApp();
	if (!_createApp) _createApp = createAppAPI(mountApp, unmountApp, getExposed);
	const app = _createApp(comp, props);
	postPrepareApp(app);
	return app;
};
const createVaporSSRApp$1 = (comp, props) => {
	setIsHydratingEnabled$1(true);
	prepareApp();
	if (!_hydrateApp) _hydrateApp = createAppAPI(hydrateApp, unmountApp, getExposed);
	const app = _hydrateApp(comp, props);
	postPrepareApp(app);
	return app;
};
// packages/runtime-vapor/src/apiDefineComponent.ts
/*@__NO_SIDE_EFFECTS__*/
function defineVaporComponent(comp, extraOptions) {
	if (isFunction(comp)) return /*@__PURE__*/ (() => extend$1({ name: comp.name }, extraOptions, {
		setup: comp,
		__vapor: true
	}))();
	comp.__vapor = true;
	return comp;
}
// packages/runtime-vapor/src/apiDefineAsyncComponent.ts
function defineVaporAsyncComponent(source) {
	enableAsyncComponent();
	const { load, getResolvedComp, setPendingRequest, source: { loadingComponent, errorComponent, delay, hydrate: hydrateStrategy, timeout, suspensible = true } } = createAsyncComponentContext(source);
	const onLoaderError = (err, instance) => {
		setPendingRequest(null);
		handleError(err, instance, 13, !errorComponent, true);
	};
	return /* @__PURE__ */ defineVaporComponent({
		name: "VaporAsyncComponentWrapper",
		__asyncLoader: load,
		__asyncHydrate(el, instance, hydrate) {
			if (!isHydrating) return;
			const last = locateUnitEnd(el);
			const nodes = collectUnitNodes(el);
			const prev = setCurrentInstance(instance);
			let frag;
			try {
				frag = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "async component" : void 0);
				frag.nodes = nodes;
				instance.block = frag;
			} finally {
				restoreCurrentInstance(prev);
			}
			instance.isMounted = true;
			setCurrentHydrationNode(last.nextSibling, last.parentNode);
			const keepAliveCtx = isKeepAliveEnabled$1 ? getKeepAliveContext(instance.parent) : null;
			const loadForHydration = keepAliveCtx ? () => load().then((comp) => {
				if (!instance.isUnmounted) keepAliveCtx.cacheBlock(instance);
				return comp;
			}) : load;
			const doHydrate = () => performAsyncHydrate(el, instance, () => hydrateNode(el, hydrate, isInteropEnabled ? getInteropHydrationBoundary(instance, el.parentNode) : null), getResolvedComp, loadForHydration, hydrateStrategy && ((hydrate) => hydrateStrategy(hydrate, (cb) => {
				for (let node = el; node; node = node === last ? null : node.nextSibling) if (node.nodeType === 1 && cb(node) === false) break;
			})), false);
			const suspense = suspensible && instance.suspense;
			if (suspense && !getResolvedComp()) {
				instance.asyncDep = loadForHydration().catch((err) => onLoaderError(err, instance));
				suspense.registerDep(instance, () => getResolvedComp() && doHydrate());
				instance.asyncDep = null;
			} else doHydrate();
		},
		get __asyncResolved() {
			return getResolvedComp();
		},
		setup() {
			const instance = currentInstance;
			const placeholder = instance.block;
			let frag;
			if (isHydrating && isDynamicFragment(placeholder)) {
				frag = placeholder;
				frag.nodes = EMPTY_BLOCK;
				locateHydrationNode();
			} else {
				frag = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "async component" : void 0);
				if (isHydrating) locateHydrationNode();
			}
			let resolvedComp = getResolvedComp();
			if (resolvedComp) {
				frag.update(() => createInnerComp(resolvedComp, instance));
				if (frag === placeholder) {
					const u = frag.u;
					if (u) u.forEach((hook) => hook(frag.nodes));
				}
				return frag;
			}
			const onError = (err) => onLoaderError(err, instance);
			if (suspensible && instance.suspense) return load().then(() => () => {
				resolvedComp = getResolvedComp();
				if (resolvedComp) frag.update(() => createInnerComp(resolvedComp, instance));
				return frag;
			}, (err) => {
				onError(err);
				return () => {
					if (errorComponent) frag.update(() => createErrorComp(errorComponent, instance, () => err));
					return frag;
				};
			});
			const { loaded, error, delayed } = useAsyncComponentState(delay, timeout, onError, instance);
			load().then(() => {
				if (instance.isUnmounted) return;
				const keepAliveCtx = isKeepAliveEnabled$1 ? getKeepAliveContext(instance.parent) : null;
				if (keepAliveCtx) keepAliveCtx.cacheBlock(instance);
				if (!instance.isUnmounted) loaded.value = true;
			}, (err) => {
				if (instance.isUnmounted) {
					setPendingRequest(null);
					return;
				}
				onError(err);
				error.value = err;
			});
			renderEffect(() => {
				resolvedComp = getResolvedComp();
				let render;
				let key;
				if (loaded.value && resolvedComp) {
					render = () => createInnerComp(resolvedComp, instance);
					key = 1;
				} else if (error.value && errorComponent) {
					render = () => createErrorComp(errorComponent, instance, () => error.value);
					key = 2;
				} else if (loadingComponent && !delayed.value) {
					render = () => createInnerComp(loadingComponent, instance);
					key = 3;
				}
				frag.update(render, key);
			});
			return frag;
		}
	});
}
function createErrorComp(comp, parent, getError) {
	return createInnerComp(comp, parent, {
		error: getError,
		$: [() => trackRawValues(parent)]
	}, {});
}
function createInnerComp(comp, parent, rawProps = { $: [() => trackRawValues(parent)] }, rawSlots = parent.rawSlots) {
	const prevInstance = setCurrentInstance(parent);
	try {
		return createComponent(comp, rawProps, rawSlots, void 0, void 0, parent.appContext);
	} finally {
		restoreCurrentInstance(prevInstance);
	}
}
// packages/runtime-vapor/src/directives/vShow.ts
/**
* v-show is root-inherited state: it lands on the effective root element of
* `target`, and any producer on the root chain (dynamic fragment branch,
* interop subtree, pending async setup) can replace that root later. `apply`
* resolves the root through the shared chain walker and registers itself on
* every producer it passes, so a replacement root re-enters `apply` and
* registers the producers inside it in turn.
*/
function applyVShow(target, source, display) {
	enableVShow();
	let value;
	let transition;
	let unresolved = false;
	let slotRoot = false;
	let ran = false;
	let updating;
	let hydratedVNode;
	let pendingSetups;
	let disposed = false;
	const visitor = {
		onComponent(instance) {
			if (!!(process.env.NODE_ENV !== "production")) registerRootHook(instance.hmrRootHooks || (instance.hmrRootHooks = []), apply);
			if (isSuspenseEnabled$1 && instance.asyncDep && !instance.asyncResolved) {
				if (!(pendingSetups || (pendingSetups = /* @__PURE__ */ new WeakSet())).has(instance)) {
					pendingSetups.add(instance);
					(instance.bm || (instance.bm = [])).push(() => apply(instance.block));
				}
				unresolved = true;
				return true;
			}
			if (instance.isDeactivated) updating = true;
		},
		onDynamicFragment(frag) {
			if (endsRootChain(frag)) return slotRoot = true;
			registerRootHook(frag.bm || (frag.bm = []), apply);
		}
	};
	if (isInteropEnabled) visitor.onInteropFragment = (frag) => {
		if (isSlotOutletFragment(frag)) return slotRoot = true;
		if (frag.vnode) {
			setInteropVShow(frag, apply);
			if (isHydrating) hydratedVNode = frag.vnode;
		}
		if (isTransitionEnabled && frag.$transition) transition = frag.$transition;
		registerRootHook(frag.u || (frag.u = []), apply);
		if (!isValidBlock(frag.nodes)) unresolved = true;
	};
	const apply = (nodes, update) => {
		if (disposed) return;
		transition = void 0;
		unresolved = slotRoot = false;
		updating = update;
		const root = getRootElement(nodes, visitor);
		if (root) setDisplay(root, value, transition, updating, display, hydratedVNode);
		else if (!!(process.env.NODE_ENV !== "production") && (slotRoot || !unresolved && isValidBlock(nodes))) warn("v-show used on component with non-single-element root node and will be ignored.");
		hydratedVNode = void 0;
	};
	if (isKeepAliveEnabled$1 && !(target instanceof Element)) onScopeDispose(() => {
		disposed = true;
		value = void 0;
		staleRootHooks.add(apply);
	}, true);
	renderEffect(() => {
		value = source();
		apply(target, ran);
		ran = true;
	});
}
function setDisplay(el, value, transition, updating, authored, hydratedVNode) {
	const hidden = !value;
	if (!(vShowOriginalDisplay in el)) {
		if (isHydrating) registerVShowStyleHydration(hydrateVShowDisplay);
		el.$vshow |= 1;
		const display = el.style.display;
		el[vShowOriginalDisplay] = display === "none" ? "" : display;
		if (isHydrating && display === "none") {
			hydrateVShowDisplay(el, true, authored);
			if (isInteropEnabled && hydratedVNode) hydrateInteropVShowDisplay(el, hydratedVNode);
		}
		writeDisplay(el, value);
		return;
	}
	if ((el.$vshow & 4 ? true : el[vShowHidden]) === hidden) return;
	if (isInteropEnabled && isInteropVShowPending(el)) {
		writeDisplay(el, value);
		return;
	}
	const $transition = isTransitionEnabled ? el.$transition || transition : void 0;
	if (updating) {
		el.$vshow &= -11;
		if ($transition) {
			const prevSub = setActiveSub();
			try {
				if (value) {
					$transition.beforeEnter(el);
					writeDisplay(el, true);
					$transition.enter(el);
				} else if (el.isConnected) {
					el.$vshow |= 4;
					$transition.leave(el, () => writeDisplay(el, false));
				} else writeDisplay(el, false);
			} finally {
				setActiveSub(prevSub);
			}
			return;
		}
	} else if (value) {
		el.$vshow |= 2;
		if ($transition) return;
	}
	writeDisplay(el, value);
}
function writeDisplay(el, value) {
	el.$vshow &= -5;
	el[vShowHidden] = !value;
	if ((!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) && isHydrating) {
		const hidden = el.style.display === "none";
		if (!value === hidden) return;
		const expected = value ? el[vShowOriginalDisplay] : "none";
		if (warnPropMismatch(el, "style", 3, `display: ${el.style.display}`, expected ? `display: ${expected}` : false)) logMismatchError();
	}
	el.style.display = value ? el[vShowOriginalDisplay] : "none";
}
function hydrateVShowDisplay(el, vShowBoundLast = false, authored) {
	if (vShowOriginalDisplay in el) {
		const style = hasOwn(el, "$sty") ? el.$sty : el.$root && el.$root().sty;
		let display = isString(style) ? parseStringStyle(style).display : style && style.display;
		if (display == null) display = authored;
		if (isArray(display)) display = display[display.length - 1];
		const value = display == null ? "" : String(display).replace(/\s*!important$/i, "");
		el[vShowOriginalDisplay] = vShowBoundLast && value === "none" ? "" : value;
	}
}
// packages/runtime-vapor/src/components/Transition.ts
let registered = false;
const ensureTransitionHooksRegistered = () => {
	if (!registered) {
		registered = true;
		registerTransitionHooks(applyTransitionHooksImpl, applyTransitionLeaveHooksImpl, deferBranchUpdateDuringLeaveImpl, removeBranchWithLeaveImpl, awaitLeavingRootImpl);
	}
};
const hydrateTransitionImpl = (suspense, hasFallthrough) => {
	if (!currentHydrationNode || !isTemplateNode(currentHydrationNode)) return;
	const templateNode = currentHydrationNode;
	const { content, parentNode } = templateNode;
	const { firstChild } = content;
	if (firstChild) {
		parentNode.insertBefore(content, templateNode);
		parentNode.removeChild(templateNode);
		updateLastLocatedLogicalChild(parentNode, templateNode, firstChild);
		replaceComponentUnit(templateNode, firstChild);
		setCurrentHydrationNode(firstChild);
		return (block, fallbackHooks) => {
			const child = findTransitionBlock(block);
			if (!child) return;
			const hooks = child.$transition || fallbackHooks;
			if (!hooks) return;
			const el = getTransitionElement(child);
			if (!(el instanceof HTMLElement || el instanceof SVGElement)) return;
			if (isVShowEnabled || isInteropEnabled) {
				const flags = isVShowEnabled ? el.$vshow : 0;
				const mountHidden = flags & 8;
				if (mountHidden) el.$vshow = flags & -9;
				if (el[vShowHidden] && (hooks.persisted || mountHidden || !isVaporTransitionHooks(child.$transition) || !(flags & 1))) return;
			}
			if (hasFallthrough) adoptRoot(el);
			const display = el.style.display;
			el.style.display = "none";
			hooks.beforeEnter(el);
			el.style.display = display;
			queuePostRenderEffect(() => hooks.enter(el), void 0, suspense);
		};
	}
};
function createTransitionState(instance) {
	const state = {
		isMounted: false,
		isLeaving: false,
		isUnmounting: false,
		leavingNodes: /* @__PURE__ */ new Map()
	};
	(instance.m || (instance.m = [])).push(() => {
		state.isMounted = true;
	});
	(instance.bum || (instance.bum = [])).push(() => {
		state.isUnmounting = true;
	});
	return state;
}
const decorate = (t) => {
	markTransitionDefined();
	t.displayName = displayName;
	t.props = TransitionPropsValidators;
	t.__vapor = true;
	return t;
};
function setupTransition(props, { slots }) {
	enableTransition(applyTransitionHooksImpl);
	const instance = currentInstance;
	instance.expose();
	const appear = isHydrating ? hydrateTransitionImpl(instance.suspense, !!instance.hasFallthrough) : void 0;
	const state = createTransitionState(instance);
	const ownerHooks = {
		__vapor: true,
		state,
		instance
	};
	const syncProps = () => {
		const resolved = state.props = resolveTransitionProps(props);
		process.env.NODE_ENV !== "production" && checkTransitionMode(resolved.mode);
		ownerHooks.props = resolved;
		ownerHooks.persisted = !!resolved.persisted;
	};
	if (!!(process.env.NODE_ENV !== "production")) state.refresh = (hooks) => applyTransitionHooksImpl(state.root, hooks, void 0, true);
	let res;
	let appearHooks;
	if (isDynamicSlotsEnabled && instance.rawSlots.$) {
		const frag = res = state.root = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "transition" : void 0);
		if (isHydrating) locateHydrationNode();
		let isMounted = false;
		renderEffect(() => {
			syncProps();
			if (!frag.$transition) frag.$transition = ownerHooks;
			const prevNodes = frag.nodes;
			frag.update(slots.default);
			if (isMounted && frag.nodes === prevNodes && (!isTransitionModeEnabled || !state.isLeaving)) frag.$transition = applyTransitionHooksImpl(frag.nodes, frag.$transition, void 0, true);
			isMounted = true;
		});
		appearHooks = frag.$transition;
	} else {
		res = state.root = slots.default && slots.default() || EMPTY_BLOCK;
		if (instance.vf & 1 || isObject(props.duration)) {
			let isMounted = false;
			renderEffect(() => {
				syncProps();
				applyTransitionHooksImpl(res, ownerHooks, void 0, isMounted);
				isMounted = true;
			});
		} else {
			syncProps();
			applyTransitionHooksImpl(res, ownerHooks);
		}
	}
	if (isHydrating && props.appear) {
		if (appear) appear(res, appearHooks);
		else if (isVShowEnabled) {
			const child = findTransitionBlock(res);
			if (child && child.$vshow) child.$vshow &= -9;
		}
	}
	return res;
}
const VaporDefaultTransition = /*@__PURE__*/ decorate((props, ctx) => setupTransition(props, ctx));
const VaporTransition = /*@__PURE__*/ decorate((props, ctx) => {
	ensureTransitionHooksRegistered();
	return setupTransition(props, ctx);
});
function getTransitionType(block) {
	const type = block.$ttype;
	if (type !== void 0) return type;
	if (block instanceof Element) return block.localName;
	if (isInteropEnabled && isFragment(block) && block.getTransitionType) return block.getTransitionType();
}
function getLeavingNodesForType(state, type) {
	const { leavingNodes } = state;
	let nodes = leavingNodes.get(type);
	if (!nodes) {
		nodes = Object.create(null);
		leavingNodes.set(type, nodes);
	}
	return nodes;
}
function markLeavingBlock(block, state) {
	markLeaving(getLeavingNodesForType(state, getTransitionType(block)), block, block.$tkey);
}
function markLeaving(leavingNodes, el, rawKey) {
	leavingNodes[String(rawKey)] = el;
	el.$lkey = rawKey;
}
function createTransitionHooks(type, rawKey, props, state, instance, vaporOwned) {
	const leavingNodes = getLeavingNodesForType(state, type);
	const key = String(rawKey);
	const hooks = baseResolveTransitionHooks({
		setLeavingNodeCache: (el) => markLeaving(leavingNodes, el, rawKey),
		unsetLeavingNodeCache: (el) => {
			if (leavingNodes[key] === el) delete leavingNodes[key];
		},
		earlyRemove: () => {
			const leavingEl = leavingNodes[key];
			if (leavingEl && leavingEl.$lkey === rawKey && leavingEl[leaveCbKey]) leavingEl[leaveCbKey]();
		}
	}, props, state, instance);
	if (vaporOwned) hooks.__vapor = true;
	else {
		hooks.$ttype = type;
		hooks.$tkey = rawKey;
	}
	hooks.state = state;
	hooks.props = props;
	hooks.instance = instance;
	return hooks;
}
function resolveTransitionHooks$1(block, props, state, instance, vaporOwned = true) {
	return createTransitionHooks(getTransitionType(block), block.$tkey, props, state, instance, vaporOwned);
}
function attachPendingSetupHook(comp, relayed, allowMountHidden = true) {
	if (!comp.$transition) (comp.bm || (comp.bm = [])).push(() => {
		const h = comp.$transition;
		if (h) {
			comp.$transition = void 0;
			relayTransitionHooks(comp.block, h, false, allowMountHidden);
		}
	});
	comp.$transition = relayed;
}
function applyTransitionHooksImpl(block, hooks, owner, refresh = false) {
	if (hooks.g) {
		hooks.g(block);
		return hooks;
	}
	if (block instanceof Comment) {
		if (isTransitionModeEnabled && !refresh && isVaporTransitionHooks(hooks)) releaseDelayedLeave(hooks);
		return hooks;
	}
	if (!isVaporTransitionHooks(hooks)) {
		const relayed = hooks;
		const liveProps = relayed.state && relayed.state.props;
		if (liveProps && relayed.props !== liveProps) {
			const delayed = isTransitionModeEnabled ? relayed.delayedLeave : void 0;
			hooks = createTransitionHooks(relayed.$ttype, relayed.$tkey, liveProps, relayed.state, relayed.instance, false);
			if (isTransitionModeEnabled) hooks.delayedLeave = delayed;
		}
		relayTransitionHooks(block, hooks, refresh);
		return hooks;
	}
	const { state, instance } = hooks;
	const delayedLeave = isTransitionModeEnabled ? hooks.delayedLeave : void 0;
	const props = state.props || hooks.props;
	const ownerHooks = delayedLeave || hooks.props !== props ? extend$1({}, hooks, {
		props,
		persisted: !!props.persisted,
		delayedLeave: void 0
	}) : hooks;
	let fragments;
	const trackMountHidden = isVShowEnabled || isSuspenseEnabled$1;
	let hasNonSlotFrag = trackMountHidden && !!(owner && (!(isSlotOutletEnabled || isInteropEnabled) || !isSlotOutletFragment(owner)));
	let preservedDelayed;
	let compRoot;
	let compRelayed;
	let compEntering = false;
	let emptyRelayed;
	let hasUnresolvedAsync = false;
	const baseCtx = owner ? withDefaultKey(owner.$keyCtx || ROOT_KEY_CONTEXT, getFragmentKey(owner)) : ROOT_KEY_CONTEXT;
	const child = walkTransition(block, (target) => {
		const frag = target;
		(fragments || (fragments = [])).push(frag);
		if (trackMountHidden && (!(isSlotOutletEnabled || isInteropEnabled) || !isSlotOutletFragment(frag))) hasNonSlotFrag = true;
		if (isTransitionModeEnabled && refresh && frag.$transition && frag.$transition.delayedLeave) preservedDelayed = frag.$transition.delayedLeave;
	}, isSlotOutletEnabled || isInteropEnabled ? enterSlotKeyContext(baseCtx, owner, hasSlotFallbackBlock && isSlotFallbackBlock(block)) : baseCtx, false, (comp, key, compBlock) => {
		if (isAsyncComponentEnabled && compBlock === false) {
			if (isTransitionModeEnabled) hasUnresolvedAsync = true;
			return;
		}
		const relayed = createTransitionHooks(transitionTypeOf(comp), key, props, state, instance, false);
		let root;
		let entering = !refresh;
		if (isSuspenseEnabled$1 && compBlock === void 0) {
			if (isTransitionModeEnabled) {
				const prev = comp.$transition;
				if (refresh && prev && prev.delayedLeave) relayed.delayedLeave = prev.delayedLeave;
			}
			attachPendingSetupHook(comp, relayed, !hasNonSlotFrag);
			root = 1;
		} else {
			root = relayTransitionHooks(compBlock, relayed, refresh, !hasNonSlotFrag);
			if (isTransitionModeEnabled && root) {
				const rootEl = getTransitionElement(root);
				entering = !refresh && (!rootEl || !rootEl.parentNode || !comp.isMounted || isKeepAliveEnabled$1 && !!(comp.shapeFlag & 512));
			}
		}
		if (root) {
			if (!compRoot) {
				compRoot = root;
				if (isTransitionModeEnabled) {
					compRelayed = relayed;
					compEntering = entering;
				}
			}
			return root;
		}
		if (isTransitionModeEnabled) emptyRelayed = relayed;
	});
	let fragHooks = ownerHooks;
	const isCompRoot = !!(child && child === compRoot);
	if (isTransitionModeEnabled && (isCompRoot || !child && emptyRelayed)) {
		const relayedTarget = isCompRoot ? compRelayed : emptyRelayed;
		relayedTarget.delayedLeave = ((child ? compEntering : !refresh) ? claimPendingLeave(state) : void 0) || relayedTarget.delayedLeave || delayedLeave;
	} else if (child && !isCompRoot) {
		if (refresh && child.$removing) return ownerHooks;
		const resolvedHooks = resolveTransitionHooks$1(child, props, state, instance);
		if (isTransitionModeEnabled) {
			const existingDelayed = refresh && child.$transition ? child.$transition.delayedLeave : void 0;
			resolvedHooks.delayedLeave = (!refresh && child instanceof Element && !child.parentNode ? claimPendingLeave(state) : void 0) || existingDelayed || delayedLeave;
		}
		setChildTransitionHooks(child, resolvedHooks);
		if (isVShowEnabled) settleMountShown(child, resolvedHooks, !hasNonSlotFrag);
	} else if (isTransitionModeEnabled && !child) {
		if (!refresh) {
			if (hasUnresolvedAsync) {
				const handoff = claimPendingLeave(state) || delayedLeave;
				if (handoff) fragHooks = extend$1({}, ownerHooks, { delayedLeave: handoff });
			} else releaseDelayedLeave(hooks);
		} else if (preservedDelayed) fragHooks = extend$1({}, ownerHooks, { delayedLeave: preservedDelayed });
	}
	if (fragments) for (let i = 0; i < fragments.length; i++) fragments[i].$transition = fragHooks;
	return fragHooks;
}
function setChildTransitionHooks(child, hooks) {
	child.$transition = hooks;
	if (isInteropEnabled && isFragment(child) && child.syncTransitionHooks) child.syncTransitionHooks();
}
function relayTransitionHooks(block, hooks, refresh = false, allowMountHidden = true) {
	const relayed = hooks;
	let existingDelayed;
	const child = walkTransition(block, (target) => {
		if (isTransitionModeEnabled && refresh && target.$transition && target.$transition.delayedLeave) existingDelayed = target.$transition.delayedLeave;
		if (isSuspenseEnabled$1 && isVaporComponent(target)) attachPendingSetupHook(target, relayed, allowMountHidden);
		else target.$transition = relayed;
	}, void 0, true);
	if (child) {
		if (refresh && child.$removing) return child;
		if (isTransitionModeEnabled && refresh && child.$transition && child.$transition.delayedLeave) existingDelayed = child.$transition.delayedLeave;
		if (relayed.$ttype !== void 0) {
			child.$ttype = relayed.$ttype;
			child.$tkey = relayed.$tkey;
		}
		setChildTransitionHooks(child, relayed);
		if (isVShowEnabled) settleMountShown(child, relayed, allowMountHidden);
	}
	if (isTransitionModeEnabled && existingDelayed && !relayed.delayedLeave) relayed.delayedLeave = existingDelayed;
	return child;
}
function applyTransitionLeaveHooksImpl(block, enterHooks, afterLeaveCb, unpaired = false, owner) {
	const leavingBlock = findTransitionBlock(block);
	if (!leavingBlock) return false;
	const el = getTransitionElement(leavingBlock);
	if (!el || !el.parentNode) return false;
	const { state, instance } = enterHooks;
	const props = state.props || enterHooks.props;
	const { mode } = props;
	const pairedState = unpaired ? void 0 : state;
	const runningLeave = leavingBlock.$removing;
	if (runningLeave && (unpaired || mode === "out-in")) {
		if (unpaired) {
			const next = state.leavingFrag && state.leavingFrag.pending;
			if (!(next && next.render)) return false;
		}
		chainAfterLeave(runningLeave, afterLeaveCb, pairedState);
		return true;
	}
	const leavingHooks = resolveTransitionHooks$1(leavingBlock, props, state, instance);
	leavingBlock.$transition = leavingHooks;
	if (mode === "out-in") chainAfterLeave(leavingHooks, () => {
		afterLeaveCb();
		leavingBlock.$transition = void 0;
		delete leavingHooks.afterLeave;
	}, pairedState);
	else if (mode === "in-out") leavingHooks.delayLeave = (leavingEl, earlyRemove, delayedLeave) => {
		const leavingNodes = getLeavingNodesForType(state, getTransitionType(leavingBlock));
		const leavingKey = String(leavingBlock.$tkey);
		markLeaving(leavingNodes, leavingEl, leavingBlock.$tkey);
		const delayedLeaveCb = createDelayedLeave(leavingBlock, delayedLeave);
		leavingEl[leaveCbKey] = () => {
			delayedLeaveCb(true);
			earlyRemove();
			leavingEl[leaveCbKey] = void 0;
			leavingBlock.$transition = void 0;
			if (leavingNodes[leavingKey] === leavingEl) delete leavingNodes[leavingKey];
		};
		if (unpaired) {
			if (!leavingEl[enterCbKey]) releaseDelayedLeave(enterHooks);
			queuePendingLeave(state, delayedLeaveCb);
		} else {
			const target = owner.nodes !== block ? findTransitionBlock(owner.nodes) : void 0;
			(target && target.$transition || owner.$transition).delayedLeave = delayedLeaveCb;
		}
	};
	return true;
}
function releaseDelayedLeave(hooks) {
	const delayedLeave = hooks.delayedLeave;
	if (delayedLeave) {
		hooks.delayedLeave = void 0;
		queuePendingLeave(hooks.state, delayedLeave);
	}
}
function queuePendingLeave(state, leave) {
	const pending = state.pendingLeave;
	const next = pending ? () => (pending(), leave()) : leave;
	state.pendingLeave = next;
	queuePostFlushCb(() => {
		if (state.pendingLeave === next) {
			state.pendingLeave = void 0;
			next();
		}
	});
}
function claimPendingLeave(state) {
	const leave = state.pendingLeave;
	state.pendingLeave = void 0;
	return leave;
}
function createDelayedLeave(block, leave) {
	return (cancelled) => {
		if (!leave) return;
		const cb = leave;
		const leavingBlock = block;
		leave = block = void 0;
		if (!cancelled) {
			cb();
			leavingBlock.$transition = void 0;
		}
	};
}
function deferBranchUpdateDuringLeaveImpl(frag, render, key, noScope, branchKey, prevKey, renderArg) {
	if (!frag.$transition.state.isLeaving) {
		if (frag.pending && !(frag.__vf & 32768)) frag.pending = void 0;
		return false;
	}
	const pending = frag.pending;
	if (pending) {
		if (key === pending.prevKey && !(frag.__vf & 32768)) frag.pending = void 0;
		else {
			pending.render = render;
			pending.key = key;
			pending.noScope = noScope;
			pending.branchKey = branchKey;
			pending.renderArg = renderArg;
		}
	} else frag.pending = {
		render,
		key,
		noScope,
		branchKey,
		renderArg,
		prevKey
	};
	return true;
}
function awaitLeavingRootImpl(fallback, slotState, cb) {
	const awaitLeave = isInteropEnabled && slotState.awaitLeavingRoot ? slotState.awaitLeavingRoot : slotState.$transition && slotState.$transition.state.awaitLeave;
	return !!(awaitLeave && walkTransition(fallback, void 0, void 0, false, () => 1) && awaitLeave(cb));
}
function chainAfterLeave(hooks, cb, state) {
	if (state) state.isLeaving = true;
	const prevAfterLeave = hooks.afterLeave;
	hooks.afterLeave = () => {
		if (state) state.isLeaving = false;
		if (prevAfterLeave) prevAfterLeave();
		cb();
	};
}
function resumeBranch(frag, instance, render) {
	const boundary = frag.ctx.slotBoundary;
	callWithErrorHandling(() => {
		const prevNotify = setSettlingNotify(boundary && boundary.markDirty);
		try {
			render();
		} finally {
			setSettlingNotify(prevNotify);
		}
		if (boundary) boundary.markDirty();
	}, instance, 15);
}
function removeBranchWithLeaveImpl(frag, transition, parent, render, key, noScope, branchKey, renderArg) {
	const { state } = transition;
	const mode = (state.props || transition.props).mode;
	const emptySlotRoot = !render && !!(frag.__vf & 512);
	if (mode !== "out-in" && mode !== "in-out" || transition.persisted || mode === "in-out" && !render && !emptySlotRoot || mode === "out-in" && !isValidBlock(frag.nodes)) return false;
	const instance = currentInstance;
	let enterHooks = transition;
	if (mode === "in-out" && render) enterHooks = frag.$transition = extend$1({}, transition);
	let own;
	let awaitOwn;
	const afterLeave = () => {
		const current = frag.pending === own;
		if (current) frag.__vf &= -32769;
		if (state.leavingFrag === frag) state.leavingFrag = void 0;
		if (awaitOwn && state.awaitLeave === awaitOwn) state.awaitLeave = void 0;
		if (state.isUnmounting) return;
		const pending = current ? frag.pending : void 0;
		if (pending) frag.nodes = EMPTY_BLOCK;
		walkTransition(state.root, (f) => {
			const switched = f;
			if (switched.pending && switched !== frag && !(switched.__vf & 32768) && !state.isLeaving) {
				const p = switched.pending;
				if (!switched.anchor.parentNode) return;
				switched.pending = void 0;
				switched.current = p.prevKey;
				resumeBranch(switched, switched.renderInstance, () => runWithRenderCtx(switched, () => switched.update(p.render, p.key, p.noScope, p.branchKey, p.renderArg)));
			}
		}, void 0, false, () => void 0);
		if (pending) {
			frag.pending = void 0;
			const liveParent = frag.anchor.parentNode;
			if (liveParent) {
				const prevInstance = setCurrentInstance(instance);
				try {
					resumeBranch(frag, instance, () => frag.renderBranch(pending.render, transition, liveParent, pending.key, pending.noScope, true, void 0, pending.branchKey, pending.renderArg));
				} finally {
					restoreCurrentInstance(prevInstance);
				}
			}
		}
	};
	const unpaired = !render;
	if (applyTransitionLeaveHooksImpl(frag.nodes, enterHooks, afterLeave, unpaired, frag) && mode === "out-in") {
		frag.__vf |= LEAVING;
		state.leavingFrag = frag;
		frag.pending = own = {
			render,
			key,
			noScope,
			branchKey,
			renderArg
		};
		if (unpaired) {
			awaitOwn = (cb) => {
				if (!(frag.__vf & 32768)) return false;
				const root = findTransitionBlock(frag.nodes);
				const running = root && (root instanceof Element ? root.$removing : root.$transition);
				if (!running) return false;
				chainAfterLeave(running, cb, running.instance.vapor ? running.state : void 0);
				return true;
			};
			state.awaitLeave = awaitOwn;
		}
		remove(frag.nodes, parent);
		if (emptySlotRoot) frag.ctx.slotBoundary.markDirty();
		return true;
	}
	return false;
}
const ROOT_KEY_CONTEXT = { key: void 0 };
const KEY_CONTEXT_OWNER = 34;
function transitionTypeOf(block) {
	return isAsyncComponentEnabled && block.type.__asyncResolved || block.type;
}
function enterSlotKeyContext(ctx, outlet, fallback) {
	if (ctx.type) return ctx;
	const name = outlet && outlet.slotName;
	if (name === void 0 && !fallback) return ctx;
	return {
		key: ownKey(ctx, (name === void 0 ? "" : "_" + name) + (fallback ? "_fb" : "")),
		slot: true
	};
}
function ownKey(ctx, key) {
	if (key == null) return ctx.index === void 0 ? ctx.key : ctx.key + "." + ctx.index;
	return ctx.slot ? ctx.key + String(key) : key;
}
function withDefaultKey(ctx, key) {
	return ctx.type || key == null ? ctx : {
		key: ownKey(ctx, key),
		slot: ctx.slot
	};
}
function enterFragmentKeyContext(frag, ctx) {
	if (frag.__vf & KEY_CONTEXT_OWNER) frag.$keyCtx = ctx;
	return withDefaultKey(ctx, getFragmentKey(frag));
}
function findTransitionBlock(block, inComponent = false) {
	return walkTransition(block, void 0, void 0, inComponent);
}
function warnNonElementRoot() {
	warn("Component inside <Transition> renders non-element root node that cannot be animated.");
}
function walkTransition(block, onTarget, ctx, inComponent = false, onComp) {
	if (block instanceof Node) {
		if (block instanceof Element) {
			if (ctx) block.$tkey = ownKey(ctx, block.$key);
			return block;
		}
		if (!!(process.env.NODE_ENV !== "production") && inComponent && onTarget && !(block instanceof Comment) && !isClaimedAnchor(block)) warnNonElementRoot();
		return;
	}
	if (isVaporComponent(block)) {
		if (isKeepAliveEnabled$1 && isKeepAlive(block)) return walkTransition(block.block, onTarget, ctx, inComponent, onComp);
		if (isVaporTransition(block.type)) return;
		const key = ctx ? ownKey(ctx, block.$key) : block.$key;
		if (isSuspenseEnabled$1 && block.asyncDep && !block.asyncResolved) {
			if (inComponent) {
				if (onTarget) onTarget(block);
			} else if (onComp) return onComp(block, key);
			return;
		}
		const async = isAsyncComponentEnabled && isAsyncWrapper(block);
		const compBlock = async ? getAsyncWrapperInner(block) : block.block;
		if (async && compBlock === void 0) {
			if (isFragment(block.block)) {
				if (onTarget) onTarget(block.block);
				if (ctx) block.block.$keyCtx = withDefaultKey(ctx, block.$key);
			}
			if (onComp) return onComp(block, void 0, false);
			return;
		}
		if (onComp) return onComp(block, key, compBlock);
		const root = walkTransition(compBlock, onTarget, void 0, true);
		if (!inComponent && ctx && root) {
			root.$ttype = transitionTypeOf(block);
			root.$tkey = key;
		}
		return root;
	}
	if (isArray(block)) {
		if (inComponent) {
			let single;
			for (let i = 0; i < block.length; i++) {
				const c = block[i];
				if (c instanceof Comment || c instanceof Node && isClaimedAnchor(c)) continue;
				if (single) {
					if (!!(process.env.NODE_ENV !== "production") && onTarget) warnNonElementRoot();
					return;
				}
				single = c;
			}
			return single ? walkTransition(single, onTarget, void 0, true) : void 0;
		}
		let found;
		const isSlotted = !!((isSlotOutletEnabled || isInteropEnabled) && ctx && ctx.slot);
		const rootKey = isSlotted ? ownKey(ctx, void 0) : void 0;
		for (let i = 0; i < block.length; i++) {
			const c = block[i];
			if (c instanceof Comment) continue;
			const child = walkTransition(c, onTarget, isSlotted ? {
				key: rootKey,
				slot: true,
				index: i
			} : ctx, false, onComp);
			if (!child) continue;
			if (found) {
				if (!!(process.env.NODE_ENV !== "production")) warn("<transition> can only be used on a single element or component. Use <transition-group> for lists.");
				break;
			}
			found = child;
		}
		return found;
	}
	if (isFragment(block)) {
		if (isInteropEnabled && block.vnode) {
			if (ctx) {
				block.$tkey = ownKey(ctx, block.$key);
				const type = block.getTransitionType();
				if (type !== void 0) block.$ttype = type;
			}
			return block;
		}
		if (inComponent && isForFragment(block)) {
			if (!!(process.env.NODE_ENV !== "production") && onTarget) warnNonElementRoot();
			const rows = block.nodes[0];
			return isArray(rows) && rows.length === 1 ? walkTransition(rows[0], onTarget, void 0, true) : void 0;
		}
		if (onTarget) onTarget(block);
		let contentCtx = ctx && enterFragmentKeyContext(block, ctx);
		if ((isSlotOutletEnabled || isInteropEnabled) && contentCtx && isSlotOutletFragment(block)) contentCtx = enterSlotKeyContext(contentCtx, block, hasSlotFallbackBlock && isSlotFallbackBlock(block.nodes));
		return walkTransition(block.nodes, onTarget, contentCtx, inComponent, onComp);
	}
}
function isValidTransitionBlock(block) {
	return block instanceof Element || !!(isInteropEnabled && isFragment(block) && block.vnode);
}
function getTransitionElement(block) {
	if (block instanceof Element) return block;
	if (isInteropEnabled && isFragment(block) && block.getTransitionElement) return block.getTransitionElement();
}
// packages/runtime-vapor/src/components/TransitionGroup.ts
const trackedTransitionGroupOwners = /* @__PURE__ */ new WeakSet();
const applyGroupHooks$1 = (block, hooks) => {
	if (hooks.g) hooks.g(block);
	return hooks;
};
const nsKey = Symbol();
let hasTagNs = false;
function setTagNs(rawProps, ns, tag) {
	hasTagNs = true;
	rawProps[nsKey] = [ns, tag];
	return rawProps;
}
const createGroupAnchor = () => claimUntrackedAnchor(!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment("transition-group") : /* @__PURE__ */ createTextNode());
let mountDynamicGroup;
function setupTransitionGroup(props, slots) {
	enableGroupTransition(applyGroupHooks$1);
	const instance = currentInstance;
	instance.expose();
	const state = createTransitionState(instance);
	let prevChildren = [];
	let prevPositions = [];
	let pending = 0;
	let slottedBlock = EMPTY_BLOCK;
	let origins;
	let moves;
	let moveElement;
	let currentTag;
	const rawProps = instance.rawProps;
	const hasDynamicTag = !!mountDynamicGroup && !!(instance.vf & 1) && (isFunction(rawProps.tag) || !!rawProps.$ || isInteropEnabled && !!rawProps[interopKey]);
	const hasDynamicSlot = !!mountDynamicGroup && isDynamicSlotsEnabled && !!instance.rawSlots.$;
	const getMoveClass = () => props.moveClass || (props.name || "v") + "-move";
	const willMove = () => {
		if (moves === void 0) {
			moveElement = getFirstConnectedChild(prevChildren);
			moves = !!(moveElement && hasCSSTransform(moveElement, moveElement.parentNode, getMoveClass()));
		}
		return moves;
	};
	const beforeUpdate = () => {
		if (pending || hasDynamicTag && props.tag !== currentTag) return;
		pending = 1;
		prevChildren = [];
		prevPositions = [];
		moves = void 0;
		const children = resolveTransitionBlocks(slottedBlock, void 0, void 0, true);
		let firstChild;
		for (let i = 0; i < children.length; i++) {
			const child = children[i];
			const el = child.$transition ? getTransitionElement(child) : void 0;
			if (el && (!(isVShowEnabled || isInteropEnabled) || !el[vShowHidden])) {
				prevChildren.push(child);
				prevPositions.push(el.getBoundingClientRect());
				if (!firstChild && el.isConnected) firstChild = el;
			}
		}
		if (firstChild) {
			origins = getOrigins(instance, firstChild);
			pendingGroups.set(instance, {
				root: firstChild.parentNode,
				willMove
			});
		}
	};
	const flushUpdated = () => {
		if (!pending) return;
		pending = 0;
		pendingGroups.delete(instance);
		if (!prevChildren.length) return;
		const moveClass = getMoveClass();
		if (!willMove()) {
			prevChildren = [];
			prevPositions = [];
			origins = moveElement = void 0;
			return;
		}
		const els = [];
		const oldPos = [];
		for (let i = 0; i < prevChildren.length; i++) {
			const el = getTransitionElement(prevChildren[i]);
			if (el) {
				callPendingCbs(el);
				els.push(el);
				oldPos.push(prevPositions[i]);
			}
		}
		prevChildren = [];
		prevPositions = [];
		const shift = origins && getOriginShift(origins, moveElement);
		origins = void 0;
		const newPos = [];
		for (let i = 0; i < els.length; i++) newPos.push(getPosition(els[i], shift));
		const moved = [];
		for (let i = 0; i < els.length; i++) {
			const el = els[i];
			if (baseApplyTranslation(oldPos[i], newPos[i], el)) moved.push(el);
		}
		forceReflow(moveElement);
		moveElement = void 0;
		for (let i = 0; i < moved.length; i++) handleMovedChildren(moved[i], moveClass);
	};
	const updated = () => {
		if (pending !== 1) return;
		pending = 2;
		queuePostRenderEffect(flushUpdated, void 0, instance.suspense);
	};
	onBeforeUpdate(beforeUpdate);
	onUpdated(updated);
	const onUpdateOwner = (owner) => trackTransitionGroupUpdate(owner, instance, beforeUpdate, updated);
	const hint = hasTagNs ? rawProps[nsKey] : void 0;
	const resolveNs = (tag) => tag === "svg" ? 1 : tag === "math" ? 2 : hint && (hint[1] === void 0 || hint[1] === tag) ? hint[0] : void 0;
	let isMounted = false;
	const applyHooks = (block) => applyGroupTransitionHooks(block, state.props, state, instance, onUpdateOwner);
	if (!!(process.env.NODE_ENV !== "production")) state.refresh = () => applyHooks(slottedBlock);
	if (instance.vf & 1 || isObject(props.duration)) renderEffect(() => {
		state.props = resolveTransitionProps(props);
		if (isMounted && (!hasDynamicTag || props.tag === currentTag)) applyHooks(slottedBlock);
	}, true);
	else state.props = resolveTransitionProps(props);
	const initialTag = props.tag;
	let close = null;
	if (isHydrating) {
		locateHydrationNode();
		const open = initialTag ? null : claimFragmentStart();
		if (open) close = claimAnchor(locateEndAnchor(open));
	}
	const renderSlot = (slot, scope, registerCleanup = false) => {
		const run = () => {
			const b = slot && (isHydrating ? hydrateBlock(slot) : slot()) || EMPTY_BLOCK;
			if (registerCleanup) registerNestedVDOMCleanup(b);
			return b;
		};
		const block = mountDynamicGroup && scope ? scope.run(run) : run();
		applyHooks(block);
		return slottedBlock = block;
	};
	const mountIn = (el, slot, scope) => {
		insert(renderSlot(slot, scope, true), el, null, instance.suspense);
	};
	const renderTag = (tag, slot, scope) => {
		const ns = resolveNs(tag);
		if (!isHydrating) {
			const el = /* @__PURE__ */ createElement(tag, ns);
			mountIn(el, slot, scope);
			return el;
		}
		return hydrateBlock(() => {
			const el = adoptElement(currentHydrationNode, tag, ns);
			if (!isHydrating) {
				mountIn(el, slot, scope);
				return el;
			}
			return hydrateElementChildren(el, () => {
				renderSlot(slot, scope, true);
				return el;
			});
		});
	};
	const finishClose = () => {
		if (isHydrating && close) {
			trimHydrationBoundary(close);
			if (currentHydrationNode === close) advanceHydrationNode(close);
			close = null;
		}
	};
	if (!hasDynamicTag && !hasDynamicSlot) {
		const res = initialTag ? renderTag(initialTag, slots.default) : renderSlot(slots.default);
		finishClose();
		isMounted = true;
		return res;
	}
	return mountDynamicGroup(props, slots, instance, initialTag, hasDynamicTag, close, renderTag, renderSlot, mountIn, finishClose, () => slottedBlock, (tag, mounted) => {
		currentTag = tag;
		isMounted = mounted;
	});
}
const mountDynamicTransitionGroup = (props, slots, instance, initialTag, hasDynamicTag, close, renderTag, renderSlot, mountIn, finishClose, getSlotted, onSync) => {
	const frag = hasDynamicTag || !initialTag ? new VaporFragment(EMPTY_BLOCK, 2) : void 0;
	if (frag) {
		enableDynamicFragment();
		if (!isHydrating && !initialTag) frag.anchor = createGroupAnchor();
	}
	let isMounted = false;
	let currentTag;
	let currentSlot;
	let container;
	let slotScope;
	const stopScopes = () => {
		if (slotScope) slotScope.stop();
		if (frag && frag.scope && frag.scope !== slotScope) frag.scope.stop();
	};
	onScopeDispose(stopScopes, true);
	renderEffect(() => {
		const tag = hasDynamicTag ? props.tag : initialTag;
		const slot = slots.default;
		const tagChanged = isMounted && tag !== currentTag;
		if (isMounted && !tagChanged && slot === currentSlot) return;
		const prevSub = setActiveSub();
		try {
			currentTag = tag;
			currentSlot = slot;
			onSync(tag, isMounted);
			if (isMounted && !tagChanged && container) {
				if (slotScope) slotScope.stop();
				remove(getSlotted(), container);
				mountIn(container, slot, slotScope = slot ? new EffectScope() : void 0);
				return;
			}
			let parent = null;
			let anchor = null;
			if (isMounted) {
				if (frag.bu) invokeArrayFns(frag.bu, frag.nodes);
				const b = frag.anchor ? null : findBlockBoundary(frag.nodes);
				parent = b ? b.parentNode : frag.anchor.parentNode;
				anchor = b ? b.nextNode : frag.anchor;
				stopScopes();
				if (tagChanged && !container) {
					const rows = resolveTransitionBlocks(frag.nodes, void 0, void 0, true);
					for (let i = 0; i < rows.length; i++) rows[i].$transition = void 0;
				}
				remove(frag.nodes, parent || void 0);
				frag.scope = container = void 0;
			}
			slotScope = slot ? new EffectScope() : void 0;
			if (tag) {
				container = renderTag(tag, slot, slotScope);
				if (frag) {
					frag.nodes = container;
					if (isMounted) frag.scope = new EffectScope();
				}
			} else {
				frag.scope = slotScope;
				frag.nodes = renderSlot(slot, slotScope);
				if (isHydrating) {
					if (close) {
						frag.anchor = close;
						finishClose();
						close = null;
					}
				} else if (isMounted && !frag.anchor && parent) {
					parent.insertBefore(frag.anchor = createGroupAnchor(), anchor);
					anchor = frag.anchor;
				}
			}
			if (isMounted) {
				if (parent && frag.fallthrough) applyFallthroughAttrs(frag.nodes, frag.fallthrough, frag.scope);
				if (isScopeIdEnabled) applyRootScopeIds(frag.nodes, frag.rootScopeIds);
				if (frag.$transition) frag.$transition = applyTransitionHooks(frag.nodes, frag.$transition, frag);
				if (frag.bm) invokeArrayFns(frag.bm, frag.nodes);
				if (parent) insert(frag.nodes, parent, anchor, instance.suspense);
				if (frag.u) invokeArrayFns(frag.u, frag.nodes);
			}
			isMounted = true;
			onSync(tag, true);
		} finally {
			setActiveSub(prevSub);
		}
	});
	return frag || container;
};
const transitionGroupProps = /*@__PURE__*/ (() => {
	const props = extend$1({}, TransitionPropsValidators, {
		tag: String,
		moveClass: String
	});
	delete props.mode;
	return props;
})();
const VaporStaticTransitionGroup = {
	name: groupName,
	__vapor: true,
	props: transitionGroupProps,
	setup: (props, { slots }) => setupTransitionGroup(props, slots)
};
const VaporTransitionGroup = {
	name: groupName,
	__vapor: true,
	props: transitionGroupProps,
	setup: (props, { slots }) => {
		mountDynamicGroup = mountDynamicTransitionGroup;
		return setupTransitionGroup(props, slots);
	}
};
const KEY_DONE = {};
function setBlockType(children, start, type) {
	for (let i = start; i < children.length; i++) children[i].$ttype = type;
}
function fillBlockIndex(keys, start, idx) {
	for (let i = start; i < keys.length; i++) if (keys[i] == null) keys[i] = "." + idx;
}
function applyBlockKey(keys, start, key, final, slot) {
	if (keys.length - start === 1) {
		const inner = keys[start];
		if (inner === KEY_DONE) return;
		if (final || inner == null) keys[start] = key;
		else if (slot && key != null) keys[start] = String(key) + String(inner);
		return;
	}
	if (key == null) return;
	for (let i = start; i < keys.length; i++) {
		const inner = keys[i];
		if (inner === KEY_DONE) continue;
		keys[i] = String(key) + String(inner != null ? inner : i - start);
	}
}
function resolveTransitionBlocks(block, onFragment, onUpdateOwner, collectOnly = false, ctx = ROOT_KEY_CONTEXT) {
	const children = [];
	const keys = collectOnly ? void 0 : [];
	const collect = (node, keyCtx, trackOwner = !!onUpdateOwner) => {
		if (node instanceof Node) {
			if (node instanceof Element) {
				children.push(node);
				if (keys) keys.push(node.$key);
			}
		} else if (isVaporComponent(node)) {
			if (isTransitionDefined && isVaporTransition(node.type)) return;
			if (!keys && !trackOwner) {
				collect(node.block, void 0, false);
				return;
			}
			const isRootSlot = node.block && isVaporSlotOutlet(node.block);
			if (trackOwner && !isRootSlot) onUpdateOwner(node);
			const start = children.length;
			collect(node.block, keyCtx && (isRootSlot ? withDefaultKey(keyCtx, node.$key) : keyCtx.type ? keyCtx : isAsyncComponentEnabled && isAsyncWrapper(node) && getAsyncWrapperInner(node) === void 0 ? withDefaultKey(keyCtx, node.$key) : {
				key: ownKey(keyCtx, node.$key),
				type: transitionTypeOf(node)
			}), isRootSlot && trackOwner);
			if (keys) {
				if (!isRootSlot) setBlockType(children, start, transitionTypeOf(node));
				applyBlockKey(keys, start, node.$key, !isRootSlot, keyCtx && keyCtx.slot);
			}
		} else if (isArray(node)) {
			const isSlotted = !!(keys && keyCtx && keyCtx.slot);
			const rootKey = isSlotted ? ownKey(keyCtx, void 0) : void 0;
			for (let i = 0; i < node.length; i++) {
				const start = children.length;
				collect(node[i], isSlotted ? {
					key: rootKey,
					slot: true,
					index: i
				} : keyCtx, trackOwner);
				if (isSlotted) fillBlockIndex(keys, start, i);
			}
		} else if (isFragment(node)) {
			const isItem = isForBlock(node);
			if (!isItem && trackOwner) onUpdateOwner(node);
			if (!isItem && isInteropEnabled && node.vnode) {
				if (isSlotOutletFragment(node) && onFragment) onFragment(node, keyCtx);
				children.push(node);
				if (keys) keys.push(node.$key);
			} else {
				if (!isItem && onFragment) onFragment(node, keyCtx);
				const key = keys ? isItem ? node.key : getFragmentKey(node) : void 0;
				const start = children.length;
				let contentCtx;
				if (keyCtx) {
					if (isItem) {
						if (key == null) contentCtx = keyCtx;
						else {
							const k = keyCtx.key != null ? String(keyCtx.key) + String(key) : key;
							contentCtx = keyCtx.type ? {
								key: k,
								type: keyCtx.type
							} : {
								key: k,
								slot: true
							};
						}
					} else contentCtx = contentKeyContext(node, keyCtx);
				}
				if (isForFragment(node)) {
					const nodes = node.nodes;
					for (let i = 0; i < nodes.length; i++) collect(nodes[i], contentCtx, trackOwner);
				} else collect(node.nodes, contentCtx, trackOwner);
				if (!keys) return;
				if (!isItem) {
					if (hasSlotFallbackBlock && !(keyCtx && keyCtx.type) && isSlotFallbackBlock(node.nodes)) {
						applyBlockKey(keys, start, (node.slotName === void 0 ? "" : "_" + node.slotName) + "_fb", false, true);
						if (keyCtx && keyCtx.slot) applyBlockKey(keys, start, key, false, true);
					} else applyBlockKey(keys, start, key, false, keyCtx && keyCtx.slot);
				} else if (key != null) {
					const { key: rowKey, type } = contentCtx;
					for (let i = start; i < children.length; i++) {
						const inner = keys[i];
						if (inner === KEY_DONE) continue;
						const c = children[i];
						c.$tkey = inner != null ? String(rowKey) + String(inner) : rowKey;
						if (type) c.$ttype = type;
						keys[i] = KEY_DONE;
					}
				}
			}
		}
	};
	collect(block, keys ? ctx : void 0);
	if (!keys) return children;
	if (ctx.type) setBlockType(children, 0, ctx.type);
	if (ctx.slot && ctx.index !== void 0) fillBlockIndex(keys, 0, ctx.index);
	if (ctx.type || ctx.slot || ctx.key != null) applyBlockKey(keys, 0, ctx.key, !!ctx.type, ctx.slot);
	for (let i = 0; i < children.length; i++) if (keys[i] !== KEY_DONE) children[i].$tkey = keys[i];
	return children;
}
function contentKeyContext(frag, ctx, block = frag.nodes) {
	if (isForFragment(frag)) return ctx.type || ctx.index === void 0 ? ctx : {
		key: ctx.key,
		slot: ctx.slot
	};
	const contentCtx = enterFragmentKeyContext(frag, ctx);
	return hasSlotFallbackBlock && isSlotFallbackBlock(block) ? enterSlotKeyContext(contentCtx, frag, true) : contentCtx;
}
function applyGroupTransitionHooks(block, props, state, instance, onUpdateOwner, ctx) {
	const children = resolveTransitionBlocks(block, (frag, fragCtx) => {
		frag.$transition = {
			g: groupApplier(frag, fragCtx, props, state, instance, onUpdateOwner),
			state
		};
	}, onUpdateOwner, false, ctx);
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (child.$tkey != null) setChildTransitionHooks(child, resolveTransitionHooks$1(child, props, state, instance, false));
		else if (!!(process.env.NODE_ENV !== "production")) warn(`<transition-group> children must be keyed`);
	}
	return children;
}
function groupApplier(frag, ctx, props, state, instance, onUpdateOwner) {
	return (b) => applyGroupTransitionHooks(b, state.props || props, state, instance, onUpdateOwner, contentKeyContext(frag, ctx, b));
}
function trackTransitionGroupUpdate(owner, instance, beforeUpdate, updated) {
	if (trackedTransitionGroupOwners.has(owner)) return;
	if (isFragment(owner)) {
		trackedTransitionGroupOwners.add(owner);
		(owner.bu || (owner.bu = [])).push(beforeUpdate);
		(owner.u || (owner.u = [])).push(updated);
		return;
	}
	if (!(owner.vf & 1)) return;
	trackedTransitionGroupOwners.add(owner);
	const prevGroup = setCurrentInstance(instance, owner.scope);
	try {
		renderEffect(() => {
			trackRawValues(owner);
		});
	} finally {
		restoreCurrentInstance(prevGroup);
	}
}
function getFirstConnectedChild(children) {
	for (let i = 0; i < children.length; i++) {
		const el = getTransitionElement(children[i]);
		if (el && el.isConnected) return el;
	}
}
// packages/runtime-vapor/src/components/KeepAlive.ts
const NOT_ON_CHAIN = {};
const KEEP_ALIVE_FLAGS = 768;
let keepAliveFilter;
function setupKeepAlive(props, { slots, expose }, withFilter) {
	if (!slots.default) return EMPTY_BLOCK;
	const keepAliveInstance = currentInstance;
	const cache = /* @__PURE__ */ new Map();
	const keys = /* @__PURE__ */ new Set();
	const externalCache = props.cache;
	const externalCacheState = externalCache ? {
		keyByEntry: /* @__PURE__ */ new WeakMap(),
		entryByKey: /* @__PURE__ */ new Map()
	} : void 0;
	const storageContainer = document.createElement("div");
	let current;
	let currentBranchKey;
	let removeOutgoing;
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) keepAliveInstance.__v_cache = cache;
	const addCacheKey = (key) => {
		const { max } = props;
		keys.add(key);
		if (max && keys.size > parseInt(max, 10)) pruneCacheEntry(keys.values().next().value);
	};
	const isCached = (root) => {
		if (current && (current === root || isInteropEnabled && getInstanceFromCache(current) === root)) return true;
		for (const cached of cache.values()) if (cached === root || isInteropEnabled && getInstanceFromCache(cached) === root) return true;
		return false;
	};
	const resolveChainKey = (target) => {
		let node = keepAliveInstance.block;
		let branchKey;
		while (node && node !== target) {
			var _getFragmentKey;
			if (!isFragment(node)) return NOT_ON_CHAIN;
			branchKey = (_getFragmentKey = getFragmentKey(node)) !== null && _getFragmentKey !== void 0 ? _getFragmentKey : branchKey;
			node = rootChainChild(node);
		}
		return node === target ? branchKey : NOT_ON_CHAIN;
	};
	const cacheBlock = (target) => {
		const entry = resolveCacheRoot(keepAliveInstance.block);
		if ((isAsyncComponentEnabled || isInteropEnabled) && target && (!entry || entry[0] !== target)) {
			if (keepAliveFilter) {
				for (const [key, cached] of cache) if (cached === target) {
					if (!keepAliveFilter.shouldCache(target, props)) {
						if (cache.get(key) === target) pruneCacheEntry(key);
					}
					break;
				}
			}
			return;
		}
		if (!entry) return;
		const root = entry[0];
		const cacheKey = cacheKeyOf(root, entry[1], props);
		if (keepAliveFilter && !keepAliveFilter.shouldCache(root, props)) {
			if (cache.get(cacheKey) === root) pruneCacheEntry(cacheKey);
			else unsetShapeFlag(root);
			return;
		}
		const previous = cache.get(cacheKey);
		const cached = previous === root;
		if (previous && !cached) pruneCacheEntry(cacheKey);
		setShapeFlag(root, cached);
		if (!cached) addCacheKey(cacheKey);
		else {
			keys.delete(cacheKey);
			keys.add(cacheKey);
		}
		cache.set(cacheKey, root);
		if (externalCache && externalCacheState) {
			const entry = flagsHost(root);
			const previousEntry = externalCacheState.entryByKey.get(cacheKey);
			if (previousEntry && previousEntry !== entry) externalCacheState.keyByEntry.delete(previousEntry);
			externalCache.set(cacheKey, entry);
			externalCacheState.keyByEntry.set(entry, cacheKey);
			externalCacheState.entryByKey.set(cacheKey, entry);
		}
		current = root;
	};
	const processShapeFlag = (block) => {
		const entry = resolveCacheRoot(block, currentBranchKey);
		if (!entry || keepAliveFilter && !keepAliveFilter.shouldCache(entry[0], props)) return;
		const root = entry[0];
		const cacheKey = cacheKeyOf(root, entry[1], props);
		const hydrated = isHydrating && !isKeptAlive(root) ? getInstanceFromCache(root) : void 0;
		setShapeFlag(root, cache.get(cacheKey) === root);
		if (hydrated && hydrated.isMounted && hydrated.a) queuePostRenderEffect(hydrated.a, void 0, hydrated.suspense);
		return [root, cacheKey];
	};
	const unmountCached = (cached) => {
		unsetShapeFlag(cached);
		remove(cached, findBlockBoundary(cached).parentNode || void 0);
	};
	const pruneCacheEntry = (key) => {
		const cached = cache.get(key);
		if (cached) {
			if (cached !== current) unmountCached(cached);
			else {
				unsetShapeFlag(cached);
				current = void 0;
			}
		}
		cache.delete(key);
		keys.delete(key);
		const externalEntry = externalCacheState ? externalCacheState.entryByKey.get(key) : void 0;
		if (externalCache && externalEntry && externalCache.get(key) === externalEntry) externalCache.delete(key);
		if (externalEntry && externalCacheState) {
			externalCacheState.entryByKey.delete(key);
			externalCacheState.keyByEntry.delete(externalEntry);
		}
	};
	const pruneExternalCacheEntry = externalCache && externalCacheState ? (cached) => {
		if (!externalCacheState.keyByEntry.has(cached)) return;
		pruneCacheEntry(externalCacheState.keyByEntry.get(cached));
	} : void 0;
	if (externalCache && pruneExternalCacheEntry) externalCache.pruneCacheEntry = pruneExternalCacheEntry;
	if (keepAliveFilter && withFilter) keepAliveFilter.watch(props, keepAliveInstance, () => {
		cache.forEach((cached, key) => {
			if (!keepAliveFilter.shouldCache(cached, props)) pruneCacheEntry(key);
		});
		cacheBlock();
	});
	onMounted(() => cacheBlock());
	onBeforeUnmount(() => {
		const currentEntry = resolveCacheRoot(keepAliveInstance.block);
		const currentRoot = currentEntry && currentEntry[0];
		if (currentRoot) unsetShapeFlag(currentRoot);
		cache.forEach((cached) => {
			if (currentRoot === cached) {
				const instance = getInstanceFromCache(cached);
				if (instance) {
					if (instance.bda) invokeArrayFns(instance.bda);
					const da = instance.da;
					da && queuePostRenderEffect(da, void 0, keepAliveInstance.suspense);
				}
				return;
			}
			unmountCached(cached);
		});
		cache.clear();
		keys.clear();
		if (externalCache && externalCacheState) {
			externalCacheState.entryByKey.forEach((_entry, key) => {
				externalCache.delete(key);
			});
			externalCacheState.entryByKey.clear();
			if (externalCache.pruneCacheEntry === pruneExternalCacheEntry) externalCache.pruneCacheEntry = void 0;
		}
	});
	const keepAliveCtx = {
		withCacheKey(key, fn) {
			const previous = currentBranchKey;
			if (key !== void 0) currentBranchKey = key;
			try {
				return fn();
			} finally {
				currentBranchKey = previous;
			}
		},
		inUncachedBranch: false,
		getStorageContainer: () => storageContainer,
		uncached: (render) => () => {
			if (keepAliveCtx.inUncachedBranch) return render();
			keepAliveCtx.inUncachedBranch = true;
			try {
				const block = render();
				return !block || isArray(block) || block instanceof Node || !!(block.__vf & 131072) ? block : [block];
			} finally {
				keepAliveCtx.inUncachedBranch = false;
			}
		},
		getCachedComponent: (comp, key) => {
			var _key2;
			if (isInteropEnabled && isVNode(comp)) {
				var _key;
				(_key = key) !== null && _key !== void 0 || (key = comp.key);
				comp = comp.type;
			}
			const branchKey = (_key2 = key) !== null && _key2 !== void 0 ? _key2 : currentBranchKey;
			let cacheKey = branchKey !== null && branchKey !== void 0 ? branchKey : comp;
			let cached = cache.get(cacheKey);
			if ((isAsyncComponentEnabled || isInteropEnabled) && !cached && branchKey == null) {
				const resolved = comp.__asyncResolved;
				if (resolved) {
					cacheKey = resolved;
					cached = cache.get(cacheKey);
				}
			}
			if (cached) {
				const compType = comp;
				const cachedType = flagsHost(cached).type;
				if (cachedType !== compType && (!(isAsyncComponentEnabled || isInteropEnabled) || cachedType !== compType.__asyncResolved) || keepAliveFilter && !keepAliveFilter.shouldCacheType(compType, props)) return;
				if (cached === current && removeOutgoing) removeOutgoing();
			}
			return cached;
		},
		isCached,
		activate: (instance, parentNode, anchor, parentSuspense) => {
			current = instance;
			activate$1(instance, parentNode, anchor, parentSuspense);
		},
		deactivate: (instance, parentSuspense) => {
			if (current === instance) current = void 0;
			deactivate$1(instance, storageContainer, parentSuspense);
		},
		shouldDeferRemoval(frag) {
			if (resolveChainKey(frag) === NOT_ON_CHAIN) return false;
			const entry = resolveCacheRoot(frag.nodes);
			return !!entry && isKeptAlive(entry[0]) && isCached(entry[0]);
		},
		runBranchRender(frag, fn, useScope, removePrevious) {
			const prevBranchKey = currentBranchKey;
			const ownKey = getFragmentKey(frag);
			const chainKey = resolveChainKey(frag);
			const onChain = chainKey !== NOT_ON_CHAIN;
			currentBranchKey = ownKey !== null && ownKey !== void 0 ? ownKey : onChain ? chainKey : prevBranchKey;
			frag.scope = useScope ? new EffectScope() : void 0;
			if (removePrevious) removeOutgoing = () => {
				removeOutgoing = void 0;
				removePrevious();
			};
			try {
				fn();
				const incoming = onChain ? processShapeFlag(frag.nodes) : void 0;
				if (removePrevious && incoming) {
					const [root, key] = incoming;
					const previous = cache.get(key);
					if (previous && previous !== root) pruneCacheEntry(key);
					if (!cache.has(key)) addCacheKey(key);
				}
			} finally {
				currentBranchKey = prevBranchKey;
				if (removePrevious && removeOutgoing) removeOutgoing();
			}
		},
		cacheBlock
	};
	if (isInteropEnabled) keepAliveCtx.deactivateInterop = (block) => {
		if (!isCached(block)) {
			unsetShapeFlag(block);
			return false;
		}
		if (current === block) current = void 0;
		return true;
	};
	keepAliveInstance.ctx = keepAliveCtx;
	const children = slots.default();
	if (isArray(children)) {
		if (!!(process.env.NODE_ENV !== "production") && children.length > 1) warn(`KeepAlive should contain exactly one component child.`);
		return children;
	}
	processShapeFlag(children);
	return children;
}
function watchKeepAliveFilter(props, keepAliveInstance, prune) {
	const pruneJob = () => {
		if (propsEffect.active && propsEffect.dirty) {
			propsEffect.run();
			prune();
		}
	};
	pruneJob.flags = 2;
	pruneJob.i = keepAliveInstance;
	const propsEffect = new ReactiveEffect(() => {
		trackPattern(props.include);
		trackPattern(props.exclude);
	});
	propsEffect.flags |= 128;
	propsEffect.notify = () => {
		if (!(propsEffect.flags & 256)) queuePostRenderEffect(pruneJob, void 0, keepAliveInstance.suspense);
	};
	propsEffect.run();
}
const fullKeepAliveFilter = {
	shouldCacheType,
	shouldCache,
	watch: watchKeepAliveFilter
};
const defineKeepAlive = (props, setup) => withKeepAliveEnabled$1({
	name: "VaporKeepAlive",
	__isKeepAlive: true,
	__vapor: true,
	props,
	setup
});
const VaporSimpleKeepAlive = /*@__PURE__*/ defineKeepAlive({ max: [String, Number] }, setupKeepAlive);
const VaporKeepAlive = /*@__PURE__*/ defineKeepAlive({
	include: [
		String,
		RegExp,
		Array
	],
	exclude: [
		String,
		RegExp,
		Array
	],
	max: [String, Number],
	matchBy: {
		type: String,
		default: "name"
	},
	cache: Object
}, (props, ctx) => {
	keepAliveFilter = fullKeepAliveFilter;
	return setupKeepAlive(props, ctx, true);
});
function trackPattern(pattern) {
	if (isArray(pattern)) for (let i = 0; i < pattern.length; i++) trackPattern(pattern[i]);
}
const flagsHost = (root) => isInteropEnabled && !isVaporComponent(root) ? root.vnode : root;
const isKeptAlive = (root) => !!(flagsHost(root).shapeFlag & 256);
function shouldCacheType(type, props) {
	const { include, exclude } = props;
	if (!include && !exclude) return true;
	if ((isAsyncComponentEnabled || isInteropEnabled) && type.__asyncLoader && !type.__asyncResolved) return !include;
	const name = getComponentName((isAsyncComponentEnabled || isInteropEnabled) && type.__asyncLoader ? type.__asyncResolved : type);
	return !(include && (!name || !matches(include, name)) || exclude && name && matches(exclude, name));
}
function shouldCache(root, props) {
	return shouldCacheType(flagsHost(root).type, props);
}
function setShapeFlag(root, cached) {
	const host = flagsHost(root);
	if (isInteropEnabled && host !== root) {
		host.shapeFlag |= cached ? KEEP_ALIVE_FLAGS : 256;
		const inner = host.component;
		if (isVaporComponent(inner)) inner.shapeFlag |= 256;
	} else host.shapeFlag |= 256;
}
const unsetShapeFlag = (cached) => {
	const host = flagsHost(cached);
	host.shapeFlag &= -769;
	if (isInteropEnabled && host !== cached) {
		const inner = host.component;
		if (isVaporComponent(inner)) inner.shapeFlag &= -769;
	}
};
function resolveCacheRoot(block, branchKey) {
	if (isVaporComponent(block)) return isFunction(block.type) ? void 0 : [block, branchKey];
	else if (isFragment(block)) {
		var _getFragmentKey2;
		const next = rootChainChild(block);
		if (next) return resolveCacheRoot(next, (_getFragmentKey2 = getFragmentKey(block)) !== null && _getFragmentKey2 !== void 0 ? _getFragmentKey2 : branchKey);
		if (isInteropEnabled && isInteropFragment(block) && !(block.__vf & 131072)) {
			const vnode = block.vnode;
			if (vnode && vnode.shapeFlag & 132) return [block, branchKey];
		}
	}
}
function cacheKeyOf(root, branchKey, props) {
	var _ref3, _ref4, _root$$key;
	const host = flagsHost(root);
	if (isInteropEnabled && host !== root && props.matchBy === "key") {
		var _ref, _ref2, _key3;
		return (_ref = (_ref2 = (_key3 = host.key) !== null && _key3 !== void 0 ? _key3 : branchKey) !== null && _ref2 !== void 0 ? _ref2 : root.$key) !== null && _ref !== void 0 ? _ref : host.type;
	}
	return (_ref3 = (_ref4 = (_root$$key = root.$key) !== null && _root$$key !== void 0 ? _root$$key : isInteropEnabled ? host.key : void 0) !== null && _ref4 !== void 0 ? _ref4 : branchKey) !== null && _ref3 !== void 0 ? _ref3 : host.type;
}
function rootChainChild(frag) {
	const vf = frag.__vf;
	if (vf & 131072 || isTransitionModeEnabled && vf & 32768 || isTeleportEnabled && isTeleportFragment(frag) || (isSlotOutletEnabled || isInteropEnabled) && isSlotOutletFragment(frag) || isInteropEnabled && isInteropFragment(frag)) return;
	return frag.nodes;
}
function getInstanceFromCache(cached) {
	if (!isInteropEnabled || isVaporComponent(cached)) return cached;
	return cached.vnode.component;
}
function activate$1(instance, parentNode, anchor, parentSuspense = instance.suspense) {
	if (instance.ba) {
		const isDeactivated = instance.isDeactivated;
		instance.isDeactivated = false;
		invokeArrayFns(instance.ba);
		instance.isDeactivated = isDeactivated;
	}
	instance.shapeFlag &= -513;
	const inputScope = instance.inputScope;
	if (inputScope) inputScope.resume();
	move(instance, parentNode, anchor, 0, instance, parentSuspense);
	if (flushPendingSetRef) flushPendingSetRef(instance);
	queuePostRenderEffect(() => {
		instance.isDeactivated = false;
		if (instance.a) invokeArrayFns(instance.a);
		invokeComponentVNodeHook(instance, "onVnodeMounted");
	}, void 0, parentSuspense);
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentAdded(instance);
}
function deactivate$1(instance, container, parentSuspense = instance.suspense, anchor = null) {
	if (instance.bda) invokeKeepAliveHooks(instance.bda);
	if (instance.isMounted) instance.shapeFlag |= 512;
	const inputScope = instance.inputScope;
	if (inputScope) inputScope.pause();
	invalidateMount(instance.m);
	invalidateMount(instance.a);
	move(instance, container, anchor, 1, instance, parentSuspense);
	queuePostRenderEffect(() => {
		if (instance.bda) resetKeepAliveHookState(instance.bda);
		if (instance.da) invokeArrayFns(instance.da);
		invokeComponentVNodeHook(instance, "onVnodeUnmounted");
		instance.isDeactivated = true;
	}, void 0, parentSuspense);
	if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) devtoolsComponentAdded(instance);
}
// packages/runtime-vapor/src/vdomInterop.ts
const EMPTY_VNODES = EMPTY_ARR;
function getRawTransitionChild(vnode) {
	const children = getTransitionRawChildren([vnode]);
	return children.length === 1 ? children[0] : void 0;
}
function getVaporInstance(vnode) {
	return vnode.component;
}
function prepareInteropSlotTransition(frag, vnode, previous, resumeAfterLeave, inherit, delayedLeaveSource) {
	const transition = frag.$transition;
	if (transition && transition.g) return;
	if (transition && !isVaporTransitionHooks(transition)) {
		setTransitionHooks(vnode, transition.clone(vnode));
		return;
	}
	if (!transition) return;
	const branch = resolveTransitionChild([vnode], true);
	return prepareTransitionSwitch(previous, inherit ? inherit(branch) : branch, transition.state.props || transition.props, transition.state, transition.instance, resumeAfterLeave, delayedLeaveSource || transition) || createCommentVNode();
}
function applyVaporSlotTransition(vnode, block, refresh) {
	if (!isTransitionEnabled) return;
	if (vnode.vs && vnode.vs.group) {
		if (!refresh) applyGroupHooks(vnode, block);
		return;
	}
	const hooks = vnode.transition;
	if (!hooks) return;
	if (isVaporTransitionHooks(hooks)) {
		if (!(refresh && hooks.state.isLeaving)) {
			hooks.state.root = block;
			return applyTransitionHooksImpl(block, hooks, void 0, refresh);
		}
	} else relayTransitionHooks(block, hooks, refresh);
}
function applyGroupHooks(vnode, block) {
	const { props, state, instance } = vnode.vs.group;
	return applyGroupTransitionHooks(block, props, state, instance, void 0, {
		key: groupOwnerKey(vnode),
		slot: true
	});
}
function groupOwnerKey(vnode) {
	return vnode.key != null ? vnode.key : "_" + vnode.vs.name;
}
function applyGroupRowHooks(rows, group) {
	const { props, state, instance } = group;
	for (let i = 0; i < rows.length; i++) setTransitionHooks(rows[i], resolveTransitionHooks(rows[i], props, state, instance));
}
function forwardLeaveHandoff(hooks, from, markLeaving) {
	hooks.afterLeave = from.afterLeave;
	const delayLeave = from.delayLeave;
	hooks.delayLeave = delayLeave && markLeaving ? (el, earlyRemove, delayedLeave) => {
		delayLeave(el, earlyRemove, delayedLeave);
		markLeaving();
	} : delayLeave;
}
function markLeavingVNode(vnode, state) {
	const { leavingNodes } = state;
	let nodes = leavingNodes.get(vnode.type);
	if (!nodes) {
		nodes = Object.create(null);
		leavingNodes.set(vnode.type, nodes);
	}
	nodes[String(vnode.key)] = vnode;
}
function getInteropTransitionType(vnode) {
	const child = getRawTransitionChild(vnode);
	return child && child.type;
}
function vnodeKeyOf(vnode) {
	var _vnode$key;
	return (_vnode$key = vnode.key) !== null && _vnode$key !== void 0 ? _vnode$key : void 0;
}
function getInteropTransitionElement(vnode) {
	if (!isTransitionEnabled || !vnode) return;
	const component = vnode.component;
	if (isVaporComponent(component)) {
		const block = component.block && findTransitionBlock(component.block, true);
		return block && getTransitionElement(block);
	}
	if (vnode.el instanceof Element) return vnode.el;
	if (component) return getInteropTransitionElement(component.subTree);
	if (vnode.type === Fragment) {
		const child = getRawTransitionChild(vnode);
		if (child) return getInteropTransitionElement(child);
	} else if (vnode.shapeFlag & 64 && isArray(vnode.children)) {
		const child = resolveTransitionChild(vnode.children);
		if (child) return getInteropTransitionElement(child);
	}
}
function interopRawProps(vnode) {
	const rawProps = {};
	const props = vnode.props;
	for (const key in props) if (!isReservedProp(key) || key === "onVnodeMounted" || key === "onVnodeBeforeUnmount" || key === "onVnodeUnmounted" || key === "onVnodeBeforeMount" && isAsyncWrapper(vnode)) rawProps[key] = props[key];
	rawProps[interopKey] = true;
	return rawProps;
}
const vaporInteropImpl = {
	applyCssVars(vnode, vars) {
		setVarsOnBlock(vnode.vb || getVaporInstance(vnode).block, vars);
	},
	mount(vnode, container, anchor, parentComponent, parentSuspense) {
		const selfAnchor = vnode.anchor = /* @__PURE__ */ createTextNode();
		vnode.el = selfAnchor;
		container.insertBefore(selfAnchor, anchor);
		const prev = currentInstance;
		simpleSetCurrentInstance(parentComponent);
		const rawProps = interopRawProps(vnode);
		const slotsRef = /* @__PURE__ */ shallowRef(normalizeInteropSlots(vnode.children));
		const rawSlots = {
			$: [new Proxy(slotsRef, interopSlotsSourceHandlers)],
			[interopSlotsKey]: slotsRef
		};
		const prevCtx = currentRenderContext;
		if (isSuspenseEnabled$1 && parentSuspense) setRenderContext(deriveSuspense(prevCtx, parentSuspense));
		if (isTransitionEnabled$1 && vnode.transition) ensureTransitionHooksRegistered();
		const instance = vnode.component = createComponent(vnode.type, rawProps, rawSlots, void 0, void 0, parentComponent ? parentComponent.appContext : vnode.appContext, true);
		instance.rawSlotsRef = slotsRef;
		instance.emitsOptions = normalizeEmitsOptions(instance.type);
		const vnodeHookState = ensureVNodeHookState(instance, vnode);
		const scopeIds = getInheritedScopeIds(vnode, parentComponent);
		if (vnode.slotScopeIds) scopeIds.unshift(...vnode.slotScopeIds);
		if (vnode.scopeId) scopeIds.unshift(vnode.scopeId);
		if (scopeIds.length) applyRootScopeIds(instance, scopeIds);
		if (isKeepAliveEnabled && parentComponent && isKeepAlive(parentComponent)) {
			enableKeepAlive();
			instance.shapeFlag = vnode.shapeFlag;
		}
		if (isTransitionEnabled && vnode.transition) (instance.bm || (instance.bm = [])).push(() => {
			const transition = instance.interopVNode.transition;
			if (transition) relayTransitionHooks(instance.block, transition);
		});
		setRenderContext(prevCtx);
		const pendingSetup = isPendingInteropSetup(instance);
		registerAfterInteropSetup(instance, pendingSetup, () => {
			if (!instance.exposed) instance.exposed = {};
		});
		setVNodeEl(vnode, instance, !pendingSetup && resolveInteropRootEl(instance));
		const asyncWrapper = isAsyncWrapper(vnode);
		const vnodeHooks = asyncWrapper ? null : vnode.props;
		if (pendingSetup || vnode.dirs || vnodeHooks && vnodeHooks.onVnodeBeforeMount) registerAfterInteropSetup(instance, pendingSetup, () => {
			(instance.bm || (instance.bm = [])).push(() => {
				const mountVNode = instance.interopVNode;
				const hooks = asyncWrapper ? null : mountVNode.props;
				if (pendingSetup) syncVNodeEl(mountVNode, instance);
				invokeInteropVNodeHook(instance, hooks && hooks.onVnodeBeforeMount, mountVNode);
				if (!mountVNode.dirs) return;
				const [owner, el, handed] = resolveInteropDirsRoot(instance, vnodeHookState, instance, getInteropDirsOwner(vnodeHookState, instance, mountVNode));
				if (el) {
					mountInteropDirsRoot(instance, owner, el);
					setVNodeEl(mountVNode, instance, el);
				} else if (!!(process.env.NODE_ENV !== "production") && !handed && !isPendingInteropDirsRoot(owner.comp)) warnNonElementRootDirs();
			});
			if (instance.interopVNode.dirs) (instance.bum || (instance.bum = [])).push(() => unmountInteropDirs(instance, vnodeHookState, instance));
		});
		mountComponent(instance, container, selfAnchor);
		simpleSetCurrentInstance(prev);
		return instance;
	},
	update(n1, n2, shouldUpdate) {
		n2.component = n1.component;
		n2.el = n1.el;
		n2.anchor = n1.anchor;
		const instance = getVaporInstance(n2);
		const vnodeHookState = ensureVNodeHookState(instance, n2);
		if (shouldUpdate) {
			setVNodeEl(n2, instance, getRootElement(instance));
			if (isTransitionEnabled$1 && n2.transition) ensureTransitionHooksRegistered();
			if (isTransitionEnabled && n2.transition && instance.block) {
				const root = findTransitionBlock(instance.block, true);
				const rendered = root && root.$transition;
				if (root && rendered && rendered !== n2.transition) keepRenderedHooks(root, rendered);
				relayTransitionHooks(instance.block, n2.transition);
				n1.el = getRootElement(instance, { excludeSlotOutlets: true }) || n1.anchor;
			}
			updateInteropVNode(instance, vnodeHookState, n2, n1);
		}
	},
	unmount(vnode, doRemove, parentSuspense) {
		if (isSuspenseEnabled$1 && currentUnmountSuspense !== parentSuspense) {
			runWithUnmountSuspense(parentSuspense, () => vaporInteropImpl.unmount(vnode, doRemove, parentSuspense));
			return;
		}
		const container = doRemove ? vnode.anchor.parentNode : void 0;
		const instance = getVaporInstance(vnode);
		const deferred = !doRemove && !!deferredRoots && deferredRoots.includes(vnode);
		let startAnchor;
		if (instance) {
			startAnchor = componentStartAnchors.get(instance);
			unmountComponent(instance, container, parentSuspense);
			if (!doRemove && !instance.block && !deferred) instance.pendingBlock = void 0;
		} else if (vnode.vb) {
			if (deferred) {
				stopVaporSlotScope(vnode);
				const vb = vnode.vb;
				if (isFragment(vb)) {
					const content = vb.getContent();
					if (content !== vb.nodes) unmountVDOM(content);
					unmountVDOM(vb.nodes);
				}
				return;
			}
			const anchor = vnode.anchor;
			if (vnode.el && vnode.el !== anchor) startAnchor = vnode.el;
			const blockContainer = container || (isKeepAliveEnabled$1 && needsHostParentForRemove(vnode.vb) ? anchor && anchor.parentNode : void 0);
			const transition = isTransitionEnabled ? vnode.transition : void 0;
			const child = transition && findTransitionBlock(vnode.vb);
			const hooks = child && child.$transition;
			if (hooks) forwardLeaveHandoff(hooks, transition, child instanceof Element ? () => markLeavingBlock(child, hooks.state) : void 0);
			if (!doRemove && isTransitionEnabled && vnode.vs.group) {
				const parent = anchor && anchor.parentNode;
				const rows = resolveTransitionBlocks(vnode.vb, void 0, void 0, true);
				for (let i = 0; i < rows.length; i++) {
					const row = rows[i];
					if (row instanceof Element && row.parentNode === parent) row.$transition = void 0;
				}
			}
			unmountVaporSlotDirs(vnode);
			stopVaporSlotScope(vnode);
			remove(vnode.vb, blockContainer);
			if (hooks && isVaporTransitionHooks(transition)) {
				const record = transition.state.leavingNodes.get(vnode.type);
				const key = String(vnode.key);
				if (record && record[key] === vnode) delete record[key];
			}
		}
		if (doRemove) {
			if (startAnchor) {
				const parent = startAnchor.parentNode;
				if (parent) remove(startAnchor, parent);
			}
			const anchor = vnode.anchor;
			const parent = anchor.parentNode;
			if (parent) remove(anchor, parent);
		}
	},
	/**
	* vapor slot in vdom
	*/
	slot(n1, n2, container, anchor, parentComponent, parentSuspense, slotScopeIds) {
		if (!n1) {
			const slotBlock = renderVaporSlot(n2, parentComponent, parentSuspense, slotScopeIds);
			const selfAnchor = /* @__PURE__ */ createTextNode();
			insert(n2.el = /* @__PURE__ */ createTextNode(), container, anchor);
			insert(n2.anchor = selfAnchor, container, anchor);
			applyVaporSlotTransition(n2, n2.vb = slotBlock);
			insert(slotBlock, container, selfAnchor, parentSuspense);
		} else if (!n1.vs || !n2.vs || !n1.vs.slot || !n2.vs.slot || n2.vs.slot !== n1.vs.slot) {
			const selfAnchor = n1.anchor;
			const parent = selfAnchor.parentNode;
			unmountVaporSlotDirs(n1);
			stopVaporSlotScope(n1);
			remove(n1.vb, parent);
			const slotBlock = renderVaporSlot(n2, parentComponent, parentSuspense, slotScopeIds);
			n2.el = n1.el;
			n2.anchor = selfAnchor;
			applyVaporSlotTransition(n2, n2.vb = slotBlock);
			insert(slotBlock, parent, selfAnchor, parentSuspense);
		} else {
			const vs1 = n1.vs;
			const vs2 = n2.vs;
			n2.el = n1.el;
			n2.anchor = n1.anchor;
			n2.vb = n1.vb;
			vs2.scope = vs1.scope;
			updateVaporSlotDirs(n1, n2);
			runVdomOwnerContent(parentComponent, () => {
				(vs2.ref = vs1.ref).value = vs2.props || n2.props;
				syncInteropVaporSlotState(n1, n2);
			});
			applyVaporSlotTransition(n2, n2.vb, true);
		}
	},
	move(vnode, container, anchor, moveType, parentSuspense) {
		const block = vnode.vb || vnode.component;
		const endAnchor = vnode.anchor;
		const startAnchor = vnode.vb ? vnode.el : componentStartAnchors.get(block);
		if (startAnchor && startAnchor !== endAnchor) move(startAnchor, container, anchor, moveType, void 0, parentSuspense);
		move(endAnchor, container, anchor, moveType, void 0, parentSuspense);
		move(block, container, endAnchor, moveType, void 0, parentSuspense);
	},
	hydrate(vnode, node, container, anchor, parentComponent, parentSuspense) {
		if (!isHydratingEnabled$1 && !isHydratingEnabled) return node;
		hydrateNode(node, () => {
			this.mount(vnode, container, anchor, parentComponent, parentSuspense);
		});
		claimUntrackedAnchor(vnode.anchor);
		updateHOCHostEl({
			vnode,
			parent: parentComponent,
			suspense: parentSuspense
		}, vnode.el);
		return anchor;
	},
	hydrateSlot(vnode, node, parentComponent, parentSuspense, slotScopeIds) {
		if (!isHydratingEnabled$1 && !isHydratingEnabled) return node;
		const isFallbackRange = isComment(node, "[!");
		const close = isFallbackRange ? locateEndAnchor(node) : isRangeEnd(node) ? node : isRangeStart(node) && node.nextSibling && isRangeEnd(node.nextSibling) ? node.nextSibling : null;
		if (close) {
			const ownsRange = close !== node;
			mountSlotWithoutHydration(vnode, ownsRange ? node : null, close, parentComponent, parentSuspense, slotScopeIds, isFallbackRange ? {
				first: node.nextSibling,
				close
			} : void 0);
			return ownsRange ? close.nextSibling : close;
		}
		const container = /* @__PURE__ */ parentNode(node);
		let createdAnchor = false;
		let resumeNode = null;
		const start = isRangeStart(node) ? null : claimUntrackedAnchor(/* @__PURE__ */ createTextNode());
		if (start) container.insertBefore(start, node);
		hydrateNode(node, () => {
			if (isTransitionEnabled$1 && vnode.transition) ensureTransitionHooksRegistered();
			const performAppear = isTransitionEnabled && vnode.transition ? hydrateTransitionImpl(parentSuspense) : void 0;
			vnode.vb = renderVaporSlot(vnode, parentComponent, parentSuspense, slotScopeIds);
			const hooks = applyVaporSlotTransition(vnode, vnode.vb);
			if (performAppear && hooks) performAppear(vnode.vb, hooks);
			let anchor = currentHydrationNode;
			const wrapped = isRangeStart(node) && !!anchor && isRangeEnd(anchor) && locateEndAnchor(node) === anchor;
			if (!wrapped) {
				createdAnchor = true;
				resumeNode = anchor && /* @__PURE__ */ parentNode(anchor) === container ? anchor : null;
				anchor = claimUntrackedAnchor(/* @__PURE__ */ createTextNode());
				container.insertBefore(anchor, resumeNode);
			}
			vnode.el = wrapped ? node : start || anchor;
			vnode.anchor = anchor;
		});
		if (createdAnchor) return resumeNode;
		return vnode.anchor.nextSibling;
	},
	hydrateSlotOutlet(outlet, open, parentComponent, parentSuspense, slotScopeIds) {
		if (!isHydratingEnabled$1 && !isHydratingEnabled) return open.nextSibling;
		return hydrateOutletFallback(outlet.children, open.nextSibling, locateEndAnchor(open), 0, parentComponent, parentSuspense, slotScopeIds);
	},
	attachSlotOutlet,
	setTransitionHooks(component, hooks) {
		if (isTransitionEnabled$1) ensureTransitionHooksRegistered();
		if (!isTransitionEnabled) return;
		const root = relayTransitionHooks(component.block, hooks);
		if (root) root.$rendered = void 0;
	},
	getTransitionElement: getInteropTransitionElement,
	setSlotRef: setVaporSlotRef,
	forEachGroupChild(vnode, cb) {
		if (!isTransitionEnabled$1) return;
		if (vnode.component) {
			let component = vnode.component;
			while (component) {
				if (isVaporComponent(component)) {
					const el = getRootElement(component);
					if (el) cb(el, vnode);
					return;
				}
				component = component.subTree.component;
			}
			return;
		}
		ensureTransitionHooksRegistered();
		const handOver = (el) => {
			if (el && el.nodeType === 1) cb(el);
		};
		const children = applyGroupHooks(vnode, vnode.vb);
		for (let i = 0; i < children.length; i++) {
			const child = children[i];
			if (isInteropFragment(child) && child.vnode && child.vnode.type === Fragment) {
				const rows = child.vnode.children;
				applyGroupRowHooks(rows, vnode.vs.group);
				for (let j = 0; j < rows.length; j++) handOver(rows[j].el);
			} else if (isValidTransitionBlock(child) && child.$transition) handOver(getTransitionElement(child));
		}
	},
	hasTransitionChild(vnode) {
		return isTransitionEnabled && !!(vnode.vb ? findTransitionBlock(vnode.vb) : findTransitionBlock(getVaporInstance(vnode).block, true));
	},
	enterDeferred(suspense, enters) {
		if (!isSuspenseEnabled) return;
		const targets = takeDeferredEnters(suspense);
		if (!targets) return;
		const container = suspense.hiddenContainer;
		for (const target of targets) if (target instanceof Element) {
			const transition = target.$transition;
			if (transition && !transition.persisted && target.parentNode !== container && container.contains(target)) {
				transition.beforeEnter(target);
				enters.push(() => transition.enter(target));
			}
		} else {
			const vnode = target.vnode;
			const el = vnode && vnode.el;
			if (el && container.contains(el)) collectDeferredEnters(vnode, enters, el.parentNode === container);
		}
	},
	activate(vnode, container, anchor, parentComponent, parentSuspense) {
		if (!isKeepAliveEnabled) return;
		const cached = parentComponent.ctx.getCachedComponent(vnode);
		vnode.el = cached.el;
		vnode.component = cached.component;
		vnode.anchor = cached.anchor;
		const instance = getVaporInstance(vnode);
		const vnodeHookState = ensureVNodeHookState(instance, vnode);
		const rootEl = getRootElement(instance);
		setVNodeEl(vnode, instance, rootEl);
		if (!!(process.env.NODE_ENV !== "production") && vnode.dirs && !rootEl) warnNonElementRootDirs();
		if (shouldUpdateComponent(cached, vnode)) updateInteropVNode(instance, vnodeHookState, vnode, cached);
		const endAnchor = vnode.anchor;
		const startAnchor = componentStartAnchors.get(instance);
		if (startAnchor) insert(startAnchor, container, anchor);
		insert(endAnchor, container, anchor);
		activate$1(instance, container, endAnchor, parentSuspense);
	},
	deactivate(vnode, container, parentSuspense) {
		if (!isKeepAliveEnabled) return;
		const instance = getVaporInstance(vnode);
		const endAnchor = vnode.anchor;
		const startAnchor = componentStartAnchors.get(instance);
		if (startAnchor) insert(startAnchor, container);
		insert(endAnchor, container);
		deactivate$1(instance, container, parentSuspense, endAnchor);
	}
};
const vaporSlotPropsProxyHandler = {
	getPrototypeOf: getSlotPropsProto,
	get(target, key) {
		return target.value[key];
	},
	has(target, key) {
		return key in target.value;
	},
	ownKeys(target) {
		return Reflect.ownKeys(target.value);
	},
	getOwnPropertyDescriptor(target, key) {
		if (hasOwn(target.value, key)) return {
			enumerable: true,
			configurable: true
		};
	}
};
function getVDOMSlot(target, key) {
	const slot = getSlot(target, key);
	if (!slot) return;
	if (slot.vdom) return slot.vdom;
	const wrapped = (props) => {
		const vnode = renderSlot({ [key]: wrapped }, key, props);
		if (vnode.type === Fragment) return vnode.children;
		const vs = vnode.vs;
		vs.props = vnode.props;
		vnode.props = vnode.key != null ? { key: vnode.key } : null;
		vs.attrs = EMPTY_OBJ;
		return [vnode];
	};
	wrapped[rawVaporSlotKey] = slot;
	wrapped._n = true;
	return slot.vdom = wrapped;
}
const vaporSlotsProxyHandler = {
	getPrototypeOf: getSlotPropsProto,
	get(target, key) {
		if (!isString(key) || isInternalSlotKey(key)) return target[key];
		return getVDOMSlot(target, key) || Object.prototype[key];
	},
	has(target, key) {
		return dynamicSlotsProxyHandlers.has(target, key);
	},
	ownKeys(target) {
		return dynamicSlotsProxyHandlers.ownKeys(target).filter((key) => !isInternalSlotKey(key));
	},
	getOwnPropertyDescriptor(target, key) {
		if (!isString(key) || isInternalSlotKey(key)) return;
		const slot = getVDOMSlot(target, key);
		if (slot) return {
			configurable: true,
			enumerable: true,
			value: slot
		};
	}
};
let vdomHydrateNode;
function resolveVNodeNodes(vnode, liveSlot) {
	const branch = vnode.suspense && vnode.suspense.activeBranch;
	if (branch) return resolveVNodeNodes(branch);
	if (vnode.component && isVaporComponent(vnode.component)) {
		const block = vnode.component.block;
		if (block) {
			const anchor = vnode.anchor;
			if (anchor) return [block, anchor];
			return block;
		}
	}
	if (vnode.type === VaporSlot && vnode.vb) {
		const { el, anchor, vb } = vnode;
		if (!anchor) return vb;
		return el && el !== anchor ? [
			el,
			vb,
			anchor
		] : [vb, anchor];
	}
	if (vnode.shapeFlag & 6) {
		const subTree = vnode.component && vnode.component.subTree;
		if (subTree) return resolveVNodeNodes(subTree);
	}
	const { type, el, anchor } = vnode;
	if (anchor && (type === Static || type === Fragment || vnode.shapeFlag & 64 && el && el !== anchor)) {
		const start = el && el !== anchor ? el : anchor;
		if (type === Fragment && start !== anchor && (liveSlot === void 0 ? hasVaporSlot(vnode) : liveSlot)) {
			const blocks = [start];
			const children = vnode.children;
			for (let i = 0; i < children.length; i++) blocks.push(resolveVNodeNodes(children[i]));
			blocks.push(anchor);
			return blocks;
		}
		const nodeRange = [];
		let n = start;
		while (n) {
			nodeRange.push(n);
			if (n === anchor) break;
			n = n.nextSibling;
		}
		return nodeRange;
	}
	return el;
}
function removeAttachedNodes(block, parent) {
	if (block instanceof Node) {
		if (block.parentNode === parent) remove(block, parent);
	} else if (isArray(block)) for (let i = 0; i < block.length; i++) removeAttachedNodes(block[i], parent);
}
let deferredRoots;
function forEachRemovalRoot(vnode, fn) {
	const { shapeFlag, component, suspense } = vnode;
	if (shapeFlag & 6 && component && !isVaporComponent(component)) forEachRemovalRoot(component.subTree, fn);
	else if (shapeFlag & 128) {
		if (suspense) {
			const { activeBranch, pendingBranch } = suspense;
			if (activeBranch) forEachRemovalRoot(activeBranch, fn);
			if (pendingBranch) forEachRemovalRoot(pendingBranch, fn);
		}
	} else {
		if (shapeFlag & 64 && shapeFlag & 16 && isTeleportDisabled(vnode.props)) {
			const children = vnode.children;
			for (let i = 0; i < children.length; i++) forEachRemovalRoot(children[i], fn);
		}
		fn(vnode);
	}
}
function unmountVNode(internals, vnode, parentComponent, parentSuspense, doRemove) {
	const prev = deferredRoots;
	if (!doRemove) {
		const roots = [];
		forEachRemovalRoot(vnode, (root) => roots.push(root));
		deferredRoots = roots;
	}
	try {
		internals.um(vnode, parentComponent, parentSuspense, doRemove);
	} finally {
		deferredRoots = prev;
	}
}
function removeUnmountedVNode(internals, vnode, parentNode, transition) {
	if (isTransitionEnabled && transition) setTransitionHooks(vnode, transition);
	forEachRemovalRoot(vnode, (root) => {
		const { shapeFlag } = root;
		if (root.type === VaporSlot || shapeFlag & 6) {
			if (root.vb || root.component) vaporInteropImpl.unmount(root, true, resolveUnmountSuspense(null));
		} else if (shapeFlag & 64) removeAttachedNodes([root.el, root.anchor], parentNode);
		else if (root.el) internals.r(root);
	});
}
function trackFragmentVNodeUpdates(frag, vnode, syncNodes) {
	const dirs = frag.vnode && frag.vnode.dirs;
	const vShow = dirs && dirs.find((binding) => binding.dir === interopVShow && binding.value.frag === frag);
	if (vShow && (!vnode.dirs || !vnode.dirs.includes(vShow))) vnode.dirs = vnode.dirs ? vnode.dirs.concat(vShow) : [vShow];
	vnode.ibu = () => {
		if (frag.bu) frag.bu.forEach((hook) => hook(frag.nodes));
	};
	vnode.iu = () => {
		syncNodes();
		if (frag.u) frag.u.forEach((hook) => hook(frag.nodes));
	};
}
const vShowMountPending = Symbol("vShowMountPending");
function isInteropVShowPending(el) {
	return !!(el[vShowMountPending] & 1);
}
const interopVShow = {
	name: "show",
	beforeMount(el, { value: { frag, apply } }, { shapeFlag, transition }) {
		if (shapeFlag & 1) {
			el[vShowMountPending] = 1;
			{
				const instance = frag.vnode.component;
				const suspense = instance ? instance.suspense : frag.getMountSuspense();
				if (suspense && suspense.pendingBranch) {
					const release = () => {
						el[vShowMountPending] &= -2;
					};
					release.flags = 8;
					queuePostRenderEffect(release, void 0, suspense);
				}
			}
		}
		frag.nodes = resolveVNodeNodes(frag.vnode);
		apply(el);
		if (shapeFlag & 1 && transition && transition.persisted && !el[vShowHidden]) {
			el[vShowMountPending] |= 2;
			transition.beforeEnter(el);
		}
	},
	mounted(el, _binding, { shapeFlag, transition }) {
		if (!(shapeFlag & 1)) return;
		const prepared = el[vShowMountPending] & 2;
		delete el[vShowMountPending];
		if (transition && transition.persisted && !el[vShowHidden]) {
			if (!prepared) transition.beforeEnter(el);
			transition.enter(el);
		}
	}
};
function setInteropVShow(frag, apply) {
	const vnode = frag.vnode;
	const dirs = vnode.dirs;
	const owner = dirs && dirs.find((binding) => binding.dir === interopVShow && binding.value.frag === frag);
	if (owner) {
		if (staleRootHooks.has(owner.value.apply)) owner.value.apply = apply;
		return;
	}
	const binding = {
		dir: interopVShow,
		instance: null,
		value: {
			frag,
			apply
		},
		oldValue: void 0,
		modifiers: EMPTY_OBJ
	};
	vnode.dirs = dirs ? dirs.concat(binding) : [binding];
	const instance = vnode.component;
	if (instance && !isVaporComponent(instance)) instance.subTree = cloneVShowRoot(instance.subTree, binding);
}
function hydrateInteropVShowDisplay(el, vnode) {
	let instance;
	while ((instance = vnode.component) && !isVaporComponent(instance)) {
		vnode = instance.subTree;
		if (!!(process.env.NODE_ENV !== "production") && vnode.patchFlag > 0 && vnode.patchFlag & 2048) vnode = filterSingleRoot(vnode.children) || vnode;
	}
	if (vnode.el === el) el[vShowOriginalDisplay] = resolveOriginalDisplay(el, vnode);
}
function cloneVShowRoot(vnode, binding) {
	const cloned = cloneVNode(vnode, null, false, true);
	if (!!(process.env.NODE_ENV !== "production") && vnode.patchFlag > 0 && vnode.patchFlag & 2048) {
		const children = vnode.children;
		const root = filterSingleRoot(children, false);
		if (root) {
			const child = cloneVShowRoot(root, binding);
			cloned.children = children.map((vnode) => vnode === root ? child : vnode);
			if (vnode.dynamicChildren) {
				cloned.dynamicChildren = vnode.dynamicChildren.map((vnode) => vnode === root ? child : vnode);
				cloned.dynamicChildren.hasOnce = vnode.dynamicChildren.hasOnce;
			}
			return cloned;
		}
	}
	cloned.dirs = cloned.dirs ? cloned.dirs.concat(binding) : [binding];
	const instance = cloned.component;
	if (instance) {
		if (isVaporComponent(instance)) ensureVNodeHookState(instance, cloned);
		else {
			instance.vnode = cloned;
			instance.subTree = cloneVShowRoot(instance.subTree, binding);
		}
	}
	return cloned;
}
function syncVNodeTransitionHooks() {
	const sync = () => {
		this.syncTransitionHooks = syncVNodeTransitionHooks;
		const hooks = this.$transition;
		if (hooks) setTransitionHooks(this.vnode, hooks);
	};
	if (isHydrating) {
		this.syncTransitionHooks = void 0;
		const { component } = this.vnode;
		queuePostRenderEffect(sync, void 0, component && component.suspense);
	} else sync();
}
function createVNodeFragment(vnode) {
	const frag = createInteropFragment(vnode);
	frag.$key = vnodeKeyOf(vnode);
	frag.syncTransitionHooks = syncVNodeTransitionHooks;
	let resolved = isHydrating;
	const syncNodes = () => {
		frag.nodes = resolveVNodeNodes(frag.vnode);
		resolved = true;
	};
	frag.isBlockValid = (componentAsValid) => componentAsValid && !!(frag.vnode.shapeFlag & 6) || (resolved ? isValidBlock(frag.nodes, componentAsValid) : true);
	trackFragmentVNodeUpdates(frag, vnode, syncNodes);
	return {
		frag,
		syncNodes
	};
}
/**
* Mount a vnode as a dynamic component branch (`<component :is="vnode">`
* in a vapor template). The KeepAlive lookup, fallthrough and hydration of
* the vnode live here so the dynamic component only sees a block.
*/
function mountDynamicVNode(internals, vnode, parentComponent, isSingleRoot, rawProps, once) {
	if (parentComponent) ensureSetupBoundary(parentComponent);
	const keepAliveCtx = isKeepAliveEnabled$1 ? getKeepAliveContext(parentComponent) : null;
	if (keepAliveCtx && !keepAliveCtx.inUncachedBranch && vnode.shapeFlag & 132) {
		const cached = keepAliveCtx.getCachedComponent(vnode.type, vnode.key);
		if (cached) {
			if (cached.patchVNode) cached.patchVNode(vnode);
			return cached;
		}
	}
	return mountVNode(internals, vnode, parentComponent, isSingleRoot, rawProps, once);
}
function mountVNode(internals, vnode, parentComponent, isSingleRoot, rawProps, once) {
	const owner = resolveFallthroughOwner(isSingleRoot);
	let getExtraProps;
	if (once && rawProps) {
		const frozen = collectInputs(rawProps, void 0);
		rawProps = owner ? { $: [() => frozen] } : void 0;
		if (!owner) getExtraProps = () => frozen;
	}
	if (owner) {
		if (rawProps) rawProps = withFallthroughSource(rawProps, owner);
		else getExtraProps = () => {
			const attrs = resolveFallthroughAttrs(owner);
			return attrs === EMPTY_OBJ ? void 0 : attrs;
		};
	}
	if (rawProps) {
		const props = rawProps;
		getExtraProps = () => collectProps(props);
	}
	let suspense = currentRenderContext.suspense || parentComponent && parentComponent.suspense;
	let baseVNode = vnode;
	const withExtraProps = (base) => {
		const cloned = cloneVNode(base, getExtraProps && getExtraProps(), true);
		if (cloned.key !== base.key) {
			var _base$key;
			cloned.key = base.key;
			cloned.props.key = (_base$key = base.key) !== null && _base$key !== void 0 ? _base$key : void 0;
		}
		cloned.ref = base.ref;
		return cloned;
	};
	const hasReactiveExtraProps = !!(getExtraProps && !(once && !owner));
	vnode = hasReactiveExtraProps ? cloneVNode(baseVNode) : withExtraProps(baseVNode);
	const { frag, syncNodes } = createVNodeFragment(vnode);
	if (vnode.shapeFlag & 1) frag.getMountSuspense = () => suspense;
	let isMounted = false;
	let mountedParentNode;
	let mountedAnchor = null;
	let namespace;
	let isUnmounted = false;
	let isDomPending = false;
	let isDeactivated = false;
	const unmount = (parentNode, transition) => {
		if (isUnmounted) {
			if (parentNode) {
				if (isDomPending) {
					isDomPending = false;
					removeUnmountedVNode(internals, vnode, parentNode, transition);
				} else removeAttachedNodes(resolveVNodeNodes(vnode), parentNode);
				if (vnode.anchor && vnode.anchor.parentNode === parentNode) remove(vnode.anchor, parentNode);
			}
			return;
		}
		if (isTransitionEnabled && transition) setTransitionHooks(vnode, transition);
		const parentSuspense = resolveUnmountSuspense(suspense);
		const keepAliveCtx = isKeepAliveEnabled$1 ? getKeepAliveContext(parentComponent) : null;
		if (keepAliveCtx && vnode.shapeFlag & 256 && keepAliveCtx.deactivateInterop(frag)) {
			isDeactivated = true;
			if (frag.inputScope) frag.inputScope.pause();
			const storageContainer = keepAliveCtx.getStorageContainer();
			if (vnode.type.__vapor) {
				const instance = getVaporInstance(vnode);
				const endAnchor = vnode.anchor;
				const startAnchor = componentStartAnchors.get(instance);
				if (startAnchor) insert(startAnchor, storageContainer);
				insert(endAnchor, storageContainer);
				deactivate$1(instance, storageContainer, parentSuspense, endAnchor);
			} else deactivate(vnode, storageContainer, internals, parentComponent, parentSuspense);
		} else {
			isUnmounted = true;
			if (frag.inputScope) frag.inputScope.stop();
			if (!isMounted) return;
			isDomPending = !parentNode;
			unmountVNode(internals, vnode, parentComponent, parentSuspense, !!parentNode);
		}
		if (vnode.anchor && parentNode && vnode.anchor.parentNode === parentNode) remove(vnode.anchor, parentNode);
	};
	const place = (parentNode, anchor, parentSuspense, transition, moveType = 2) => {
		if (isHydrating) return;
		if (parentSuspense !== void 0) suspense = parentSuspense;
		const operationSuspense = suspense;
		if (isKeepAliveEnabled$1 && isDeactivated) {
			isDeactivated = false;
			if (isTransitionEnabled && transition) setTransitionHooks(vnode, transition);
			if (frag.inputScope) frag.inputScope.resume();
			if (vnode.type.__vapor) {
				const instance = getVaporInstance(vnode);
				const endAnchor = vnode.anchor;
				const startAnchor = componentStartAnchors.get(instance);
				if (startAnchor) insert(startAnchor, parentNode, anchor);
				insert(endAnchor, parentNode, anchor);
				activate$1(instance, parentNode, endAnchor, operationSuspense);
			} else activate(vnode, parentNode, anchor, internals, parentComponent, operationSuspense, void 0, false);
			return;
		} else {
			const prev = currentInstance;
			simpleSetCurrentInstance(null);
			if (!isMounted) {
				if (isTransitionEnabled && transition) setTransitionHooks(vnode, transition);
				namespace = getContainerType(parentNode);
				internals.p(null, vnode, parentNode, anchor, parentComponent, operationSuspense, namespace, frag.ctx.slotScopeIds);
				isMounted = true;
			} else {
				if (isTransitionEnabled && transition && moveType !== 2) setTransitionHooks(vnode, transition);
				internals.m(vnode, parentNode, anchor, moveType, parentComponent, operationSuspense);
			}
			simpleSetCurrentInstance(prev);
			mountedParentNode = parentNode;
			mountedAnchor = anchor;
		}
		syncNodes();
		if (isMounted && frag.u) frag.u.forEach((hook) => hook(frag.nodes));
	};
	frag.insert = place;
	frag.move = (parentNode, anchor, moveType, _parentComponent, parentSuspense, transition) => place(parentNode, anchor, parentSuspense, transition, moveType);
	const update = () => {
		const next = withExtraProps(baseVNode);
		if (!mountedParentNode) {
			vnode = next;
			trackFragmentVNodeUpdates(frag, vnode, syncNodes);
			frag.vnode = vnode;
			frag.$key = vnodeKeyOf(vnode);
			return;
		}
		const previous = vnode;
		if (isTransitionEnabled && frag.$transition) setTransitionHooks(next, contentTransitionHooks(frag, previous, next));
		if (previous.vaporScopeIds) setVNodeVaporScopeIds(next, previous.vaporScopeIds);
		next.shapeFlag |= previous.shapeFlag & 768;
		vnode = next;
		trackFragmentVNodeUpdates(frag, vnode, syncNodes);
		frag.vnode = vnode;
		frag.$key = vnodeKeyOf(vnode);
		const prevInstance = currentInstance;
		simpleSetCurrentInstance(null);
		internals.p(previous, vnode, mountedParentNode, mountedAnchor, parentComponent, suspense, namespace, frag.ctx.slotScopeIds);
		simpleSetCurrentInstance(prevInstance);
		syncNodes();
	};
	let updateEffect;
	frag.patchVNode = (next) => {
		if (next.type !== baseVNode.type) return;
		baseVNode = next;
		const prevSub = setActiveSub();
		try {
			if (updateEffect && updateEffect.active) updateEffect.run();
			else update();
		} finally {
			setActiveSub(prevSub);
		}
	};
	if (hasReactiveExtraProps) {
		const inputScope = frag.inputScope = effectScope(true);
		try {
			inputScope.run(() => {
				if (inOnce) update();
				else {
					updateEffect = new RenderEffect(update);
					updateEffect.run();
				}
			});
		} catch (err) {
			inputScope.stop();
			throw err;
		}
		onScopeDispose(() => {
			if (!isMounted) inputScope.stop();
		}, true);
	}
	frag.remove = unmount;
	if (isHydrating) {
		locateHydrationNode();
		if (isSingleRootHere(isSingleRoot === true)) releaseSharedRange();
		hydrateVNode(vnode, parentComponent, frag.ctx.slotScopeIds, suspense);
		isMounted = true;
		const anchorNode = vnode.anchor || vnode.el;
		if (anchorNode && anchorNode.parentNode) {
			mountedParentNode = anchorNode.parentNode;
			namespace = getContainerType(mountedParentNode);
		}
		syncNodes();
	}
	return frag;
}
function contentTransitionHooks(frag, previous, next) {
	const hooks = frag.$transition;
	if (!hooks.state || previous.type !== Fragment) return hooks;
	const type = getInteropTransitionType(previous);
	const nextType = getInteropTransitionType(next);
	if (type !== nextType) {
		if (frag.$ttype === type) frag.$ttype = nextType;
		frag.vnode = next;
		const fresh = resolveTransitionHooks$1(frag, hooks.state.props || hooks.props, hooks.state, hooks.instance, isVaporTransitionHooks(hooks));
		fresh.delayedLeave = hooks.delayedLeave;
		return frag.$transition = fresh;
	}
	return hooks;
}
/**
* Mount vdom component in vapor
*/
function createVDOMComponent(internals, component, parentComponent, rawProps, rawSlots, once, inputScope) {
	let suspense = currentRenderContext.suspense || parentComponent && parentComponent.suspense;
	const useBridge = !!(component.__isTeleport || component.__isSuspense);
	const comp = useBridge ? ensureRendererBridge(component) : component;
	let propsInstance;
	let rawValues = EMPTY_OBJ;
	let rawRef;
	let refEffect;
	let refOp;
	let shouldRefreshRef = false;
	let refreshRefJob;
	let pendingSetRef;
	let isMounted = false;
	let isUnmounted = false;
	let isDeactivated = false;
	let cells;
	const isolated = rawSlots && isolateSlotSources(rawSlots);
	if (isolated) {
		rawSlots = isolated[0];
		cells = isolated[1];
	}
	let hasDynamicProps = !once && (!!cells || hasDynamicPropsSource(rawProps || EMPTY_OBJ));
	if (hasDynamicProps) inputScope || (inputScope = effectScope(true));
	const prevInstance = setCurrentInstance(parentComponent, inputScope);
	let vnode;
	try {
		if (!hasDynamicProps) {
			rawValues = collectInputs(rawProps || EMPTY_OBJ, cells);
			if (cells) deliverInputs(void 0, void 0, cells);
		} else {
			const effect = new RenderEffect(() => {
				const prevInner = setCurrentInstance(parentComponent, inputScope);
				try {
					rawValues = collectProps(rawProps || EMPTY_OBJ, rawValues.style);
					if (cells) collectSlotSources(cells);
				} finally {
					restoreCurrentInstance(prevInner);
				}
				if (effect.active && (propsInstance || cells)) {
					const changed = deliverInputs(propsInstance, rawValues, cells);
					if (changed && rawRef) {
						shouldRefreshRef = true;
						queuePostFlushCb(refreshRefJob || (refreshRefJob = () => {
							if (shouldRefreshRef) {
								shouldRefreshRef = false;
								if (rawRef) trackSetRef(rawRef, suspense, vnode);
							}
						}), -1);
					}
					if (changed && propsInstance && component.__asyncLoader && vnode.component.isMounted) vnode.component.update();
				}
			}, true);
			effect.run();
			if (!effect.deps) {
				effect.stop();
				hasDynamicProps = false;
			}
		}
		vnode = createVNode(comp, rawValues);
		vnode.ref = isAsyncWrapper(vnode) ? [] : null;
	} catch (error) {
		if (inputScope) inputScope.stop();
		throw error;
	} finally {
		restoreCurrentInstance(prevInstance);
	}
	const { frag, syncNodes } = createVNodeFragment(vnode);
	frag.inputScope = inputScope;
	onScopeDispose(() => {
		if (!isMounted && inputScope) inputScope.stop();
	}, true);
	const keepAliveCtx = isKeepAliveEnabled$1 ? getKeepAliveContext(parentComponent) : null;
	if (keepAliveCtx && component.__asyncLoader) component.__asyncLoader().then(() => {
		if (!isUnmounted) keepAliveCtx.cacheBlock(frag);
	}).catch(NOOP);
	vnode.vi = (instance) => {
		const prev = currentInstance;
		simpleSetCurrentInstance(parentComponent);
		const wrapper = propsInstance = new VaporComponentInstance(useBridge ? comp : {
			props: instance.propsOptions[0],
			__propsOptions: instance.propsOptions
		}, void 0, void 0, parentComponent ? parentComponent.appContext : void 0);
		simpleSetCurrentInstance(prev);
		wrapper.interopVNode = vnode;
		if (!hasDynamicProps) wrapper.vf &= -2;
		instance.scope.run(() => {
			onScopeDispose(() => {
				if (inputScope) inputScope.stop();
				wrapper.scope.stop();
			});
		});
		try {
			deliverInputs(wrapper, rawValues);
		} catch (error) {
			if (inputScope) inputScope.stop();
			wrapper.scope.stop();
			throw error;
		}
		const attrs = createInternalObject();
		const isFilteredAttr = (key) => typeof key === "string" && (isReservedProp(key) || isEmitListener(instance.emitsOptions, key));
		instance.attrs = new Proxy(attrs, {
			get(_, key) {
				if (isFilteredAttr(key)) return;
				return wrapper.attrs[key];
			},
			has(_, key) {
				return !isFilteredAttr(key) && key in wrapper.attrs;
			},
			ownKeys() {
				return Reflect.ownKeys(wrapper.attrs).filter((key) => !isFilteredAttr(key));
			},
			getOwnPropertyDescriptor(_, key) {
				if (!isFilteredAttr(key) && key in wrapper.attrs) return {
					enumerable: true,
					configurable: true
				};
			}
		});
		instance.props = vnode.shapeFlag & 2 && !comp.props ? instance.attrs : /* @__PURE__ */ shallowReactive(wrapper.props);
		instance.slots = rawSlots ? new Proxy(rawSlots, vaporSlotsProxyHandler) : createInternalObject();
		if (component.__asyncLoader && rawSlots) {
			vnode.children = instance.slots;
			vnode.shapeFlag |= 32;
		}
	};
	let isDomRemoved = false;
	let isDomPending = false;
	const removeDom = (parentNode) => {
		if (!parentNode || isDomRemoved) return;
		removeAttachedNodes(resolveVNodeNodes(vnode), parentNode);
		isDomRemoved = true;
	};
	const unmount = (parentNode, transition) => {
		shouldRefreshRef = false;
		pendingSetRef = void 0;
		if (isUnmounted) {
			if (isDomPending && parentNode) {
				isDomPending = false;
				removeUnmountedVNode(internals, vnode, parentNode, transition);
			}
			if (!transition) removeDom(parentNode);
			return;
		}
		if (isTransitionEnabled && transition) setTransitionHooks(vnode, transition);
		const parentSuspense = resolveUnmountSuspense(suspense);
		if (isKeepAliveEnabled$1 && keepAliveCtx && vnode.shapeFlag & 256 && keepAliveCtx.deactivateInterop(frag)) {
			if (rawRef) setRef(rawRef, null, null, vnode, true);
			if (frag.inputScope) frag.inputScope.pause();
			isDeactivated = true;
			pendingSetRef = () => setRef$2(null, null, false, void 0, true);
			deactivate(vnode, keepAliveCtx.getStorageContainer(), internals, parentComponent, parentSuspense);
			return;
		}
		isUnmounted = true;
		if (inputScope) inputScope.stop();
		if (refEffect) refEffect.stop();
		if (!isMounted) return;
		isMounted = false;
		isDomPending = !parentNode;
		unmountVNode(internals, vnode, parentComponent, parentSuspense, !!parentNode);
		if (!transition) removeDom(parentNode);
	};
	frag.hydrate = () => {
		if (!isHydrating) return;
		withSlotBoundary(null, () => hydrateVNode(vnode, parentComponent, frag.ctx.slotScopeIds, suspense));
		isMounted = true;
		syncNodes();
	};
	vnode.scopeId = getCurrentScopeId() || null;
	vnode.slotScopeIds = currentRenderContext.slotScopeIds;
	const place = (parentNode, anchor, parentSuspense, transition, moveType = 2) => {
		if (isHydrating) return;
		if (parentSuspense !== void 0) suspense = parentSuspense;
		const operationSuspense = suspense;
		if (isKeepAliveEnabled$1 && isDeactivated) {
			isDeactivated = false;
			if (frag.inputScope) frag.inputScope.resume();
			if (isTransitionEnabled && transition) setTransitionHooks(vnode, transition);
			withSlotBoundary(null, () => activate(vnode, parentNode, anchor, internals, parentComponent, operationSuspense, void 0, false));
			const setRef = pendingSetRef;
			if (setRef) {
				pendingSetRef = void 0;
				setRef();
			}
		} else {
			const prev = currentInstance;
			simpleSetCurrentInstance(null);
			if (!isMounted) {
				if (isTransitionEnabled && transition) {
					if (isVaporTransitionHooks(transition)) {
						const pendingLeave = claimPendingLeave(transition.state);
						if (pendingLeave) transition.delayedLeave = pendingLeave;
					}
					setTransitionHooks(vnode, transition);
				}
				withSlotBoundary(null, () => internals.mt(vnode, parentNode, anchor, parentComponent, operationSuspense, getContainerType(parentNode), false));
				if (rawRef) trackSetRef(null, operationSuspense, vnode);
				isMounted = true;
			} else {
				if (isTransitionEnabled && transition && moveType !== 2) setTransitionHooks(vnode, transition);
				internals.m(vnode, parentNode, anchor, moveType, parentComponent, operationSuspense);
			}
			simpleSetCurrentInstance(prev);
		}
		syncNodes();
		if (isMounted && frag.u) frag.u.forEach((hook) => hook(frag.nodes));
	};
	frag.insert = place;
	frag.move = (parentNode, anchor, moveType, _parentComponent, parentSuspense, transition) => place(parentNode, anchor, parentSuspense, transition, moveType);
	frag.remove = unmount;
	const runRef = () => {
		const effect = refEffect;
		const op = refOp;
		refOp = void 0;
		const prevScope = setCurrentScope(effect.subs ? effect.subs.sub : void 0);
		try {
			if (op) op();
			else if (rawRef && !shouldRefreshRef && !isDeactivated) setRef(rawRef, rawRef, suspense, component.__asyncResolved && vnode.component.subTree.component ? vnode.component.subTree : vnode);
		} finally {
			setCurrentScope(prevScope);
		}
	};
	const trackSetRef = (oldRef, s, target) => {
		if (refEffect) {
			refOp = () => setRef(rawRef, oldRef, s, target);
			refEffect.run();
		} else setRef(rawRef, oldRef, s, target);
	};
	const setRef$2 = frag.setRef = (instance, ref, refFor, refKey, unset) => {
		const scope = getCurrentScope();
		if (!isFunction(ref)) {
			if (refEffect) refEffect.stop();
		} else if (!once && !(refEffect && refEffect.active && (refEffect.subs && refEffect.subs.sub) === scope)) {
			if (refEffect) refEffect.stop();
			refEffect = new RenderEffect(runRef, true);
		}
		if (isKeepAliveEnabled$1 && isDeactivated) {
			pendingSetRef = () => {
				const prevScope = setCurrentScope(scope);
				try {
					setRef$2(instance, ref, refFor, refKey, true);
				} finally {
					setCurrentScope(prevScope);
				}
			};
			return;
		}
		const oldRawRef = rawRef;
		rawRef = normalizeRef({
			ref,
			ref_for: refFor,
			ref_key: refKey
		}, instance);
		const refs = vnode.ref;
		vnode.ref = isArray(refs) ? (rawRef ? [rawRef] : []).concat(refs.filter((r) => r !== oldRawRef)) : rawRef;
		if (isMounted) {
			let target = vnode;
			if ((component.__asyncResolved || oldRawRef === void 0 && isAsyncWrapper(vnode) && !(vnode.shapeFlag & 512)) && vnode.component.subTree.component) {
				target = vnode.component.subTree;
				target.ref = vnode.ref;
			} else if (unset && isArray(refs)) {
				const sub = vnode.component.subTree;
				if (sub.component && sub.ref === refs) (target = sub).ref = vnode.ref;
			}
			if (rawRef) trackSetRef(oldRawRef || null, suspense, target);
			else if (oldRawRef && !(unset && !isArray(oldRawRef) && isFunction(oldRawRef.r))) setRef(oldRawRef, null, null, target, true);
		}
	};
	return frag;
}
const rendererBridgeCache = /* @__PURE__ */ new WeakMap();
function ensureRendererBridge(component) {
	let bridge = rendererBridgeCache.get(component);
	if (!bridge) rendererBridgeCache.set(component, bridge = (props, { slots }) => createVNode(component, props, slots));
	return bridge;
}
function isValidVNodeChild(vnode) {
	if (vnode.type === Comment$1) return false;
	if (vnode.type === Fragment) {
		const children = vnode.children;
		for (let i = 0; i < children.length; i++) {
			const child = children[i];
			if (!isVNode(child) || isValidVNodeChild(child)) return true;
		}
		return false;
	}
	return !vnode.vs || !vnode.vb || isValidSlot(vnode.vb);
}
function isValidSlotContent(vnode) {
	return vnode.type !== Fragment || isValidVNodeChild(vnode);
}
function trackSlotVNodeUpdatesWithRefresh(vnode, refresh, beforeUpdate) {
	if (vnode.shapeFlag & 6) {
		vnode.ibu = beforeUpdate;
		vnode.iu = refresh;
	} else if (vnode.type === Fragment && isArray(vnode.children)) {
		const children = vnode.children;
		for (let i = 0; i < children.length; i++) {
			const child = children[i];
			if (isVNode(child)) trackSlotVNodeUpdatesWithRefresh(child, refresh, beforeUpdate);
		}
	}
}
/**
* Exposes `$transition` through the outlet fragment so BaseTransition state
* stays on the fragment; hooks inherited from VDOM BaseTransition are
* filtered out on read because they belong to its own state machine.
* Enumerable + configurable to match an object-literal accessor pair.
*/
function installInteropTransitionAccessor(state, frag) {
	Object.defineProperty(state, "$transition", {
		enumerable: true,
		configurable: true,
		get() {
			const transition = frag.$transition;
			return transition && (isVaporTransitionHooks(transition) || transition.g) ? transition : void 0;
		},
		set(transition) {
			frag.$transition = transition;
		}
	});
}
/**
* Mount vdom slot in vapor.
*
* The outlet's mutable state lives in locals and its units in inner
* functions — deliberately not class members: member names are string
* properties the minifier cannot mangle, and a class method's body survives
* DCE even when every call site is dead (locals and inner functions mangle
* and tree-shake fully). The flow splits along its natural axes:
* - `renderContent` — reactive content resolution and the CSR apply paths
* - `applyVNodeContent` / `resumeOutIn` — BaseTransition mode arbitration
*   (out-in / in-out) between slot content and the fallback chain
* - `hydrateContent` — the one-shot SSR range claimer
* - fallback plumbing through slotFragment's SlotResolutionState protocol
*/
function renderVDOMSlot(internals, slotsRef, name, props, parentComponent, options = EMPTY_OBJ) {
	const { fallback, flags = 0, adoptAnchor, insertionParent } = options;
	const once = isSlotOutletEnabled && !!(flags & 2);
	const textMode = !!(flags & 256);
	const forwarded = isForwardedSlot(flags);
	let suspense = currentRenderContext.suspense || parentComponent.suspense;
	const mountParent = currentInstance || parentComponent;
	ensureSetupBoundary(mountParent);
	const flattened = isTransitionEnabled && isTransitionChildRoot(insertionParent);
	const frag = createInteropFragment(null, flattened ? 1152 : 128, insertionParent);
	const attrsOwner = flattened ? resolveFallthroughOwner(void 0, insertionParent) : void 0;
	let rootAttrs = EMPTY_OBJ;
	const slotBoundary = frag.ctx.slotBoundary;
	let contentNodes = EMPTY_BLOCK;
	let contentValid = false;
	let contentResolved = isHydrating;
	const scope = effectScope();
	const localFallback = fallback && flattened ? () => {
		const block = fallback();
		applyRootScopeIds(block, frag.rootScopeIds);
		return block;
	} : fallback;
	let rendered = null;
	let isMounted = false;
	let currentParentNode = null;
	let slotNamespace;
	let currentAnchor = null;
	let isDomPending = false;
	let isPatching = false;
	let inOutLeave;
	let heldContent;
	let pendingOutIn;
	let contentLeave;
	let contentLeaveState;
	const endContentLeave = (own) => {
		if (contentLeave !== own) return;
		const state = contentLeaveState;
		contentLeave = contentLeaveState = void 0;
		const hooks = slotResolutionState.$transition;
		if (hooks && hooks.state.awaitLeave === awaitLeavingRoot) hooks.state.awaitLeave = void 0;
		if (state) state.isLeaving = false;
		invokeArrayFns(own);
	};
	const awaitLeavingRoot = (cb) => {
		if (!isTransitionEnabled || !contentLeave) return false;
		const hooks = slotResolutionState.$transition;
		if (hooks && hooks.instance.vapor) (contentLeaveState = hooks.state).isLeaving = true;
		contentLeave.push(cb);
		return true;
	};
	let isContentUpdateRecheck = false;
	let wasExposedValid;
	let liveVNode = null;
	const isContentValid = () => liveVNode && rendered === liveVNode ? isValidVNodeChild(liveVNode) : contentValid;
	frag.isBlockValid = (componentAsValid) => {
		if (!contentResolved) return true;
		return slotResolutionState.activeFallback ? isValidBlock(slotResolutionState.activeFallback, componentAsValid) : isContentValid();
	};
	const boundary = createSlotBoundary(frag, () => markSlotResolutionDirty(slotResolutionState));
	const contentBoundary = forwarded || fallback ? boundary : null;
	const contentCtx = deriveSlotBoundary(frag.ctx, contentBoundary);
	frag.getContent = () => contentNodes;
	const slotResolutionState = {
		boundary,
		ownerScope: scope,
		fallback: localFallback,
		activeFallback: null,
		getContent: frag.getContent,
		getParentNode: () => currentParentNode,
		getAnchor: () => currentAnchor,
		isContentValid,
		syncNodes: () => {
			frag.nodes = resolveExposedSlotNodes(slotResolutionState);
		},
		fallthrough: attrsOwner,
		awaitLeavingRoot: isTransitionEnabled ? awaitLeavingRoot : void 0,
		notifyParent: slotBoundary && (() => {
			if (!isContentUpdateRecheck) slotBoundary.markDirty();
		})
	};
	if (isTransitionEnabled) installInteropTransitionAccessor(slotResolutionState, frag);
	frag.slotState = slotResolutionState;
	const place = (parentNode, anchor, parentSuspense, moveType) => {
		if (isHydrating) return;
		if (parentSuspense !== void 0) suspense = parentSuspense;
		if (localFallback && !frag.anchor) {
			frag.anchor = resolveFragmentAnchor(adoptAnchor, void 0);
			if (frag.anchor !== adoptAnchor) parentNode.insertBefore(frag.anchor, anchor);
			anchor = frag.anchor;
		}
		currentParentNode = parentNode;
		currentAnchor = anchor;
		if (!isMounted) {
			slotNamespace = getContainerType(parentNode);
			scope.run(render);
			isMounted = true;
		} else {
			if (rendered && (moveType !== void 0 || rendered !== liveVNode)) {
				internals.m(rendered, parentNode, anchor, moveType === void 0 ? 2 : moveType, mountParent, suspense);
				insertActiveSlotFallback(slotResolutionState, moveType, parentNode, anchor);
			} else placeSlotContent(slotResolutionState, parentNode, anchor, suspense, moveType);
			if (isTransitionEnabled && heldContent) {
				const held = heldContent;
				heldContent = void 0;
				inContentContext(() => applyVNodeContent(held, true));
			}
		}
		notifyUpdated();
	};
	frag.insert = (parentNode, anchor, parentSuspense) => place(parentNode, anchor, parentSuspense);
	frag.move = (parentNode, anchor, moveType, _parentComponent, parentSuspense) => place(parentNode, anchor, parentSuspense, moveType);
	frag.remove = (parentNode, transitionHooks) => {
		if (parentNode) currentParentNode = parentNode;
		scope.stop();
		const wasDisposed = slotResolutionState.disposed;
		slotResolutionState.disposed = true;
		if (isTransitionEnabled) pendingOutIn = void 0;
		if (!parentNode) {
			if (wasDisposed) return;
			isDomPending = true;
			if (rendered) removeRenderedContent(rendered, false);
			const { fallbackScope, activeFallback } = slotResolutionState;
			if (fallbackScope) fallbackScope.stop();
			if (activeFallback) unmountVDOM(activeFallback);
			return;
		}
		if (rendered) {
			if (isTransitionEnabled && transitionHooks && "leave" in transitionHooks) {
				const branch = rendered.type === Fragment ? getRawTransitionChild(rendered) : rendered;
				if (branch) setTransitionHooks(branch, transitionHooks);
			}
			if (isDomPending) removeUnmountedVNode(internals, rendered, parentNode);
			else removeRenderedContent(rendered);
		}
		isDomPending = false;
		disposeSlotResolution(slotResolutionState, parentNode);
	};
	frag.hydrate = () => {
		if (!isHydrating) return;
		const open = currentHydrationNode;
		if (open && isRangeEnd(open)) {
			runWithoutHydration(() => place(open.parentNode, open, void 0));
			return;
		}
		if (open && isComment(open, "[!")) {
			const close = frag.anchor = claimAnchor(locateEndAnchor(open));
			hydrateSlotFallbackRange({
				first: open.nextSibling,
				close,
				boundary
			}, () => place(close.parentNode, close, void 0));
			if (slotResolutionState.activeFallback) setVNode(null);
			advanceHydrationNode(close);
			return;
		}
		scope.run(render);
		if (!currentParentNode) {
			currentAnchor = locateSlotEndAnchor() || currentHydrationNode;
			currentParentNode = currentAnchor ? /* @__PURE__ */ parentNode(currentAnchor) : currentHydrationParent;
		}
		slotNamespace = getContainerType(currentParentNode);
		if (contentValid && localFallback && !frag.anchor) {
			const outletAnchor = claimUntrackedAnchor(/* @__PURE__ */ createTextNode());
			insertUntrackedAnchor(currentParentNode, currentAnchor, outletAnchor);
			frag.anchor = currentAnchor = outletAnchor;
		}
		isMounted = true;
	};
	return frag;
	function notifyUpdated() {
		if (isMounted) {
			if (slotBoundary && isValidSlot(frag) !== wasExposedValid) slotBoundary.markDirty();
			if (frag.u) frag.u.forEach((hook) => hook(frag.nodes));
		}
		syncInteropRoot(parentComponent);
	}
	function notifyBeforeUpdate() {
		if (isMounted) {
			if (slotBoundary) wasExposedValid = isValidSlot(frag);
			if (frag.bu) frag.bu.forEach((hook) => hook(frag.nodes));
		}
	}
	function recheckAfterContentUpdate() {
		isContentUpdateRecheck = true;
		try {
			recheckSlotResolution(slotResolutionState);
		} finally {
			isContentUpdateRecheck = false;
		}
	}
	function finishContentUpdate() {
		recheckAfterContentUpdate();
		notifyUpdated();
	}
	function patchSlotVNode(previous, next, slotScopeIds, valid, hydrated) {
		if (hydrated && next.suspense) {
			const vnode = next.suspense.vnode;
			next.ssContent = vnode.ssContent;
			next.ssFallback = vnode.ssFallback;
		}
		setVNode(next);
		const refreshSlotVNode = () => {
			const prevValid = contentValid;
			const prevOutput = frag.nodes;
			setRendered(next);
			recheckAfterContentUpdate();
			if (contentValid !== prevValid || !isSameResolvedOutput(prevOutput, frag.nodes)) notifyUpdated();
		};
		trackSlotVNodeUpdatesWithRefresh(next, refreshSlotVNode, notifyBeforeUpdate);
		if (frag.rootScopeIds) setVNodeVaporScopeIds(next, frag.rootScopeIds);
		const scopeIds = concatInteropScopeIds(frag.ctx.slotScopeIds, slotScopeIds);
		const instance = next.component;
		if (hydrated && previous && next.el === previous.el && rootAttrs === EMPTY_OBJ && next.dirs === previous.dirs && (next.shapeFlag & 1 || instance && !isVaporComponent(instance))) {
			if (instance) {
				next.slotScopeIds = scopeIds;
				instance.vnode = next;
			}
		} else {
			const prev = currentInstance;
			simpleSetCurrentInstance(null);
			internals.p(previous, next, currentParentNode, currentAnchor, mountParent, suspense, slotNamespace, scopeIds, hydrated);
			simpleSetCurrentInstance(prev);
		}
		if (isTransitionEnabled && inOutLeave) {
			const leaving = inOutLeave;
			inOutLeave = void 0;
			if (leaving.delayedLeave) queuePendingLeave(slotResolutionState.$transition.state, () => leaving.delayedLeave && leaving.delayedLeave());
		}
		setRendered(next, valid);
		finishContentUpdate();
	}
	function removeRenderedContent(vnode, doRemove = true) {
		unmountVNode(internals, vnode, mountParent, resolveUnmountSuspense(suspense), doRemove);
	}
	function resumeOutIn() {
		const resume = () => {
			const pending = pendingOutIn;
			pendingOutIn = void 0;
			if (!pending || slotResolutionState.disposed || !currentParentNode) return;
			const pendingContent = pending.content;
			const nextVNode = prepareInteropSlotTransition(frag, pendingContent, void 0, NOOP, inheritRoot) || pendingContent;
			inContentContext(() => patchSlotVNode(pending.placeholder, nextVNode, pendingContent.slotScopeIds, isValidSlotContent(pendingContent)));
		};
		if (isPatching) {
			resume.i = parentComponent;
			queueJob(resume);
		} else resume();
	}
	function render() {
		const prev = currentInstance;
		simpleSetCurrentInstance(frag.renderInstance);
		try {
			once ? renderContent() : renderEffect(renderContent);
		} finally {
			simpleSetCurrentInstance(prev);
		}
	}
	function inContentContext(fn) {
		isPatching = true;
		try {
			withRenderContext(contentCtx, fn);
		} finally {
			isPatching = false;
		}
	}
	function inheritRoot(child) {
		const attrs = rootAttrs === EMPTY_OBJ ? null : rootAttrs;
		const owner = frag.rootDirs;
		let dirs = owner && owner.vnode.dirs;
		const prev = rendered;
		if (owner && owner.el && isVNode(prev) && prev.el === owner.el) {
			if (prev.type === child.type && prev.key === child.key) dirs = null;
			else unmountInteropDirsRoot(parentComponent, owner);
		}
		if (!attrs && !dirs) return child;
		if (child.shapeFlag & 7) {
			child = cloneVNode(child, attrs);
			if (dirs) child.dirs = child.dirs ? child.dirs.concat(dirs) : dirs;
		} else if (!!(process.env.NODE_ENV !== "production") && child.type !== Comment$1) {
			if (attrs) warnExtraneousAttributes(attrs);
			if (dirs) warnNonElementRootDirs();
		}
		return child;
	}
	function renderContent() {
		notifyBeforeUpdate();
		if (isTransitionEnabled && attrsOwner) rootAttrs = resolveFallthroughAttrs(attrsOwner);
		inContentContext(() => {
			const render = () => {
				const slotName = isFunction(name) ? String(name()) : name;
				if (slotResolutionState.activeFallback && frag.slotName !== slotName) slotResolutionState.fallbackDirty = true;
				frag.slotName = slotName;
				return renderSlot(slotsRef.value, slotName, props);
			};
			const slotContent = once ? withOnce(render) : render();
			if (textMode) {
				if (isVNode(slotContent)) normalizeUniTextVNode(slotContent);
				else if (slotContent) normalizeUniTextBlock(slotContent);
			}
			const slotContentValid = isValidSlotContent(slotContent);
			if (isHydrating) hydrateContent(slotContent, slotContentValid);
			else if (isTransitionEnabled && pendingOutIn) pendingOutIn.content = slotContent;
			else applyVNodeContent(slotContent, slotContentValid);
		});
	}
	function applyVNodeContent(slotContent, slotContentValid, hydrated) {
		if (!isTransitionEnabled) {
			patchSlotVNode(rendered, slotContent, slotContent.slotScopeIds, slotContentValid, hydrated);
			return;
		}
		const rawTransition = slotResolutionState.$transition;
		const transition = rawTransition && !rawTransition.g ? rawTransition : void 0;
		if ((isHydratingEnabled$1 || isHydratingEnabled) && transition && !slotResolutionState.activeFallback && isVNode(rendered) && rendered.type === Fragment) {
			const wrapper = rendered;
			const branch = resolveTransitionChild([wrapper]);
			if (branch) {
				currentAnchor = frag.anchor || (frag.anchor = claimAnchor(wrapper.anchor));
				let node = wrapper.el;
				while (node !== branch.el) {
					const next = node.nextSibling;
					currentParentNode.removeChild(node);
					node = next;
				}
				node = internals.n(branch);
				const end = wrapper.anchor.nextSibling;
				while (node !== end) {
					const next = node.nextSibling;
					if (node !== currentAnchor) currentParentNode.removeChild(node);
					node = next;
				}
			} else removeRenderedContent(wrapper);
			setVNode(branch || null);
			setRendered(branch || null, contentValid);
		}
		if (slotBoundary && slotContentValid && (heldContent || !contentValid) && slotBoundary.isHolding()) {
			heldContent = slotContent;
			if (!contentValid) {
				contentValid = true;
				finishContentUpdate();
			}
			return;
		}
		heldContent = void 0;
		const transitionProps = transition && (transition.state.props || transition.props);
		const mode = transitionProps && transitionProps.mode;
		let delayedLeaveSource;
		let prevVNode = rendered;
		if (slotResolutionState.activeFallback && slotContentValid && (transition || isTransitionEnabled && frag.$transition)) {
			if (slotResolutionState.held === "entering" && contentLeave) {
				clearSlotFallback(slotResolutionState);
				pendingOutIn = {
					content: slotContent,
					placeholder: prevVNode
				};
				contentValid = true;
				contentLeave.push(resumeOutIn);
				finishContentUpdate();
				return;
			}
			if (!transition) clearSlotFallback(slotResolutionState);
			else if (mode === "out-in") {
				pendingOutIn = {
					content: slotContent,
					placeholder: prevVNode
				};
				if (leaveSlotFallback(slotResolutionState, transition, resumeOutIn)) return;
				pendingOutIn = void 0;
			} else if (mode === "in-out") leaveSlotFallback(slotResolutionState, transition, NOOP, true);
			else leaveSlotFallback(slotResolutionState, transition, NOOP);
			if (prevVNode) {
				removeRenderedContent(prevVNode);
				prevVNode = null;
			}
		}
		if (slotContentValid && transition && mode === "in-out" && !(prevVNode && isValidVNodeChild(prevVNode))) {
			const pendingLeave = claimPendingLeave(transition.state);
			if (pendingLeave) delayedLeaveSource = { delayedLeave: pendingLeave };
		}
		let leaving = false;
		if (prevVNode && !slotContentValid && transition && isContentValid() && (localFallback || slotBoundary)) {
			if (mode === "out-in") {
				const own = [];
				if (prepareTransitionLeave(prevVNode, void 0, transitionProps, transition.state, transition.instance, () => endContentLeave(own))) {
					contentLeave = own;
					transition.state.awaitLeave = awaitLeavingRoot;
					leaving = true;
				}
			} else if (mode === "in-out") {
				prepareTransitionLeave(prevVNode, inOutLeave = {}, transitionProps, transition.state, transition.instance, NOOP);
				leaving = true;
			}
		}
		const transitionChild = isTransitionEnabled ? prepareInteropSlotTransition(frag, slotContent, leaving ? void 0 : prevVNode || void 0, resumeOutIn, inheritRoot, delayedLeaveSource) : void 0;
		const nextVNode = transitionChild || slotContent;
		if (prevVNode && transitionChild && transition && transition.state.isLeaving) {
			pendingOutIn = {
				content: slotContent,
				placeholder: nextVNode
			};
			setVNode(nextVNode);
			rendered = nextVNode;
			internals.p(prevVNode, nextVNode, currentParentNode, currentAnchor, mountParent, suspense, slotNamespace, null);
			if (contentLeaveState) contentLeave.push(resumeOutIn);
			return;
		}
		patchSlotVNode(prevVNode, nextVNode, slotContent.slotScopeIds, slotContentValid, hydrated);
	}
	function setVNode(vnode) {
		frag.vnode = vnode;
		const child = vnode && getRawTransitionChild(vnode);
		frag.$key = child ? vnodeKeyOf(child) : void 0;
	}
	/** Commit rendered output, deriving the content nodes and validity. */
	function setRendered(renderedContent, knownValid) {
		const prevRendered = rendered;
		rendered = renderedContent;
		if (renderedContent) {
			if (renderedContent !== prevRendered) liveVNode = hasVaporSlot(renderedContent) ? renderedContent : null;
			contentNodes = resolveVNodeNodes(renderedContent, renderedContent === liveVNode);
			contentValid = knownValid === void 0 ? isValidVNodeChild(renderedContent) : knownValid;
		} else {
			liveVNode = null;
			contentNodes = EMPTY_BLOCK;
			contentValid = false;
		}
		contentResolved = true;
	}
	/**
	* One-shot hydration claimer: adopts the SSR-rendered slot content instead
	* of mounting. Runs only on the first render pass under an active hydration
	* cursor; later passes take the CSR paths above.
	*/
	function hydrateContent(slotContent, slotContentValid) {
		if (!isHydrating) return;
		if (slotContentValid || !localFallback) {
			const transitionChild = isTransitionEnabled ? prepareInteropSlotTransition(frag, slotContent, void 0, NOOP) : void 0;
			const hydrationVNode = transitionChild || slotContent;
			setVNode(hydrationVNode);
			const refreshSlotVNode = () => {
				contentNodes = resolveVNodeNodes(hydrationVNode, hydrationVNode === liveVNode);
				slotResolutionState.syncNodes();
				notifyUpdated();
			};
			trackSlotVNodeUpdatesWithRefresh(hydrationVNode, refreshSlotVNode, notifyBeforeUpdate);
			const hydrationParent = currentHydrationNode && /* @__PURE__ */ parentNode(currentHydrationNode) || currentHydrationParent;
			const close = transitionChild && locateFragmentEnd(currentHydrationNode);
			if (close) setCurrentHydrationNode(currentHydrationNode.nextSibling);
			hydrateVNode(hydrationVNode, mountParent, concatInteropScopeIds(frag.ctx.slotScopeIds, hydrationVNode === slotContent ? null : slotContent.slotScopeIds), suspense);
			if (close) {
				frag.anchor = claimAnchor(close);
				advanceHydrationNode(close);
			}
			currentParentNode = hydrationParent;
			currentAnchor = internals.n(hydrationVNode);
			setRendered(hydrationVNode, slotContentValid);
			if (flattened) queuePostFlushCb(() => {
				if (!slotResolutionState.disposed && rendered === hydrationVNode) inContentContext(() => applyVNodeContent(slotContent, slotContentValid, true));
			});
		} else {
			setVNode(null);
			setRendered(null);
		}
		finishContentUpdate();
	}
}
function normalizeUniTextVNode(vnode) {
	if (vnode.type === Text$1 && typeof vnode.children === "string") vnode.children = normalizeUniText$1(vnode.children);
	else if (vnode.type === Fragment && isArray(vnode.children)) for (let i = 0; i < vnode.children.length; i++) {
		const child = vnode.children[i];
		if (isVNode(child)) normalizeUniTextVNode(child);
	}
}
function needsHostParentForRemove(block) {
	if (isVaporComponent(block)) return isKeepAlive(block) || needsHostParentForRemove(block.block);
	if (isArray(block)) return block.some(needsHostParentForRemove);
	if (isFragment(block)) return needsHostParentForRemove(block.nodes);
	return false;
}
const vaporInteropPlugin = (app) => {
	if (isSuspenseEnabled) enableSuspense();
	setInteropEnabled();
	enableDynamicSlots();
	enableCustomElementProp();
	enableScopeId();
	setApplyTransitionHooks(applyTransitionHooksImpl);
	setVaporInteropEnabled();
	app._context.vapor = vaporInteropImpl;
	const internals = ensureRenderer().internals;
	app._context.vdom = {
		mount: createVDOMComponent.bind(null, internals),
		slot: renderVDOMSlot.bind(null, internals),
		mountVNode: mountDynamicVNode.bind(null, internals)
	};
	const mount = app.mount;
	app.mount = ((...args) => {
		optimizePropertyLookup();
		return mount(...args);
	});
};
function hydrateVNode(vnode, parentComponent, slotScopeIds = null, parentSuspense = null) {
	const node = currentHydrationNode;
	if (!node) {
		const parent = currentHydrationParent;
		if (!isRecreatedNode(parent)) warnHydrationNodeMismatch(null, vnode.type, parent instanceof Element ? parent : null);
		const prev = currentInstance;
		simpleSetCurrentInstance(null);
		runWithoutHydration(() => ensureRenderer().internals.p(null, vnode, parent, null, parentComponent, parentSuspense, getContainerType(parent), slotScopeIds));
		simpleSetCurrentInstance(prev);
		return;
	}
	const parent = /* @__PURE__ */ parentNode(node);
	const prevSibling = node.previousSibling;
	if (!vdomHydrateNode) vdomHydrateNode = ensureHydrationRenderer().hydrateNode;
	const prev = currentInstance;
	simpleSetCurrentInstance(null);
	const nextNode = vdomHydrateNode(node, vnode, parentComponent, parentSuspense, slotScopeIds, false);
	simpleSetCurrentInstance(prev);
	if (/* @__PURE__ */ parentNode(node) !== parent) {
		const first = prevSibling ? prevSibling.nextSibling : parent.firstChild;
		if (first && first !== nextNode) {
			updateLastLocatedLogicalChild(parent, node, first);
			replaceComponentUnit(node, first);
			markUntrackedRange(first.nextSibling, nextNode);
		}
	}
	setCurrentHydrationNode(nextNode, parent);
}
function createFallback(state, depth, parentComponent, vnode) {
	const outlets = state.outletsRef || (state.outletsRef = /* @__PURE__ */ shallowRef(state.outlets));
	const internals = ensureRenderer().internals;
	const group = isTransitionEnabled ? vnode.vs.group : void 0;
	const fallbackKey = group && groupOwnerKey(vnode) + "_fb";
	return () => {
		return createVNodeChildrenFragment(internals, () => {
			const outlet = outlets.value[depth];
			const children = outlet && invokeSlotFallback(outlet.fallback, outlet.owner);
			if (children == null) return EMPTY_VNODES;
			const rows = normalizeInteropSlotValue(children);
			const fallthrough = state.fallthrough;
			const attrs = fallthrough && fallthrough.attrs;
			const root = attrs && attrs !== EMPTY_OBJ && filterSingleRoot(rows, false);
			if (root && root.shapeFlag & 7) rows[rows.indexOf(root)] = cloneVNode(root, attrs);
			return group ? getTransitionRawChildren(rows, false, fallbackKey) : rows;
		}, parentComponent, group);
	};
}
function mountSlotWithoutHydration(vnode, open, close, parentComponent, parentSuspense, slotScopeIds, fallbackRange) {
	const container = /* @__PURE__ */ parentNode(close);
	const mount = () => {
		const start = open || /* @__PURE__ */ createTextNode();
		if (!open) insert(start, container, fallbackRange ? fallbackRange.first : close);
		const block = vnode.vb = renderVaporSlot(vnode, parentComponent, parentSuspense, slotScopeIds, fallbackRange);
		let anchor = close;
		if (!open) {
			anchor = /* @__PURE__ */ createTextNode();
			insert(anchor, container, close);
		}
		vnode.el = start;
		vnode.anchor = anchor;
		insert(block, container, anchor, parentSuspense);
	};
	if (fallbackRange) hydrateSlotFallbackRange(fallbackRange, mount);
	else runWithoutHydration(mount);
}
function hydrateOutletFallback(children, node, close, depth, parentComponent, parentSuspense, slotScopeIds) {
	const container = /* @__PURE__ */ parentNode(node);
	const internals = ensureRenderer().internals;
	let next = node;
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (child.vs) {
			const outlets = child.vs.outlets;
			mountSlotWithoutHydration(child, null, close, parentComponent, parentSuspense, slotScopeIds, {
				depth: outlets && outlets[0].innerIds == null ? depth + 1 : depth,
				first: node,
				close
			});
			next = close;
		} else if (hasVaporSlot(child)) {
			insert(child.el = /* @__PURE__ */ createTextNode(), container, next);
			next = hydrateOutletFallback(child.children, node, close, child.vo ? depth + 1 : depth, parentComponent, parentSuspense, concatInteropScopeIds(slotScopeIds, child.slotScopeIds));
			insert(child.anchor = /* @__PURE__ */ createTextNode(), container, next);
		} else runWithoutHydration(() => internals.p(null, child, container, next, parentComponent, parentSuspense, getContainerType(container), slotScopeIds));
	}
	return next;
}
function hasVaporSlot(vnode) {
	return !!vnode.vs || vnode.type === Fragment && isArray(vnode.children) && vnode.children.some(hasVaporSlot);
}
function attachSlotOutlet(content, fallback, owner) {
	let slot = findLoneSlot(content, 0) ? loneSlot : null;
	if (slot) {
		slot = copyKeptPath(content);
		const vs = slot.vs;
		const outlet = {
			fallback,
			owner,
			innerIds: loneSlotInnerIds
		};
		vs.outlets = vs.outlets ? vs.outlets.concat(outlet) : [outlet];
	}
	loneSlot = null;
	return !!slot;
}
function copyKeptPath(vnodes, kept = false) {
	const i = vnodes.findIndex(hasVaporSlot);
	let child = vnodes[i];
	if (kept || child.cacheIndex != null) {
		kept = true;
		child = vnodes[i] = cloneVNode(child);
		if (!child.vs) child.children = child.children.slice();
	}
	return child.vs ? child : copyKeptPath(child.children, kept);
}
let loneSlot = null;
let loneSlotInnerIds = 0;
function findLoneSlot(vnodes, pathIds) {
	for (let i = 0; i < vnodes.length; i++) {
		const child = vnodes[i];
		if (!isVNode(child)) return false;
		if (child.vs) {
			if (loneSlot) return false;
			loneSlot = child;
			loneSlotInnerIds = pathIds;
		} else if (child.type === Fragment) {
			if (child.patchFlag > 0 && child.patchFlag & 384 || !findLoneSlot(child.children, pathIds + (child.slotScopeIds ? child.slotScopeIds.length : 0))) return false;
		} else if (child.type !== Comment$1) return false;
	}
	return true;
}
function resolveInteropVaporSlotState(vnode) {
	const slot = vnode.vs;
	let state = slot.state;
	if (!state) {
		state = { outlets: slot.outlets || EMPTY_ARR };
		slot.state = state;
	}
	return state;
}
function syncInteropVaporSlotState(n1, n2) {
	const prevState = n1.vs.state;
	n2.vs.state = prevState;
	const prev = prevState.outlets;
	const outlets = prevState.outlets = n2.vs.outlets || EMPTY_ARR;
	if (prevState.outletsRef) prevState.outletsRef.value = outlets;
	if (prev.length !== outlets.length) {
		const frag = n2.vb;
		const state = frag.slotState;
		state.fallbackDirty = true;
		const owner = frag.renderInstance;
		queueJob(state.boundary.markDirty, owner ? owner.uid : void 0, false, 1e400);
	}
	const fallthrough = prevState.fallthrough;
	if (fallthrough) {
		fallthrough.attrsRef.value = n2.vs.attrs || EMPTY_OBJ;
		applySlotFallthrough(fallthrough);
	}
}
function setVaporSlotRef(vnode, rawRef, suspense, isUnmount) {
	const state = resolveInteropVaporSlotState(vnode);
	if (isUnmount) {
		if (state.ref) state.ref.stop();
		return;
	}
	if (state.ref) {
		state.ref.update(vnode, rawRef);
		return;
	}
	const target = createVNode(Fragment);
	let assigned;
	let exposed;
	let asyncRoot = false;
	let probed;
	let probe;
	let probing = false;
	let forwarded;
	const unprobe = () => {
		if (probed) {
			probe.r = NOOP;
			remove$1(probed.ref, probe);
			probed = void 0;
		}
	};
	const probeAsyncWrapper = (wrapper) => {
		probing = true;
		if (probed === wrapper) return forwarded;
		unprobe();
		probed = wrapper;
		forwarded = void 0;
		const ref = wrapper.ref;
		const refs = isArray(ref) ? ref : wrapper.ref = ref ? [ref] : [];
		refs.push(probe = {
			i: isArray(rawRef) ? rawRef[0].i : rawRef.i,
			r: (value) => {
				if (value !== forwarded) {
					forwarded = value;
					queueUpdate();
				}
			}
		});
		let inner = wrapper.component && wrapper.component.subTree;
		while (inner && inner.ref === ref && inner.component) {
			inner.ref = refs;
			if (!isAsyncWrapper(inner)) {
				forwarded = inner.shapeFlag & 4 ? getComponentPublicInstance(inner.component) : inner.el;
				break;
			}
			inner = inner.component.subTree;
		}
		return forwarded;
	};
	let patched = true;
	const hooks = [];
	const clearHooks = () => {
		for (const list of hooks) remove$1(list, queueUpdate);
		hooks.length = 0;
	};
	const unset = () => {
		if (assigned) {
			const ref = assigned;
			assigned = void 0;
			setRef(ref, null, suspense, target, true);
		}
	};
	const update = () => {
		clearHooks();
		const block = vnode.vb;
		exposed = void 0;
		asyncRoot = probing = false;
		const el = vnode.vs.attrs && isFragment(block) && getRootElement(block.nodes, visitor) || exposed || (asyncRoot ? null : vnode.el);
		if (!probing) unprobe();
		if (el !== target.el) {
			unset();
			if (update.flags & 4) return;
		} else if (!patched) return;
		patched = false;
		target.el = el;
		if (!el) return;
		const oldRef = assigned;
		assigned = rawRef;
		setRef(rawRef, oldRef || null, suspense, target);
	};
	const queueUpdate = () => queuePostFlushCb(update, -1);
	const track = (list) => {
		registerRootHook(list, queueUpdate);
		hooks.push(list);
	};
	const visitor = {
		excludeSlotOutlets: true,
		onDynamicFragment: (frag) => track(frag.u || (frag.u = [])),
		onInteropFragment: (frag) => {
			track(frag.u || (frag.u = []));
			const content = frag.vnode;
			if (content && content.shapeFlag & 4) {
				if (isAsyncWrapper(content)) {
					asyncRoot = true;
					exposed = probeAsyncWrapper(content);
				} else exposed = getComponentPublicInstance(content.component);
				return true;
			}
		},
		onComponent: (comp) => {
			if (!!(process.env.NODE_ENV !== "production")) track(comp.hmrRootHooks || (comp.hmrRootHooks = []));
			if (isPendingInteropSetup(comp)) track(comp.bm || (comp.bm = []));
			if (isAsyncComponentEnabled && isAsyncWrapper(comp)) {
				asyncRoot = true;
				const block = comp.block;
				if (isDynamicFragment(block) && getAsyncWrapperInner(comp) === void 0 && block.current !== 3) {
					track(block.u || (block.u = []));
					return true;
				}
			} else if (!isFunction(comp.type)) {
				exposed = getExposed(comp);
				return true;
			}
		}
	};
	state.ref = {
		update(next, ref) {
			vnode = next;
			rawRef = ref;
			patched = true;
			queueUpdate();
		},
		stop() {
			update.flags |= 4;
			clearHooks();
			unprobe();
			state.ref = void 0;
			unset();
		}
	};
	update();
}
function mountVaporSlotDirs(vnode, block, parent, suspense) {
	const dirs = {
		el: null,
		vnode,
		carried: vnode,
		parent,
		suspense
	};
	vnode.vs.state.dirs = dirs;
	const release = (nodes) => {
		if (getRootElement(nodes) === dirs.el) releaseVaporSlotDirs(dirs);
	};
	const mount = () => {
		const el = getRootElement(block, visitor);
		if (el === dirs.el) return;
		releaseVaporSlotDirs(dirs);
		if (!el) return;
		dirs.el = el;
		const vnode = dirs.carried = dirs.vnode;
		invokeInteropDirsHook(dirs, el, vnode, "created");
		invokeInteropDirsHook(dirs, el, vnode, "beforeMount");
		queuePostRenderEffect(() => invokeInteropDirsHook(dirs, el, dirs.vnode, "mounted"), void 0, suspense);
	};
	const visitor = {
		onDynamicFragment: (frag) => {
			registerRootHook(frag.bu || (frag.bu = []), release);
			registerRootHook(frag.bm || (frag.bm = []), mount);
		},
		onInteropFragment: (frag) => registerRootHook(frag.u || (frag.u = []), mount),
		onComponent: (comp) => {
			if (!!(process.env.NODE_ENV !== "production")) registerRootHook(comp.hmrRootHooks || (comp.hmrRootHooks = []), mount);
			if (isPendingInteropSetup(comp)) registerRootHook(comp.bm || (comp.bm = []), mount);
		}
	};
	mount();
}
function updateVaporSlotDirs(n1, n2) {
	const dirs = n1.vs.state.dirs;
	if (!dirs) return;
	dirs.vnode = n2;
	const el = dirs.el;
	if (!el) return;
	invokeInteropDirsHook(dirs, el, n2, "beforeUpdate", n1);
	queuePostRenderEffect(() => {
		if (dirs.el !== el) return;
		dirs.carried = n2;
		invokeInteropDirsHook(dirs, el, n2, "updated", n1);
	}, void 0, dirs.suspense);
}
function unmountVaporSlotDirs(vnode) {
	const state = vnode.vs && vnode.vs.state;
	if (state && state.dirs) releaseVaporSlotDirs(state.dirs);
}
function releaseVaporSlotDirs(dirs) {
	const el = dirs.el;
	if (!el) return;
	const vnode = dirs.carried;
	dirs.el = null;
	invokeInteropDirsHook(dirs, el, vnode, "beforeUnmount");
	queuePostRenderEffect(() => invokeInteropDirsHook(dirs, el, vnode, "unmounted"), void 0, dirs.suspense);
}
function createSlotFallthroughOwner(attrs, instance) {
	const attrsRef = /* @__PURE__ */ shallowRef(attrs);
	return {
		type: EMPTY_OBJ,
		get attrs() {
			const attrs = attrsRef.value;
			return Object.keys(attrs).length ? attrs : EMPTY_OBJ;
		},
		attrsRef,
		instance
	};
}
function applySlotFallthrough(owner) {
	const apply = owner.apply;
	if (apply && owner.attrs !== EMPTY_OBJ) {
		owner.apply = void 0;
		apply();
	}
}
function renderVaporSlot(vnode, parentComponent, parentSuspense, contextSlotScopeIds, fallbackRange) {
	const prev = currentInstance;
	const prevCtx = currentRenderContext;
	simpleSetCurrentInstance(parentComponent);
	if (isSuspenseEnabled$1 && parentSuspense) setRenderContext(deriveSuspense(prevCtx, parentSuspense));
	if (parentComponent && !parentComponent.vapor) initVdomOwner(parentComponent);
	if (isTransitionEnabled$1 && (vnode.transition || vnode.vs && vnode.vs.group)) ensureTransitionHooksRegistered();
	try {
		if (!vnode.vs || !vnode.vs.slot) return EMPTY_BLOCK;
		const slotState = resolveInteropVaporSlotState(vnode);
		const frag = createInteropFragment(null, 128);
		const inherited = getInheritedScopeIds(vnode, parentComponent, false);
		const inheritedIds = inherited.length ? inherited : null;
		const outerCtx = frag.ctx;
		frag.ctx = deriveRenderContext(outerCtx, null, outerCtx.slotBoundary, concatInteropScopeIds(concatInteropScopeIds(contextSlotScopeIds, vnode.slotScopeIds), inheritedIds), outerCtx.suspense);
		let contentNodes = EMPTY_BLOCK;
		const slotBoundary = frag.ctx.slotBoundary;
		let slotResolutionState;
		const markDirty = () => markSlotResolutionDirty(slotResolutionState);
		const rootBoundary = createSlotBoundary(frag, markDirty, isTransitionEnabled ? () => isHoldingSlotContent(slotResolutionState) : void 0);
		const getFallback = (depth) => {
			const outlet = slotState.outlets[depth];
			if (!outlet) return;
			const render = createFallback(slotState, depth, parentComponent, vnode);
			const inner = outlet.innerIds;
			if (inner == null) return render;
			const kept = contextSlotScopeIds && inner ? contextSlotScopeIds.slice(0, -inner) : contextSlotScopeIds;
			const scopeIds = concatInteropScopeIds(kept && kept.length ? kept : null, inheritedIds);
			return () => withRenderContext(deriveSlotScopeIds(currentRenderContext, scopeIds), render);
		};
		const fallthrough = vnode.vs.attrs && vnode.vs.attrs !== EMPTY_OBJ ? slotState.fallthrough = rootBoundary.fallthroughOwner = createSlotFallthroughOwner(vnode.vs.attrs, parentComponent) : void 0;
		frag.getContent = () => contentNodes;
		frag.slotState = slotResolutionState = {
			boundary: rootBoundary,
			getFallback,
			activeFallback: null,
			getContent: frag.getContent,
			getParentNode: () => vnode.anchor ? vnode.anchor.parentNode : null,
			getAnchor: () => vnode.anchor,
			isUpdating: true,
			isContentValid: () => isValidSlot(contentNodes),
			syncNodes: () => {
				frag.nodes = resolveExposedSlotNodes(slotResolutionState);
			},
			notifyParent: slotBoundary && slotBoundary.markDirty
		};
		if (isTransitionEnabled && (vnode.transition || vnode.vs.group)) installInteropTransitionAccessor(slotResolutionState, frag);
		const dispose = (parentNode) => {
			if (slotResolutionState.disposed) return;
			slotResolutionState.disposed = true;
			disposeSlotResolution(slotResolutionState, parentNode);
		};
		try {
			const renderContent = () => {
				contentNodes = runWithRenderCtx(frag, () => withSlotBoundary(rootBoundary, () => invokeVaporSlot(vnode))) || EMPTY_BLOCK;
				slotResolutionState.ownerScope = vnode.vs.scope;
				if (fallthrough) {
					const scope = vnode.vs.scope;
					fallthrough.apply = () => rootBoundary.run(() => applyFallthroughAttrs(contentNodes, fallthrough, scope));
					applySlotFallthrough(fallthrough);
				}
				recheckSlotResolution(slotResolutionState);
			};
			if (fallbackRange) {
				fallbackRange.boundary = rootBoundary;
				fallbackRange.getContent = frag.getContent;
			}
			if (isHydrating) withHydratingSlotBoundary(renderContent);
			else renderContent();
			slotResolutionState.isUpdating = false;
			frag.insert = (parentNode, anchor, parentSuspense) => placeSlotContent(slotResolutionState, parentNode, anchor, parentSuspense);
			frag.move = (parentNode, anchor, moveType, parentComponent, parentSuspense) => placeSlotContent(slotResolutionState, parentNode, anchor, parentSuspense, moveType, parentComponent);
			frag.remove = (parentNode) => {
				remove(contentNodes, parentNode);
				dispose(parentNode);
			};
			if (vnode.dirs) mountVaporSlotDirs(vnode, frag, parentComponent, parentSuspense);
			return frag;
		} catch (e) {
			dispose();
			stopVaporSlotScope(vnode);
			throw e;
		}
	} finally {
		setRenderContext(prevCtx);
		simpleSetCurrentInstance(prev);
	}
}
function stopVaporSlotScope(vnode) {
	const state = vnode.vs && vnode.vs.state;
	if (state && state.ref) state.ref.stop();
	if (vnode.vs && vnode.vs.scope) {
		vnode.vs.scope.stop();
		vnode.vs.scope = void 0;
	}
}
/**
* Slot functions can create renderEffects while evaluating their block.
* Those effects live in this detached scope, which only the vnode's re-mount
* and unmount stop: after the vapor component passing the slot unmounted, not
* with the scope that happens to render the vdom outlet.
*/
function invokeVaporSlot(vnode) {
	const propsRef = vnode.vs.ref = /* @__PURE__ */ shallowRef(vnode.vs.props || vnode.props);
	const scope = effectScope(true);
	vnode.vs.scope = scope;
	try {
		const invoke = () => vnode.vs.slot(new Proxy(propsRef, vaporSlotPropsProxyHandler));
		const run = isHydrating ? () => hydrateBlock(invoke) : invoke;
		return inOnce ? runWithOnce(() => scope.run(run), false) : scope.run(run);
	} catch (e) {
		vnode.vs.scope = void 0;
		scope.stop();
		throw e;
	}
}
function resolveInteropRootEl(instance) {
	return getRootElement(instance, {
		onDynamicFragment: (frag) => registerInteropRootSync(instance, frag),
		onComponent: (comp) => registerInteropComponentRootSync(instance, comp)
	});
}
function syncVNodeEl(vnode, instance) {
	setVNodeEl(vnode, instance, resolveInteropRootEl(instance));
	updateHOCHostEl({
		vnode,
		parent: instance.parent,
		suspense: instance.suspense
	}, vnode.el);
}
const componentStartAnchors = /* @__PURE__ */ new WeakMap();
function setVNodeEl(vnode, instance, rootEl) {
	let startAnchor = componentStartAnchors.get(instance);
	const first = rootEl ? getBlockFirstNode(instance.block) : void 0;
	if (rootEl && (!first || first === rootEl)) {
		if (startAnchor) {
			componentStartAnchors.delete(instance);
			const parent = startAnchor.parentNode;
			if (parent) remove(startAnchor, parent);
		}
		vnode.el = rootEl;
		return;
	}
	if (!startAnchor) componentStartAnchors.set(instance, startAnchor = /* @__PURE__ */ createTextNode());
	if (vnode.el !== startAnchor) {
		const anchor = vnode.anchor;
		const parent = anchor.parentNode;
		const target = getBlockFirstNode(instance);
		if (parent) parent.insertBefore(startAnchor, target && target.parentNode === parent ? target : anchor);
		vnode.el = startAnchor;
	}
}
function syncInteropRoot(instance) {
	if (vnodeHookStateMap.has(instance)) syncVNodeEl(instance.interopVNode, instance);
}
function invokeInteropDirsHook(owner, el, vnode, name, prevVNode = null) {
	if (!vnode.dirs) return;
	invokeDirectiveHook(extend$1({}, vnode, { el }), prevVNode, owner.parent, name);
}
function queueInteropDirsJob(instance, job, suspense = instance.suspense) {
	queuePostRenderEffect(job, void 0, suspense);
}
function warnNonElementRootDirs() {
	warn("Runtime directive used on component with non-element root node. The directives will not function as intended.");
}
function getInteropDirsOwner(state, comp, vnode) {
	const owners = state.dirsOwners || (state.dirsOwners = /* @__PURE__ */ new WeakMap());
	let owner = owners.get(comp);
	if (owner) owner.vnode = vnode;
	else owners.set(comp, owner = {
		comp,
		vnode,
		el: null,
		carried: vnode,
		updating: null,
		patching: null,
		pending: null
	});
	return owner;
}
function resolveInteropDirsRoot(instance, state, block, inherit) {
	let owner = inherit;
	let handed = false;
	const el = getRootElement(block, {
		onDynamicFragment: (frag) => {
			if (endsRootChain(frag)) return true;
			registerInteropDirsFragment(instance, state, frag, owner);
		},
		onInteropFragment: (frag) => {
			if (isTransitionEnabled && frag.__vf & 1024) {
				frag.rootDirs = owner;
				handed = true;
				registerInteropDirsOutlet(instance, state, frag, owner);
			}
			return endsInteropDirsChain(frag);
		},
		onComponent: (comp) => {
			registerInteropDirsComponent(instance, state, comp);
			owner = getInteropDirsOwner(state, comp, inherit.vnode);
		}
	});
	return [
		owner,
		el,
		handed
	];
}
function isPendingInteropSetup(comp) {
	return isSuspenseEnabled$1 && !!comp.asyncDep && !comp.asyncResolved;
}
function registerAfterInteropSetup(comp, pending, register) {
	if (pending) (comp.bm || (comp.bm = [])).push(register);
	else register();
}
function isPendingInteropDirsRoot(comp) {
	if (isPendingInteropSetup(comp)) return true;
	const block = comp.block;
	return isAsyncComponentEnabled && isAsyncWrapper(comp) && isFragment(block) && block.nodes === EMPTY_BLOCK;
}
function innerInteropDirsOwner(state, comp, visit) {
	const owners = state.dirsOwners;
	let owner;
	if (!owners) return;
	getRootElement(comp, {
		onDynamicFragment: endsRootChain,
		onInteropFragment: endsInteropDirsChain,
		onComponent: (comp) => {
			const next = owners.get(comp);
			if (next) {
				owner = next;
				if (visit) visit(next);
			}
		}
	});
	return owner;
}
function settleInteropDirsReceived(instance, state) {
	const received = state.dirsReceived;
	if (!received) return;
	state.dirsReceived = null;
	const active = /* @__PURE__ */ new Set();
	innerInteropDirsOwner(state, instance, (owner) => active.add(owner));
	received.forEach(([owner, vnode]) => {
		if (!active.has(owner)) owner.vnode = vnode;
	});
}
function mountInteropDirsRoot(instance, owner, el) {
	const vnode = owner.carried = owner.vnode;
	owner.el = el;
	invokeInteropDirsHook(instance, el, vnode, "created");
	const hidden = isHydrating && !(vShowOriginalDisplay in el) && el.style.display === "none";
	invokeInteropDirsHook(instance, el, vnode, "beforeMount");
	if (hidden) hydrateVShowDisplay(el, true);
	queueInteropDirsJob(instance, () => invokeInteropDirsHook(instance, el, owner.el === el ? owner.vnode : vnode, "mounted"));
}
function unmountInteropDirs(instance, state, comp) {
	const owners = state.dirsOwners;
	const owner = owners && owners.get(comp);
	if (!owner) return;
	owners.delete(comp);
	if (owner.el) unmountInteropDirsRoot(instance, owner, resolveUnmountSuspense(instance.suspense));
}
function unmountInteropDirsRoot(instance, owner, suspense) {
	const el = owner.el;
	const vnode = owner.carried;
	owner.el = null;
	owner.updating = owner.pending = null;
	invokeInteropDirsHook(instance, el, vnode, "beforeUnmount");
	queueInteropDirsJob(instance, () => invokeInteropDirsHook(instance, el, vnode, "unmounted"), suspense);
}
function updateInteropDirs(instance, state, vnode, prevVNode) {
	if (!state.dirsOwners) return;
	settleInteropDirsReceived(instance, state);
	const owner = innerInteropDirsOwner(state, instance, (owner) => {
		if (owner.comp !== instance) (state.dirsReceived || (state.dirsReceived = [])).push([owner, owner.vnode]);
		owner.vnode = vnode;
	});
	const el = owner && owner.el;
	if (el) invokeInteropDirsHook(instance, el, vnode, "beforeUpdate", prevVNode);
	queueInteropDirsJob(instance, () => {
		settleInteropDirsReceived(instance, state);
		if (!el || owner.el !== el || innerInteropDirsOwner(state, instance) !== owner) return;
		owner.carried = vnode;
		invokeInteropDirsHook(instance, el, vnode, "updated", prevVNode);
	});
}
function isInteropDirsUpdating(state, owner) {
	return !!owner.updating && innerInteropDirsOwner(state, owner.updating) === owner;
}
function beforeInteropDirsSelfUpdate(instance, state, source) {
	const owners = state.dirsOwners;
	const self = owners && owners.get(source);
	if (!self) return;
	if (state.pendingVNodeUpdate && isOnInteropRootChain(instance, source)) return;
	const owner = self.el ? self : innerInteropDirsOwner(state, source);
	if (!owner || !owner.el || isInteropDirsUpdating(state, owner)) return;
	owner.updating = source;
	self.patching = owner;
	invokeInteropDirsHook(instance, owner.el, owner.vnode, "beforeUpdate", owner.pending || owner.carried);
}
function afterInteropDirsSelfUpdate(instance, state, source) {
	const owners = state.dirsOwners;
	const self = owners && owners.get(source);
	const owner = self && self.patching;
	if (!owner) return;
	self.patching = null;
	if (owner.updating !== source) return;
	owner.updating = null;
	if (owner.el && innerInteropDirsOwner(state, source) === owner) {
		const prevVNode = owner.pending || owner.carried;
		owner.pending = null;
		owner.carried = owner.vnode;
		invokeInteropDirsHook(instance, owner.el, owner.vnode, "updated", prevVNode);
	}
}
function invokeInteropVNodeHook(instance, hook, vnode, prevVNode = null) {
	if (hook) invokeVNodeHook(hook, instance.parent, vnode, prevVNode);
}
function invokeInteropVNodeBeforeUpdate(instance, vnode, prevVNode) {
	invokeInteropVNodeHook(instance, vnode.props && vnode.props.onVnodeBeforeUpdate, vnode, prevVNode);
	if (vnode.ibu) vnode.ibu();
}
function invokeInteropVNodeUpdated(instance, vnode, prevVNode) {
	invokeInteropVNodeHook(instance, vnode.props && vnode.props.onVnodeUpdated, vnode, prevVNode);
	if (vnode.iu) vnode.iu();
}
function updateInteropVNode(instance, state, vnode, prevVNode) {
	state.pendingVNodeUpdate = vnode;
	const rawProps = instance.rawProps = interopRawProps(vnode);
	const prevSub = setActiveSub();
	startBatch();
	try {
		deliverInputs(instance, rawProps);
		instance.rawSlotsRef.value = normalizeInteropSlots(vnode.children);
	} finally {
		try {
			endBatch();
		} finally {
			setActiveSub(prevSub);
		}
	}
	invokeInteropVNodeBeforeUpdate(instance, vnode, prevVNode);
	updateInteropDirs(instance, state, vnode, prevVNode);
	queuePostFlushCb(() => {
		syncVNodeEl(vnode, instance);
		if (state.pendingVNodeUpdate === vnode && !(instance.vf & 4)) state.pendingVNodeUpdate = null;
	});
	if (vnode.props && vnode.props.onVnodeUpdated || vnode.iu) queuePostRenderEffect(() => invokeInteropVNodeUpdated(instance, vnode, prevVNode), void 0, instance.suspense);
}
const vnodeHookStateMap = /* @__PURE__ */ new WeakMap();
function ensureVNodeHookState(instance, vnode) {
	instance.interopVNode = vnode;
	let state = vnodeHookStateMap.get(instance);
	if (!state) {
		state = {
			pendingVNodeUpdate: null,
			dirsOwners: null,
			dirsReceived: null
		};
		vnodeHookStateMap.set(instance, state);
		(instance.bu || (instance.bu = [])).push(() => {
			if (state.pendingVNodeUpdate) return;
			const current = instance.interopVNode;
			invokeInteropVNodeBeforeUpdate(instance, current, current);
			beforeInteropDirsSelfUpdate(instance, state, instance);
		});
		(instance.u || (instance.u = [])).unshift(() => {
			syncInteropRoot(instance);
			afterInteropDirsSelfUpdate(instance, state, instance);
		});
		instance.u.push(() => {
			if (state.pendingVNodeUpdate) {
				state.pendingVNodeUpdate = null;
				return;
			}
			const current = instance.interopVNode;
			invokeInteropVNodeUpdated(instance, current, current);
		});
	}
	return state;
}
function createVNodeChildrenFragment(internals, render, parentComponent, group) {
	let suspense = currentRenderContext.suspense || parentComponent && parentComponent.suspense;
	const frag = createInteropFragment();
	let contentValid = false;
	let contentResolved = isHydrating;
	frag.isBlockValid = () => contentResolved ? contentValid : true;
	let currentChildren = EMPTY_VNODES;
	let currentParentNode = null;
	let childrenNamespace;
	let currentAnchor = null;
	let isMounted = false;
	let isDomPending = false;
	const scope = effectScope();
	const syncResolvedNodes = (children = currentChildren, mounted = true) => {
		const prevValid = contentResolved ? contentValid : true;
		contentValid = !!ensureValidVNode(children);
		if (!mounted || children.length === 0) frag.nodes = EMPTY_BLOCK;
		else if (children.length === 1) frag.nodes = resolveVNodeNodes(children[0]);
		else frag.nodes = children.map((child) => resolveVNodeNodes(child));
		contentResolved = true;
		return prevValid !== contentValid;
	};
	const setChildrenTransition = () => {
		if (!isTransitionEnabled) return;
		if (group) {
			applyGroupRowHooks(currentChildren, group);
			return;
		}
		const transition = frag.$transition;
		if (isVaporTransitionHooks(transition)) {
			const { state, instance } = transition;
			const props = state.props || transition.props;
			currentChildren.forEach((vnode, i) => {
				if (vnode.patchFlag === -1) vnode = currentChildren[i] = cloneVNode(vnode, {});
				const hooks = resolveTransitionHooks(vnode, props, state, instance);
				hooks.delayedLeave = transition.delayedLeave;
				setTransitionHooks(vnode, hooks);
			});
		}
	};
	const notifyUpdated = (validityChanged = false) => {
		if (validityChanged && frag.ctx.slotBoundary) frag.ctx.slotBoundary.markDirty();
		if (isMounted && frag.u) frag.u.forEach((hook) => hook(frag.nodes));
	};
	const notifyBeforeUpdate = () => {
		if (isMounted && frag.bu) frag.bu.forEach((hook) => hook(frag.nodes));
	};
	const renderContent = () => {
		const prev = currentInstance;
		simpleSetCurrentInstance(parentComponent);
		try {
			renderEffect(() => {
				withRenderContext(frag.ctx, () => {
					const nextChildren = render();
					notifyBeforeUpdate();
					if (isHydrating) {
						nextChildren.forEach((vnode) => hydrateVNode(vnode, parentComponent, frag.ctx.slotScopeIds, suspense));
						currentChildren = nextChildren;
						frag.vnode = createVNode(Fragment, null, nextChildren);
						currentParentNode = currentHydrationNode && /* @__PURE__ */ parentNode(currentHydrationNode) || currentHydrationParent;
						childrenNamespace = getContainerType(currentParentNode);
						currentAnchor = currentHydrationNode;
					} else if (!isMounted) {
						currentChildren = nextChildren;
						frag.vnode = createVNode(Fragment, null, nextChildren);
						const wasResolved = contentResolved;
						const validityChanged = syncResolvedNodes(nextChildren, false);
						if (wasResolved) notifyUpdated(validityChanged);
						return;
					} else {
						const nextVNode = createVNode(Fragment, null, nextChildren);
						trackSlotVNodeUpdatesWithRefresh(nextVNode, () => {
							notifyUpdated(syncResolvedNodes(nextChildren));
						}, notifyBeforeUpdate);
						currentChildren = nextChildren;
						setChildrenTransition();
						const prevInstance = currentInstance;
						simpleSetCurrentInstance(null);
						internals.pc(frag.vnode, nextVNode, currentParentNode, currentAnchor, parentComponent, suspense, childrenNamespace, frag.ctx.slotScopeIds, false);
						simpleSetCurrentInstance(prevInstance);
						frag.vnode = nextVNode;
					}
					const validityChanged = syncResolvedNodes();
					notifyUpdated(!isHydrating && validityChanged);
				});
			});
		} finally {
			simpleSetCurrentInstance(prev);
		}
	};
	scope.run(renderContent);
	if (isHydrating) isMounted = true;
	const place = (parentNode, anchor, parentSuspense, moveType = 2) => {
		if (isHydrating) return;
		if (parentSuspense !== void 0) suspense = parentSuspense;
		currentParentNode = parentNode;
		if (!isMounted) {
			currentAnchor = anchor;
			childrenNamespace = getContainerType(parentNode);
			trackSlotVNodeUpdatesWithRefresh(frag.vnode, () => {
				notifyUpdated(syncResolvedNodes(currentChildren));
			}, notifyBeforeUpdate);
			if (currentChildren.length) {
				setChildrenTransition();
				const prevInstance = currentInstance;
				simpleSetCurrentInstance(null);
				internals.mc(currentChildren, currentParentNode, currentAnchor, parentComponent, suspense, childrenNamespace, frag.ctx.slotScopeIds, false);
				simpleSetCurrentInstance(prevInstance);
			}
			syncResolvedNodes();
			isMounted = true;
		} else if (!hydratingSlotFallback) currentChildren.forEach((vnode) => {
			internals.m(vnode, parentNode, anchor, moveType, parentComponent, suspense);
		});
	};
	frag.insert = (parentNode, anchor, parentSuspense) => place(parentNode, anchor, parentSuspense);
	frag.move = (parentNode, anchor, moveType, _parentComponent, parentSuspense) => place(parentNode, anchor, parentSuspense, moveType);
	frag.remove = (parentNode, transition) => {
		scope.stop();
		if (!isMounted) return;
		const removeOnly = isDomPending;
		if (removeOnly && !parentNode) return;
		isDomPending = !parentNode;
		if (parentNode) isMounted = false;
		const parentSuspense = resolveUnmountSuspense(suspense);
		currentChildren.forEach((vnode) => {
			const hooks = isTransitionEnabled && vnode.transition;
			if (hooks && isVaporTransitionHooks(transition)) forwardLeaveHandoff(hooks, transition, () => markLeavingVNode(vnode, transition.state));
			if (removeOnly) removeUnmountedVNode(internals, vnode, parentNode);
			else unmountVNode(internals, vnode, parentComponent, parentSuspense, !!parentNode);
		});
	};
	return frag;
}
function isSameResolvedOutput(prev, next) {
	return prev === next || isArray(prev) && isArray(next) && prev.length === next.length && prev.every((node, index) => node === next[index]);
}
function normalizeInteropSlots(rawSlots) {
	if (rawSlots == null) return EMPTY_OBJ;
	if (!isObject(rawSlots) || isArray(rawSlots) || isVNode(rawSlots)) return normalizeInteropDefaultSlot(rawSlots);
	const normalized = createInternalObject();
	for (const key in rawSlots) {
		if (isInternalSlotKey(key)) continue;
		const slot = rawSlots[key];
		if (isFunction(slot)) normalized[key] = slot[rawVaporSlotKey] || slot._n ? slot : normalizeInteropSlot(slot, rawSlots._ctx);
		else if (slot != null) normalized[key] = () => normalizeInteropSlotValue(slot);
	}
	[
		"_",
		"_ctx",
		"$stable"
	].forEach((key) => {
		const descriptor = Object.getOwnPropertyDescriptor(rawSlots, key);
		if (descriptor) Object.defineProperty(normalized, key, descriptor);
	});
	return normalized;
}
const interopSlotCache = /* @__PURE__ */ new WeakMap();
function normalizeInteropSlot(rawSlot, ctx) {
	let cache = interopSlotCache.get(rawSlot);
	if (!cache) interopSlotCache.set(rawSlot, cache = {});
	if (ctx) {
		let ctxCache = cache.ctx;
		if (!ctxCache) cache.ctx = ctxCache = /* @__PURE__ */ new WeakMap();
		const cached = ctxCache.get(ctx);
		if (cached) return cached;
		const normalized = createNormalizedInteropSlot(rawSlot, ctx);
		ctxCache.set(ctx, normalized);
		return normalized;
	}
	if (cache.noCtx) return cache.noCtx;
	return cache.noCtx = createNormalizedInteropSlot(rawSlot, ctx);
}
function createNormalizedInteropSlot(rawSlot, ctx) {
	const normalized = ctx ? withCtx((...args) => normalizeInteropSlotValue(rawSlot(...args)), ctx) : (...args) => {
		const prev = setCurrentRenderingInstance(getScopeOwner());
		try {
			return normalizeInteropSlotValue(rawSlot(...args));
		} finally {
			setCurrentRenderingInstance(prev);
		}
	};
	normalized._c = false;
	return normalized;
}
function normalizeInteropDefaultSlot(value) {
	const normalized = createInternalObject();
	const normalizedValue = normalizeInteropSlotValue(value);
	normalized.default = () => normalizedValue;
	return normalized;
}
function normalizeInteropSlotValue(value) {
	if (!isArray(value)) return [normalizeVNode(value)];
	const normalized = value.map((child) => normalizeVNode(child));
	const key = value.key;
	if (key != null) normalized.key = key;
	return normalized;
}
const isInternalSlotKey = (key) => key === "_" || key === "_ctx" || key === "$stable" || key === "$";
const interopSlotsSourceHandlers = {
	get(target, key) {
		return target.value[key];
	},
	has(target, key) {
		return key in target.value;
	},
	ownKeys(target) {
		return Object.keys(target.value).filter((key) => !isInternalSlotKey(key));
	},
	getOwnPropertyDescriptor(target, key) {
		const descriptor = Object.getOwnPropertyDescriptor(target.value, key);
		if (descriptor && descriptor.enumerable && !isInternalSlotKey(key)) return {
			enumerable: true,
			configurable: true,
			value: descriptor.value
		};
	}
};
const interopRootSyncProducers = /* @__PURE__ */ new WeakMap();
function registerInteropRootSync(instance, frag) {
	if (interopRootSyncProducers.get(frag) === instance) return;
	interopRootSyncProducers.set(frag, instance);
	(frag.u || (frag.u = [])).push(() => syncInteropRoot(instance));
	if (frag.__vf & 128) (frag.bm || (frag.bm = [])).push((nodes) => {
		const hooks = isTransitionEnabled && frag.$transition;
		const el = hooks && !isVaporTransitionHooks(hooks) && getRootElement(nodes);
		if (el && vnodeHookStateMap.has(instance)) instance.interopVNode.el = el;
	});
}
function registerInteropComponentRootSync(instance, comp) {
	if (interopRootSyncProducers.get(comp) === instance) return;
	interopRootSyncProducers.set(comp, instance);
	if (!!(process.env.NODE_ENV !== "production")) (comp.hmrRootHooks || (comp.hmrRootHooks = [])).push(() => syncInteropRoot(instance));
	if (isPendingInteropSetup(comp)) (comp.bm || (comp.bm = [])).push(() => syncInteropRoot(instance));
}
const interopDirsProducers = /* @__PURE__ */ new WeakSet();
function endsInteropDirsChain(frag) {
	return isSlotOutletFragment(frag) && !(isTransitionEnabled && frag.rootDirs && frag.slotState.activeFallback);
}
function registerInteropDirsOutlet(instance, state, frag, owner) {
	if (interopDirsProducers.has(frag)) return;
	interopDirsProducers.add(frag);
	const slotState = frag.slotState;
	const releaseWithFallback = () => slotState.fallbackScope.run(() => onScopeDispose(() => {
		if (owner.el) unmountInteropDirsRoot(instance, owner);
	}));
	(slotState.bm || (slotState.bm = [])).push((nodes) => {
		if (nodes !== slotState.activeFallback || !owner.vnode.dirs) return;
		releaseWithFallback();
		const [inner, el] = resolveInteropDirsRoot(instance, state, nodes, owner);
		if (el) mountInteropDirsRoot(instance, inner, el);
	});
	if (slotState.activeFallback) releaseWithFallback();
	else if (isHydratingEnabled$1 || isHydratingEnabled) {
		const el = getInteropTransitionElement(frag.vnode);
		if (el) mountInteropDirsRoot(instance, owner, el);
	}
}
function registerInteropDirsFragment(instance, state, frag, inherit) {
	registerInteropRootSync(instance, frag);
	if (interopDirsProducers.has(frag)) return;
	interopDirsProducers.add(frag);
	let reactivated = null;
	(frag.bu || (frag.bu = [])).push(() => {
		if (inherit.el && inherit.el === getRootElement(frag.nodes)) unmountInteropDirsRoot(instance, inherit);
	});
	(frag.bm || (frag.bm = [])).push((nodes) => {
		if (!inherit.vnode.dirs || !isOnInteropRootChain(inherit.comp, frag)) return;
		const [owner, el] = resolveInteropDirsRoot(instance, state, nodes, inherit);
		if (!el) return;
		if (owner.el === el) {
			if (!owner.pending) owner.pending = owner.carried;
			reactivated = owner;
		} else mountInteropDirsRoot(instance, owner, el);
	});
	(frag.u || (frag.u = [])).push(() => {
		settleInteropDirsReceived(instance, state);
		const owner = reactivated;
		reactivated = null;
		if (!owner || !owner.el || !owner.pending || isInteropDirsUpdating(state, owner)) return;
		owner.updating = owner.comp;
		owner.patching = owner;
		invokeInteropDirsHook(instance, owner.el, owner.vnode, "beforeUpdate", owner.pending);
		queueInteropDirsJob(instance, () => afterInteropDirsSelfUpdate(instance, state, owner.comp));
	});
}
function registerInteropDirsComponent(instance, state, comp) {
	if (!!!(process.env.NODE_ENV !== "production") && comp === instance || interopDirsProducers.has(comp)) return;
	interopDirsProducers.add(comp);
	if (!!(process.env.NODE_ENV !== "production")) {
		(comp.hmrRootHooks || (comp.hmrRootHooks = [])).push(() => {
			const owners = state.dirsOwners;
			const owner = owners && owners.get(comp);
			if (!owner) return;
			if (owner.el) unmountInteropDirsRoot(instance, owner);
			if (!owner.vnode.dirs) return;
			const [inner, el] = resolveInteropDirsRoot(instance, state, comp.block, owner);
			if (el) {
				const vnode = inner.vnode;
				inner.vnode = extend$1({}, vnode, {
					el,
					transition: null
				});
				mountInteropDirsRoot(instance, inner, el);
				inner.vnode = inner.carried = vnode;
			}
		});
		if (comp === instance) return;
	}
	const pending = isPendingInteropSetup(comp);
	registerAfterInteropSetup(comp, pending, () => {
		(comp.bu || (comp.bu = [])).push(() => beforeInteropDirsSelfUpdate(instance, state, comp));
		(comp.u || (comp.u = [])).unshift(() => afterInteropDirsSelfUpdate(instance, state, comp));
		(comp.bum || (comp.bum = [])).push(() => unmountInteropDirs(instance, state, comp));
		if (pending) (comp.bm || (comp.bm = [])).push(() => {
			const owners = state.dirsOwners;
			const owner = owners && owners.get(comp);
			if (!owner || owner.el || !owner.vnode.dirs) return;
			const [inner, el] = resolveInteropDirsRoot(instance, state, comp.block, owner);
			if (el) mountInteropDirsRoot(instance, inner, el);
		});
	});
}
function isOnInteropRootChain(from, producer) {
	let found = false;
	getRootElement(from, {
		onDynamicFragment: (frag) => endsRootChain(frag) || frag === producer && (found = true),
		onInteropFragment: endsInteropDirsChain,
		onComponent: (comp) => comp === producer && (found = true)
	});
	return found;
}
function concatInteropScopeIds(base, own) {
	return base ? own && own.length && own !== base ? base.concat(own) : base : own || null;
}
function interopGetTransitionType() {
	return isTransitionEnabled && this.vnode ? getInteropTransitionType(this.vnode) : void 0;
}
function interopGetTransitionElement() {
	return getInteropTransitionElement(this.vnode);
}
function createInteropFragment(vnode = null, extraFlags = 0, insertionParent) {
	const frag = new RenderContextFragment(EMPTY_BLOCK, 64 | extraFlags, insertionParent);
	frag.vnode = vnode;
	frag.getTransitionType = interopGetTransitionType;
	frag.getTransitionElement = interopGetTransitionElement;
	return frag;
}
// packages/runtime-vapor/src/components/Teleport.ts
let initTeleportProps;
function processTeleport(props, slots, parent, anchor, key, full) {
	const frag = new TeleportFragment(props, slots, anchor || void 0, full);
	if (key !== void 0) frag.$key = key;
	onScopeDispose(() => {
		if (parent) disposeTarget(frag);
		else {
			cancelMountToTarget(frag);
			queuePostFlushCb(() => disposeTarget(frag));
		}
	}, true);
	if (!isHydrating) {
		if (parent) insert(frag, parent, anchor, isSuspenseEnabled$1 ? currentRenderContext.suspense : void 0);
	} else hydrateTeleport(frag);
	return frag;
}
function defineTeleport(process) {
	return enableTeleport({
		name: "VaporTeleport",
		__isTeleport: true,
		__vapor: true,
		process
	});
}
let deferredContent = 0;
let waitingTeleports = 0;
let earlyHost;
var TeleportFragment = class extends RenderContextFragment {
	constructor(props, slots, adoptAnchor, full) {
		super([], 32, true);
		this.childrenScope = getCurrentScope();
		this.location = 0;
		this.rawSlots = slots;
		if (!isHydrating) {
			this.anchor = !!(process.env.NODE_ENV !== "production") ? resolveFragmentAnchor(adoptAnchor, "teleport end") : resolveFragmentAnchor(adoptAnchor);
			this.placeholder = !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment("teleport start") : /* @__PURE__ */ createTextNode();
		}
		if (full && initTeleportProps) initTeleportProps(this, props);
		else {
			if (hasServerPrefetch && !inOnce && !currentRenderContext.slotOwner && this.renderInstance) ensureSetupBoundary(this.renderInstance);
			this.resolvedProps = props || EMPTY_OBJ;
		}
		if (!isHydrating) claimTargetOrder(this);
	}
	insert(container, anchor, parentSuspense) {
		if (isHydrating) return;
		if (isSuspenseEnabled$1 && parentSuspense !== void 0) this.parentSuspense = parentSuspense;
		insert(this.placeholder, container, anchor);
		insert(this.anchor, container, anchor);
		if (this.location !== 2) handlePropsUpdate(this);
	}
	move(container, anchor, _moveType, _parentComponent, parentSuspense) {
		this.insert(container, anchor, parentSuspense);
	}
	remove() {
		if (this.scope) this.scope.stop();
		if (initTeleportProps && this.location === 1) clearNodes(this, this.container);
		disposeTarget(this);
		removeAnchor(this.anchor);
		removeAnchor(this.placeholder);
		this.anchor = this.placeholder = void 0;
	}
};
const VaporStaticTeleport = /*@__PURE__*/ defineTeleport(processTeleport);
const VaporTeleport = /*@__PURE__*/ defineTeleport((props, slots, parent, anchor, key) => {
	initTeleportProps = initPropsEffect;
	return processTeleport(props, slots, parent, anchor, key, true);
});
function initPropsEffect(frag, props) {
	renderEffect(() => {
		const prevTo = frag.resolvedProps && frag.resolvedProps.to;
		const wasDisabled = frag.isDisabled;
		frag.resolvedProps = collectProps(props);
		frag.isDisabled = isTeleportDisabled(frag.resolvedProps);
		if (wasDisabled !== frag.isDisabled || !frag.isDisabled && prevTo !== frag.resolvedProps.to) handlePropsUpdate(frag);
	});
}
/**
* vdom mounts a teleport into its target when the teleport is created, or
* queues that mount then (`defer`, a pending suspense), so teleports to the
* same target follow creation order. Here the mount comes later: on block
* insertion for a teleport at a template root, after render for one inside
* an element. Claim the place in creation order now: the queued mount, or
* the target anchors the content is later mounted before.
*/
function claimTargetOrder(frag) {
	if (initTeleportProps && isTeleportDeferred(frag.resolvedProps)) {
		queueTargetUpdate(frag);
		return;
	}
	if (isSuspenseEnabled$1 && frag.ctx.suspense && frag.ctx.suspense.pendingBranch) {
		queueTargetUpdate(frag);
		return;
	}
	const target = findTarget(frag);
	if (target) {
		if (initTeleportProps && frag.isDisabled) initChildren(frag);
		prepareTargetAnchors(frag, target);
		initChildren(frag);
	}
}
function findTarget(frag) {
	const to = frag.resolvedProps.to;
	return isString(to) ? document.querySelector(to) : to;
}
function initChildren(frag) {
	if (frag.scope) return;
	const instance = frag.renderInstance;
	const prevInstance = setCurrentInstance(instance, frag.childrenScope);
	const prevUpdating = instance ? instance.vf & 4 : 0;
	if (instance) instance.vf |= 4;
	const prevSub = setActiveSub();
	const asEffect = !inOnce;
	if (hasServerPrefetch && asEffect && instance && !currentRenderContext.slotOwner) ensureSetupBoundary(instance);
	if (!!(process.env.NODE_ENV !== "production") && asEffect && instance) pushWarningContext(instance);
	try {
		const scope = frag.scope = new EffectScope();
		const render = frag.rawSlots && frag.rawSlots.default;
		if (render) {
			const run = isHydrating ? () => hydrateBlock(render) : render;
			frag.nodes = (isInteropEnabled && asEffect && instance && !instance.vapor ? runVdomOwnerContent(instance, () => runWithRenderCtx(frag, run, scope)) : runWithRenderCtx(frag, run, scope)) || [];
		}
		const owner = frag.ctx.slotOwner || instance;
		if (owner && owner.applyCssVars) owner.applyCssVars(frag.nodes, frag);
	} finally {
		if (!!(process.env.NODE_ENV !== "production") && asEffect && instance) popWarningContext();
		setActiveSub(prevSub);
		if (instance && !prevUpdating) instance.vf &= -5;
		restoreCurrentInstance(prevInstance);
	}
}
function mount(frag, parent, anchor, location) {
	if (initTeleportProps && frag.location !== 0) move(frag.nodes, parent, anchor, 2);
	else {
		if (isTransitionEnabled && frag.$transition) applyTransitionHooks(frag.nodes, frag.$transition, frag);
		insert(frag.nodes, parent, anchor);
	}
	frag.location = location;
	frag.container = parent;
}
function prepareTargetAnchors(frag, target) {
	if (!frag.targetAnchor || frag.targetAnchor.parentNode !== target) {
		target.appendChild(frag.targetStart || (frag.targetStart = /* @__PURE__ */ createTextNode()));
		target.appendChild(frag.targetAnchor || (frag.targetAnchor = /* @__PURE__ */ createTextNode()));
	}
}
function prepareTarget(frag, target = !!(process.env.NODE_ENV !== "production") ? resolveTarget(frag.resolvedProps, querySelector) : findTarget(frag)) {
	frag.target = target;
	if (target) prepareTargetAnchors(frag, target);
	return target;
}
function queueTargetUpdate(frag) {
	if (!frag.mountToTargetJob || frag.mountToTargetJob.flags & 4) frag.mountToTargetJob = () => {
		frag.mountToTargetJob = void 0;
		stopWaiting(frag);
		if (frag.anchor && frag.anchor.parentNode) mountQueued(frag);
	};
	queuePostRenderEffect(frag.mountToTargetJob, void 0, isSuspenseEnabled$1 ? frag.parentSuspense !== void 0 ? frag.parentSuspense : frag.ctx.suspense || null : null);
}
function mountQueued(frag, target) {
	if (initTeleportProps && frag.isDisabled) {
		if (isSuspenseEnabled$1 && frag.location === 0) {
			initChildren(frag);
			mount(frag, frag.anchor.parentNode, frag.anchor, 1);
		}
		if (target || !frag.targetAnchor) prepareTarget(frag, target);
		cancelMountToTarget(frag);
	} else mountToTarget(frag, target);
}
function mountToTarget(frag, resolved) {
	const target = prepareTarget(frag, resolved);
	if (target) {
		initChildren(frag);
		const parent = frag.anchor.parentNode;
		const early = !parent.isConnected;
		const prev = earlyHost;
		if (early) earlyHost = earlyHost || parent.getRootNode();
		try {
			mount(frag, target, frag.targetAnchor, 2);
		} finally {
			if (early) earlyHost = prev;
		}
		cancelMountToTarget(frag);
	} else if (!!(process.env.NODE_ENV !== "production")) warn(`Invalid Teleport target on ${frag.targetAnchor ? "update" : "mount"}:`, target, `(${typeof target})`);
}
function handlePropsUpdate(frag) {
	if (isHydrating) return;
	const parent = frag.anchor ? frag.anchor.parentNode : null;
	if (!parent) return;
	if (isSuspenseEnabled$1 && frag.location === 0) {
		const suspense = frag.parentSuspense !== void 0 ? frag.parentSuspense : frag.ctx.suspense;
		if (suspense && suspense.pendingBranch) {
			queueTargetUpdate(frag);
			return;
		}
	}
	if (initTeleportProps) {
		const deferred = isTeleportDeferred(frag.resolvedProps);
		if (frag.isDisabled) {
			if (deferred) deferredContent++;
			try {
				initChildren(frag);
				mount(frag, parent, frag.anchor, 1);
			} finally {
				if (deferred) deferredContent--;
			}
			if (frag.targetAnchor) return;
		}
		if (deferred) {
			queueTargetUpdate(frag);
			return;
		}
	}
	if (!frag.targetAnchor && (earlyHost || !parent.isConnected)) waitForSource(frag, parent);
	else if (initTeleportProps && frag.isDisabled) prepareTarget(frag);
	else mountToTarget(frag);
}
function waitForSource(frag, parent) {
	queueTargetUpdate(frag);
	if (initTeleportProps && deferredContent) return;
	if (!frag.connectHost) {
		const host = earlyHost || parent.getRootNode();
		(host.$tp || (host.$tp = [])).push(frag);
		frag.connectHost = host;
		if (!waitingTeleports++) setConnectTeleports(connectTeleportsImpl);
	}
}
function stopWaiting(frag) {
	const host = frag.connectHost;
	if (!host) return;
	frag.connectHost = void 0;
	if (!--waitingTeleports) setConnectTeleports(void 0);
	const list = host.$tp;
	if (list) {
		remove$1(list, frag);
		if (!list.length) host.$tp = void 0;
	}
}
function connectTeleportsImpl(node, parent) {
	const list = node.$tp;
	node.$tp = void 0;
	const host = earlyHost || (parent.isConnected ? void 0 : parent.getRootNode());
	if (host) {
		const hostList = host.$tp || (host.$tp = []);
		for (const teleport of list) {
			teleport.connectHost = host;
			hostList.push(teleport);
		}
	} else for (const teleport of list) if (teleport.connectHost) {
		stopWaiting(teleport);
		const target = findTarget(teleport);
		if (target) mountQueued(teleport, target);
	}
}
function cancelMountToTarget(frag) {
	stopWaiting(frag);
	if (frag.mountToTargetJob) {
		frag.mountToTargetJob.flags |= 4;
		frag.mountToTargetJob = void 0;
	}
}
function clearNodes(frag, parent) {
	remove(frag.nodes, parent);
	frag.nodes = [];
	frag.location = 0;
	frag.container = void 0;
}
function disposeTarget(frag) {
	cancelMountToTarget(frag);
	if (frag.location === 2) clearNodes(frag, frag.targetStart && frag.targetStart.parentNode || frag.targetAnchor && frag.targetAnchor.parentNode || void 0);
	removeAnchor(frag.targetStart);
	removeAnchor(frag.targetAnchor);
	frag.targetStart = frag.targetAnchor = frag.target = void 0;
}
function removeAnchor(node) {
	const parent = node && node.parentNode;
	if (parent) parent.removeChild(node);
}
function hydrateTeleport(frag) {
	const node = currentHydrationNode;
	if (!node || !isComment(node, "teleport start")) {
		replaceHydrationUnit(node, "teleport", (container, next) => {
			frag.placeholder = !!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment("teleport start") : /* @__PURE__ */ createTextNode("");
			frag.anchor = resolveFragmentAnchor(void 0, "teleport end");
			container.insertBefore(frag.placeholder, next);
			container.insertBefore(frag.anchor, next);
			handlePropsUpdate(frag);
			return frag.anchor;
		});
		return;
	}
	const target = frag.target = resolveTarget(frag.resolvedProps, querySelector);
	const placeholder = frag.placeholder = node;
	const anchor = frag.anchor = claimAnchor(locateEndAnchor(placeholder, "teleport start", "teleport end"));
	const targetNode = target && (target._lpa || target.firstChild);
	if (frag.isDisabled) {
		const mainParent = anchor.parentNode;
		setCurrentHydrationNode(placeholder.nextSibling, mainParent);
		frag.location = 1;
		frag.container = mainParent;
		if (target) hydrateTargetAnchors(frag, target, targetNode);
		else frag.targetStart = frag.targetAnchor = null;
		initChildren(frag);
		trimHydrationBoundary(anchor);
	} else if (target) {
		hydrateTargetAnchors(frag, target, targetNode);
		frag.location = 2;
		if (frag.targetAnchor) {
			setCurrentHydrationNode(frag.targetStart ? frag.targetStart.nextSibling : targetNode, target);
			initChildren(frag);
			trimHydrationBoundary(frag.targetAnchor);
		} else {
			target.appendChild(frag.targetStart = /* @__PURE__ */ createTextNode(""));
			target.appendChild(frag.targetAnchor = claimAnchor(/* @__PURE__ */ createTextNode("")));
			if (!isMismatchAllowed(target, 1)) {
				if (!!(process.env.NODE_ENV !== "production") || __VUE_PROD_HYDRATION_MISMATCH_DETAILS__) warn(`Hydration children mismatch on`, target, `\nServer rendered element contains fewer child nodes than client nodes.`);
				logMismatchError();
			}
			runWithoutHydration(() => {
				initChildren(frag);
				const prevSub = setActiveSub();
				try {
					insert(frag.nodes, target, frag.targetAnchor);
				} finally {
					setActiveSub(prevSub);
				}
			});
		}
	}
	setCurrentHydrationNode(anchor.nextSibling, anchor.parentNode);
}
function hydrateTargetAnchors(frag, target, targetNode) {
	let targetAnchor = targetNode;
	while (targetAnchor) {
		if (targetAnchor.nodeType === 8) {
			if (targetAnchor.data === "teleport start anchor") frag.targetStart = targetAnchor;
			else if (targetAnchor.data === "teleport anchor") {
				frag.targetAnchor = claimAnchor(targetAnchor);
				target._lpa = targetAnchor.nextSibling;
				break;
			}
		}
		targetAnchor = targetAnchor.nextSibling;
	}
}
// packages/runtime-vapor/src/apiDefineCustomElement.ts
const vaporCustomElementHydrates = /* @__PURE__ */ new WeakMap();
/*@__NO_SIDE_EFFECTS__*/
function defineVaporCustomElement(options, extraOptions, _createApp, _hydrate) {
	let Comp = /* @__PURE__ */ defineVaporComponent(options, extraOptions);
	if (isPlainObject(Comp)) Comp = extend$1({}, Comp, extraOptions);
	class VaporCustomElement extends VaporElement {
		constructor(initialProps) {
			super(Comp, initialProps, _createApp);
		}
	}
	VaporCustomElement.def = Comp;
	if (_hydrate) vaporCustomElementHydrates.set(VaporCustomElement, _hydrate);
	return VaporCustomElement;
}
const defineVaporSSRCustomElement = /* @__NO_SIDE_EFFECTS__ */ ((options, extraOptions) => {
	return /* @__PURE__ */ defineVaporCustomElement(options, extraOptions, createVaporSSRApp$1, withHydration);
});
var VaporElement = class extends VueElementBase {
	constructor(def, props = {}, createAppFn = createVaporApp$1) {
		super(def, /* @__PURE__ */ shallowReactive(props), createAppFn);
	}
	_needsHydration() {
		const hydrate = vaporCustomElementHydrates.get(this.constructor);
		if (this.shadowRoot && hydrate) return true;
		else if (!!(process.env.NODE_ENV !== "production") && this.shadowRoot) warn("Custom element has pre-rendered declarative shadow root but is not defined as hydratable. Use `defineVaporSSRCustomElement`.");
		return false;
	}
	_mount(def) {
		if ((!!(process.env.NODE_ENV !== "production") || __VUE_PROD_DEVTOOLS__) && !def.name) def.name = "VaporElement";
		this._app = this._createApp(this._def);
		this._inheritParentContext();
		if (this._def.configureApp) this._def.configureApp(this._app);
		flushOnAppMount(() => {
			const hydrate = vaporCustomElementHydrates.get(this.constructor);
			if (this.shadowRoot && hydrate) hydrate(this._root, this._createComponent.bind(this));
			else this._createComponent();
			this._app.mount(this._root);
		}, getNextUid());
	}
	_update() {
		if (!!(process.env.NODE_ENV !== "production") && !this._instance) {
			const app = this._app;
			unmountComponent(app._ceComponent, this._root);
			this._createComponent();
			mountComponent(app._ceComponent, this._root);
			app._instance = app._ceComponent;
		}
	}
	_unmount() {
		if (this._app) this._app.unmount();
		if (this._instance && this._instance.ce) this._instance.ce = void 0;
		this._app = this._instance = null;
	}
	_createComponent() {
		registerCustomElementSlot(createCustomElementSlot);
		const ce = (instance) => {
			this._app._ceComponent = this._instance = instance;
			this._processInstance();
		};
		createComponent(this._def, { $: [() => this._props] }, this.shadowRoot ? void 0 : this._createSlots(), void 0, void 0, this._app._context, true, ce);
	}
	/**
	* Only called when shadowRoot is false. The light DOM children parsed on
	* connect become static slots, so `<slot/>` outlets render them in place
	* through the normal slot pipeline instead of a native outlet that has to
	* be replaced after mount.
	*/
	_createSlots() {
		const parsed = this._slots;
		if (!parsed) return;
		const scopeId = isScopeIdEnabled && this._def.__scopeId;
		let slots;
		for (const name in parsed) {
			const nodes = parsed[name];
			if (scopeId) {
				const ids = [scopeId + "-s"];
				for (const n of nodes) if (n.nodeType === 1) setElementScopeIdsDeep(n, ids);
			}
			(slots || (slots = {}))[name] = () => nodes;
		}
		return slots;
	}
};
function createCustomElementSlot(name, slotProps, fallback, once, isStatic, outletCtx, flattened, insertionParent, insertionAnchor) {
	const hydrationCursor = isHydrating ? captureHydrationCursor() : false;
	const outlet = withRenderContext(outletCtx, () => new DynamicFragment(132 | flattened | (isStatic ? SLOT_STATIC : 0), !!(process.env.NODE_ENV !== "production") ? "slot" : void 0, false, false, insertionAnchor, insertionParent));
	const el = isHydrating ? (locateHydrationNode(), adoptElement(currentHydrationNode, "slot", void 0, true)) : /* @__PURE__ */ createElement("slot");
	if (isScopeIdEnabled) {
		const scopeIds = getCurrentScopeIds();
		if (scopeIds && (!isHydrating || isRecreatedNode(el))) setElementScopeIds(el, scopeIds);
	}
	const setSlotProps = () => {
		const slotName = isFunction(name) ? name() : name;
		setDynamicProps(el, [slotProps, slotName !== "default" ? { name: slotName } : {}]);
	};
	if (once) setSlotProps();
	else renderEffect(setSlotProps);
	if (fallback) {
		const fallbackFn = fallback;
		runWithRenderCtx(outlet, () => {
			if (isHydrating && !isRecreatedNode(el)) hydrateElementChildren(el, () => {
				registerNestedVDOMCleanup(hydrateBlock(fallbackFn));
			});
			else {
				const mountFallback = () => {
					const block = fallbackFn();
					insert(block, el);
					registerNestedVDOMCleanup(block);
				};
				if (isHydrating) runWithoutHydration(mountFallback);
				else mountFallback();
			}
		});
	}
	outlet.nodes = el;
	finishBlockCreation(outlet, outlet.anchor, hydrationCursor, insertionParent, insertionAnchor, true);
	return outlet;
}
// packages/runtime-vapor/src/dom/template.ts
/*@__NO_SIDE_EFFECTS__*/
function template(html, flags = 0, ns) {
	const root = !!(flags & 1);
	const isStatic = !!(flags & 2);
	let node;
	let adoptTarget;
	let rootMeta;
	const getRootMeta = () => {
		if (!rootMeta) {
			rootMeta = EMPTY_OBJ;
			if (html.includes(" class=") || html.includes(" style=")) {
				const el = node || (node = parseTemplate(html, ns));
				const style = el.getAttribute("style");
				rootMeta = {
					cls: el.getAttribute("class") || void 0,
					sty: style ? parseStringStyle(style) : void 0
				};
			}
		}
		return rootMeta;
	};
	const isText = html[0] !== "<";
	return () => {
		if (node && !(flags & 256) && !isHydrating && !insertionParent && !(isScopeIdEnabled && (isSlotOutletEnabled || isInteropEnabled) && currentRenderContext.slotScopeIds)) {
			const ret = node.cloneNode(true);
			if (!!(process.env.NODE_ENV !== "production")) setElementOwner(ret);
			if (root) ret.$root = getRootMeta;
			return ret;
		}
		let hydrationCursor = false;
		if (insertionParent) {
			if (isHydrating) hydrationCursor = enterHydrationCursor((adoptTarget || (adoptTarget = parseAdoptTarget(html, isStatic, ns))).blank);
			else resetInsertionState();
		}
		if (isHydrating) {
			if (!hydrationCursor) locateComponentRoot();
			let adopted;
			const target = isStatic && html === "" ? currentHydrationNode : null;
			if (target && !isClaimedAnchor(target) && !isBoundaryMarker(target)) {
				adopted = target;
				if (!node) node = adopted.cloneNode(true);
				advanceHydrationNode(adopted);
				if (!!(process.env.NODE_ENV !== "production")) setElementOwner(adopted);
			} else adopted = adoptTemplate(currentHydrationNode, html, ns, hydrationCursor, adoptTarget || (adoptTarget = parseAdoptTarget(html, isStatic, ns)));
			if (root) {
				getRootMeta.getAttr || (getRootMeta.getAttr = (key) => html.includes(" " + key) ? (node || (node = parseTemplate(html, ns))).getAttribute(key) : null);
				adopted.$root = getRootMeta;
			} else if (isInteropEnabled && html) {
				const boundary = currentRenderContext.slotBoundary;
				if (boundary && boundary.fallthroughOwner) adopted.$tpl = getRootMeta;
			}
			exitHydrationCursor(hydrationCursor);
			return adopted;
		}
		if (!node && isText) return /* @__PURE__ */ createTextNode(html);
		let source = node || (node = parseTemplate(html, ns));
		if (flags & 256) {
			const ids = getPageScopeIds();
			if (ids) source = getStampedTemplate(source, ids);
		}
		if (isScopeIdEnabled && (isSlotOutletEnabled || isInteropEnabled)) {
			const scopeIds = currentRenderContext.slotScopeIds;
			if (scopeIds) source = getStampedTemplate(source, scopeIds);
		}
		const ret = source.cloneNode(true);
		if (!!(process.env.NODE_ENV !== "production")) setElementOwner(ret);
		if (root) ret.$root = getRootMeta;
		return ret;
	};
}
// packages/runtime-vapor/src/dom/slotText.ts
/*@__NO_SIDE_EFFECTS__*/
function slotTextTemplate(raw, flags = 0, ns) {
	const ordinary = /* @__PURE__ */ template(raw, flags, ns);
	let text;
	return (textMode) => {
		if (!textMode) return ordinary();
		if (!text) {
			const value = normalizeUniText$1(raw);
			text = /* @__PURE__ */ template(value, value ? flags : flags & -3, ns);
		}
		const node = text();
		node.$uniText = true;
		return node;
	};
}
function setSlotText(node, value) {
	setText(node, node.$uniText ? normalizeUniText$1(value) : value);
}
// packages/runtime-vapor/src/apiCreateIf.ts
function hasBranchBit(mask, i) {
	return !!(mask && (typeof mask === "number" ? mask : mask[i >> 5]) & 1 << i);
}
function createIf(select, render, flags = 0, noScopeMask, multiRootMask) {
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	if (!isHydrating) resetInsertionState();
	let hydrationCursor = false;
	let anchor;
	const inChain = !!(flags & 2);
	let frag;
	if (flags & 1) {
		const raw = select();
		const i = inChain ? raw : raw ? 0 : -1;
		const isEmpty = i < 0;
		const keepAliveCtx = !isEmpty && isKeepAliveEnabled$1 && !_insertionParent && hasBranchBit(multiRootMask, i) ? getKeepAliveContext(currentInstance) : void 0;
		if (isHydrating) {
			let branchRender = isEmpty ? void 0 : inChain ? () => render(i) : render;
			if (branchRender && keepAliveCtx) branchRender = keepAliveCtx.uncached(branchRender);
			hydrationCursor = enterHydrationCursor();
			frag = hydrateOnceIf(branchRender, hydrateIfBranch(!isEmpty && hasBranchBit(multiRootMask, i), inChain ? isEmpty ? ~i : i : -1));
		} else frag = isEmpty ? [claimUntrackedAnchor(!!(process.env.NODE_ENV !== "production") ? /* @__PURE__ */ createComment("if") : /* @__PURE__ */ createTextNode())] : keepAliveCtx ? keepAliveCtx.uncached(inChain ? () => render(i) : render)() : inChain ? render(i) : render();
	} else {
		const index = flags >> 3;
		const keyed = index > 0;
		const dynamicFragment = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "if" : void 0, keyed, !!(flags & 4), _insertionAnchor, _insertionParent);
		anchor = dynamicFragment.anchor;
		frag = dynamicFragment;
		hydrationCursor = mountIf(dynamicFragment, select, render, inChain, keyed ? index - 1 : 0, noScopeMask, multiRootMask);
	}
	finishBlockCreation(frag, anchor, hydrationCursor, _insertionParent, _insertionAnchor);
	return frag;
}
function mountIf(frag, select, render, inChain, keyBase, noScopeMask, multiRootMask) {
	let hydrationCursor = false;
	renderEffect(() => {
		const raw = select();
		const i = inChain ? raw : raw ? 0 : -1;
		const ok = i >= 0;
		const key = ok ? keyBase + i : void 0;
		const noScope = ok && hasBranchBit(noScopeMask, i);
		if (isHydrating) {
			const idx = ok ? i : ~i;
			const isMultiRoot = ok && hasBranchBit(multiRootMask, idx);
			const keepAliveCtx = isKeepAliveEnabled$1 && isMultiRoot && !(frag.__vf & 131072) && frag.keepAliveCtx;
			const branchRender = !ok ? void 0 : keepAliveCtx ? keepAliveCtx.uncached(inChain ? () => render(idx) : render) : render;
			hydrationCursor = enterHydrationCursor();
			updateHydratingIf(frag, hydrateIfBranch(isMultiRoot, inChain ? idx : -1), branchRender, key, noScope, inChain && branchRender === render ? idx : void 0);
		} else if (isKeepAliveEnabled$1 && ok && multiRootMask && !(frag.__vf & 131072) && frag.keepAliveCtx && hasBranchBit(multiRootMask, i)) {
			if (key !== frag.current) frag.update(frag.keepAliveCtx.uncached(inChain ? () => render(i) : render), key, noScope);
		} else frag.update(ok ? render : void 0, key, noScope, void 0, ok && inChain ? i : void 0);
	});
	return hydrationCursor;
}
// packages/runtime-vapor/src/apiCreateFragment.ts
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
function createKeyedFragment(key, render, trackSlotBoundary = false) {
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	if (!isHydrating) resetInsertionState();
	const hydrationCursor = isHydrating ? captureHydrationCursor() : false;
	const frag = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "keyed" : void 0, true, trackSlotBoundary, _insertionAnchor, _insertionParent);
	if (isHydrating) locateHydrationNode();
	renderEffect(() => frag.update(render, key()));
	finishBlockCreation(frag, frag.anchor, hydrationCursor, _insertionParent, _insertionAnchor);
	return frag;
}
// packages/runtime-vapor/src/apiCreateFor.ts
const createFor = (src, renderItem, getKey, flags = 0) => {
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	let hydrationCursor = false;
	if (isHydrating) hydrationCursor = enterHydrationCursor();
	else resetInsertionState();
	let isMounted = false;
	let oldBlocks = [];
	let newBlocks;
	let newKeys;
	let parent;
	let held = false;
	let parentAnchor;
	if (!isHydrating) {
		parentAnchor = resolveFragmentAnchor(_insertionAnchor, "for");
		if (parentAnchor === _insertionAnchor) parent = parentAnchor.parentNode;
	}
	const slotBoundary = isSlotFragmentEnabled && flags & 32 ? currentRenderContext.slotBoundary : null;
	const frag = new ForFragment(oldBlocks);
	const instance = currentInstance;
	const isComponent = !!(flags & 2);
	const canUseFastRemove = !!(flags & 1) && !isComponent;
	const isSingleNode = !!(flags & 8);
	const isFragment = !!(flags & 16);
	const wrappedRows = !!(flags & 64);
	const ctx = isTransitionEnabled && _insertionParent ? nestedContentContext() : currentRenderContext;
	if (!!(process.env.NODE_ENV !== "production") && !instance) warn("createFor() can only be used inside setup()");
	onScopeDispose(() => {
		stopBlockScopes$1(oldBlocks);
		if (newBlocks && newBlocks !== oldBlocks) stopBlockScopes$1(newBlocks);
		oldBlocks = [];
		newBlocks = [];
		newKeys = void 0;
	}, true);
	const renderList = () => {
		const source = normalizeSource$1(src());
		const sourceKeys = source.keys;
		const newLength = source.values.length;
		const oldLength = oldBlocks.length;
		newBlocks = new Array(newLength);
		newKeys = void 0;
		if (getKey) {
			if (!sourceKeys && !source.needsWrap) newKeys = getArrayKeys(source.values, newLength, getKey);
			else {
				newKeys = new Array(newLength);
				for (let i = 0; i < newLength; i++) {
					const value = getItemValue$1(source, i);
					newKeys[i] = sourceKeys ? getKey(value, sourceKeys[i], i) : getKey(value, i, void 0);
				}
			}
		}
		const prevSub = setActiveSub();
		const wasMounted = isMounted;
		let wasValid;
		if (isSlotFragmentEnabled && wasMounted && slotBoundary) wasValid = isValidSlot(frag);
		if (wasMounted && frag.bu) invokeArrayFns(frag.bu, frag.nodes);
		if (!wasMounted) {
			isMounted = true;
			if (isHydrating) hydrateList(source, newLength);
			else mountRange(source, 0, newLength, parentAnchor);
		} else {
			parent = parentAnchor.parentNode;
			held = isTransitionEnabled && isSlotFragmentEnabled ? !!slotBoundary && slotBoundary.isHolding() : false;
			if (!oldLength) mountRange(source, 0, newLength, parentAnchor);
			else if (!newLength) unmountAll(oldLength);
			else if (!getKey) {
				const commonLength = Math.min(newLength, oldLength);
				for (let i = 0; i < commonLength; i++) updateAt(newBlocks[i] = oldBlocks[i], source, i);
				for (let i = oldLength; i < newLength; i++) mount(source, i, parentAnchor);
				for (let i = newLength; i < oldLength; i++) unmount(oldBlocks[i]);
			} else {
				if (!!(process.env.NODE_ENV !== "production")) {
					const keyToIndexMap = /* @__PURE__ */ new Map();
					for (let i = 0; i < newLength; i++) {
						const key = newKeys[i];
						if (key != null) {
							if (keyToIndexMap.has(key)) warn(`Duplicate keys found during update:`, JSON.stringify(key), `Make sure keys are unique.`);
							keyToIndexMap.set(key, i);
						}
					}
				}
				patchKeyed(source, oldLength, newLength);
			}
		}
		oldBlocks = newBlocks;
		newKeys = void 0;
		frag.nodes = parentAnchor ? [newBlocks, parentAnchor] : [newBlocks];
		if (isSlotFragmentEnabled && wasMounted && slotBoundary && isValidSlot(frag) !== wasValid) slotBoundary.markDirty();
		if (wasMounted && frag.u) invokeArrayFns(frag.u, frag.nodes);
		setActiveSub(prevSub);
	};
	const needKey = renderItem.length > 1;
	const needIndex = renderItem.length > 2;
	const suspense = ctx.suspense;
	const insertForBlock = isSingleNode ? (block, anchor) => insertNode(block.nodes, parent, anchor, suspense) : isFragment ? (block, anchor) => insertFragment(block.nodes, parent, anchor, suspense) : (block, anchor) => insert(block.nodes, parent, anchor, suspense);
	const removeForBlock = isSingleNode ? (block) => removeNode(block.nodes, parent) : isFragment ? (block) => removeFragment(block.nodes, parent) : (block) => remove(block.nodes, parent);
	const mount = (source, idx, anchor, key = newKeys ? newKeys[idx] : void 0) => {
		const keys = source.keys;
		const itemRef = createShallowRef(getItemValue$1(source, idx));
		const keyRef = needKey ? createShallowRef(keys ? keys[idx] : idx) : void 0;
		const indexRef = needIndex ? createShallowRef(keys ? idx : void 0) : void 0;
		const block = new ForBlock(null, itemRef, keyRef, indexRef, key);
		const prevScope = setCurrentScope(block);
		let ok = false;
		try {
			block.nodes = renderItem(itemRef, keyRef, indexRef);
			ok = true;
		} finally {
			setCurrentScope(prevScope);
			if (!ok) block.stop();
		}
		newBlocks[idx] = block;
		if (isTransitionEnabled && frag.$transition) {
			const hooks = frag.$transition;
			if (hooks.g) hooks.g(block);
			else applyTransitionHooks(block.nodes, hooks);
		}
		if (frag.bm) invokeArrayFns(frag.bm, block.nodes);
		if (parent && !held) insertForBlock(block, anchor);
		return block;
	};
	const mountRange = (source, start, end, anchor) => {
		for (let i = start; i < end; i++) mount(source, i, anchor);
	};
	const patchKeyed = (source, oldLength, newLength) => {
		const commonLength = Math.min(oldLength, newLength);
		const values = !needKey && !source.needsWrap ? source.values : void 0;
		const endOffset = syncFromEnd(source, commonLength, values);
		const e1 = commonLength - endOffset;
		const e2 = oldLength - endOffset;
		const e3 = newLength - endOffset;
		const queuedIndices = [];
		let oldKeyIndexMap;
		const prev = oldBlocks;
		const next = newBlocks;
		const keys = newKeys;
		for (let i = 0; i < e1; i++) {
			const oldBlock = prev[i];
			if (oldBlock.key === keys[i]) {
				next[i] = oldBlock;
				if (values) updateItem(oldBlock.itemRef, values[i]);
				else updateAt(oldBlock, source, i);
			} else {
				queuedIndices.push(i);
				if (!oldKeyIndexMap) oldKeyIndexMap = /* @__PURE__ */ new Map();
				oldKeyIndexMap.set(oldBlock.key, i);
			}
		}
		if (!oldKeyIndexMap) {
			for (let i = e1; i < e2; i++) unmount(prev[i]);
			if (e1 < e3) {
				const anchor = findAnchor(e3, newLength, parentAnchor);
				mountRange(source, e1, e3, anchor);
			}
			return;
		}
		for (let i = e1; i < e3; i++) queuedIndices.push(i);
		for (let i = e1; i < e2; i++) oldKeyIndexMap.set(prev[i].key, i);
		let queuedLength = queuedIndices.length;
		let sources;
		let mountCounter = 0;
		for (let q = queuedLength - 1; q >= 0; q--) {
			const index = queuedIndices[q];
			const key = keys[index];
			const oldIndex = oldKeyIndexMap.get(key);
			if (oldIndex !== void 0) {
				oldKeyIndexMap.delete(key);
				const reusedBlock = next[index] = prev[oldIndex];
				updateAt(reusedBlock, source, index);
				if (!sources) sources = new Array(queuedLength).fill(0);
				sources[q] = oldIndex + 1;
			} else mountCounter++;
		}
		if (mountCounter === newLength) unmountAll(oldLength);
		else if (oldKeyIndexMap.size) for (const index of oldKeyIndexMap.values()) unmount(prev[index]);
		let sequence;
		const hasReuse = sources !== void 0;
		if (hasReuse) {
			sequence = planMoves$1(queuedIndices, sources, e2, e3);
			queuedLength = queuedIndices.length;
		}
		const allKept = hasReuse && sequence === void 0;
		let sequenceEnd = sequence ? sequence.length - 1 : -1;
		let scanFrom = newLength;
		let anchorNode = parentAnchor;
		for (let q = queuedLength - 1; q >= 0; q--) {
			const index = queuedIndices[q];
			let isKept = allKept && sources[q] !== 0;
			if (sequenceEnd >= 0 && sequence[sequenceEnd] === q) {
				sequenceEnd--;
				isKept = sources[q] !== 0;
			}
			if (isKept) continue;
			anchorNode = findAnchor(index + 1, scanFrom, anchorNode);
			scanFrom = index + 1;
			const block = next[index];
			if (block !== void 0) {
				if (!held) move(block.nodes, parent, anchorNode, 2);
			} else mount(source, index, anchorNode);
		}
	};
	const findAnchor = (from, to, fallback) => {
		for (let i = from; i < to; i++) {
			const node = getBlockFirstNode(newBlocks[i].nodes);
			if (node && node.parentNode === parent) return node;
		}
		return fallback;
	};
	const syncFromEnd = (source, limit, values) => {
		const prev = oldBlocks;
		const next = newBlocks;
		const keys = newKeys;
		let offset = 0;
		while (offset < limit) {
			const index = next.length - offset - 1;
			const block = prev[prev.length - offset - 1];
			if (block.key !== keys[index]) break;
			if (values) updateItem(block.itemRef, values[index]);
			else updateAt(block, source, index);
			next[index] = block;
			offset++;
		}
		return offset;
	};
	const updateAt = (block, source, idx) => {
		updateItem(block.itemRef, getItemValue$1(source, idx));
		if (!needKey) return;
		const keys = source.keys;
		const keyRef = block.keyRef;
		const key = keys ? keys[idx] : idx;
		if (key !== keyRef._value) keyRef.value = key;
		if (needIndex) {
			const indexRef = block.indexRef;
			const index = keys ? idx : void 0;
			if (index !== indexRef._value) indexRef.value = index;
		}
	};
	function hydrateList(source, newLength) {
		const open = claimFragmentStart();
		if (!open) {
			replaceHydrationUnit(currentHydrationNode, `v-for fragment`, (container, next) => {
				parentAnchor = resolveFragmentAnchor(void 0, "for");
				container.insertBefore(parentAnchor, next);
				parent = container;
				mountRange(source, 0, newLength, parentAnchor);
				return parentAnchor;
			});
			return;
		}
		let row = 0;
		const mountRow = () => mount(source, row, parentAnchor).nodes;
		for (let i = 0; i < newLength; i++) {
			const node = currentHydrationNode;
			if (!node || isRangeEnd(node)) {
				if (!isRecreatedNode(node)) warnHydrationNodeMismatch(node, `v-for item`);
				parentAnchor = claimAnchor(node || locateEndAnchor(open));
				parent = parentAnchor.parentNode;
				runWithoutHydration(() => {
					for (; i < newLength; i++) mount(source, i, parentAnchor);
				});
				advanceHydrationNode(parentAnchor);
				return;
			}
			let rowStart = null;
			if (wrappedRows && isComment(node, "[")) {
				rowStart = node;
				setCurrentHydrationNode(node.nextSibling);
			}
			row = i;
			hydrateBlock(mountRow);
			if (rowStart) {
				const close = locateClaimedEnd(rowStart);
				trimHydrationBoundary(close);
				setCurrentHydrationNode(close.nextSibling);
			}
		}
		parentAnchor = claimAnchor(locateClaimedEnd(open));
		trimHydrationBoundary(parentAnchor);
		advanceHydrationNode(parentAnchor);
	}
	const unmount = (block, doRemove = true) => {
		if (!isComponent) block.stop();
		if (doRemove) removeForBlock(block);
		else if (isInteropEnabled) unmountVDOM(block);
		if (isComponent) block.stop();
	};
	const unmountAll = (oldLength) => {
		if (frag.resetListeners) for (const fn of frag.resetListeners) fn();
		if (canUseFastRemove && !isInteropEnabled) for (let i = 0; i < oldLength; i++) oldBlocks[i].stop();
		else for (let i = 0; i < oldLength; i++) unmount(oldBlocks[i], !canUseFastRemove);
		if (canUseFastRemove) {
			parent.textContent = "";
			parent.appendChild(parentAnchor);
		}
	};
	if (flags & 4) withRenderContext(ctx, renderList);
	else renderEffect(() => withRenderContext(ctx, renderList));
	finishBlockCreation(frag, parentAnchor, hydrationCursor, _insertionParent, _insertionAnchor);
	return frag;
};
function runSelectorOpers(opers) {
	if (opers !== void 0) {
		if (isArray(opers)) for (const oper of opers) oper();
		else opers();
	}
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
function createSelector(source) {
	if (inOnce) {
		const register = (_key, oper) => {
			oper();
		};
		register.reset = NOOP;
		return register;
	}
	const operMap = /* @__PURE__ */ new Map();
	let activeKey;
	let activeOpers;
	let initialized = false;
	let generation = 0;
	const effect = new RenderEffect(() => {
		const newKey = source();
		if (!initialized) {
			initialized = true;
			activeKey = newKey;
			return;
		}
		if (!hasChanged(newKey, activeKey)) return;
		const prevOpers = activeOpers;
		activeKey = newKey;
		activeOpers = void 0;
		const prevSub = setActiveSub();
		try {
			runSelectorOpers(prevOpers);
			runSelectorOpers(activeOpers = operMap.get(activeKey));
		} finally {
			setActiveSub(prevSub);
		}
	});
	effect.order = 1e400;
	effect.run();
	const register = (key, oper) => {
		oper();
		let opers = operMap.get(key);
		if (opers === void 0) opers = oper;
		else if (isArray(opers)) {
			opers.push(oper);
			opers = void 0;
		} else opers = [opers, oper];
		if (opers !== void 0) {
			operMap.set(key, opers);
			if (key === activeKey) activeOpers = opers;
		}
		const myGen = generation;
		onScopeDispose(() => {
			if (myGen !== generation) return;
			const list = operMap.get(key);
			if (list === void 0) return;
			if (list === oper || isArray(list) && list.length === 1) {
				operMap.delete(key);
				if (key === activeKey) activeOpers = void 0;
			} else if (isArray(list)) {
				const idx = list.indexOf(oper);
				if (idx !== -1) list.splice(idx, 1);
			}
		}, true);
	};
	register.reset = () => {
		operMap.clear();
		activeOpers = void 0;
		generation++;
	};
	return register;
}
/**
* Decides which reused blocks may stay where they are: the longest increasing
* subsequence of their old indices is already in relative order, so only the
* blocks outside it need a DOM move. Returns that subsequence as indices into
* `sources`, or `undefined` when no reused block has to move at all.
*
* Two planners, picked by how dense the change is across the range it touches:
*
* - dense (the queued indices cover at least half of the range they span):
*   pull the in-place matches in that range into the plan too and run an
*   unbounded LIS, which is move-count minimal like vdom's. The range is at
*   most `2 * queuedIndices.length` wide here, so this stays O(queued).
* - sparse (a couple of rows moved across an otherwise untouched list, e.g. a
*   far swap): keep the in-place matches pinned, which costs nothing but
*   bounds each segment's LIS by its stationary neighbours. Not minimal in
*   general, but it never walks the untouched majority.
*
* Both arrays are expanded in place on the dense path.
*/
function planMoves$1(queuedIndices, sources, e2, e3) {
	let queuedLength = queuedIndices.length;
	const denseLength = e3 - queuedIndices[0];
	const isDense = queuedLength * 2 >= denseLength;
	let moved = false;
	let maxSource = 0;
	if (isDense) {
		let read = queuedLength - 1;
		queuedIndices.length = sources.length = denseLength;
		for (let write = denseLength - 1, index = e3 - 1; write >= 0; write--, index--) {
			if (read >= 0 && queuedIndices[read] === index) sources[write] = sources[read--];
			else sources[write] = index + 1;
			queuedIndices[write] = index;
		}
		queuedLength = denseLength;
		for (let q = 0; q < queuedLength; q++) {
			const value = sources[q];
			if (value !== 0) {
				if (value < maxSource) moved = true;
				else maxSource = value;
			}
		}
	} else {
		let seg = 0;
		while (seg < queuedLength) {
			let segEnd = seg;
			while (segEnd + 1 < queuedLength && queuedIndices[segEnd + 1] === queuedIndices[segEnd] + 1) segEnd++;
			const lowerBound = queuedIndices[seg] - 1;
			const nextIndex = queuedIndices[segEnd] + 1;
			const upperBound = nextIndex < e3 ? nextIndex : e2;
			for (let q = seg; q <= segEnd; q++) {
				const value = sources[q];
				const oldIndex = value - 1;
				if (oldIndex <= lowerBound || oldIndex >= upperBound) sources[q] = 0;
				else if (value < maxSource) moved = true;
				else maxSource = value;
			}
			seg = segEnd + 1;
		}
	}
	return moved ? getSequence(sources) : void 0;
}
function stopBlockScopes$1(blocks) {
	for (let i = 0; i < blocks.length; i++) {
		const block = blocks[i];
		if (block) block.stop();
	}
}
function isSameMapKey(a, b) {
	return Object.is(a, b) || a === 0 && b === 0;
}
function createForSlots(rawSource, renderSlot, getName, getKey) {
	enableDynamicSlots();
	let slots;
	const arity = renderSlot.length;
	return () => {
		const source = normalizeSource$1(rawSource());
		const keys = source.keys;
		const next = /* @__PURE__ */ new Map();
		let unchanged = slots && source.values.length === slots.size;
		for (let i = 0; i < source.values.length; i++) {
			const item = getItemValue$1(source, i);
			const itemKey = keys ? keys[i] : i;
			const index = keys ? i : void 0;
			const name = String(getName(item, itemKey, index));
			const key = getKey && getKey(item, itemKey, index);
			let slot = slots && slots.get(name);
			if (slot && isSameMapKey(slot.key, key)) {
				if (slot.position !== i) unchanged = false;
				slot.position = i;
				slot.itemRef.value = item;
				if (slot.keyRef) slot.keyRef.value = itemKey;
				if (slot.indexRef) slot.indexRef.value = index;
			} else {
				unchanged = false;
				const itemRef = createShallowRef(item);
				const keyRef = arity > 1 ? createShallowRef(itemKey) : void 0;
				const indexRef = arity > 2 ? createShallowRef(index) : void 0;
				slot = {
					fn: renderSlot(itemRef, keyRef, indexRef),
					key,
					position: i,
					itemRef,
					keyRef,
					indexRef
				};
			}
			next.set(name, slot);
		}
		return unchanged ? slots : slots = next;
	};
}
function normalizeSource$1(source) {
	let values = source;
	let needsWrap = false;
	let isReadonlySource = false;
	let keys;
	if (isArray(source)) {
		if (/* @__PURE__ */ isReactive(source)) {
			needsWrap = !/* @__PURE__ */ isShallow(source);
			values = shallowReadArray(source);
			isReadonlySource = /* @__PURE__ */ isReadonly(source);
		}
	} else if (isString(source)) values = source.split("");
	else if (typeof source === "number") {
		if (!Number.isInteger(source) || source < 0) {
			if (!!(process.env.NODE_ENV !== "production")) warn(`The v-for range expects a positive integer value but got ${source}.`);
			values = [];
		} else {
			values = new Array(source);
			for (let i = 0; i < source; i++) values[i] = i + 1;
		}
	} else if (isObject(source)) {
		if (source[Symbol.iterator]) values = Array.from(source);
		else {
			keys = Object.keys(source);
			values = new Array(keys.length);
			for (let i = 0, l = keys.length; i < l; i++) values[i] = source[keys[i]];
		}
	} else values = [];
	return {
		values,
		needsWrap,
		isReadonlySource,
		keys
	};
}
function getArrayKeys(values, length, getKey) {
	const keys = new Array(length);
	for (let i = 0; i < length; i++) keys[i] = getKey(values[i], i, void 0);
	return keys;
}
function updateItem(itemRef, value) {
	if (value !== itemRef._value) itemRef.value = value;
}
function getItemValue$1(source, idx) {
	const value = source.values[idx];
	if (!source.needsWrap) return value;
	return source.isReadonlySource ? toReadonly(toReactive(value)) : toReactive(value);
}
function getRestElement(val, keys) {
	const res = {};
	for (const key of Object.keys(val)) if (!keys.includes(key)) res[key] = val[key];
	return res;
}
function getDefaultValue(val, getDefaultVal) {
	return val === void 0 ? getDefaultVal() : val;
}
// packages/runtime-vapor/src/apiTemplateRef.ts
function getTemplateRefUpdateFragment(el) {
	if (isFragmentRefEnabled && isDynamicFragment(el)) return el;
	if (isAsyncComponentEnabled && isVaporComponent(el) && isAsyncWrapper(el)) return el.block;
}
/**
* Slot outlets and dynamic or async components can swap their inner block. A ref
* has to be re-applied after the fragment settles. Registration is idempotent
* per (el, owner) pair: `getTemplateRefUpdateFragment` reads the async
* wrapper's mutable `block`, so the resolved fragment is compared by identity
* rather than with a "registered once" flag.
*/
function registerFragmentRefUpdate(el, state, reapply) {
	const frag = getTemplateRefUpdateFragment(el);
	const registeredFrag = state && state.registeredFrag;
	if (frag && registeredFrag !== frag) {
		if (isFragmentRefEnabled && isDynamicFragment(el)) {
			var _ref;
			let nestedFrag;
			const onAsyncUpdate = () => {
				const inner = frag.nodes;
				if (isVaporComponent(inner) && inner.block === nestedFrag && !inner.isDeactivated && !inner.isUnmounted) reapply();
			};
			const onUpdate = () => {
				if (isAsyncComponentEnabled) nestedFrag = syncNestedAsyncRefUpdate(frag, nestedFrag, onAsyncUpdate);
				reapply();
			};
			const updates = frag.__vf & 256 ? (_ref = frag).refUpdates || (_ref.refUpdates = []) : frag.u || (frag.u = []);
			updates.push(onUpdate);
			onScopeDispose(() => {
				remove$1(updates, onUpdate);
				if (isAsyncComponentEnabled && nestedFrag) {
					remove$1(nestedFrag.u, onAsyncUpdate);
					nestedFrag = void 0;
				}
				if (state) state.registeredFrag = void 0;
			});
			if (isAsyncComponentEnabled) nestedFrag = syncNestedAsyncRefUpdate(frag, void 0, onAsyncUpdate);
		} else {
			(frag.u || (frag.u = [])).push(reapply);
			onScopeDispose(() => {
				remove$1(frag.u, reapply);
				if (state) state.registeredFrag = void 0;
			});
		}
		return frag;
	}
	return registeredFrag;
}
function syncNestedAsyncRefUpdate(frag, registeredFrag, onUpdate) {
	const inner = frag.nodes;
	const next = isVaporComponent(inner) && isAsyncWrapper(inner) && isDynamicFragment(inner.block) ? inner.block : void 0;
	if (next !== registeredFrag) {
		if (registeredFrag) remove$1(registeredFrag.u, onUpdate);
		if (next) (next.u || (next.u = [])).push(onUpdate);
	}
	return next;
}
function ensureCleanup(el) {
	let cleanupRef = refCleanups.get(el);
	if (!cleanupRef) {
		refCleanups.set(el, cleanupRef = { fn: NOOP });
		onScopeDispose(() => {
			invalidatePendingRef(el);
			const prevSub = setActiveSub();
			try {
				cleanupRef.fn();
			} finally {
				setActiveSub(prevSub);
			}
			refCleanups.delete(el);
		});
	}
	return cleanupRef;
}
function createTemplateRefSetter() {
	const instance = getScopeOwner();
	const stateMap = /* @__PURE__ */ new WeakMap();
	return (el, ref, refFor, refKey) => {
		let state = stateMap.get(el);
		if (!state) stateMap.set(el, state = {
			ref,
			suspense: currentRenderContext.suspense
		});
		setTemplateRefWithState(instance, el, state, ref, refFor, refKey);
	};
}
function setTemplateRefWithState(instance, el, state, ref, refFor, refKey) {
	state.ref = ref;
	state.refFor = refFor;
	state.refKey = refKey;
	const effect = activeSub;
	if (isFragmentRefEnabled || isAsyncComponentEnabled) state.registeredFrag = registerFragmentRefUpdate(el, state, () => {
		if (effect && effect.dirty) return;
		setRef$1(instance, state.suspense, el, state.ref, state.oldRef, state.refFor, state.refKey);
		state.oldRef = state.ref;
	});
	setRef$1(instance, state.suspense, el, ref, state.oldRef, refFor, refKey);
	state.oldRef = ref;
}
function createRefWriter(refs, setupState, canSetSetupRef, ref, refKey) {
	const _isString = isString(ref);
	if (!_isString && !(!_isString && /* @__PURE__ */ isRef(ref))) {
		if (!!(process.env.NODE_ENV !== "production") && ref != null) warn("Invalid template ref type:", ref, `(${typeof ref})`);
		return;
	}
	return (value) => {
		if (_isString) {
			refs[ref] = value;
			if (!!(process.env.NODE_ENV !== "production") && canSetSetupRef(ref)) setupState[ref] = value;
		} else {
			if (!(!!(process.env.NODE_ENV !== "production") && knownTemplateRefs.has(ref)) && !(refKey && isTemplateRefKey(refs, refKey))) ref.value = value;
			if (refKey) refs[refKey] = value;
		}
	};
}
/**
* Lightweight path for static `ref="foo"` bindings (outside `v-for`, not a
* function ref). Supports plain elements, components, teleports, dynamic/async
* components, and VDOM interop while keeping dynamic/function/`ref_for` ref
* machinery tree-shakable when unused.
*/
function setStaticTemplateRef(el, ref, refKey) {
	const instance = getScopeOwner();
	if (!instance || instance.isUnmounted) return;
	if (isInteropEnabled && isFragment(el) && el.setRef) {
		el.setRef(instance, ref, false, refKey);
		return;
	}
	const refs = instance.refs === EMPTY_OBJ ? instance.refs = {} : instance.refs;
	const setupState = !!(process.env.NODE_ENV !== "production") ? instance.setupState || {} : null;
	const write = createRefWriter(refs, setupState, !!(process.env.NODE_ENV !== "production") ? createCanSetSetupRefChecker(setupState, refs) : NO, ref, refKey);
	if (!write) return;
	const suspense = currentRenderContext.suspense;
	let delegated = false;
	let job;
	const cancelJob = () => {
		if (job) {
			job.flags = job.flags | 4;
			job = void 0;
		}
	};
	const apply = () => {
		if (instance.isUnmounted) return;
		const value = getRefValue(el);
		cancelJob();
		if (isInteropEnabled) {
			if (value && isFragment(value) && value.setRef) {
				delegated = true;
				value.setRef(instance, ref, false, refKey);
				return;
			}
			delegated = false;
		}
		if (value != null) {
			const nextJob = () => {
				write(value);
				if (job === nextJob) job = void 0;
			};
			job = nextJob;
			queuePostRenderEffect(nextJob, -1, suspense);
		} else write(null);
	};
	apply();
	if (isFragmentRefEnabled || isAsyncComponentEnabled) registerFragmentRefUpdate(el, void 0, apply);
	onScopeDispose(() => {
		cancelJob();
		if (isInteropEnabled && delegated) return;
		const prevSub = setActiveSub();
		try {
			write(null);
		} finally {
			setActiveSub(prevSub);
		}
	});
}
function setTemplateRefBinding(el, getter, refFor, refKey) {
	const instance = getScopeOwner();
	let state;
	renderEffect(() => {
		const ref = getter();
		if (!state) state = {
			ref,
			suspense: currentRenderContext.suspense
		};
		setTemplateRefWithState(instance, el, state, ref, refFor, refKey);
	});
}
/**
* Function for handling a template ref
*/
function setRef$1(instance, suspense, el, ref, oldRef, refFor = false, refKey) {
	if (!instance || instance.isUnmounted) return;
	const setupState = !!(process.env.NODE_ENV !== "production") ? instance.setupState || {} : null;
	const refValue = getRefValue(el);
	if (isInteropEnabled) {
		const target = isFragment(el) && el.setRef ? el : refValue && isFragment(refValue) && refValue.setRef ? refValue : null;
		if (target) {
			target.setRef(instance, ref, refFor, refKey);
			return;
		}
	}
	const refs = instance.refs === EMPTY_OBJ ? instance.refs = {} : instance.refs;
	const canSetSetupRef = !!(process.env.NODE_ENV !== "production") ? createCanSetSetupRefChecker(setupState, refs) : NO;
	const prevSub = setActiveSub();
	try {
		if (oldRef != null && oldRef !== ref) {
			if (!isFunction(oldRef) || ref == null || isFragmentRefEnabled && isDynamicFragment(el)) unsetRef(el);
		} else if (oldRef != null && isFragmentRefEnabled && isDynamicFragment(el)) {
			const cleanup = refCleanups.get(el);
			if (!cleanup || cleanup.value !== void 0 && cleanup.value !== refValue) {
				if (isFunction(oldRef)) callWithErrorHandling(oldRef, instance, 12, [null, refs]);
				else if (refFor) unsetRef(el);
			}
		}
	} finally {
		setActiveSub(prevSub);
	}
	if (ref == null) return;
	if (isFunction(ref)) {
		const invokeRefSetter = (value) => {
			callWithErrorHandling(ref, instance, 12, [value, refs]);
		};
		const set = () => {
			invokeRefSetter(refValue);
			const cleanup = ensureCleanup(el);
			cleanup.fn = () => invokeRefSetter(null);
			cleanup.value = refValue;
		};
		const existing = refCleanups.get(el);
		if (refValue != null && (!existing || existing.value === void 0) && !isRefTargetReady(el)) {
			const sub = activeSub;
			const owner = currentInstance;
			const scope = getCurrentScope();
			const ctx = currentRenderContext;
			queuePendingSetRef(ensureCleanup(el), () => {
				if (!!(process.env.NODE_ENV !== "production") && owner) pushWarningContext(owner);
				const prev = setCurrentInstance(owner, scope);
				const prevSub = setActiveSub(sub);
				try {
					withRenderContext(ctx, set);
				} finally {
					setActiveSub(prevSub);
					restoreCurrentInstance(prev);
					if (!!(process.env.NODE_ENV !== "production") && owner) popWarningContext();
				}
			});
		} else {
			if (existing && existing.set) invalidatePendingRef(el);
			set();
		}
	} else {
		const write = createRefWriter(refs, setupState, canSetSetupRef, ref, refKey);
		if (write) {
			const _isString = isString(ref);
			const getExisting = () => _isString ? !!(process.env.NODE_ENV !== "production") && canSetSetupRef(ref) ? setupState[ref] : refs[ref] : !(!!(process.env.NODE_ENV !== "production") && knownTemplateRefs.has(ref)) || !refKey ? ref.value : refs[refKey];
			const doSet = () => {
				if (refFor) {
					if (refValue == null) return;
					let existing = getExisting();
					if (!isArray(existing)) {
						existing = [refValue];
						write(existing);
						if (!!(process.env.NODE_ENV !== "production") && _isString && canSetSetupRef(ref)) existing = setupState[ref];
					} else if (!existing.includes(refValue)) existing.push(refValue);
				} else write(refValue);
			};
			const cleanup = ensureCleanup(el);
			cleanup.fn = () => {
				if (refFor) {
					const existing = getExisting();
					if (isArray(existing)) remove$1(existing, refValue);
				} else write(null);
			};
			cleanup.value = refValue;
			invalidatePendingRef(el);
			if (refValue != null) {
				const job = () => {
					doSet();
					if (cleanup.job === job) cleanup.job = void 0;
				};
				cleanup.job = job;
				queuePostRenderEffect(job, -1, suspense);
			} else doSet();
		}
	}
}
function isRefTargetReady(el) {
	if (el instanceof Node) return !!el.parentNode;
	if (!isVaporComponent(el)) return el.anchor ? !!el.anchor.parentNode : !isDynamicFragment(el) || isRefTargetReady(el.nodes);
	if (!el.isMounted) return !!(el.vf & 16);
	return !(isKeepAliveEnabled$1 && el.shapeFlag & 512);
}
function unsetRef(el) {
	invalidatePendingRef(el);
	const c = refCleanups.get(el);
	if (c) {
		const fn = c.fn;
		c.fn = NOOP;
		fn();
	}
}
const getRefValue = (el) => {
	if (isVaporComponent(el)) {
		if (isAsyncComponentEnabled && isAsyncWrapper(el)) {
			const inner = getAsyncWrapperInner(el);
			if (inner === void 0) return null;
			return getRefValue(inner);
		}
		if (el.type.rootElement) return getRootElement(el.block) || null;
		return getExposed(el) || el;
	} else if (isTeleportEnabled && isTeleportFragment(el)) return el.placeholder || null;
	else if (isFragmentRefEnabled && isDynamicFragment(el)) {
		if (isArray(el.nodes)) return null;
		return getRefValue(el.nodes);
	}
	return el;
};
// packages/runtime-vapor/src/helpers/setKey.ts
function setBlockKey(block, key) {
	const frag = block;
	frag.$key = key;
	if (isInteropEnabled && frag.vnode) frag.vnode.key = key;
}
// packages/runtime-vapor/src/apiCreateDynamicComponent.ts
function createDynamicComponent(getter, rawProps, rawSlots, flags = 0, key) {
	enableFragmentRef();
	const isSingleRoot = flags & 1 ? true : flags & 64 ? 3 : isInteropEnabled && flags & 32 ? 2 : false;
	const once = !!(flags & 2);
	const slotRoot = !!(flags & 4);
	const ns = flags & 8 ? 1 : flags & 16 ? 2 : void 0;
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	if (!isHydrating) resetInsertionState();
	const normalizedRawSlots = normalizeRawSlots(rawSlots);
	const scopeOwner = getScopeOwner();
	let latestVNode;
	let patchVNode;
	const render = (value, resolved, appContext) => {
		if (isBlock(value)) return value;
		if (isInteropEnabled && appContext.vdom && isVNode(value)) {
			const vnodeFrag = appContext.vdom.mountVNode(latestVNode || resolved, currentInstance, isSingleRoot, rawProps, once);
			patchVNode = vnodeFrag.patchVNode;
			return vnodeFrag;
		}
		return createComponentWithFallback(resolved, rawProps, normalizedRawSlots, isSingleRoot, once, ns, appContext);
	};
	if (once) {
		const hydrationCursor = isHydrating ? enterHydrationCursor() : false;
		const value = getter();
		const appContext = getAppContext();
		const resolved = resolveValue(value, appContext, scopeOwner);
		const block = isHydrating ? hydrateBlock(() => render(value, resolved, appContext)) : render(value, resolved, appContext);
		finishBlockCreation(block, void 0, hydrationCursor, _insertionParent, _insertionAnchor);
		return block;
	}
	const hydrationCursor = isHydrating ? captureHydrationCursor() : false;
	const frag = new DynamicFragment(0, !!(process.env.NODE_ENV !== "production") ? "dynamic-component" : void 0, false, slotRoot, _insertionAnchor, _insertionParent);
	if (isHydrating) locateHydrationNode();
	let lastKey;
	let lastBranch;
	let branchToken;
	const cacheContext = key && getKeepAliveContext(currentInstance);
	renderEffect(() => {
		let userKey = key ? key() : void 0;
		const value = cacheContext ? cacheContext.withCacheKey(userKey, getter) : getter();
		const appContext = getAppContext();
		let resolved = resolveValue(value, appContext, scopeOwner);
		if (resolved === NULL_DYNAMIC_COMPONENT) {
			if (isInteropEnabled) latestVNode = patchVNode = void 0;
			frag.update(void 0, resolved);
			return;
		}
		let branchKey = resolved;
		if (isInteropEnabled && isVNode(resolved)) {
			if (key) {
				if (resolved.key !== (userKey == null ? null : userKey)) resolved = cloneVNode(resolved, { key: userKey });
			} else if (resolved.key != null) userKey = resolved.key;
			latestVNode = resolved;
			branchKey = resolved.type;
		}
		if (key || isInteropEnabled && userKey !== void 0) {
			if (userKey !== lastKey || branchKey !== lastBranch) {
				lastKey = userKey;
				lastBranch = branchKey;
				branchToken = {};
			}
			branchKey = branchToken;
		}
		if (branchKey === frag.current && !isHydrating) {
			if (isInteropEnabled && patchVNode && isVNode(resolved)) patchVNode(resolved);
			return;
		}
		if (isInteropEnabled) latestVNode = patchVNode = void 0;
		frag.update(() => render(value, resolved, appContext), branchKey, false, userKey);
	});
	finishBlockCreation(frag, frag.anchor, hydrationCursor, _insertionParent, _insertionAnchor);
	return frag;
}
function getAppContext() {
	return currentInstance && currentInstance.appContext || emptyContext;
}
function resolveValue(value, appContext, scopeOwner) {
	if (isBlock(value) || isInteropEnabled && appContext.vdom && isVNode(value)) return value;
	const resolved = resolveDynamicComponent(value, scopeOwner);
	const type = typeof resolved;
	if (!resolved || type !== "string" && type !== "object" && type !== "function" && type !== "symbol") {
		if (!!(process.env.NODE_ENV !== "production")) warn(`Invalid dynamic component type: ${String(resolved)} (${type})`);
		return NULL_DYNAMIC_COMPONENT;
	}
	return resolved;
}
/**
* Resolve the name of a static `<component is="name">`. Slot content runs in
* the component that renders it, so the name is resolved in the slot owner.
*/
function resolveOwnerComponent(name) {
	return resolveDynamicComponent(name, getScopeOwner());
}
// packages/runtime-vapor/src/directives/vModel.ts
function ensureMounted(cb) {
	const instance = currentInstance;
	if (instance.isMounted) cb();
	else {
		let scope = getCurrentScope();
		const run = inOnce ? () => runWithOnce(cb) : cb;
		queuePostRenderEffect(() => {
			const currentScope = scope;
			scope = void 0;
			if (currentScope.active) {
				const prevSub = setActiveSub();
				const prevInstance = setCurrentInstance(instance, currentScope);
				const prevUpdating = instance.vf & 4;
				instance.vf |= 4;
				try {
					callWithErrorHandling(run, instance, 1);
				} finally {
					if (!prevUpdating) instance.vf &= -5;
					restoreCurrentInstance(prevInstance);
					setActiveSub(prevSub);
				}
			}
		}, void 0, instance.suspense);
	}
}
const applyTextModel = (el, get, set, { trim, number, lazy } = {}) => {
	let initialValue;
	if (isHydrating && !isRecreatedNode(el)) {
		if (el.type === "text") initialValue = el.defaultValue.replace(/[\r\n]/g, "");
		else if (el.type === "textarea") initialValue = el.defaultValue.replace(/\r\n?/g, "\n");
	}
	vModelTextInit(el, trim, number, lazy, set);
	ensureMounted(() => {
		const edited = initialValue !== void 0 && el.value !== initialValue;
		let skip = edited;
		let value;
		renderEffect(() => {
			if (skip) value = get();
			else vModelTextUpdate(el, value, value = get(), trim, number, lazy);
		});
		if (edited) {
			skip = false;
			const newValue = trim ? el.value.trim() : el.value;
			set(number ? looseToNumber(newValue) : newValue);
		}
	});
};
const applyCheckboxModel = (el, get, set) => {
	vModelCheckboxInit(el, set);
	ensureMounted(() => {
		let value;
		renderEffect(() => {
			const oldValue = value;
			value = traverse(get());
			if (!inOnce && (isArray(value) || isSet(value))) trackDep(el._valueDep || (el._valueDep = new Dep()), el, "_value");
			vModelCheckboxUpdate(el, oldValue, value);
		});
	});
};
const applyRadioModel = (el, get, set) => {
	el.addEventListener("change", () => set(getValue(el)));
	const hydrating = isHydrating && !isRecreatedNode(el);
	ensureMounted(() => {
		let value;
		let initial = true;
		renderEffect(() => {
			const oldValue = value;
			if ((value = get()) !== oldValue || initial) {
				const checked = looseEqual(value, getValue(el));
				if (checked || !initial || value !== void 0 || hydrating) el.checked = checked;
				initial = false;
			}
		});
	});
};
function applySelectModel(el, get, set, modifiers, local = false) {
	const number = modifiers && modifiers.number;
	const prevSub = setActiveSub();
	try {
		vModelSelectInit(el, get(), number, local ? (value) => {
			requestSelectSync(el);
			set(value);
		} : set);
	} finally {
		setActiveSub(prevSub);
	}
	let value;
	let pending = false;
	const update = () => {
		if (local) cancelSelectSync(el);
		const prevSub = setActiveSub();
		try {
			const next = pending ? value : get();
			pending = false;
			vModelSetSelected(el, next, number);
		} finally {
			setActiveSub(prevSub);
		}
	};
	if (inOnce) {
		ensureMounted(update);
		return;
	}
	if (local) registerLocalSelectUpdate(el, update);
	else registerSelectUpdate(update, true);
	ensureMounted(() => {
		let initial = true;
		renderEffect(() => {
			value = traverse(get());
			pending = true;
			if (initial) {
				initial = false;
				update();
			} else if (local) queueSelectUpdate(el);
		});
	});
}
const applyDynamicModel = (el, get, set, modifiers) => {
	let apply = applyTextModel;
	if (el.tagName === "SELECT") apply = applySelectModel;
	else if (el.tagName === "TEXTAREA") apply = applyTextModel;
	else if (el.type === "checkbox") apply = applyCheckboxModel;
	else if (el.type === "radio") apply = applyRadioModel;
	apply(el, get, set, modifiers);
};
// packages/runtime-vapor/src/directives/custom.ts
function withVaporDirectives(node, dirs) {
	if (node instanceof Element) {
		applyDirectivesToElement(node, dirs, currentInstance);
		return;
	}
	const instance = currentInstance;
	const once = inOnce;
	let currentElement = null;
	let directiveScope;
	let disposed = false;
	let pending = false;
	let pendingSetups;
	let exposing;
	let empty = false;
	const visitor = {
		onDynamicFragment(frag) {
			if (isSlotOutletFragment(frag)) {
				if (endsRootChain(frag)) return true;
				registerRootHook(frag.bm || (frag.bm = []), applyExposed);
				registerRootHook(frag.bu || (frag.bu = []), release);
				if (exposing && frag.nodes === exposing) {
					exposing = void 0;
					return true;
				}
				if (!isValidSlot(frag.nodes)) empty = true;
			} else track(frag);
		},
		onComponent(block) {
			if (!!(process.env.NODE_ENV !== "production")) registerRootHook(block.hmrRootHooks || (block.hmrRootHooks = []), applyDirectives);
			if (isSuspenseEnabled$1 && block.asyncDep && !block.asyncResolved) {
				pending = true;
				if (!(pendingSetups || (pendingSetups = /* @__PURE__ */ new WeakSet())).has(block)) {
					pendingSetups.add(block);
					onBeforeMount(applyDirectives, block);
				}
				return true;
			}
			if (isAsyncComponentEnabled && isAsyncWrapper(block)) {
				const inner = block.block;
				if (isFragment(inner) && inner.nodes === EMPTY_BLOCK) pending = true;
			}
		}
	};
	if (isInteropEnabled) visitor.onInteropFragment = (frag) => {
		if (isSlotOutletFragment(frag)) return true;
		if (frag.nodes === EMPTY_BLOCK) pending = true;
		track(frag);
	};
	function stopDirectiveScope() {
		const scope = directiveScope;
		if (scope) {
			directiveScope = void 0;
			const prevSub = setActiveSub();
			try {
				scope.stop();
			} finally {
				setActiveSub(prevSub);
			}
		}
	}
	function track(frag) {
		registerRootHook(frag.u || (frag.u = []), applyDirectives);
		if (isDynamicFragment(frag)) registerRootHook(frag.bu || (frag.bu = []), release);
	}
	function release(nodes) {
		if (currentElement && getRootElement(nodes) === currentElement) {
			currentElement = null;
			stopDirectiveScope();
		}
	}
	function applyDirectives() {
		apply(node);
	}
	function applyExposed(nodes) {
		if (disposed) return;
		exposing = nodes;
		getRootElement(node, visitor);
		if (exposing) exposing = void 0;
		else apply(nodes, true);
	}
	function apply(block, exposed) {
		if (disposed) return;
		pending = empty = false;
		const element = getRootElement(block, visitor);
		if (!element && (empty || exposed && !isValidSlot(block))) return;
		if (!element && pending) {
			if (currentElement !== null) {
				currentElement = null;
				stopDirectiveScope();
			}
			return;
		}
		if (element === currentElement) return;
		currentElement = element;
		stopDirectiveScope();
		if (!element) {
			if (!!(process.env.NODE_ENV !== "production")) warn("Runtime directive used on component with non-element root node. The directives will not function as intended.");
			return;
		}
		directiveScope = new EffectScope(true);
		const prev = setCurrentInstance(instance, directiveScope);
		try {
			if (once) runWithOnce(() => applyDirectivesToElement(element, dirs, instance));
			else applyDirectivesToElement(element, dirs, instance);
		} finally {
			restoreCurrentInstance(prev);
		}
	}
	onScopeDispose(() => {
		disposed = true;
		stopDirectiveScope();
		currentElement = null;
		if (isKeepAliveEnabled$1) {
			staleRootHooks.add(applyDirectives);
			staleRootHooks.add(applyExposed);
			staleRootHooks.add(release);
		}
	}, true);
	applyDirectives();
}
function applyDirectivesToElement(element, dirs, instance) {
	const hookCounts = !!(process.env.NODE_ENV !== "production") && instance ? countLifecycleHooks(instance) : null;
	const prevSub = setActiveSub();
	try {
		for (const [dir, value, argument, modifiers] of dirs) if (dir) {
			if (!isFunction(dir)) {
				if (!!(process.env.NODE_ENV !== "production")) warn(`Received a VDOM object directive` + (isObject(dir) ? ` (hooks: ${Object.keys(dir).join(", ")})` : ``) + " in a Vapor template. Vapor directives must be a function: (el, value, arg, modifiers) => cleanup.");
				continue;
			}
			const ret = callWithErrorHandling(dir, instance, 8, [
				element,
				value,
				argument,
				modifiers
			]);
			if (isFunction(ret)) onScopeDispose(() => {
				const prevSub = setActiveSub();
				try {
					callWithErrorHandling(ret, instance, 8);
				} finally {
					setActiveSub(prevSub);
				}
			});
		}
	} finally {
		setActiveSub(prevSub);
	}
	if (!!(process.env.NODE_ENV !== "production") && hookCounts) warnLifecycleHooks(instance, hookCounts);
}
const lifecycleHookNames = !!(process.env.NODE_ENV !== "production") ? {
	bm: "onBeforeMount",
	m: "onMounted",
	bu: "onBeforeUpdate",
	u: "onUpdated",
	bum: "onBeforeUnmount",
	um: "onUnmounted",
	da: "onDeactivated",
	a: "onActivated"
} : {};
function countLifecycleHooks(instance) {
	const counts = [];
	for (const key in lifecycleHookNames) {
		const hooks = instance[key];
		counts.push(hooks ? hooks.length : 0);
	}
	return counts;
}
function warnLifecycleHooks(instance, before) {
	let i = 0;
	for (const key in lifecycleHookNames) {
		const hooks = instance[key];
		if (hooks && hooks.length > before[i]) warn(`${lifecycleHookNames[key]}() was called inside a custom directive. Lifecycle hooks are not supported in Vapor directives: they attach to the component, not the element. Use watchPostEffect() for work that needs the element in the DOM, and return a cleanup function for teardown.`);
		i++;
	}
}
// packages/runtime-vapor-web/src/componentId.ts
const componentIds = /* @__PURE__ */ new WeakMap();
let currentFrame;
function getComponentId(instance) {
	const id = componentIds.get(instance);
	if (id) return id.cid;
	for (let frame = currentFrame; frame; frame = frame.previous) if (frame.parent === instance.parent && (!frame.instance || frame.instance === instance)) {
		frame.instance = instance;
		componentIds.set(instance, frame);
		return frame.cid;
	}
	const parent = instance.parent;
	return parent ? getParentId(parent) : "";
}
function getParentId(instance) {
	const cid = getComponentId(instance);
	const id = componentIds.get(instance);
	return id && id.recycleItem ? "" : cid;
}
function withComponentId(rawCid, create, recycleItem = false) {
	const parent = getCurrentInstance();
	const parentCid = parent ? getParentId(parent) : "";
	const previous = currentFrame;
	const frame = currentFrame = {
		cid: parentCid ? `${parentCid};${rawCid}` : rawCid,
		recycleItem,
		parent,
		previous
	};
	try {
		const block = create();
		if (isVaporComponent(block)) componentIds.set(block, frame);
		else if (block instanceof DynamicFragment) {
			const update = block.update;
			block.update = (render, ...args) => update.call(block, render && (() => withComponentId(rawCid, render, recycleItem)), ...args);
		}
		return block;
	} finally {
		currentFrame = previous;
	}
}
// packages/runtime-vapor-web/src/page.ts
let uniPageHooksInitializer;
function setUniPageHooksInitializer(initialize) {
	uniPageHooksInitializer = initialize;
}
function initUniPageHooks() {
	const instance = getCurrentInstance();
	if (instance && instance.$pageInstance === instance && uniPageHooksInitializer) uniPageHooksInitializer(instance);
}
// packages/runtime-vapor-web/src/selectorQuery.ts
function querySelectorInComponent(instance, selector) {
	return query(instance, selector);
}
function querySelectorAllInComponent(instance, selector) {
	const results = [];
	query(instance, selector, results);
	return results;
}
function query(instance, selector, results) {
	if (instance.isUnmounted || !instance.block) return null;
	let node = getBlockFirstNode(instance);
	if (!node || !node.parentNode) return null;
	const end = findBlockBoundary(instance).nextNode;
	while (node && node !== end) {
		if (node instanceof Element) {
			const matches = node.matches(selector);
			if (results) {
				if (matches) results.push(node);
				const children = node.querySelectorAll(selector);
				for (let i = 0; i < children.length; i++) results.push(children[i]);
			} else {
				const result = matches ? node : node.querySelector(selector);
				if (result) return result;
			}
		}
		node = node.nextSibling || void 0;
	}
	return null;
}
// packages/runtime-vapor-web/src/hover.ts
const states = /* @__PURE__ */ new WeakMap();
const controllers = /* @__PURE__ */ new WeakMap();
const hoverKeys = [
	"hover-class",
	"hover-stop-propagation",
	"hover-start-time",
	"hover-stay-time"
];
function hasHoverProps(attrs) {
	return "hover-class" in attrs || "hover-stop-propagation" in attrs || "hover-start-time" in attrs || "hover-stay-time" in attrs;
}
function setHoverAttr(el, key, value) {
	if (el.$hoverOwn && key in el.$hoverOwn || shouldSkipFallthroughKey(el, key)) (el.$hoverOwn || (el.$hoverOwn = {}))[key] = value;
	else setAttr(el, key, value);
}
function hoverValue(el, key) {
	const cache = el.$ac;
	return cache && key in cache ? cache[key] : el.getAttribute(key);
}
function patchHoverProps(el, attrs) {
	const active = hasHoverProps(attrs);
	if (!active && !el.$hoverOwn) return patchDynamicProps(el, attrs);
	const own = el.$hoverOwn || (el.$hoverOwn = {});
	const getAttr = isHydrating && el.$root.getAttr;
	for (const key of hoverKeys) if (key in attrs && !(key in own)) own[key] = el.$dprops && key in el.$dprops ? void 0 : getAttr ? getAttr(key) : hoverValue(el, key);
	patchDynamicProps(el, attrs);
	for (const key of hoverKeys) if (key in own && !(key in attrs)) {
		const value = el.$dprops && key in el.$dprops ? el.$dprops[key] : own[key];
		if (value != null) setAttr(el, key, value);
		if (active) delete own[key];
	}
	if (!active) el.$hoverOwn = void 0;
	syncHover(el);
}
function syncHover(el) {
	applyHover(el, hoverValue(el, "hover-class"), hoverValue(el, "hover-stop-propagation"), hoverValue(el, "hover-start-time"), hoverValue(el, "hover-stay-time"), el.$root().cls || "");
}
function setHover(el, hoverClass, stopPropagation, startTime, stayTime, baseClass, attrMask = 0) {
	if (attrMask) {
		if (attrMask & 1) setHoverAttr(el, "hover-class", hoverClass);
		if (attrMask & 2) setHoverAttr(el, "hover-stop-propagation", stopPropagation);
		if (attrMask & 4) setHoverAttr(el, "hover-start-time", startTime);
		if (attrMask & 8) setHoverAttr(el, "hover-stay-time", stayTime);
	}
	if (el.$hoverOwn) return syncHover(el);
	applyHover(el, hoverClass, stopPropagation, startTime, stayTime, baseClass);
}
function applyHover(el, hoverClass, stopPropagation, startTime, stayTime, baseClass) {
	if (stopPropagation === void 0) stopPropagation = false;
	if (startTime === void 0) startTime = 50;
	if (stayTime === void 0) stayTime = 400;
	let state = states.get(el);
	const externalHover = el.$externalClass && el.$externalClass.hover;
	if (state && state.cls === hoverClass && !externalHover && hoverClass !== "none" && state.stop === stopPropagation && state.start === startTime && state.stay === stayTime) return;
	if (isArray(hoverClass)) hoverClass = normalizeClass$1(hoverClass);
	const raw = typeof hoverClass === "string" && hoverClass !== "none" ? hoverClass.trim() : "";
	const cls = raw || externalHover ? resolveExternalClass(el, raw, "hover") : "";
	if (!state && !cls) return;
	const start = duration(startTime, 50);
	const stay = duration(stayTime, 400);
	const stop = includeBooleanAttr(stopPropagation);
	if (!state) {
		const controller = getController(el.ownerDocument.defaultView ? el.ownerDocument : document);
		if (!controller) return;
		state = {
			el,
			controller,
			cls,
			base: baseClass === void 0 ? el.getAttribute("class") || "" : baseClass,
			stop,
			start,
			stay,
			down: false
		};
		states.set(el, state);
		controller.users++;
		const current = state;
		onScopeDispose(() => {
			cancel(current);
			states.delete(el);
			if (--controller.users === 0) {
				controller.dispose();
				controllers.delete(controller.doc);
			}
		});
		return;
	}
	if (state.cls !== cls || state.start !== start || state.stay !== stay || state.stop !== stop) {
		cancel(state);
		state.cls = cls;
		state.start = start;
		state.stay = stay;
		state.stop = stop;
	}
}
function duration(value, fallback) {
	const parsed = typeof value === "number" ? value : typeof value === "string" && value.trim() ? Number(value) : NaN;
	return Number.isFinite(parsed) ? Math.max(0, parsed) : fallback;
}
function updateClass(state) {
	const el = state.el;
	const hasBinding = hasOwn(el, el.$root ? "$clsi" : "$cls");
	const ownClass = el.$root ? el.$clsi : el.$cls;
	let value = hasBinding ? ownClass || "" : state.base;
	if (el.$root && el.$clsi$ && el.$clsi$ !== value) value += " " + el.$clsi$;
	if (el.$hoverCls) value += " " + el.$hoverCls;
	const transition = el[vtcKey];
	if (transition) for (const cls of transition) value += " " + cls;
	value = value.trim();
	if (!value && hasBinding && ownClass === void 0 && (!el.$root || el.$clsi$ === void 0)) el.removeAttribute("class");
	else if (el.className !== value) el.className = value;
	if (!el.$hoverCls && (!transition || !transition.size)) el.$hoverUpdateClass = void 0;
}
function clearTimer(state) {
	if (state.timer !== void 0) {
		state.controller.win.clearTimeout(state.timer);
		state.timer = void 0;
	}
}
function cancel(state) {
	state.down = false;
	clearTimer(state);
	state.controller.active.delete(state);
	if (state.el.$hoverUpdateClass) {
		state.el.$hoverCls = "";
		state.el.$hoverUpdateClass();
	}
}
function scheduleEnd(state) {
	clearTimer(state);
	state.timer = state.controller.win.setTimeout(() => cancel(state), state.stay);
}
function begin(state) {
	cancel(state);
	state.down = true;
	state.controller.active.add(state);
	state.timer = state.controller.win.setTimeout(() => {
		state.timer = void 0;
		state.el.$hoverCls = state.cls;
		state.el.$hoverUpdateClass = state.updateClass || (state.updateClass = () => updateClass(state));
		state.el.$hoverUpdateClass();
		if (!state.down) scheduleEnd(state);
	}, state.start);
}
function cancelAll(controller) {
	for (const state of controller.active) cancel(state);
	controller.pointer = void 0;
}
function getController(doc) {
	let controller = controllers.get(doc);
	if (controller) return controller;
	const win = doc.defaultView;
	if (!win) return;
	controller = {
		doc,
		win,
		users: 0,
		active: /* @__PURE__ */ new Set(),
		touchUntil: 0,
		dispose: () => {}
	};
	controllers.set(doc, controller);
	const current = controller;
	const listeners = [];
	function listen(target, name, fn, capture = true) {
		target.addEventListener(name, fn, {
			capture,
			passive: true
		});
		listeners.push(() => target.removeEventListener(name, fn, capture));
	}
	function start(event, pointer) {
		if (current.pointer !== void 0) return;
		let started = false;
		for (const target of event.composedPath()) {
			const state = states.get(target);
			if (state && state.cls) {
				begin(state);
				started = true;
				if (state.stop) break;
			}
		}
		if (started) current.pointer = pointer;
	}
	function end(pointer) {
		if (current.pointer !== pointer) return;
		current.pointer = void 0;
		for (const state of current.active) {
			if (!state.down) continue;
			state.down = false;
			if (state.el.$hoverCls) scheduleEnd(state);
		}
	}
	function cancelPointer() {
		for (const state of current.active) if (state.down) cancel(state);
		current.pointer = void 0;
	}
	const cancelCurrent = () => cancelAll(current);
	if ("PointerEvent" in win) {
		listen(doc, "pointerdown", (event) => {
			if (event.isPrimary !== false && event.button === 0) start(event, event.pointerId);
		});
		listen(win, "pointerup", (event) => end(event.pointerId));
		listen(win, "pointercancel", (event) => {
			if (current.pointer === event.pointerId) cancelPointer();
		});
	} else {
		listen(doc, "touchstart", (event) => {
			current.touchUntil = Date.now() + 800;
			if (event.touches.length === 1) start(event, event.touches[0].identifier);
			else cancelPointer();
		});
		listen(win, "touchend", (event) => {
			current.touchUntil = Date.now() + 800;
			for (const touch of Array.from(event.changedTouches)) end(touch.identifier);
		});
		listen(win, "touchcancel", cancelPointer);
		listen(doc, "mousedown", (event) => {
			if (event.button === 0 && Date.now() >= current.touchUntil) start(event, -1);
		});
		listen(win, "mouseup", () => end(-1));
	}
	listen(doc, "scroll", cancelCurrent);
	listen(win, "blur", cancelCurrent, false);
	listen(doc, "visibilitychange", () => {
		if (doc.hidden) cancelCurrent();
	});
	current.dispose = () => {
		cancelCurrent();
		for (const remove of listeners) remove();
	};
	return current;
}
// packages/runtime-vapor-web/src/image.ts
const imageStates = /* @__PURE__ */ new WeakMap();
const imageObservers = /* @__PURE__ */ new WeakMap();
const identity = (src) => src;
let realPathResolver = identity;
function setRealPathResolver(resolver) {
	realPathResolver = resolver || identity;
}
function setImageSrc(el, value, forceHydrate = true) {
	if (shouldSkipFallthroughKey(el, "src")) return;
	const image = el;
	if ("$imageSrcValue" in image && image.$imageSrcValue === value) return;
	image.$imageSrcValue = value;
	const src = value == null ? value : realPathResolver(String(value));
	if (isHydrating && image.$hasSrcAttr && typeof src === "string" && src !== value && el.getAttribute("src") === value) el.setAttribute("src", src);
	setDOMProp(el, "src", src, forceHydrate);
}
/**
* 为 image 的用户事件补充旧组件的 detail，保持原生 Event 对象和方法不变。
*/
function withImageEventDetail(handler, name) {
	if (isArray(handler)) return handler.map((value) => withImageEventDetail(value, name));
	if (typeof handler !== "function") return handler;
	const wrapped = (event) => {
		const image = event.currentTarget || event.target;
		event.detail = name === "load" ? {
			width: image.naturalWidth,
			height: image.naturalHeight
		} : { errMsg: `GET ${image.getAttribute("src") || image.src} 404 (Not Found)` };
		return handler(event);
	};
	if (handler.__wwe) wrapped.__wwe = true;
	return wrapped;
}
function getImageEventName(key, dynamicEvent = false) {
	if (dynamicEvent) {
		const first = key.charCodeAt(0);
		if (first !== 108 && first !== 101 && first !== 76 && first !== 69) return;
	} else if (key.charCodeAt(0) !== 111 || key.charCodeAt(1) !== 110) return;
	const lower = key.toLowerCase();
	if (dynamicEvent) {
		if (!lower.startsWith("load") && !lower.startsWith("error")) return;
	} else if (!lower.startsWith("onload") && !lower.startsWith("onerror") && !lower.startsWith("on:load") && !lower.startsWith("on:error")) return;
	const [event] = parseEventName(dynamicEvent ? `on:${key}` : key);
	return event === "load" || event === "error" ? event : void 0;
}
function setImageMode(el, value) {
	if (shouldSkipFallthroughKey(el, "mode")) return;
	const mode = typeof value === "string" ? value : "";
	if (el.$imageMode === mode) return;
	el.$imageMode = mode;
	if (mode) el.setAttribute("mode", mode);
	else el.removeAttribute("mode");
	if (mode === "widthFix" || mode === "heightFix") {
		let state = imageStates.get(el);
		if (!state) {
			const onLoad = () => updateImageSize(el);
			state = {
				mode,
				width: el.style.width,
				height: el.style.height,
				onLoad
			};
			imageStates.set(el, state);
			el.addEventListener("load", onLoad, { passive: true });
			if (getCurrentScope()) onScopeDispose(() => disposeImageState(el));
		} else state.mode = mode;
		if (mode === "widthFix") {
			el.style.width = state.width;
			el.style.height = "auto";
		} else {
			el.style.height = state.height;
			el.style.width = "auto";
		}
		const win = el.ownerDocument.defaultView;
		if (win && "ResizeObserver" in win) {
			let observer = imageObservers.get(win);
			if (!observer) {
				observer = new win.ResizeObserver((entries) => {
					for (const entry of entries) {
						const image = entry.target;
						if (!image.isConnected) disposeImageState(image);
						else {
							const state = imageStates.get(image);
							if (state && state.frame == null) {
								const win = image.ownerDocument.defaultView;
								if (win) state.frame = win.requestAnimationFrame(() => {
									state.frame = void 0;
									updateImageSize(image, entry);
								});
							}
						}
					}
				});
				imageObservers.set(win, observer);
			}
			observer.observe(el);
		}
		updateImageSize(el);
	} else if (imageStates.has(el)) {
		const state = imageStates.get(el);
		imageStates.delete(el);
		el.removeEventListener("load", state.onLoad);
		const win = el.ownerDocument.defaultView;
		const observer = win && imageObservers.get(win);
		if (observer) observer.unobserve(el);
		el.style.width = state.width;
		el.style.height = state.height;
	}
}
function disposeImageState(el) {
	const state = imageStates.get(el);
	if (!state) return;
	const win = el.ownerDocument.defaultView;
	if (state.frame != null && win) win.cancelAnimationFrame(state.frame);
	imageStates.delete(el);
	el.removeEventListener("load", state.onLoad);
	const observer = win && imageObservers.get(win);
	if (observer) observer.unobserve(el);
}
function updateImageSize(el, rect) {
	const state = imageStates.get(el);
	if (!state || !el.naturalWidth || !el.naturalHeight) return;
	const ratio = el.naturalHeight / el.naturalWidth;
	let width;
	let height;
	if (rect && "contentRect" in rect) {
		const borderBox = rect.borderBoxSize;
		const size = Array.isArray(borderBox) ? borderBox[0] : borderBox;
		width = size ? size.inlineSize : rect.contentRect.width;
		height = size ? size.blockSize : rect.contentRect.height;
	} else {
		const measured = rect || el.getBoundingClientRect();
		width = measured.width;
		height = measured.height;
	}
	if (state.mode === "widthFix" && width) {
		const value = `${width * ratio}px`;
		if (el.style.height !== value) el.style.height = value;
	} else if (state.mode === "heightFix" && height) {
		const value = `${height / ratio}px`;
		if (el.style.width !== value) el.style.width = value;
	}
}
function hasImageProps(props) {
	for (const key in props) if (key === "src" || key === "mode" || getImageEventName(key)) return true;
	return false;
}
function patchImageAttrs(image, attrs) {
	const src = "src" in attrs;
	const mode = "mode" in attrs;
	patchDynamicProps(image, src || mode || hasImageProps(attrs) ? imageDOMProps(attrs) : attrs);
	if (src || image.$hasSrcAttr) {
		image.$hasSrcAttr = src;
		setImageSrc(image, attrs.src, false);
	}
	if (mode || image.$hasModeAttr) {
		image.$hasModeAttr = mode;
		setImageMode(image, attrs.mode);
	}
}
function setImageDynamicProps(el, args, staticKeys, isSVG) {
	if (!("$imageSrcValue" in el) && !("$imageModeDynamic" in el) && !args.some(hasImageProps)) return setDynamicProps(el, args, staticKeys, isSVG);
	const props = args.length > 1 ? mergeProps(...args) : args[0] || EMPTY_OBJ;
	patchDynamicProps(el, imageDOMProps(props), isSVG, staticKeys);
	if (hasOwn(props, "src") || "$imageSrcValue" in el) setImageSrc(el, props.src, isHydrating && !!staticKeys && staticKeys.includes("src"));
	if (hasOwn(props, "mode") || "$imageModeDynamic" in el) {
		setImageMode(el, props.mode);
		if (hasOwn(props, "mode")) el.$imageModeDynamic = true;
		else delete el.$imageModeDynamic;
	}
}
function imageDOMProps(props) {
	const normalProps = {};
	for (const key of Object.keys(props)) {
		if (key === "src" || key === "mode") continue;
		const event = getImageEventName(key);
		normalProps[key] = event ? withImageEventDetail(props[key], event) : props[key];
	}
	return normalProps;
}
function setImageDynamicEvents(el, events) {
	let hasImageEvents = false;
	for (const key in events) if (getImageEventName(key, true)) {
		hasImageEvents = true;
		break;
	}
	if (!hasImageEvents) {
		setDynamicEvents(el, events);
		return;
	}
	const normalized = Object.create(null);
	for (const key in events) {
		const event = getImageEventName(key, true);
		normalized[key] = event ? withImageEventDetail(events[key], event) : events[key];
	}
	setDynamicEvents(el, normalized);
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/objectWithoutPropertiesLoose.js
function _objectWithoutPropertiesLoose(r, e) {
	if (null == r) return {};
	var t = {};
	for (var n in r) if ({}.hasOwnProperty.call(r, n)) {
		if (-1 !== e.indexOf(n)) continue;
		t[n] = r[n];
	}
	return t;
}
// \0@oxc-project+runtime@0.161.0/helpers/esm/objectWithoutProperties.js
function _objectWithoutProperties(e, t) {
	if (null == e) return {};
	var o, r, i = _objectWithoutPropertiesLoose(e, t);
	if (Object.getOwnPropertySymbols) {
		var n = Object.getOwnPropertySymbols(e);
		for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]);
	}
	return i;
}
// packages/runtime-vapor-web/src/fallthrough.ts
const _excluded = ["max-lines"];
const createVaporApp = createVaporApp$1;
const createVaporSSRApp = createVaporSSRApp$1;
setFallthroughResolver((root, keys) => {
	switch (root.localName) {
		case "div":
			if ((!keys || hasHoverProps(keys)) && root.hasAttribute("uni-view")) return patchHoverProps;
			break;
		case "span":
			if ((!keys || "max-lines" in keys || hasHoverProps(keys)) && root.hasAttribute("uni-text")) return patchTextAttrs;
			break;
		case "img": if ((!keys || hasImageProps(keys)) && root.hasAttribute("uni-image")) return patchImageAttrs;
	}
});
function patchTextAttrs(el, attrs) {
	const lines = "max-lines" in attrs;
	if (!lines && !el.$hasLinesAttr) return patchHoverProps(el, attrs);
	const { "max-lines": value } = attrs, props = _objectWithoutProperties(attrs, _excluded);
	el.$hasLinesAttr = lines;
	patchHoverProps(el, props);
	setTextMaxLines(el, typeof value === "string" ? Number(value) : value);
}
// packages/runtime-vapor-web/src/view.ts
function setViewDynamicProps(el, args, staticKeys, isSVG) {
	setBasicDynamicProps(el, args, staticKeys, isSVG, false);
}
function setTextDynamicProps(el, args, staticKeys, isSVG) {
	setBasicDynamicProps(el, args, staticKeys, isSVG, true);
}
function setBasicDynamicProps(el, args, staticKeys, isSVG, isText) {
	const source = args.length > 1 ? mergeProps(...args) : args[0] || EMPTY_OBJ;
	if (!isText && !hasOwn(source, "hover-class") && !hasOwn(source, "flatten")) {
		setDynamicProps(el, [source], staticKeys, isSVG);
		setHover(el, void 0);
		return;
	}
	const props = args.length > 1 ? source : extend$1({}, source);
	delete props.flatten;
	if (isText) {
		const lines = props["max-lines"];
		delete props["max-lines"];
		setTextMaxLines(el, lines);
	}
	setDynamicProps(el, [props], staticKeys, isSVG);
	setHover(el, props["hover-class"], props["hover-stop-propagation"], props["hover-start-time"], props["hover-stay-time"]);
}
// packages/runtime-vapor-web/src/dataset.ts
function initUniDataset(el, data) {
	el.$uniDataset = data;
}
// packages/runtime-vapor-web/src/element.ts
const nativeHasInstance = Function.prototype[Symbol.hasInstance];
const initializers = /* @__PURE__ */ new WeakMap();
function prepareElement(Type) {
	const descriptors = Object.create(null);
	const fields = [];
	let usesVm = false;
	const types = [Type];
	let Base = Object.getPrototypeOf(Type);
	while (Base && hasOwn(Base, "__uniElement")) {
		types.unshift(Base);
		Base = Object.getPrototypeOf(Base);
	}
	for (const type of types) {
		const metadata = hasOwn(type, "__uniElement") && type.__uniElement;
		if (metadata) {
			usesVm = usesVm || !!metadata.vm;
			if (metadata.init) fields.push(metadata.init);
		}
		const members = Object.getOwnPropertyDescriptors(type.prototype);
		for (const key of Reflect.ownKeys(members)) if (key !== "constructor" && key !== "tagName" && key !== "nodeName" && key !== "vm") descriptors[key] = members[key];
	}
	const members = Reflect.ownKeys(descriptors).map((key) => ({
		key,
		descriptor: descriptors[key]
	}));
	if (!members.length && !fields.length && !usesVm) return;
	return (root, api) => {
		for (const { key, descriptor } of members) Object.defineProperty(root, key, descriptor);
		for (const initialize of fields) initialize.call(root);
		if (usesVm) {
			root.vm = api;
			onScopeDispose(() => {
				root.vm = null;
			});
		}
	};
}
function initUniElementType(Type, name) {
	if (!initializers.has(Type)) initializers.set(Type, prepareElement(Type));
	if (hasOwn(Type, Symbol.hasInstance)) return Type;
	const marker = `uni-${name}`;
	Object.defineProperty(Type, Symbol.hasInstance, { value(value) {
		const el = value;
		if (this === Type && isObject(value) && el.nodeType === 1 && el.namespaceURI === "http://www.w3.org/1999/xhtml" && el.hasAttribute(marker)) {
			const tag = el.localName;
			if (tag === "div" && el.hasAttribute("uni-view") || tag === "span" && el.hasAttribute("uni-text") || tag === "img" && el.hasAttribute("uni-image")) return true;
		}
		return nativeHasInstance.call(this, value);
	} });
	return Type;
}
function initUniElement(root, tagName) {
	Object.defineProperty(root, "uniTagName", tagName);
	const instance = getCurrentInstance();
	if (!instance) return;
	if (instance.type.props) {
		if (root.__uniProps && root.__uniProps !== instance.props) root.__uniInnerProps = root.__uniProps;
		root.__uniProps = instance.props;
		root.getAttribute = getUniAttribute;
	}
	const options = instance.type;
	const initialize = options.rootElement && initializers.get(options.rootElement.class);
	if (initialize) initialize(root, instance.exposed);
}
function getUniAttribute(name) {
	const props = this.__uniProps;
	if (props && typeof name === "string") {
		const key = camelize$1(name);
		if (hasOwn(props, key)) {
			const value = props[key];
			if (value != null) return value + "";
		} else if (this.__uniInnerProps && hasOwn(this.__uniInnerProps, key)) {
			const value = this.__uniInnerProps[key];
			if (value != null) return value + "";
		}
	}
	return Element.prototype.getAttribute.apply(this, arguments);
}
// packages/runtime-vapor-web/src/apiCreateRecycleFor.ts
function preCreateRecycleFor(src, getKey, getId) {
	const exposed = getCurrentInstance().provides["__uni_recycle_view_instance"].exposed;
	const source = /* @__PURE__ */ shallowRef();
	effect(() => {
		const items = normalizeSource(src());
		const keys = [];
		const ids = [];
		for (let i = 0; i < items.values.length; i++) {
			const item = getItem(items, i);
			keys.push(String(getKey ? getKey(...item) : item[1]));
			if (getId) ids.push(String(getId(...item)));
		}
		pauseTracking();
		try {
			source.value = items;
			exposed.updateList(keys);
			if (getId && exposed.updateListIds) exposed.updateListIds(ids);
		} finally {
			resetTracking();
		}
	});
	return () => {
		const items = source.value;
		const [start, length] = exposed.renderRange.value;
		const result = /* @__PURE__ */ new Map();
		const end = Math.min(start + length, items.values.length);
		for (let i = start; i < end; i++) {
			const [item, key] = getItem(items, i);
			result.set(key, item);
		}
		return result;
	};
}
var RecycleContext = class {};
function createRecycleContext() {
	return new RecycleContext();
}
const createRecycleFor = (recycleContext, src, renderItem, getKey, getType, flags = 0) => {
	const _insertionParent = insertionParent;
	const _insertionAnchor = insertionAnchor;
	let hydrationCursor = false;
	if (isHydrating) hydrationCursor = enterHydrationCursor();
	else resetInsertionState();
	let isMounted = false;
	let oldBlocks = [];
	let newBlocks;
	let newKeys;
	let newTypes;
	const cachedBlocks = /* @__PURE__ */ new Map();
	let parent;
	let held = false;
	let parentAnchor;
	if (!isHydrating) {
		parentAnchor = resolveFragmentAnchor(_insertionAnchor, "for");
		if (parentAnchor === _insertionAnchor) parent = parentAnchor.parentNode;
	}
	const slotBoundary = flags & 32 ? currentRenderContext.slotBoundary : null;
	const frag = new ForFragment(oldBlocks);
	const instance = getCurrentInstance();
	const isComponent = !!(flags & 2);
	const canUseFastRemove = !!(flags & 1) && !isComponent;
	const isSingleNode = !!(flags & 8);
	const isFragment = !!(flags & 16);
	const wrappedRows = !!(flags & 64);
	const ctx = isTransitionEnabled && _insertionParent ? nestedContentContext() : currentRenderContext;
	if (!!(process.env.NODE_ENV !== "production") && !instance) warn("createRecycleFor() can only be used inside setup()");
	onScopeDispose(() => {
		stopBlockScopes(oldBlocks);
		if (newBlocks && newBlocks !== oldBlocks) stopBlockScopes(newBlocks);
		for (const blocks of cachedBlocks.values()) {
			stopBlockScopes(blocks);
			for (const block of blocks) remove(block.nodes);
		}
		oldBlocks = [];
		newBlocks = [];
		cachedBlocks.clear();
	}, true);
	const renderList = () => {
		const source = normalizeSource(src());
		const sourceKeys = source.keys;
		const newLength = source.values.length;
		const oldLength = oldBlocks.length;
		newBlocks = new Array(newLength);
		newKeys = void 0;
		if (getKey) {
			newKeys = new Array(newLength);
			for (let i = 0; i < newLength; i++) {
				const value = getItemValue(source, i);
				newKeys[i] = sourceKeys ? getKey(value, sourceKeys[i], i) : getKey(value, i, void 0);
			}
		}
		newTypes = new Array(newLength);
		for (let i = 0; i < newLength; i++) newTypes[i] = getType ? getType(...getItem(source, i)) : 0;
		const prevSub = setActiveSub();
		const wasMounted = isMounted;
		let wasValid;
		if (wasMounted && slotBoundary) wasValid = isValidSlot(frag);
		if (wasMounted && frag.bu) for (let i = 0; i < frag.bu.length; i++) frag.bu[i](frag.nodes);
		if (!wasMounted) {
			isMounted = true;
			if (isHydrating) hydrateList(source, newLength);
			else mountAll(source, newLength);
		} else {
			parent = parentAnchor.parentNode;
			held = isTransitionEnabled && !!slotBoundary && slotBoundary.isHolding();
			if (!oldLength) mountAll(source, newLength);
			else if (!newLength) {
				if (frag.resetListeners) for (const fn of frag.resetListeners) fn();
				const doRemove = !canUseFastRemove;
				for (let i = 0; i < oldLength; i++) unmount(oldBlocks[i], doRemove);
				if (canUseFastRemove) {
					parent.textContent = "";
					parent.appendChild(parentAnchor);
				}
			} else if (!getKey) {
				const commonLength = Math.min(newLength, oldLength);
				for (let i = 0; i < commonLength; i++) {
					const block = oldBlocks[i];
					if (block.type === newTypes[i]) updateAt(newBlocks[i] = block, source, i);
					else unmount(block);
				}
				for (let i = commonLength; i < oldLength; i++) unmount(oldBlocks[i]);
				for (let i = 0; i < newLength; i++) if (!newBlocks[i]) mount(source, i, parentAnchor);
			} else {
				if (!!(process.env.NODE_ENV !== "production")) {
					const keyToIndexMap = /* @__PURE__ */ new Map();
					for (let i = 0; i < newLength; i++) {
						const key = newKeys[i];
						if (key != null) {
							if (keyToIndexMap.has(key)) warn(`Duplicate keys found during update:`, JSON.stringify(key), `Make sure keys are unique.`);
							keyToIndexMap.set(key, i);
						}
					}
				}
				const commonLength = Math.min(oldLength, newLength);
				let endOffset = 0;
				while (endOffset < commonLength) {
					const index = newLength - endOffset - 1;
					const key = newKeys[index];
					const existingBlock = oldBlocks[oldLength - endOffset - 1];
					if (existingBlock.key !== key || existingBlock.type !== newTypes[index]) break;
					updateAt(existingBlock, source, index);
					newBlocks[index] = existingBlock;
					endOffset++;
				}
				const e1 = commonLength - endOffset;
				const e2 = oldLength - endOffset;
				const e3 = newLength - endOffset;
				const queuedIndices = [];
				const oldKeyIndexMap = /* @__PURE__ */ new Map();
				for (let i = 0; i < e1; i++) {
					const currentKey = newKeys[i];
					const oldBlock = oldBlocks[i];
					if (oldBlock.key === currentKey && oldBlock.type === newTypes[i]) updateAt(newBlocks[i] = oldBlock, source, i);
					else {
						queuedIndices.push(i);
						oldKeyIndexMap.set(oldBlock.key, i);
					}
				}
				for (let i = e1; i < e2; i++) oldKeyIndexMap.set(oldBlocks[i].key, i);
				for (let i = e1; i < e3; i++) queuedIndices.push(i);
				let queuedLength = queuedIndices.length;
				let sources = EMPTY_ARR;
				let mountCounter = 0;
				if (oldKeyIndexMap.size === 0) mountCounter = queuedLength;
				else {
					sources = new Array(queuedLength);
					for (let q = queuedLength - 1; q >= 0; q--) {
						const index = queuedIndices[q];
						const key = newKeys[index];
						const oldIndex = oldKeyIndexMap.get(key);
						if (oldIndex !== void 0 && oldBlocks[oldIndex].type === newTypes[index]) {
							oldKeyIndexMap.delete(key);
							const reusedBlock = newBlocks[index] = oldBlocks[oldIndex];
							updateAt(reusedBlock, source, index);
							sources[q] = oldIndex + 1;
						} else {
							sources[q] = 0;
							mountCounter++;
						}
					}
				}
				const useFastRemove = mountCounter === newLength;
				if (useFastRemove && frag.resetListeners) for (const fn of frag.resetListeners) fn();
				if (oldKeyIndexMap.size) for (const leftoverIndex of oldKeyIndexMap.values()) unmount(oldBlocks[leftoverIndex], !(useFastRemove && canUseFastRemove));
				if (useFastRemove && canUseFastRemove) {
					parent.textContent = "";
					parent.appendChild(parentAnchor);
				}
				let sequence;
				const hasReuse = mountCounter !== queuedLength;
				if (hasReuse) {
					sequence = planMoves(queuedIndices, sources, e2, e3);
					queuedLength = queuedIndices.length;
				}
				const allKept = hasReuse && sequence === void 0;
				let sequenceEnd = sequence ? sequence.length - 1 : -1;
				let scanFrom = newLength;
				let cachedAnchor;
				for (let q = queuedLength - 1; q >= 0; q--) {
					const index = queuedIndices[q];
					let isKept = allKept && sources[q] !== 0;
					if (sequenceEnd >= 0 && sequence[sequenceEnd] === q) {
						sequenceEnd--;
						isKept = sources[q] !== 0;
					}
					if (isKept) continue;
					let anchorNode;
					for (let i = index + 1; i < scanFrom; i++) {
						const node = getBlockFirstNode(newBlocks[i].nodes);
						if (node && node.parentNode === parent) {
							anchorNode = node;
							break;
						}
					}
					if (anchorNode === void 0) {
						if (cachedAnchor === void 0) cachedAnchor = parentAnchor;
						anchorNode = cachedAnchor;
					}
					scanFrom = index + 1;
					cachedAnchor = anchorNode;
					const block = newBlocks[index];
					if (block !== void 0) {
						if (!held) move(block.nodes, parent, anchorNode, 2);
					} else mount(source, index, anchorNode);
				}
			}
		}
		oldBlocks = newBlocks;
		newKeys = void 0;
		frag.nodes = parentAnchor ? [newBlocks, parentAnchor] : [newBlocks];
		if (wasMounted && slotBoundary && isValidSlot(frag) !== wasValid) slotBoundary.markDirty();
		if (wasMounted && frag.u) for (const fn of frag.u) fn(frag.nodes);
		setActiveSub(prevSub);
	};
	const needKey = renderItem.length > 1;
	const needIndex = renderItem.length > 2;
	const insertForBlock = isSingleNode ? (block, anchor) => insertNode(block.nodes, parent, anchor) : isFragment ? (block, anchor) => insertFragment(block.nodes, parent, anchor) : (block, anchor) => insert(block.nodes, parent, anchor);
	const mount = (source, idx, anchor) => {
		const [item, key, index] = getItem(source, idx);
		const type = newTypes[idx];
		const cachedTypeBlocks = cachedBlocks.get(type);
		let block = cachedTypeBlocks && cachedTypeBlocks.pop();
		if (block) {
			const reusedBlock = block;
			triggerHooks(reusedBlock.nodes, "bru");
			update(reusedBlock, item, key, index);
			reusedBlock.key = newKeys ? newKeys[idx] : void 0;
			reusedBlock.resume();
			resumeBlock(reusedBlock.nodes);
			queuePostFlushCb(() => triggerHooks(reusedBlock.nodes, "ru"));
		} else {
			const itemRef = createShallowRef(item);
			const keyRef = needKey ? createShallowRef(key) : void 0;
			const indexRef = needIndex ? createShallowRef(index) : void 0;
			block = new ForBlock(null, itemRef, keyRef, indexRef, newKeys ? newKeys[idx] : void 0);
			const prevScope = setCurrentScope(block);
			let ok = false;
			try {
				block.nodes = renderItem(itemRef, keyRef, indexRef);
				ok = true;
			} finally {
				setCurrentScope(prevScope);
				if (!ok) block.stop();
			}
			block.type = type;
		}
		newBlocks[idx] = block;
		if (isTransitionEnabled && frag.$transition) {
			const hooks = frag.$transition;
			if (hooks.g) hooks.g(block);
			else applyTransitionHooks(block.nodes, hooks);
		}
		const bm = frag.bm;
		if (bm) for (let i = 0; i < bm.length; i++) bm[i](block.nodes);
		if (parent && !held) insertForBlock(block, anchor);
		return block;
	};
	const mountAll = (source, newLength) => {
		for (let i = 0; i < newLength; i++) mount(source, i, parentAnchor);
	};
	const updateAt = (block, source, idx) => {
		const keys = source.keys;
		update(block, getItemValue(source, idx), keys ? keys[idx] : idx, keys ? idx : void 0);
	};
	function hydrateList(source, newLength) {
		const open = claimFragmentStart();
		if (!open) {
			replaceHydrationUnit(currentHydrationNode, `v-for fragment`, (container, next) => {
				parentAnchor = resolveFragmentAnchor(void 0, "for");
				container.insertBefore(parentAnchor, next);
				parent = container;
				mountAll(source, newLength);
				return parentAnchor;
			});
			return;
		}
		let row = 0;
		const mountRow = () => mount(source, row, parentAnchor).nodes;
		for (let i = 0; i < newLength; i++) {
			const node = currentHydrationNode;
			if (!node || isRangeEnd(node)) {
				if (!isRecreatedNode(node)) warnHydrationNodeMismatch(node, `v-for item`);
				parentAnchor = claimAnchor(node || locateEndAnchor(open));
				parent = parentAnchor.parentNode;
				runWithoutHydration(() => {
					for (; i < newLength; i++) mount(source, i, parentAnchor);
				});
				advanceHydrationNode(parentAnchor);
				return;
			}
			let rowStart = null;
			if (wrappedRows && isComment(node, "[")) {
				rowStart = node;
				setCurrentHydrationNode(node.nextSibling);
			}
			row = i;
			hydrateBlock(mountRow);
			if (rowStart) {
				const close = locateClaimedEnd(rowStart);
				trimHydrationBoundary(close);
				setCurrentHydrationNode(close.nextSibling);
			}
		}
		parentAnchor = claimAnchor(locateClaimedEnd(open));
		trimHydrationBoundary(parentAnchor);
		advanceHydrationNode(parentAnchor);
	}
	const update = ({ itemRef, keyRef, indexRef }, newItem, newKey, newIndex) => {
		if (newItem !== itemRef.value) itemRef.value = newItem;
		if (keyRef && newKey !== void 0 && newKey !== keyRef.value) keyRef.value = newKey;
		if (indexRef && newIndex !== indexRef.value) indexRef.value = newIndex;
	};
	const unmount = (block, doRemove = true) => {
		triggerHooks(block.nodes, "brc");
		if (doRemove) insert(block.nodes, document.createDocumentFragment());
		let cachedTypeBlocks = cachedBlocks.get(block.type);
		if (!cachedTypeBlocks) cachedBlocks.set(block.type, cachedTypeBlocks = []);
		cachedTypeBlocks.push(block);
		triggerHooks(block.nodes, "rc");
		block.pause();
		pauseBlock(block.nodes);
	};
	renderEffect(() => withRenderContext(ctx, renderList));
	finishBlockCreation(frag, parentAnchor, hydrationCursor, _insertionParent, _insertionAnchor);
	return frag;
};
function planMoves(queuedIndices, sources, e2, e3) {
	let queuedLength = queuedIndices.length;
	const denseLength = e3 - queuedIndices[0];
	const isDense = queuedLength * 2 >= denseLength;
	let moved = false;
	let maxSource = 0;
	if (isDense) {
		let read = queuedLength - 1;
		queuedIndices.length = sources.length = denseLength;
		for (let write = denseLength - 1, index = e3 - 1; write >= 0; write--, index--) {
			if (read >= 0 && queuedIndices[read] === index) sources[write] = sources[read--];
			else sources[write] = index + 1;
			queuedIndices[write] = index;
		}
		queuedLength = denseLength;
		for (let q = 0; q < queuedLength; q++) {
			const value = sources[q];
			if (value !== 0) {
				if (value < maxSource) moved = true;
				else maxSource = value;
			}
		}
	} else {
		let seg = 0;
		while (seg < queuedLength) {
			let segEnd = seg;
			while (segEnd + 1 < queuedLength && queuedIndices[segEnd + 1] === queuedIndices[segEnd] + 1) segEnd++;
			const lowerBound = queuedIndices[seg] - 1;
			const nextIndex = queuedIndices[segEnd] + 1;
			const upperBound = nextIndex < e3 ? nextIndex : e2;
			for (let q = seg; q <= segEnd; q++) {
				const value = sources[q];
				const oldIndex = value - 1;
				if (oldIndex <= lowerBound || oldIndex >= upperBound) sources[q] = 0;
				else if (value < maxSource) moved = true;
				else maxSource = value;
			}
			seg = segEnd + 1;
		}
	}
	return moved ? getSequence(sources) : void 0;
}
function stopBlockScopes(blocks) {
	for (let i = 0; i < blocks.length; i++) {
		const block = blocks[i];
		if (block) block.stop();
	}
}
function normalizeSource(source) {
	let values = source;
	let needsWrap = false;
	let isReadonlySource = false;
	let keys;
	if (source instanceof Map) {
		keys = Array.from(source.keys());
		values = Array.from(source.values());
	} else if (isArray(source)) {
		if (/* @__PURE__ */ isReactive(source)) {
			needsWrap = !/* @__PURE__ */ isShallow(source);
			values = shallowReadArray(source);
			isReadonlySource = /* @__PURE__ */ isReadonly(source);
		}
	} else if (isString(source)) values = source.split("");
	else if (typeof source === "number") {
		if (!Number.isInteger(source) || source < 0) {
			if (!!(process.env.NODE_ENV !== "production")) warn(`The v-for range expects a positive integer value but got ${source}.`);
			values = [];
		} else {
			values = new Array(source);
			for (let i = 0; i < source; i++) values[i] = i + 1;
		}
	} else if (isObject(source)) {
		if (source[Symbol.iterator]) values = Array.from(source);
		else {
			keys = Object.keys(source);
			values = new Array(keys.length);
			for (let i = 0, l = keys.length; i < l; i++) values[i] = source[keys[i]];
		}
	} else values = [];
	return {
		values,
		needsWrap,
		isReadonlySource,
		keys
	};
}
function getItemValue({ values, needsWrap, isReadonlySource }, idx) {
	return needsWrap ? isReadonlySource ? toReadonly(toReactive(values[idx])) : toReactive(values[idx]) : values[idx];
}
function getItem(source, idx) {
	const value = getItemValue(source, idx);
	if (source.keys) return [
		value,
		source.keys[idx],
		idx
	];
	else return [
		value,
		idx,
		void 0
	];
}
function pauseBlock(block) {
	if (isArray(block)) for (const child of block) pauseBlock(child);
	else if (isVaporComponent(block)) {
		block.scope.pause();
		pauseBlock(block.block);
	} else if (!(block instanceof Node)) {
		if (block.scope) block.scope.pause();
		pauseBlock(block.nodes);
	}
}
function resumeBlock(block) {
	if (isArray(block)) for (const child of block) resumeBlock(child);
	else if (isVaporComponent(block)) {
		block.scope.resume();
		resumeBlock(block.block);
	} else if (!(block instanceof Node)) {
		if (block.scope) block.scope.resume();
		resumeBlock(block.nodes);
	}
}
function triggerHooks(block, type) {
	if (isArray(block)) for (const child of block) triggerHooks(child, type);
	else if (isVaporComponent(block)) {
		const hooks = block.exposed && block.exposed.recycleHooks;
		const callbacks = hooks && hooks.get(type);
		if (callbacks) for (const callback of callbacks) callback();
	} else if (!(block instanceof Node)) triggerHooks(block.nodes, type);
}
function registerHook(type, name, callback) {
	const instance = getCurrentInstance();
	if (!instance) {
		if (!!(process.env.NODE_ENV !== "production")) warn(`${name}() can only be used inside setup().`);
		return;
	}
	const hooks = inject("__uni_recycle_hooks", null);
	if (!hooks) return;
	let callbacks = hooks.get(type);
	if (!callbacks) hooks.set(type, callbacks = []);
	const wrapped = () => {
		pauseTracking();
		const prev = setCurrentInstance(instance);
		try {
			callWithAsyncErrorHandling(callback, instance, 6);
		} finally {
			restoreCurrentInstance(prev);
			resetTracking();
		}
	};
	callbacks.push(wrapped);
	onScopeDispose(() => {
		const index = callbacks.indexOf(wrapped);
		if (index >= 0) callbacks.splice(index, 1);
	});
}
function onBeforeReuse(callback) {
	registerHook("bru", "onBeforeReuse", callback);
}
function onReused(callback) {
	registerHook("ru", "onReused", callback);
}
function onBeforeRecycle(callback) {
	registerHook("brc", "onBeforeRecycle", callback);
}
function onRecycled(callback) {
	registerHook("rc", "onRecycled", callback);
}
const onRecycle = onBeforeRecycle;
const onReuse = onReused;
function useRecycleState(getState) {
	const stateMap = inject("__uni_recycle_state_map", null);
	const itemKey = inject("__uni_recycle_state_key_ref", null);
	if (!stateMap || !itemKey) return /* @__PURE__ */ ref(getState());
	const cid = getComponentId(getCurrentInstance());
	const stateRef = /* @__PURE__ */ ref(null);
	let componentStates;
	effect(() => {
		const key = String(itemKey.value);
		componentStates = stateMap.get(key);
		if (!componentStates) stateMap.set(key, componentStates = /* @__PURE__ */ new Map());
		if (!componentStates.has(cid)) componentStates.set(cid, getState());
		stateRef.value = componentStates.get(cid);
	});
	onScopeDispose(() => componentStates.delete(cid));
	return /* @__PURE__ */ computed$1({
		get: () => stateRef.value,
		set: (value) => {
			componentStates.set(cid, value);
			stateRef.value = value;
		}
	});
}
export { BaseTransition, BaseTransitionPropsValidators, CSS_VAR_TEXT, Comment$1 as Comment, DeprecationTypes, DynamicFragment, EffectScope, ErrorCodes, ErrorTypeStrings, ForBlock, ForFragment, Fragment, KeepAlive, MismatchTypes, MoveType, NULL_DYNAMIC_COMPONENT, PublicInstanceProxyHandlers, ReactiveEffect, RecycleContext, SchedulerJobFlags, Static, Suspense, Teleport, Text$1 as Text, TrackOpTypes, Transition, TransitionGroup, TransitionPropsValidators, TriggerOpTypes, VaporDefaultTransition, VaporElement, VaporFragment, VaporKeepAlive, VaporSimpleKeepAlive, VaporSlot, VaporStaticTeleport, VaporStaticTransitionGroup, VaporTeleport, VaporTransition, VaporTransitionGroup, VueElement, VueElementBase, activate, advanceHydrationNode, applyCheckboxModel, applyDynamicModel, applyRadioModel, applySelectModel, applyTextModel, applyTransitionHooks, applyVShow, assertNumber, baseApplyTranslation, baseEmit, baseNormalizePropsOptions, baseResolveTransitionHooks, callPendingCbs, callWithAsyncErrorHandling, callWithErrorHandling, callWithErrorHandlingOnce, camelize, capitalize, checkTransitionMode, child, claimAnchor, claimFragmentStart, cloneVNode, collectDeferredEnters, collectHydrationElements, compatUtils, compile, computed, createApp, createAppAPI, createAssetComponent, createAsyncComponentContext, createBlock, createCanSetSetupRefChecker, createComment, createCommentVNode, createComponent, createComponentWithFallback, createCustomElement, createDynamicComponent, createDynamicSlot, createDynamicSlotProps, createDynamicSlots, createElementBlock, createBaseVNode as createElementVNode, createFor, createForSlots, createHydrationRenderer, createIf, createInternalObject, createInvoker, createKeyedFragment, createPlainElement, createPropsRestProxy, createRecycleContext, createRecycleFor, createRefSlot, createRenderer, createSSRApp, createSelector, createSlot, createSlotProps, createSlots, createStaticVNode, createTemplateRefSetter, createTextNode, createTextVNode, createVNode, createVaporApp, createVaporSSRApp, currentHydrationNode, currentInstance, currentRenderContext, customRef, deactivate, defaultPropGetter, defineAsyncComponent, defineComponent, defineCustomElement, defineEmits, defineExpose, defineModel, defineOptions, defineProps, defineSSRCustomElement, defineSlots, defineVaporAsyncComponent, defineVaporComponent, defineVaporCustomElement, defineVaporSSRCustomElement, delegate, delegateEvents, devtools, devtoolsComponentAdded, devtoolsComponentRemoved, effect, effectScope, enableScopeId, endMeasure, ensureHydrationRenderer, ensureRenderer, ensureValidVNode, enterCbKey, enterHydrationCursor, expose, extend, filterSingleRoot, findBlockBoundary, finishBlockCreation, flushOnAppMount, forceReflow, getAttributeMismatch, getBlockFirstNode, getComponentName, getComponentPublicInstance, getContainerType, getCurrentApp, getCurrentInstance, getCurrentScope, getCurrentWatcher, getDefaultValue, getEventOwner, getFunctionalFallthrough, getInheritedScopeIds, getNextUid, getPublicPropertiesMap, getRestElement, getOrigins as getTransitionGroupOrigins, getPosition as getTransitionGroupPosition, getOriginShift as getTransitionGroupShift, getTransitionRawChildren, guardReactiveProps, h, handleError, handleMovedChildren, hasCSSTransform, hasInjectionContext, hasInstanceInfo, hasServerPrefetch, hydrate, hydrateBlock, hydrateOnIdle, hydrateOnInteraction, hydrateOnMediaQuery, hydrateOnVisible, initCustomFormatter, initDirectivesForSSR, initFeatureFlags, initUniDataset, initUniElement, initUniElementType, initUniPageHooks, inject, injectHook, insert, insertFragment, insertNode, insertionAnchor, insertionIndex, insertionParent, installVaporComponentTransform, invalidateMount, invokeDirectiveHook, invokeKeepAliveHooks, invokeSlotFallback, invokeVNodeHook, isAsyncWrapper, isComment, isCustomElementDefined, isEmitListener, isFragment, isFunctionalFallthroughKey, isHydratingEnabled, isInSSRComponentSetup, isKeepAlive, isKeepAliveEnabled, isMapEqual, isMemoSame, isMismatchAllowed, isProxy, isRangeEnd, isReactive, isReadonly, isRecreatedNode, isRef, isRuntimeOnly, isSetEqual, isShallow, isSuspenseEnabled, isTeleportDeferred, isTeleportDisabled, isTemplateNode, isTemplateRefKey, isTransitionEnabled, isUnchangedResourceProp, isVNode, isValidHtmlOrSvgAttribute, isValidSlot, isVaporComponent, isHydrating as isVaporHydrating, isVaporInteropEnabled, knownTemplateRefs, leaveCbKey, listenerGetters, locateClaimedEnd, locateEndAnchor, logError, logMismatchError, markAsyncBoundary, markNonStableSlot, markRaw, markTextSlot, matches, mergeDefaults, mergeModels, mergeProps, move, nestedContentContext, next, nextLogicalSibling, nextTick, nextUid, nodeOps, normalizeClass, normalizeContainer, normalizeProps, normalizeRef, normalizeStyle, normalizeUniText, normalizeVNode, nthChild, on, onActivated, onBeforeActivate, onBeforeDeactivate, onBeforeMount, onBeforeRecycle, onBeforeReuse, onBeforeUnmount, onBeforeUpdate, onBinding, onDeactivated, onErrorCaptured, onMounted, onRecycle, onRecycled, onRenderTracked, onRenderTriggered, onReuse, onReused, onScopeDispose, onServerPrefetch, onUnmounted, onUpdated, onWatcherCleanup, openBlock, parseEventName, patchAttr, patchClass, patchDynamicProps, patchProp, patchStyle, pendingGroups as pendingTransitionGroups, performAsyncHydrate, performTransitionEnter, performTransitionLeave, popScopeId, popWarningContext, preCreateRecycleFor, prepareTransitionLeave, prepareTransitionSwitch, provide, proxyRefs, pushScopeId, pushWarningContext, querySelectorAllInComponent, querySelectorInComponent, queueJob, queuePostFlushCb, queuePostRenderEffect, queueSelectUpdate, rawVaporSlotKey, reactive, readonly, ref, registerHMR, registerRuntimeCompiler, remove, removeNode, render, renderEffect, renderList, renderSlot, replaceHydrationUnit, resetInsertionState, resetKeepAliveHookState, resetShapeFlag, resolveComponent, resolveCssVars, resolveDirective, resolveDynamicComponent, resolveExternalClass, resolveFilter, resolveFragmentAnchor, resolveOriginalDisplay, resolveOwnerComponent, resolvePropValue, resolveTarget as resolveTeleportTarget, resolveTransitionChild, resolveTransitionHooks, resolveTransitionProps, restoreCurrentInstance, runWithoutHydration, setAttr, setBlockKey, setBlockTracking, setClass, setClassName, setCurrentHydrationNode, setCurrentInstance, setCurrentRenderingInstance, setDOMProp, setDevtoolsHook, setDynamicEvents, setDynamicProps, setElementText, setFallthroughResolver, setHover, setHtml, setImageDynamicEvents, setImageDynamicProps, setImageMode, setImageSrc, setInsertionState, setIsHydratingEnabled, setListener, setNativeEventNormalizer, setProp, setRealPathResolver, setRef, setSelectValue, setSlotText, setStaticTemplateRef, setStyle, setTagNs, setTemplateRefBinding, setText, setTextDynamicProps, setTextMaxLines, setTextOnce, setTransitionHooks, setUniPageHooksInitializer, setValue, setVaporInteropEnabled, setVarsOnNode, setViewDynamicProps, shallowReactive, shallowReadonly, shallowRef, shouldSetAsProp, shouldSetAsPropForVueCE, shouldSkipFallthroughKey, shouldUpdateComponent, simpleSetCurrentInstance, slotTextTemplate, ssrContextKey, ssrUtils, startMeasure, stop, svgNS, syncSelectValue, template, toClassSet, toDisplayString, toHandlerKey, toHandlers, toRaw, toRef, toRefs, toStyleMap, toValue, transformVNodeArgs, triggerRef, trimHydrationBoundary, txt, unref, unregisterHMR, unsafeToTrustedHTML, updateHOCHostEl, useAsyncComponentState, useAttrs, useCssModule, useCssVars, useHost, useId, useInstanceInfo, useModel, useRecycleState, useSSRContext, useShadowRoot, useSlots, useTemplateRef, useTransitionState, useVaporCssVars, vModelCheckbox, vModelCheckboxInit, vModelCheckboxUpdate, vModelDynamic, getValue as vModelGetValue, vModelRadio, vModelSelect, vModelSelectInit, vModelSetSelected, vModelText, vModelTextInit, vModelTextUpdate, vShow, vShowHidden, vShowOriginalDisplay, validateComponentName, validateProps, vaporInteropPlugin, version, vtcKey, warn, warnExtraneousAttributes, warnHydrationNodeMismatch, warnPropMismatch, watch, watchEffect, watchPostEffect, watchSyncEffect, withAsyncContext, withComponentId, withCtx, withDefaults, withDirectives, withImageEventDetail, withKeepAliveEnabled, withKeys, withMemo, withModifiers, withOnce, withRenderContext, withScopeId, withSuspenseEnabled, withTransitionEnabled, withVaporDirectives, withVaporKeys, withVaporModifiers, xlinkNS };
