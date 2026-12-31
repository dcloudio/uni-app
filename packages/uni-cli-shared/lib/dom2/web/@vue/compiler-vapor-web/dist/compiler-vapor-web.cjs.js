/**
  * @dcloudio/compiler-vapor-web v3.6.0-rc.21
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **/
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
let _vue_compiler_dom = require("@vue/compiler-dom");
let _vue_compiler_vapor = require("@vue/compiler-vapor");
let _vue_compiler_ssr = require("@vue/compiler-ssr");
let _vue_shared = require("@vue/shared");
let _dcloudio_uni_shared = require("@dcloudio/uni-shared");
let hash_sum = require("hash-sum");
hash_sum = __toESM(hash_sum);
// packages/compiler-vapor-web/src/parse.ts
const uniNativeTags = /* @__PURE__ */ new Set([
	"view",
	"text",
	"image",
	"cover-view",
	"cover-image"
]);
function resolveParserOptions(options) {
	const getNamespace = options.getNamespace || _vue_compiler_dom.parserOptions.getNamespace;
	const isNativeTag = options.isNativeTag || _vue_compiler_dom.parserOptions.isNativeTag;
	const isCustomElement = options.isCustomElement;
	return {
		prefixIdentifiers: true,
		...options,
		isNativeTag: (tag) => uniNativeTags.has(tag) || isNativeTag(tag),
		isCustomElement: (tag) => !uniNativeTags.has(tag) && !!(isCustomElement === null || isCustomElement === void 0 ? void 0 : isCustomElement(tag)),
		getNamespace: (tag, parent, rootNamespace) => getNamespace(tag === "view" || tag === "cover-view" ? "div" : tag === "text" ? "span" : tag === "image" || tag === "cover-image" ? "img" : tag, parent, rootNamespace)
	};
}
function parse(source, options = {}) {
	return (0, _vue_compiler_dom.parse)(source, resolveParserOptions(options));
}
// packages/compiler-vapor-web/src/transforms/transformView.ts
function transformView(node) {
	if (node.type !== 1 || node.tag !== "view" && node.tag !== "cover-view" || node.ns !== 0) return;
	node.tag = "div";
	node.tagType = 0;
	node.props = node.props.filter((prop) => {
		var _prop$arg;
		if (prop.type === 6) return prop.name !== "flatten";
		return !(prop.name === "bind" && ((_prop$arg = prop.arg) === null || _prop$arg === void 0 ? void 0 : _prop$arg.type) === 4 && prop.arg.isStatic && prop.arg.content === "flatten");
	});
	if (!node.props.some((prop) => prop.type === 6 && prop.name === "uni-view")) node.props.unshift({
		__uniTemplate: true,
		type: 6,
		name: "uni-view",
		nameLoc: node.loc,
		value: void 0,
		loc: node.loc
	});
}
// packages/compiler-vapor-web/src/transforms/transformText.ts
const unsupportedProps = /* @__PURE__ */ new Set(["space", "decode"]);
const maxLinesAttr = "max-lines";
const maxLinesVar = "--uni-text-max-lines";
function transformMaxLines(node, prop) {
	var _prop$value;
	const exp = prop.type === 7 ? prop.exp : void 0;
	const literal = prop.type === 6 ? Number((_prop$value = prop.value) === null || _prop$value === void 0 ? void 0 : _prop$value.content) : (exp === null || exp === void 0 ? void 0 : exp.type) === 4 && exp.ast && exp.ast.type === "NumericLiteral" ? exp.ast.value : void 0;
	if (literal !== void 0) {
		if (!Number.isInteger(literal) || literal <= 0) return;
		if (node.props.some((p) => p.type === 7 && p.name === "bind" && (!p.arg || p.arg.type !== 4 || !p.arg.isStatic || p.arg.content === "style"))) return {
			type: 7,
			name: "bind",
			arg: void 0,
			modifiers: [],
			exp: (0, _vue_compiler_dom.createSimpleExpression)(String(literal), false, prop.loc),
			loc: prop.loc
		};
		const attr = {
			type: 6,
			name: maxLinesAttr,
			nameLoc: prop.loc,
			loc: prop.loc,
			value: {
				type: 2,
				content: String(literal),
				loc: prop.loc
			}
		};
		node.props.unshift(attr);
		const style = node.props.find((p) => p.type === 6 && p.name === "style");
		const declaration = `${maxLinesVar}:${literal}`;
		if (style) {
			if (style.value) style.value.content = declaration + ";" + style.value.content;
			else style.value = {
				type: 2,
				content: declaration,
				loc: style.loc
			};
		} else node.props.unshift({
			...attr,
			name: "style",
			value: {
				type: 2,
				content: declaration,
				loc: prop.loc
			}
		});
	} else if (prop.type === 7) {
		if (!exp) {
			const shorthand = (0, _vue_compiler_dom.createSimpleExpression)("maxLines", false, prop.arg.loc);
			shorthand.ast = null;
			prop.exp = shorthand;
		}
		return prop;
	}
}
function transformText(node, client = false) {
	if (node.type !== 1 || node.tag !== "text" || node.ns !== 0) return;
	node.tag = "span";
	node.tagType = 0;
	node.__uniText = true;
	for (const child of node.children) if (child.type === 2) child.content = (0, _vue_shared.normalizeUniText)(child.content);
	const dynamicProps = client && node.props.some((prop) => prop.type === 7 && prop.name === "bind" && (!prop.arg || prop.arg.type !== 4 || !prop.arg.isStatic));
	let maxLines;
	let overriddenMaxLines;
	node.props = node.props.filter((prop) => {
		var _prop$arg;
		const name = prop.type === 6 ? prop.name : prop.name === "bind" && ((_prop$arg = prop.arg) === null || _prop$arg === void 0 ? void 0 : _prop$arg.type) === 4 && prop.arg.isStatic ? prop.arg.content : void 0;
		if (name === "max-lines") {
			var _prop$exp;
			if (prop.type === 7 && ((_prop$exp = prop.exp) === null || _prop$exp === void 0 ? void 0 : _prop$exp.type) === 4 && !prop.exp.content.trim()) return true;
			if (dynamicProps) {
				if (maxLines) (overriddenMaxLines || (overriddenMaxLines = /* @__PURE__ */ new Set())).add(maxLines);
				maxLines = prop;
				if (prop.type === 7) prop.modifiers = prop.modifiers.filter((m) => ![
					"prop",
					"attr",
					"camel"
				].includes(m.content));
				return true;
			}
			maxLines = prop;
			return false;
		}
		return !name || !unsupportedProps.has(name);
	});
	if (overriddenMaxLines) node.props = node.props.filter((prop) => !overriddenMaxLines.has(prop));
	if (dynamicProps) {
		node.__uniDynamicTextProps = true;
		node.props = node.props.map((prop) => {
			var _prop$value2;
			if (prop.type !== 6 || prop.name !== "max-lines") return prop;
			const value = Number((_prop$value2 = prop.value) === null || _prop$value2 === void 0 ? void 0 : _prop$value2.content);
			return {
				type: 7,
				name: "bind",
				arg: (0, _vue_compiler_dom.createSimpleExpression)(prop.name, true, prop.loc),
				exp: (0, _vue_compiler_dom.createSimpleExpression)(String(Number.isInteger(value) && value > 0 ? value : 0), false, prop.loc),
				modifiers: [],
				loc: prop.loc
			};
		});
	}
	if (!node.props.some((prop) => prop.type === 6 && prop.name === "uni-text")) node.props.unshift({
		__uniTemplate: true,
		type: 6,
		name: "uni-text",
		nameLoc: node.loc,
		value: void 0,
		loc: node.loc
	});
	for (const child of node.children) if (child.type === 1 && child.tag === "slot") child.__uniTextSlot = true;
	return !dynamicProps && maxLines ? transformMaxLines(node, maxLines) : void 0;
}
const isUniTextElement = (node) => node.type === 1 && node.tag === "span" && node.props.some((prop) => prop.type === 6 && prop.name === "uni-text");
const transformSSRText = (node) => {
	const binding = transformText(node);
	if (binding && node.type === 1) {
		binding.arg = (0, _vue_compiler_dom.createSimpleExpression)("__uniTextMaxLines", true);
		node.props.push(binding);
		node.__uniMaxLines = binding;
	}
};
function createTextTransform() {
	const textElements = /* @__PURE__ */ new Set();
	const dynamicTextElements = /* @__PURE__ */ new Set();
	return {
		transform(node) {
			const binding = transformText(node, true);
			if (binding) node.__uniMaxLines = binding;
		},
		transformElementProps(props, node, context, getEffectOrder) {
			if (!isUniTextElement(node)) return;
			const element = context.reference();
			textElements.add(element);
			if (props[0] && node.__uniDynamicTextProps) dynamicTextElements.add(element);
			let dir = node.__uniMaxLines;
			if (!props[0] && node.__uniDynamicTextProps) {
				const lines = props[1].find((prop) => prop.key.content === "max-lines");
				if (lines) {
					if (props[1].length === 1) dir = {
						type: 7,
						name: "bind",
						arg: lines.key,
						exp: lines.values[0],
						modifiers: [],
						loc: lines.key.loc
					};
					else {
						context.registerEffect(props[1].flatMap((prop) => prop.handler ? [] : prop.values), {
							type: 4,
							element,
							props: [props[1]],
							isSVG: false
						}, getEffectOrder);
						dynamicTextElements.add(element);
					}
					props[1] = [];
				}
			}
			if (dir) context.registerEffect(dir.arg ? [dir.exp] : [], {
				type: 14,
				element,
				name: "uniTextMaxLines",
				dir,
				builtin: true
			}, getEffectOrder);
		},
		genOperation(operation, context) {
			if (operation.type === 4 && !operation.listeners && dynamicTextElements.has(operation.element)) return (0, _vue_compiler_vapor.genDynamicProps)(operation, context, "setTextDynamicProps");
			if (operation.type === 14 && operation.name === "uniTextMaxLines" && operation.builtin) return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper("setTextMaxLines"), `n${operation.element}`, [
				"(",
				(0, _vue_compiler_vapor.genExpression)(operation.dir.exp, context),
				")"
			])];
			if (operation.type !== 6 || !textElements.has(operation.element)) return;
			const value = operation.values.flatMap((expression, index) => {
				let result = (0, _vue_compiler_vapor.genExpression)(expression, context);
				if (!expression.isStatic) result = (0, _vue_compiler_vapor.genCall)(context.helper("toDisplayString"), result);
				if (index > 0) result.unshift(" + ");
				return result;
			});
			const normalizedValue = (0, _vue_compiler_vapor.genCall)(context.helper("normalizeUniText"), value);
			return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper("setText"), `${operation.generated ? "x" : "n"}${operation.element}`, normalizedValue)];
		}
	};
}
// packages/compiler-vapor-web/src/transforms/transformImage.ts
function genImageExpression(expression, context) {
	if (!expression.isStatic && expression.ast === void 0) return [[
		expression.content,
		-3,
		expression.loc
	]];
	return (0, _vue_compiler_vapor.genExpression)(expression, context);
}
function transformImage(node) {
	if (node.type !== 1 || node.tag !== "image" && node.tag !== "cover-image" || node.ns !== 0) return;
	node.tag = "img";
	node.tagType = 0;
	node.children = [];
	if (!node.props.some((prop) => prop.type === 6 && prop.name === "uni-image")) node.props.unshift({
		__uniTemplate: true,
		type: 6,
		name: "uni-image",
		nameLoc: node.loc,
		value: void 0,
		loc: node.loc
	});
	if (!(0, _vue_compiler_dom.findProp)(node, "draggable", false, true)) {
		const dynamicIndex = node.props.findIndex((prop) => prop.type === 7 && prop.name === "bind" && (!prop.arg || prop.arg.type !== 4 || !prop.arg.isStatic));
		node.props.splice(dynamicIndex < 0 ? node.props.length : dynamicIndex, 0, {
			type: 6,
			name: "draggable",
			nameLoc: node.loc,
			value: {
				type: 2,
				content: "false",
				loc: node.loc
			},
			loc: node.loc
		});
	}
}
const transformSSRImage = (node) => {
	transformImage(node);
};
function createImageTransform() {
	const operations = /* @__PURE__ */ new WeakMap();
	const imageElements = /* @__PURE__ */ new Set();
	return {
		transformElementProps(props, node, context) {
			var _props$;
			if (node.type !== 1 || node.tag !== "img" || !node.props.some((p) => p.type === 6 && p.name === "uni-image")) return;
			const element = context.reference();
			imageElements.add(element);
			if (props[0]) return;
			const imageProps = (_props$ = props[1]) === null || _props$ === void 0 ? void 0 : _props$.filter((prop) => prop.key.content === "src" || prop.key.content === "mode" && (!prop.values[0].isStatic || prop.values[0].content === "widthFix" || prop.values[0].content === "heightFix"));
			if (!(imageProps === null || imageProps === void 0 ? void 0 : imageProps.length)) return;
			props[1] = props[1].filter((prop) => !imageProps.includes(prop));
			for (const prop of imageProps) {
				const key = prop.key.content;
				const operation = {
					type: 3,
					element,
					tag: "img",
					isSVG: false,
					prop
				};
				operations.set(operation, key);
				context.registerEffect(prop.values, operation);
			}
		},
		genOperation(operation, context) {
			if (operation.type === 4 && imageElements.has(operation.element)) return (0, _vue_compiler_vapor.genDynamicProps)(operation, context, "setImageDynamicProps");
			if (operation.type === 8 && imageElements.has(operation.element)) return (0, _vue_compiler_vapor.genCall)(context.helper("setImageDynamicEvents"), `n${operation.element}`, (0, _vue_compiler_vapor.genExpression)(operation.event, context));
			if (operation.type !== 3) return;
			const key = operations.get(operation);
			if (!key) return;
			return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper(key === "src" ? "setImageSrc" : "setImageMode"), `n${operation.element}`, genImageExpression(operation.prop.values[0], context))];
		},
		genEventHandler(operation, context, handler) {
			if (!imageElements.has(operation.element) || !operation.key.isStatic) return;
			const event = operation.key.content.toLowerCase();
			if (event !== "load" && event !== "error") return;
			return (0, _vue_compiler_vapor.genCall)(context.helper("withImageEventDetail"), [
				"(",
				...handler,
				")"
			], JSON.stringify(event));
		}
	};
}
// packages/compiler-vapor-web/src/transforms/transformHover.ts
const hoverProps = [
	"hover-class",
	"hover-stop-propagation",
	"hover-start-time",
	"hover-stay-time"
];
const transformSSRHover = (node) => {
	if (node.type !== 1 || !isHoverElement(node)) return;
	for (const prop of node.props) {
		var _prop$arg;
		if (prop.type === 7 && prop.name === "bind" && ((_prop$arg = prop.arg) === null || _prop$arg === void 0 ? void 0 : _prop$arg.type) === 4 && prop.arg.isStatic && hoverProps.includes(prop.arg.content)) prop.modifiers = prop.modifiers.filter((m) => m.content !== "prop");
	}
};
function createHoverTransform() {
	const operations = /* @__PURE__ */ new WeakMap();
	const hoverElements = /* @__PURE__ */ new Set();
	return {
		transformElementProps(props, node, context, getEffectIndex) {
			if (node.type !== 1 || !isHoverElement(node)) return;
			if (props[0]) {
				hoverElements.add(context.reference());
				return;
			}
			if (isUniTextElement(node) && props[1].some((prop) => prop.key.content === "max-lines" && !prop.values[0].isStatic)) return;
			const values = [
				"none",
				"false",
				"50",
				"400"
			].map((value, index) => (0, _vue_compiler_dom.createSimpleExpression)(value, index === 0, node.loc));
			values[1].ast = null;
			for (let i = 2; i < values.length; i++) values[i].ast = {
				type: "NumericLiteral",
				value: Number(values[i].content)
			};
			props[1] = props[1].filter((prop) => prop.key.content !== "flatten");
			let attrMask = 0;
			for (const prop of props[1]) {
				const index = hoverProps.indexOf(prop.key.content);
				if (index >= 0) {
					values[index] = prop.values[0];
					if (!prop.values[0].isStatic) attrMask |= 1 << index;
					prop.modifier = void 0;
				}
			}
			if (!attrMask && (!values[0].content || values[0].content === "none")) return;
			if (attrMask) props[1] = props[1].filter((prop) => prop.values[0].isStatic || !hoverProps.includes(prop.key.content));
			const classes = [];
			for (const prop of props[1]) if (prop.key.content === "class") classes.push(...prop.values);
			const operation = {
				type: 3,
				element: context.reference(),
				tag: node.tag,
				isSVG: false,
				prop: {
					key: (0, _vue_compiler_dom.createSimpleExpression)("hover", true),
					values
				}
			};
			operations.set(operation, {
				baseClass: (0, _vue_compiler_vapor.foldClassValues)(classes) || "",
				attrMask
			});
			context.registerEffect(values, operation, getEffectIndex);
		},
		genOperation(operation, context) {
			if (operation.type === 4 && hoverElements.has(operation.element)) return (0, _vue_compiler_vapor.genDynamicProps)(operation, context, "setViewDynamicProps");
			if (operation.type !== 3 || !operations.has(operation)) return;
			const { baseClass, attrMask } = operations.get(operation);
			return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper("setHover"), `n${operation.element}`, ...operation.prop.values.map((value) => (0, _vue_compiler_vapor.genExpression)(value, context)), JSON.stringify(baseClass), ...attrMask ? [String(attrMask)] : [])];
		}
	};
}
function isHoverElement(node) {
	return node.tag === "div" && node.props.some((p) => p.type === 6 && p.name === "uni-view") || node.tag === "span" && isUniTextElement(node);
}
// packages/compiler-vapor-web/src/transforms/transformRecycleFor.ts
function markRecycleFor(node) {
	const key = (0, _vue_compiler_dom.findProp)(node, "key");
	if (!key) return false;
	node.__recycleFor = true;
	if (node.tag === "template") return true;
	node.props.push({
		type: 7,
		name: "bind",
		arg: (0, _vue_compiler_dom.createSimpleExpression)("itemKey", true),
		exp: toExpression(key),
		modifiers: [],
		loc: node.loc
	});
	return true;
}
function toViewElement(node) {
	node.tag = "view";
	node.tagType = 0;
	node.props = node.props.filter((prop) => {
		var _prop$arg;
		if (prop.type === 6) return prop.name !== "type";
		return !(prop.name === "bind" && ((_prop$arg = prop.arg) === null || _prop$arg === void 0 ? void 0 : _prop$arg.type) === 4 && prop.arg.isStatic && prop.arg.content === "type");
	});
}
function createRecycleForTransform() {
	const types = /* @__PURE__ */ new WeakMap();
	const ids = /* @__PURE__ */ new WeakMap();
	const operations = /* @__PURE__ */ new WeakSet();
	const transform = (node, context) => {
		if (node.type !== 1) return;
		if (!node.__recycleFor) return;
		const type = (0, _vue_compiler_dom.findProp)(node, "type");
		const id = (0, _vue_compiler_dom.findProp)(node, "id");
		return () => {
			const operation = context.dynamic.operation;
			if (operation && operation.type === 16) {
				operations.add(operation);
				if (type) types.set(operation, toExpression(type));
				if (id) ids.set(operation, toExpression(id));
			}
		};
	};
	return {
		transform,
		isRecycleFor: (operation) => operation.type === 16 && operations.has(operation),
		genOperation(operation, context, loc) {
			if (operation.type !== 16 || !operations.has(operation)) return;
			const { value, key, index, render, keyProp } = operation;
			const valueIds = (0, _vue_compiler_vapor.parseValueDestructure)(value, context);
			const keyIds = (0, _vue_compiler_vapor.parseValueDestructure)(key, context);
			const indexIds = (0, _vue_compiler_vapor.parseValueDestructure)(index, context);
			const [depth, exitScope] = context.enterScope();
			const args = [
				`_for_item${depth}`,
				`_for_key${depth}`,
				`_for_index${depth}`
			];
			const plugins = context.options.expressionPlugins;
			const idMap = {
				...(0, _vue_compiler_vapor.buildDestructureIdMap)(valueIds, `${args[0]}.value`, plugins),
				...(0, _vue_compiler_vapor.buildDestructureIdMap)(keyIds, `${args[1]}.value`, plugins),
				...(0, _vue_compiler_vapor.buildDestructureIdMap)(indexIds, `${args[2]}.value`, plugins)
			};
			const source = [
				"() => (",
				...(0, _vue_compiler_vapor.genExpression)(operation.source, context),
				")"
			];
			const callback = (expression) => {
				if (!expression) return false;
				const locals = {};
				for (const map of [
					valueIds,
					keyIds,
					indexIds
				]) map.forEach((_, name) => locals[name] = null);
				return context.withId(() => [
					...(0, _vue_compiler_vapor.genAliasParams)(value, key, index, context),
					" => (",
					...(0, _vue_compiler_vapor.genExpression)(expression, context),
					")"
				], locals);
			};
			const getKey = callback(keyProp);
			const getType = callback(types.get(operation));
			const getId = callback(ids.get(operation));
			const block = context.withId(() => (0, _vue_compiler_vapor.genBlock)(render, context, [args.join(", ")]), idMap);
			exitScope();
			const helper = (name) => context.helper(name);
			const flags = (operation.slotRoot ? 32 : 0) | (operation.wrappedRows ? 64 : 0);
			return [_vue_compiler_vapor.NEWLINE, (0, _vue_compiler_vapor.genDeclaration)(operation.id, loc, helper("createRecycleFor"), (0, _vue_compiler_vapor.genCall)(helper("createRecycleContext")), (0, _vue_compiler_vapor.genCall)(helper("preCreateRecycleFor"), source, getKey, getId), block, getKey, getType, flags ? String(flags) : void 0)];
		}
	};
}
function toExpression(prop) {
	return prop.type === 6 ? (0, _vue_compiler_dom.createSimpleExpression)(prop.value ? prop.value.content : "", true, prop.loc) : prop.exp;
}
function wrapTemplate(name, children) {
	return {
		type: 1,
		tag: "template",
		tagType: 3,
		ns: 0,
		props: [{
			type: 7,
			name: "slot",
			arg: (0, _vue_compiler_dom.createSimpleExpression)(name, true),
			exp: void 0,
			modifiers: [],
			loc: children[0].loc
		}],
		children,
		loc: children[0].loc,
		codegenNode: void 0
	};
}
function warnConditionalItemTemplate(node, itemTag, onWarn) {
	if (node.type !== 1 || node.tag !== "template" || !(0, _vue_compiler_dom.findDir)(node, "for") || (0, _vue_compiler_dom.findDir)(node, "slot", true) || !node.children.some((child) => child.type === 1 && child.tag === itemTag && (0, _vue_compiler_dom.findDir)(child, /^(if|else-if|else)$/, true))) return false;
	onWarn(Object.assign(/* @__PURE__ */ new SyntaxError(`Conditional <${itemTag}> roots inside <template v-for> cannot be recycled and will be rendered as regular view elements.`), {
		code: "X_CONDITIONAL_RECYCLE_ITEM",
		loc: node.loc
	}));
	return true;
}
// packages/compiler-vapor-web/src/transforms/transformComponentId.ts
function createComponentIdTransform(recycle) {
	const positions = /* @__PURE__ */ new WeakMap();
	let forKey;
	return {
		transform(node, context) {
			if (node.type !== 1) return;
			return () => {
				const operation = context.dynamic.operation;
				if (operation && operation.type === 12) positions.set(operation, node.loc.start.offset);
			};
		},
		genOperation(operation, context, loc) {
			if (operation.type === 16) {
				const prev = forKey;
				forKey = recycle.isRecycleFor(operation) ? void 0 : operation.keyProp;
				try {
					return recycle.genOperation(operation, context, loc) || (0, _vue_compiler_vapor.genFor)(operation, context, loc);
				} finally {
					forKey = prev;
				}
			}
			if (operation.type !== 12 || operation.useCreateElement) return;
			const baseId = JSON.stringify((0, hash_sum.default)(`${context.options.filename}:${positions.get(operation)}`));
			const cid = forKey ? [
				baseId,
				" + \"-\" + (",
				...(0, _vue_compiler_vapor.genExpression)(forKey, context),
				")"
			] : [baseId];
			const fragments = (0, _vue_compiler_vapor.genCreateComponent)(operation, context, loc);
			const declaration = fragments[fragments.length - 1];
			declaration[1] = (0, _vue_compiler_vapor.genCall)(context.helper("withComponentId"), cid, ["() => ", declaration[1]], operation.tag === "list-item" || operation.tag === "flow-item" ? "true" : void 0);
			return fragments;
		}
	};
}
// packages/compiler-vapor-web/src/transforms/transformListView.ts
function transformListView(node, onWarn) {
	if (node.type === 1 && node.tag === "list-item") {
		if (!node.__recycleFor) toViewElement(node);
		return;
	}
	if (node.type !== 1 || node.tag !== "list-view" && node.tag !== "sticky-section") return;
	const container = node;
	if (container.__recycleForProcessed) return;
	container.__recycleForProcessed = true;
	if (node.tag === "sticky-section") {
		const rowIndex = findListRowIndex(node.children, onWarn);
		if (rowIndex >= 0) markRecycleFor(node.children[rowIndex]);
		return;
	}
	const defaultChildren = [];
	const refresher = [];
	const namedSlots = [];
	for (let i = 0; i < node.children.length; i++) {
		const child = node.children[i];
		if (child.type === 1) {
			if (child.tag === "template" && (0, _vue_compiler_dom.findDir)(child, "slot", true)) {
				namedSlots.push(child);
				continue;
			}
			const slot = (0, _vue_compiler_dom.findProp)(child, "slot", false, true);
			if (slot && slot.type === 6 && slot.value && slot.value.content === "refresher") {
				child.props.splice(child.props.indexOf(slot), 1);
				refresher.push(child);
				continue;
			}
		}
		defaultChildren.push(child);
	}
	const rowIndex = findListRowIndex(defaultChildren, onWarn);
	const sections = defaultChildren.filter((child) => child.type === 1 && child.tag === "sticky-section");
	let start = rowIndex < 0 ? defaultChildren.length : rowIndex;
	let end = start;
	if (sections.length) {
		start = defaultChildren.indexOf(sections[0]);
		end = defaultChildren.indexOf(sections[sections.length - 1]);
	} else if (rowIndex >= 0) markRecycleFor(defaultChildren[rowIndex]);
	const header = defaultChildren.slice(0, start);
	const footer = defaultChildren.slice(end + 1);
	node.children = [
		...header.length ? [wrapTemplate("header", header)] : [],
		...defaultChildren.slice(start, end + 1),
		...footer.length ? [wrapTemplate("footer", footer)] : [],
		...refresher.length ? [wrapTemplate("refresher", refresher)] : [],
		...namedSlots
	];
}
function isListRow(node) {
	return node.type === 1 && (node.tag === "list-item" || node.tag === "template" && node.children.length === 1 && node.children[0].type === 1 && node.children[0].tag === "list-item" && !(0, _vue_compiler_dom.findDir)(node.children[0], "for"));
}
function findListRowIndex(children, onWarn) {
	let rowIndex = -1;
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (warnConditionalItemTemplate(child, "list-item", onWarn)) continue;
		if (rowIndex < 0 && isListRow(child) && (0, _vue_compiler_dom.findDir)(child, "for") && !(0, _vue_compiler_dom.findDir)(child, "if")) rowIndex = i;
	}
	return rowIndex;
}
// packages/compiler-vapor-web/src/transforms/transformWaterflow.ts
function transformWaterflow(node, onWarn) {
	if (node.type === 1 && node.tag === "flow-item") {
		if (!node.__recycleFor) toViewElement(node);
		return;
	}
	if (node.type !== 1 || node.tag !== "waterflow") return;
	const container = node;
	if (container.__recycleForProcessed) return;
	container.__recycleForProcessed = true;
	let row;
	let hasConditionalRows = false;
	for (const child of node.children) {
		if (warnConditionalItemTemplate(child, "flow-item", onWarn)) {
			hasConditionalRows = true;
			continue;
		}
		if (!row && isFlowRow(child) && (0, _vue_compiler_dom.findDir)(child, "for") && !(0, _vue_compiler_dom.findDir)(child, "if") && !(0, _vue_compiler_dom.findDir)(child, "slot", true) && !child.props.some((prop) => prop.type === 6 && prop.name === "slot" && prop.value && (prop.value.content === "refresher" || prop.value.content === "load-more"))) row = child;
	}
	if (!row && !hasConditionalRows) return;
	if (row) markRecycleFor(row);
	const defaultChildren = [];
	const refresher = [];
	const loadMore = [];
	const namedSlots = [];
	for (const child of node.children) {
		if (child.type === 1) {
			if (child.tag === "template" && (0, _vue_compiler_dom.findDir)(child, "slot", true)) {
				namedSlots.push(child);
				continue;
			}
			const slot = (0, _vue_compiler_dom.findProp)(child, "slot", false, true);
			if (slot && slot.type === 6 && slot.value) {
				const name = slot.value.content;
				if (name === "refresher" || name === "load-more") {
					child.props.splice(child.props.indexOf(slot), 1);
					(name === "refresher" ? refresher : loadMore).push(child);
					continue;
				}
			}
		}
		defaultChildren.push(child);
	}
	node.children = [
		...defaultChildren,
		...refresher.length ? [wrapTemplate("refresher", refresher)] : [],
		...loadMore.length ? [wrapTemplate("load-more", loadMore)] : [],
		...namedSlots
	];
}
function isFlowRow(node) {
	return node.type === 1 && (node.tag === "flow-item" || node.tag === "template" && node.children.length === 1 && node.children[0].type === 1 && node.children[0].tag === "flow-item" && !(0, _vue_compiler_dom.findDir)(node.children[0], "for"));
}
// packages/compiler-vapor-web/src/transforms/transformDataset.ts
function createDatasetTransform() {
	const operations = /* @__PURE__ */ new WeakMap();
	const hoists = /* @__PURE__ */ new Map();
	return {
		transformElementProps(props, node, context) {
			if (props[0] || !(0, _vue_compiler_vapor.isUniBasicElement)(node)) return;
			const data = Object.create(null);
			for (const prop of props[1]) if (prop.key.isStatic && prop.key.content.toLowerCase().startsWith("data-") && prop.modifier !== "." && prop.values[0].isStatic) data[prop.key.content] = prop.values[0].content;
			if (!Object.keys(data).length) return;
			const operation = {
				type: 3,
				element: context.reference(),
				tag: node.tag,
				isSVG: false,
				prop: {
					key: (0, _vue_compiler_dom.createSimpleExpression)("dataset", true),
					values: []
				}
			};
			operations.set(operation, JSON.stringify(data));
			context.registerOperation(operation);
		},
		genOperation(operation, context) {
			if (operation.type !== 3) return;
			const json = operations.get(operation);
			if (!json) return;
			let name = hoists.get(json);
			if (!name) {
				name = context.getUniqueLocalName("_dataset");
				hoists.set(json, name);
				context.hoists.push(`const ${name} = ${json}\n`);
			}
			return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper("initUniDataset"), `n${operation.element}`, name)];
		}
	};
}
// packages/compiler-vapor-web/src/uniElement.ts
function resolveUniElementRoots(ast, name) {
	if (!ast || !(name === "unicloud-db" || (0, _dcloudio_uni_shared.isDom2WebVueComponentTag)(name))) return;
	const roots = ast.children.filter((node) => node.type !== 3 && !(node.type === 2 && !node.content.trim()));
	if (!roots.length) return;
	const elements = roots.filter((node) => node.type === 1);
	if (elements.length !== roots.length) return;
	if ((name === "list-view" || name === "waterflow") && elements.length === 1 && elements[0].tag === "scroll-view" && elements[0].tagType === 1 && !(0, _vue_compiler_dom.findProp)(elements[0], "key", true, true) && !elements[0].props.some((prop) => prop.type === 7 && [
		"if",
		"else-if",
		"else",
		"for"
	].includes(prop.name))) return elements;
	if (elements.length > 1) {
		if (!elements[0].props.some((prop) => prop.type === 7 && prop.name === "if") || elements.slice(1).some((node) => !node.props.some((prop) => prop.type === 7 && (prop.name === "else-if" || prop.name === "else")))) return;
	}
	if (elements.some((root) => ![
		"view",
		"text",
		"image",
		"cover-view",
		"cover-image"
	].includes(root.tag) || root.props.some((prop) => prop.type === 7 && prop.name === "for" || prop.type === 6 && prop.name === `uni-${name}`))) return;
	return elements;
}
// packages/compiler-vapor-web/src/transforms/transformUniElement.ts
function createUniElementTransform() {
	let roots;
	let name;
	let descriptor;
	const elementOperations = /* @__PURE__ */ new Set();
	return {
		transform(node, context) {
			if (node.type === 0) {
				name = context.options.bindingMetadata.__uniElement;
				if (name) roots = resolveUniElementRoots(node, name);
				if ((roots === null || roots === void 0 ? void 0 : roots[0].tag) === "scroll-view") {
					const root = roots[0];
					return () => {
						var _context$dynamic$chil;
						const element = (_context$dynamic$chil = context.dynamic.children[node.children.indexOf(root)]) === null || _context$dynamic$chil === void 0 ? void 0 : _context$dynamic$chil.id;
						if (element === void 0) return;
						const operation = {
							type: 3,
							element,
							tag: root.tag,
							isSVG: false,
							prop: {
								key: (0, _vue_compiler_dom.createSimpleExpression)("uniTagName", true),
								values: []
							}
						};
						elementOperations.add(operation);
						context.registerOperation(operation);
					};
				}
			} else if (roots && node.type === 1 && roots.some((root) => node.loc === root.loc) && (0, _vue_compiler_vapor.isUniBasicElement)(node)) {
				if (!node.props.some((prop) => prop.type === 6 && prop.name === `uni-${name}`)) node.props.unshift({
					__uniTemplate: true,
					type: 6,
					name: `uni-${name}`,
					nameLoc: node.loc,
					value: void 0,
					loc: node.loc
				});
				const operation = {
					type: 3,
					element: context.reference(),
					tag: node.tag,
					isSVG: false,
					prop: {
						key: (0, _vue_compiler_dom.createSimpleExpression)("uniTagName", true),
						values: []
					}
				};
				elementOperations.add(operation);
				context.registerOperation(operation);
			}
		},
		genOperation(operation, context) {
			if (operation.type !== 3 || !elementOperations.has(operation)) return;
			if (!descriptor) {
				descriptor = context.getUniqueLocalName(`_uni${(0, _vue_shared.capitalize)((0, _vue_shared.camelize)(name))}Element`);
				context.hoists.push(`const ${descriptor} = { value: ${JSON.stringify(name.toUpperCase())} }\n`);
			}
			if (operation.tag === "scroll-view") {
				const element = context.getUniqueLocalName(`_uni${(0, _vue_shared.capitalize)((0, _vue_shared.camelize)(name))}Root`);
				return [
					_vue_compiler_vapor.NEWLINE,
					`const ${element} = `,
					...(0, _vue_compiler_vapor.genCall)(context.helper("getBlockFirstNode"), `n${operation.element}`),
					_vue_compiler_vapor.NEWLINE,
					`if (${element} && ${element}.nodeType === 1) {`,
					_vue_compiler_vapor.NEWLINE,
					`  ${element}.setAttribute(${JSON.stringify(`uni-${name}`)}, "")`,
					_vue_compiler_vapor.NEWLINE,
					"  ",
					...(0, _vue_compiler_vapor.genCall)(context.helper("initUniElement"), element, descriptor),
					_vue_compiler_vapor.NEWLINE,
					"}"
				];
			}
			return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper("initUniElement"), `n${operation.element}`, descriptor)];
		}
	};
}
// packages/compiler-vapor-web/src/transforms/transformHitSlop.ts
const HIT_SLOP_ATTRIBUTE = "hit-slop";
const HIT_SLOP_STYLE = "--uni-hit-slop-inset";
function createHitSlopTransform() {
	const operations = /* @__PURE__ */ new WeakSet();
	return {
		transform(node) {
			transformStaticHitSlop(node);
		},
		transformElementProps(props, node, context, getEffectIndex) {
			if (!isHitSlopElement(node) || props[0]) return;
			const hitSlop = props[1].find((prop) => prop.key.content === HIT_SLOP_ATTRIBUTE);
			if (!hitSlop || hitSlop.values[0].isStatic) return;
			props[1] = props[1].filter((prop) => prop !== hitSlop);
			hitSlop.modifier = void 0;
			const operation = {
				type: 3,
				element: context.reference(),
				tag: node.tag,
				isSVG: false,
				prop: hitSlop
			};
			operations.add(operation);
			context.registerEffect(hitSlop.values, operation, getEffectIndex);
		},
		genOperation(operation, context) {
			if (operation.type !== 3 || !operations.has(operation)) return;
			return [_vue_compiler_vapor.NEWLINE, ...(0, _vue_compiler_vapor.genCall)(context.helper("setHitSlop"), `n${operation.element}`, (0, _vue_compiler_vapor.genExpression)(operation.prop.values[0], context))];
		}
	};
}
const transformSSRHitSlop = (node) => {
	var _style$exp;
	if (!isHitSlopSourceElement(node)) return;
	const hitSlop = findHitSlopProp(node);
	if (!hitSlop) return;
	if (hitSlop.type === 6) {
		var _hitSlop$value;
		const inset = stringifyStaticHitSlop((_hitSlop$value = hitSlop.value) === null || _hitSlop$value === void 0 ? void 0 : _hitSlop$value.content);
		if (inset) addStaticStyle(node, inset);
		else removeHitSlopProps(node);
		return;
	}
	if (!hitSlop.exp || hitSlop.exp.type !== 4) return;
	removeHitSlopProps(node);
	node.props.push({
		type: 6,
		name: HIT_SLOP_ATTRIBUTE,
		nameLoc: hitSlop.loc,
		loc: hitSlop.loc,
		value: void 0
	});
	const expression = (0, _vue_compiler_dom.createSimpleExpression)(stringifyDynamicHitSlop(hitSlop.exp.content), false, hitSlop.exp.loc);
	const style = node.props.find((prop) => {
		var _prop$arg;
		return prop.type === 7 && prop.name === "bind" && ((_prop$arg = prop.arg) === null || _prop$arg === void 0 ? void 0 : _prop$arg.type) === 4 && prop.arg.isStatic && prop.arg.content === "style";
	});
	if ((style === null || style === void 0 || (_style$exp = style.exp) === null || _style$exp === void 0 ? void 0 : _style$exp.type) === 4) style.exp = (0, _vue_compiler_dom.createSimpleExpression)(`[${style.exp.content},${expression.content}]`, false, style.exp.loc);
	else node.props.push({
		type: 7,
		name: "bind",
		arg: (0, _vue_compiler_dom.createSimpleExpression)("style", true, hitSlop.loc),
		exp: expression,
		modifiers: [],
		loc: hitSlop.loc
	});
};
function transformStaticHitSlop(node) {
	var _hitSlop$value2;
	if (!isHitSlopSourceElement(node)) return;
	const hitSlop = findHitSlopProp(node);
	if (!hitSlop) return;
	if (hitSlop.type === 7) return;
	const inset = stringifyStaticHitSlop((_hitSlop$value2 = hitSlop.value) === null || _hitSlop$value2 === void 0 ? void 0 : _hitSlop$value2.content);
	if (inset) {
		if (hasDynamicObjectBinding(node)) hitSlop.__uniTemplate = true;
		addStaticStyle(node, inset);
	} else removeHitSlopProps(node);
}
function hasDynamicObjectBinding(node) {
	return node.props.some((prop) => prop.type === 7 && prop.name === "bind" && !prop.arg && !!prop.exp);
}
function isHitSlopElement(node) {
	return node.type === 1 && (node.tag === "div" && node.props.some((prop) => prop.type === 6 && prop.name === "uni-view") || node.tag === "span" && isUniTextElement(node));
}
function isHitSlopSourceElement(node) {
	return node.type === 1 && (node.tag === "view" || node.tag === "text" || isHitSlopElement(node));
}
function findHitSlopProp(node) {
	for (let i = 0; i < node.props.length; i++) {
		const prop = node.props[i];
		if (prop.type === 6 && prop.name === HIT_SLOP_ATTRIBUTE || prop.type === 7 && isHitSlopBinding(prop)) return prop;
	}
}
function isHitSlopBinding(prop) {
	var _prop$arg2;
	return prop.name === "bind" && ((_prop$arg2 = prop.arg) === null || _prop$arg2 === void 0 ? void 0 : _prop$arg2.type) === 4 && prop.arg.isStatic && prop.arg.content === HIT_SLOP_ATTRIBUTE;
}
function removeHitSlopProps(node) {
	node.props = node.props.filter((prop) => !(prop.type === 6 && prop.name === HIT_SLOP_ATTRIBUTE || prop.type === 7 && isHitSlopBinding(prop)));
}
function stringifyDynamicHitSlop(value) {
	const expression = `(${value})`;
	const scalar = "(typeof value === 'number' && Number.isFinite(value) ? value : (typeof value === 'string' && value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : null))";
	const side = (name) => `(value && typeof value === 'object' && typeof value.${name} === 'number' && Number.isFinite(value.${name}) ? value.${name} : 0)`;
	return `((value) => { const number = ${scalar}; const top = number !== null ? number : ${side("top")}; const right = number !== null ? number : ${side("right")}; const bottom = number !== null ? number : ${side("bottom")}; const left = number !== null ? number : ${side("left")}; return top || right || bottom || left ? '--uni-hit-slop-inset:' + (-top) + 'px ' + (-right) + 'px ' + (-bottom) + 'px ' + (-left) + 'px' : '' })(${expression})`;
}
function stringifyStaticHitSlop(value) {
	if (value == null) return "";
	const number = Number(value.trim());
	if (!Number.isFinite(number) || number === 0) return "";
	const inset = `${-number}px`;
	return `${HIT_SLOP_STYLE}:${inset} ${inset} ${inset} ${inset}`;
}
function addStaticStyle(node, value) {
	const style = node.props.find((prop) => prop.type === 6 && prop.name === "style");
	if (style) {
		style.value = style.value || {
			type: 2,
			content: "",
			loc: style.loc
		};
		style.value.content = style.value.content ? `${style.value.content};${value}` : value;
	} else node.props.push({
		type: 6,
		name: "style",
		nameLoc: node.loc,
		value: {
			type: 2,
			content: value,
			loc: node.loc
		},
		loc: node.loc
	});
}
// packages/compiler-vapor-web/src/transforms/transformUniAppXWeb.ts
function createUniAppXWebTransform(options = {}) {
	if (options.ssr) {
		const transform = (node, context) => {
			transformListView(node, context.onWarn);
			transformWaterflow(node, context.onWarn);
			transformSSRHitSlop(node, context);
			transformView(node);
			transformSSRText(node, context);
			transformSSRImage(node, context);
			transformStaticStyle(node);
			return transformSSRHover(node, context);
		};
		return { transform };
	}
	const hover = createHoverTransform();
	const image = createImageTransform();
	const text = createTextTransform();
	const recycle = createRecycleForTransform();
	const componentId = createComponentIdTransform(recycle);
	const dataset = createDatasetTransform();
	const element = createUniElementTransform();
	const hitSlop = createHitSlopTransform();
	return {
		transform: (node, context) => {
			transformListView(node, context.options.onWarn);
			transformWaterflow(node, context.options.onWarn);
			const exitRecycle = recycle.transform(node, context);
			const exitComponentId = componentId.transform(node, context);
			hitSlop.transform(node, context);
			transformView(node);
			text.transform(node);
			transformImage(node);
			transformStaticStyle(node);
			return [exitRecycle, exitComponentId].flat().filter((exit) => !!exit);
		},
		transformUniElement: element.transform,
		transformElementProps: (props, node, context, getEffectIndex) => {
			dataset.transformElementProps(props, node, context, getEffectIndex);
			hitSlop.transformElementProps(props, node, context, getEffectIndex);
			hover.transformElementProps(props, node, context, getEffectIndex);
			image.transformElementProps(props, node, context, getEffectIndex);
			text.transformElementProps(props, node, context, getEffectIndex);
		},
		genOperation: (operation, context, loc) => {
			var _componentId$genOpera, _element$genOperation, _dataset$genOperation, _text$genOperation, _hitSlop$genOperation, _hover$genOperation, _image$genOperation;
			return ((_componentId$genOpera = componentId.genOperation) === null || _componentId$genOpera === void 0 ? void 0 : _componentId$genOpera.call(componentId, operation, context, loc)) || ((_element$genOperation = element.genOperation) === null || _element$genOperation === void 0 ? void 0 : _element$genOperation.call(element, operation, context)) || ((_dataset$genOperation = dataset.genOperation) === null || _dataset$genOperation === void 0 ? void 0 : _dataset$genOperation.call(dataset, operation, context)) || ((_text$genOperation = text.genOperation) === null || _text$genOperation === void 0 ? void 0 : _text$genOperation.call(text, operation, context)) || ((_hitSlop$genOperation = hitSlop.genOperation) === null || _hitSlop$genOperation === void 0 ? void 0 : _hitSlop$genOperation.call(hitSlop, operation, context)) || ((_hover$genOperation = hover.genOperation) === null || _hover$genOperation === void 0 ? void 0 : _hover$genOperation.call(hover, operation, context)) || ((_image$genOperation = image.genOperation) === null || _image$genOperation === void 0 ? void 0 : _image$genOperation.call(image, operation, context));
		},
		genEventHandler: image.genEventHandler
	};
}
function transformStaticStyle(node) {
	if (node.type !== 1 || node.tagType !== 0 && node.tagType !== 1) return;
	for (const prop of node.props) if (prop.type === 6 && prop.name === "style" && prop.value) prop.value.content = (0, _dcloudio_uni_shared.normalizeRpx)(prop.value.content);
}
// packages/compiler-vapor-web/src/compile.ts
function compile(source, options = {}) {
	var _options$bindingMetad, _options$isUniPage, _options$expressionPl;
	const resolvedOptions = {
		...options,
		...resolveParserOptions(options),
		uniTextSlots: true
	};
	const isolation = (_options$bindingMetad = options.bindingMetadata) === null || _options$bindingMetad === void 0 ? void 0 : _options$bindingMetad.__uniStyleIsolation;
	if (isolation === null) throw new SyntaxError("Web Vapor 的 styleIsolation 必须在编译期确定，请使用字符串字面量，例如 styleIsolation: 'isolated'。");
	const isPage = (_options$isUniPage = options.isUniPage) === null || _options$isUniPage === void 0 ? void 0 : _options$isUniPage.call(options, options.filename || "");
	if (isPage ? isolation !== "isolated" : isolation === "app" || isolation === "app-shared" || isolation === "app-and-page") resolvedOptions.extraScopeId = _vue_shared.UNI_APP_SCOPE_ID;
	resolvedOptions.templateFlags = !isPage && isolation === "app-and-page" ? 256 : 0;
	if (options.isTS && !((_options$expressionPl = options.expressionPlugins) === null || _options$expressionPl === void 0 ? void 0 : _options$expressionPl.includes("typescript"))) resolvedOptions.expressionPlugins = [...options.expressionPlugins || [], "typescript"];
	const ast = typeof source === "string" ? (0, _vue_compiler_dom.parse)(source, resolvedOptions) : source;
	resolvedOptions.getNamespace = options.getNamespace;
	const [nodeTransforms, directiveTransforms] = (0, _vue_compiler_vapor.getBaseTransformPreset)();
	const web = createUniAppXWebTransform();
	nodeTransforms.splice(nodeTransforms.indexOf(_vue_compiler_vapor.transformChildren), 0, web.transformUniElement);
	const ir = (0, _vue_compiler_vapor.transform)(ast, {
		...resolvedOptions,
		transformElementProps: web.transformElementProps,
		nodeTransforms: [
			web.transform,
			...nodeTransforms,
			_vue_compiler_vapor.transformTransition,
			...options.nodeTransforms || []
		],
		directiveTransforms: {
			...directiveTransforms,
			...options.directiveTransforms
		}
	});
	return (0, _vue_compiler_vapor.generate)(ir, {
		...resolvedOptions,
		genOperation: web.genOperation,
		genEventHandler: web.genEventHandler
	});
}
function compileSSR(source, options = {}) {
	const ast = typeof source === "string" ? parse(source, options) : source;
	const web = createUniAppXWebTransform({ ssr: true });
	const { ssrPreTagTransforms = [], nodeTransforms = [], ...compilerOptions } = options;
	return (0, _vue_compiler_ssr.compile)(ast, {
		...compilerOptions,
		uniTextSlots: true,
		nodeTransforms: nodeTransforms.filter((transform) => !ssrPreTagTransforms.includes(transform)),
		preNodeTransforms: [web.transform, ...ssrPreTagTransforms]
	});
}
exports.UNI_APP_SCOPE_ID = _vue_shared.UNI_APP_SCOPE_ID;
exports.compile = compile;
exports.compileSSR = compileSSR;
exports.parse = parse;
exports.resolveUniElementRoots = resolveUniElementRoots;
