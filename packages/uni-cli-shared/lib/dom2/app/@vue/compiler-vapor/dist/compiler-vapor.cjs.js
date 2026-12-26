/**
  * @vue/compiler-vapor v3.6.0-rc.21
  * (c) 2018-present Yuxi (Evan) You and Vue contributors
  * @license MIT
  **/
Object.defineProperties(exports, {
	__esModule: { value: true },
	[Symbol.toStringTag]: { value: "Module" }
});
let _vue_compiler_dom = require("@vue/compiler-dom");
let _vue_shared = require("@vue/shared");
let source_map_js = require("source-map-js");
let _babel_parser = require("@babel/parser");
let estree_walker = require("estree-walker");
// packages/compiler-vapor/src/ir/component.ts
const IRDynamicPropsKind = {
	"EXPRESSION": 0,
	"0": "EXPRESSION",
	"ATTRIBUTE": 1,
	"1": "ATTRIBUTE"
};
const IRSlotType = {
	"STATIC": 0,
	"0": "STATIC",
	"DYNAMIC": 1,
	"1": "DYNAMIC",
	"LOOP": 2,
	"2": "LOOP",
	"CONDITIONAL": 3,
	"3": "CONDITIONAL",
	"EXPRESSION": 4,
	"4": "EXPRESSION"
};
// packages/compiler-vapor/src/ir/index.ts
const IRNodeTypes = {
	"ROOT": 0,
	"0": "ROOT",
	"BLOCK": 1,
	"1": "BLOCK",
	"SET_BLOCK_KEY": 2,
	"2": "SET_BLOCK_KEY",
	"SET_PROP": 3,
	"3": "SET_PROP",
	"SET_DYNAMIC_PROPS": 4,
	"4": "SET_DYNAMIC_PROPS",
	"SYNC_SELECT_VALUE": 5,
	"5": "SYNC_SELECT_VALUE",
	"SET_TEXT": 6,
	"6": "SET_TEXT",
	"SET_EVENT": 7,
	"7": "SET_EVENT",
	"SET_DYNAMIC_EVENTS": 8,
	"8": "SET_DYNAMIC_EVENTS",
	"SET_HTML": 9,
	"9": "SET_HTML",
	"SET_TEMPLATE_REF": 10,
	"10": "SET_TEMPLATE_REF",
	"INSERT_NODE": 11,
	"11": "INSERT_NODE",
	"CREATE_COMPONENT_NODE": 12,
	"12": "CREATE_COMPONENT_NODE",
	"SLOT_OUTLET_NODE": 13,
	"13": "SLOT_OUTLET_NODE",
	"DIRECTIVE": 14,
	"14": "DIRECTIVE",
	"IF": 15,
	"15": "IF",
	"FOR": 16,
	"16": "FOR",
	"KEY": 17,
	"17": "KEY",
	"GET_TEXT_CHILD": 18,
	"18": "GET_TEXT_CHILD",
	"GET_INSERTION_PARENT": 19,
	"19": "GET_INSERTION_PARENT",
	"SET_CHANGE_PROP": 20,
	"20": "SET_CHANGE_PROP"
};
var TemplateRegistry = class {
	constructor() {
		this.entries = [];
		this.indexes = /* @__PURE__ */ new Map();
	}
	intern(content, ns, root, isStatic) {
		const key = `${ns}:${root ? 1 : 0}${isStatic ? 1 : 0}${content}`;
		const existing = this.indexes.get(key);
		if (existing !== void 0) return existing;
		const index = this.entries.length;
		this.entries.push({
			content,
			ns,
			root,
			static: isStatic
		});
		this.indexes.set(key, index);
		return index;
	}
	keys() {
		return this.entries.map(({ content }) => content);
	}
};
const DynamicFlag = {
	"NONE": 0,
	"0": "NONE",
	"REFERENCED": 1,
	"1": "REFERENCED",
	"NON_TEMPLATE": 2,
	"2": "NON_TEMPLATE",
	"INSERT": 4,
	"4": "INSERT"
};
/**
* How the parent reaches a child codegen holds on to. Decided once the
* parent's children are final (`planAccess`), printed by `genChildren`.
*/
const DynamicAccess = {
	"REFERENCE": 0,
	"0": "REFERENCE",
	"PLACEHOLDER": 1,
	"1": "PLACEHOLDER",
	"REUSE": 2,
	"2": "REUSE",
	"INLINE": 3,
	"3": "INLINE",
	"INLINE_REUSE": 4,
	"4": "INLINE_REUSE"
};
function isBlockOperation(op) {
	const type = op.type;
	return type === 12 || type === 13 || type === 15 || type === 17 || type === 16;
}
// packages/compiler-vapor/src/transforms/utils.ts
const newDynamic = (loc) => ({
	flags: 0,
	children: [],
	loc
});
const newBlock = (node) => ({
	type: 1,
	node,
	dynamic: newDynamic(),
	effect: [],
	operation: [],
	returns: [],
	tempId: 0,
	deferredOperationIndex: 0,
	deferredEffectIndex: 0
});
function wrapTemplate(node, dirs) {
	if (node.tagType === 3) {
		const otherStructuralDirs = [
			"if",
			"else-if",
			"else",
			"for"
		];
		if (!node.props.some((prop) => prop.type === 7 && otherStructuralDirs.includes(prop.name) && !dirs.includes(prop.name))) return node;
		const reserved = [];
		const pass = [];
		node.props.forEach((prop) => {
			if (prop.type === 7 && dirs.includes(prop.name)) reserved.push(prop);
			else pass.push(prop);
		});
		return (0, _vue_shared.extend)({}, node, {
			type: 1,
			tag: "template",
			props: reserved,
			tagType: 3,
			children: [(0, _vue_shared.extend)({}, node, { props: pass })]
		});
	}
	const reserved = [];
	const pass = [];
	node.props.forEach((prop) => {
		if (prop.type === 7 && (dirs.includes(prop.name) || prop.name === "bind" && (0, _vue_compiler_dom.isStaticArgOf)(prop.arg, "key") && dirs.includes("key"))) {
			reserved.push(prop);
			if (prop.name === "bind" && node.tagType === 2) pass.push(prop);
		} else pass.push(prop);
	});
	return (0, _vue_shared.extend)({}, node, {
		type: 1,
		tag: "template",
		props: reserved,
		tagType: 3,
		children: [(0, _vue_shared.extend)({}, node, { props: pass })]
	});
}
const EMPTY_EXPRESSION = (0, _vue_compiler_dom.createSimpleExpression)("", true);
function isFragmentNode(node) {
	return node.type === 0 || node.type === 1 && (node.tagType === 3 || node.tagType === 1);
}
const TEXT_PLACEHOLDER = "__vapor_dom2_text_placeholder__";
const TEXT_NODE_PLACEHOLDER = "__vapor_dom2_text_node_placeholder__";
// packages/compiler-vapor/src/utils.ts
const findProp$1 = _vue_compiler_dom.findProp;
/** find directive */
const findDir$7 = _vue_compiler_dom.findDir;
function propToExpression(prop) {
	return prop.type === 6 ? prop.value ? (0, _vue_compiler_dom.createSimpleExpression)(prop.value.content, true, prop.value.loc) : EMPTY_EXPRESSION : prop.exp;
}
function hasScopeBinding$1(name, exp) {
	return exp && (exp.ast ? exp.ast.params.some((param) => (0, _vue_compiler_dom.extractIdentifiers)(param).some((id) => id.name === name)) : exp.content.trim() === name);
}
function isScopeVariable(name, context) {
	for (let parent = context.parent; parent; parent = parent.parent) {
		const { node } = parent;
		if (node.type !== 1) continue;
		const vFor = findDir$7(node, "for");
		const aliases = vFor && vFor.forParseResult;
		const scopes = aliases ? [
			aliases.value,
			aliases.key,
			aliases.index
		] : [];
		const slot = findDir$7(node, "slot");
		if (slot) scopes.push(slot.exp);
		if (scopes.some((exp) => hasScopeBinding$1(name, exp))) return true;
	}
	return false;
}
function isConstantExpression(exp, bindings, isLocal) {
	return (0, _vue_compiler_dom.isLiteralWhitelisted)(exp.content) || (0, _vue_shared.isGloballyAllowed)(exp.content) && !(bindings && bindings[exp.content]) && !(isLocal && isLocal(exp.content)) || getLiteralExpressionValue(exp) !== null;
}
function isConstantBinding$1(exp, bindings, isLocal) {
	return isConstantExpression(exp, bindings, isLocal) || isStaticExpression(exp, bindings, isLocal);
}
function isStaticExpression(node, bindings, isLocal) {
	if (node.ast) return (0, _vue_compiler_dom.isConstantNode)(node.ast, bindings, isLocal);
	else if (node.ast === null) {
		if (!node.isStatic && (node.content === "true" || node.content === "false" || node.content === "null")) return true;
		return bindings[node.content] === "literal-const" && !(isLocal && isLocal(node.content));
	}
	return false;
}
function resolveExpression(exp, isComponent) {
	if (!exp.isStatic) {
		const value = getLiteralExpressionValue(exp, isComponent);
		if (value !== null) return (0, _vue_compiler_dom.createSimpleExpression)(value, true, exp.loc);
	}
	return exp;
}
function parseStaticAttrBooleanExpression(exp) {
	try {
		const result = exp.isStatic ? exp.content : evaluateExpression(exp.content);
		return (0, _vue_shared.includeBooleanAttr)(result);
	} catch (e) {}
	return null;
}
function evaluateExpression(expression) {
	return new Function(`return (${expression})`)();
}
function getLiteralExpressionValue(exp, excludeNumber) {
	if (exp.ast) {
		if (exp.ast.type === "StringLiteral") return exp.ast.value;
		else if (!excludeNumber && (exp.ast.type === "NumericLiteral" || exp.ast.type === "BigIntLiteral")) return String(exp.ast.value);
		else if (exp.ast.type === "TemplateLiteral") {
			let result = "";
			for (const [index, quasi] of exp.ast.quasis.entries()) {
				result += quasi.value.cooked;
				if (exp.ast.expressions[index]) {
					let expressionValue = getLiteralExpressionValue({ ast: exp.ast.expressions[index] });
					if (expressionValue == null) return null;
					else result += expressionValue;
				}
			}
			return result;
		}
	}
	return exp.isStatic ? exp.content : null;
}
function isInTransition(context) {
	const parentNode = context.parent && context.parent.node;
	return !!(parentNode && isTransitionNode(parentNode));
}
function isTransitionNode(node) {
	return node.type === 1 && isTransitionTag(node.tag);
}
/** Transition or TransitionGroup: hosts whose children render specially. */
function isTransitionHostNode(node) {
	return node.type === 1 && (isTransitionTag(node.tag) || isTransitionGroupTag(node.tag));
}
function isTransitionTag(tag) {
	tag = tag.toLowerCase();
	return tag === "transition" || tag === "vaportransition";
}
function isTransitionGroupTag(tag) {
	tag = tag.toLowerCase().replace(/-/g, "");
	return tag === "transitiongroup" || tag === "vaportransitiongroup";
}
function isKeepAliveTag(tag) {
	tag = tag.toLowerCase().replace(/-/g, "");
	return tag === "keepalive" || tag === "vaporkeepalive";
}
function isTeleportTag(tag) {
	tag = tag.toLowerCase();
	return tag === "teleport" || tag === "vaporteleport";
}
function isComponentTag(tag) {
	return tag === "component" || tag === "Component";
}
function isBuiltInComponent(tag) {
	if (isTeleportTag(tag)) return "VaporTeleport";
	else if (tag === "Suspense" || tag === "suspense") return "Suspense";
	else if (isKeepAliveTag(tag)) return "VaporKeepAlive";
	else if (isTransitionTag(tag)) return "VaporTransition";
	else if (isTransitionGroupTag(tag)) return "VaporTransitionGroup";
}
function getBlockShape(block) {
	const { node } = block;
	if (node.type !== 1) return 1;
	const child = node.children.length === 1 ? node.children[0] : void 0;
	return child && child.type === 1 && !findDir$7(child, "if") ? 1 : 2;
}
/** the number of `v-if` / `v-else-if` nodes in the chain starting at `head` */
function getIfChainLength(head) {
	let length = 1;
	let negative = head.negative;
	while (negative && negative.type === 15) {
		length++;
		negative = negative.negative;
	}
	return length;
}
function isLongIfChain(head) {
	return getIfChainLength(head) - 1 > 10;
}
function isSlotTemplate(node) {
	return node.type === 1 && (0, _vue_compiler_dom.isTemplateNode)(node) && node.props.some(_vue_compiler_dom.isVSlot);
}
function isVModelOperation(oper) {
	return oper.type === 14 && oper.builtin === true && oper.name === "model";
}
function isVModelListener(oper, modelElements) {
	return (oper.type === 7 || oper.type === 8 || oper.type === 4 && oper.listeners || oper.type === 3 && !oper.prop.modifier && (0, _vue_shared.isOn)(oper.prop.key.content)) && modelElements.has(oper.element);
}
// packages/compiler-vapor/src/transform.ts
const idWithTrailingDigitsRE = /^([A-Za-z_$][\w$]*?)(\d+)$/;
function collectReservedNames(bindingMetadata) {
	const names = new Set(bindingMetadata ? Object.keys(bindingMetadata) : []);
	const ids = /* @__PURE__ */ new Map();
	for (const name of names) {
		const m = idWithTrailingDigitsRE.exec(name);
		if (!m) continue;
		let set = ids.get(m[1]);
		if (!set) ids.set(m[1], set = /* @__PURE__ */ new Set());
		set.add(Number(m[2]));
	}
	return {
		names,
		ids
	};
}
const ORDER_STRIDE = 1 << 20;
var TransformContext = class TransformContext {
	constructor(ir, node, options = _vue_shared.EMPTY_OBJ, parent = null, index = 0) {
		this.ir = ir;
		this.node = node;
		this.parent = parent;
		this.index = index;
		if (parent) {
			this.root = parent.root;
			this.options = parent.options;
			this.selfName = parent.selfName;
			this.block = parent.block;
			this.dynamic = newDynamic(node.loc);
			this.imports = parent.imports;
			this.inVOnce = parent.inVOnce && !isComponentNode(parent.node);
			this.inVFor = parent.inVFor;
			this.comment = parent.comment;
			this.nonTemplateNodes = parent.nonTemplateNodes;
			this.slots = parent.slots;
			this.ifHeads = parent.ifHeads;
			this.effectOrder = parent.effectOrder;
			this.templateCloseTags = parent.templateCloseTags;
			this.templateCloseBlocks = parent.templateCloseBlocks;
			let effectiveParent = parent;
			while (effectiveParent && effectiveParent.node.type === 1 && effectiveParent.node.tagType === 3) effectiveParent = effectiveParent.parent;
			this.effectiveParent = effectiveParent;
			const childInfo = parent.getChildContextInfo();
			const isLastEffectiveChild = childInfo.isLastEffectiveChild[index];
			this.isLastEffectiveChild = isLastEffectiveChild;
			this.isOnRightmostPath = parent.isOnRightmostPath && isLastEffectiveChild;
			this.isSingleRoot = parent.isSingleRootChild(childInfo);
			this.hasCommentSibling = this.isSingleRoot && (parent.hasCommentSibling || parent.node.type === 0 && hasCommentRootChild(parent.node.children));
			this.isSlotRoot = parent.isSlotRootChild(childInfo);
		} else {
			this.root = this;
			this.options = (0, _vue_shared.extend)({}, defaultOptions, options);
			this.selfName = options.filename ? (0, _vue_compiler_dom.getSelfName)(options.filename) : null;
			this.block = ir.block;
			this.dynamic = ir.block.dynamic;
			this.imports = [];
			this.inVOnce = false;
			this.inVFor = 0;
			this.comment = [];
			this.nonTemplateNodes = /* @__PURE__ */ new Set();
			this.slots = [];
			this.ifHeads = /* @__PURE__ */ new Map();
			this.effectOrder = /* @__PURE__ */ new Map();
			this.templateCloseTags = void 0;
			this.templateCloseBlocks = false;
			this.effectiveParent = null;
			this.isLastEffectiveChild = true;
			this.isOnRightmostPath = true;
			this.isSingleRoot = false;
			this.hasCommentSibling = false;
			this.isSlotRoot = false;
		}
		this.template = "";
		this.templateRoot = false;
		this.childrenTemplate = [];
		this.component = ir.component;
		this.directive = ir.directive;
		this.effectIndex = this.block.effect.length;
		this.operationIndex = this.block.operation.length;
		this.templateScope = 0;
		this.ifHead = null;
		this.ifTail = null;
		this.globalId = 0;
		this.nextIdMap = null;
		this.ifIndex = 0;
		this.nextOrder = 0;
		this.childInfo = null;
		this.order = this.allocateOrder();
		if (!parent) this.initNextIdMap();
	}
	enterBlock(ir, isVFor = false) {
		const { block, template, templateRoot, dynamic, childrenTemplate, slots, effectIndex, operationIndex } = this;
		this.block = ir;
		this.dynamic = ir.dynamic;
		this.template = "";
		this.templateRoot = false;
		this.childrenTemplate = [];
		this.slots = [];
		this.effectIndex = ir.effect.length;
		this.operationIndex = ir.operation.length;
		isVFor && this.inVFor++;
		return () => {
			this.finalizeBlock(ir);
			this.registerTemplate();
			this.block = block;
			this.template = template;
			this.templateRoot = templateRoot;
			this.dynamic = dynamic;
			this.childrenTemplate = childrenTemplate;
			this.slots = slots;
			this.effectIndex = effectIndex;
			this.operationIndex = operationIndex;
			isVFor && this.inVFor--;
		};
	}
	allocateOrder() {
		const root = this.root;
		const order = root.nextOrder;
		root.nextOrder += ORDER_STRIDE;
		return order;
	}
	increaseId() {
		const root = this.root;
		const id = getNextId(root.nextIdMap, root.globalId);
		root.globalId = getNextId(root.nextIdMap, id + 1);
		return id;
	}
	initNextIdMap() {
		const { ids } = this.ir.reservedNames;
		const numbers = [
			...ids.get("n") || [],
			...ids.get("x") || [],
			...ids.get("r") || []
		];
		if (numbers.length === 0) return;
		this.globalId = getNextId(this.nextIdMap = buildNextIdMap(numbers), 0);
	}
	reference() {
		if (this.dynamic.id !== void 0) return this.dynamic.id;
		this.dynamic.flags |= 1;
		return this.dynamic.id = this.increaseId();
	}
	nextIfIndex(count = 1) {
		const root = this.root;
		const index = root.ifIndex;
		root.ifIndex += count;
		return index;
	}
	getTemplateNamespace() {
		return this.node.type === 1 ? this.node.ns : 0;
	}
	canUseStaticTemplate() {
		if (this.inVFor) return false;
		if (this.dynamic.hasDynamicChild) return false;
		if (this.block.effect.length !== this.effectIndex) return false;
		if (this.block.operation.length !== this.operationIndex) return false;
		if (this.node.type === 2 || this.node.type === 3) return true;
		return this.node.type === 1 && this.node.tagType === 0 && !(this.options.isCustomElement(this.node.tag) || this.node.tag === "template");
	}
	pushTemplate(content, { root = false, static: isStatic = false } = {}) {
		return this.ir.template.intern(content, this.getTemplateNamespace(), root, isStatic);
	}
	registerTemplate() {
		if (!this.template) return;
		this.dynamic.template = this.pushTemplate(this.template, {
			root: this.templateRoot,
			static: this.canUseStaticTemplate()
		});
	}
	registerEffect(expressions, operation, getOrder, preserveOrder = false, getOperationIndex) {
		const operations = (0, _vue_shared.isArray)(operation) ? operation : [operation];
		const { bindingMetadata } = this.root.options;
		const isLocal = (name) => isScopeVariable(name, this);
		expressions = expressions.filter((exp) => !isConstantExpression(exp, bindingMetadata, isLocal));
		const once = expressions.every((e) => isConstantBinding$1(e, bindingMetadata, isLocal));
		const needsEffect = operations.some((op) => op.type === 4 && op.listeners);
		if (this.inVOnce || once && !preserveOrder && !needsEffect) {
			if (getOperationIndex) {
				const index = getOperationIndex();
				this.block.operation.splice(index, 0, ...operations);
				this.shiftOperationBoundaries(index, operations.length);
			} else this.registerOperation(...operations);
			return false;
		}
		const effect = {
			expressions,
			operations,
			...once && !needsEffect ? { once: true } : {}
		};
		this.effectOrder.set(effect, getOrder ? getOrder() : this.allocateOrder());
		this.block.effect.push(effect);
		return true;
	}
	registerOperation(...node) {
		this.block.operation.push(...node);
	}
	effectBoundary() {
		return {
			operationIndex: this.operationIndex,
			effectIndex: this.order
		};
	}
	finalizeBlock(block) {
		const { effect, operation } = block;
		const { effectOrder } = this;
		effect.sort((a, b) => effectOrder.get(a) - effectOrder.get(b));
		const modelElements = /* @__PURE__ */ new Set();
		for (const oper of operation) if (isVModelOperation(oper)) modelElements.add(oper.element);
		let operationIndexes;
		if (modelElements.size) {
			const immediate = [];
			const models = [];
			const listeners = [];
			operationIndexes = [];
			for (const oper of operation) {
				operationIndexes.push(immediate.length);
				(isVModelOperation(oper) ? models : isVModelListener(oper, modelElements) ? listeners : immediate).push(oper);
			}
			operationIndexes.push(immediate.length);
			operation.length = 0;
			operation.push(...immediate, ...models, ...listeners);
			block.deferredOperationIndex = immediate.length;
			const immediateEffects = [];
			const listenerEffects = [];
			for (const e of effect) (e.operations.every((oper) => isVModelListener(oper, modelElements)) ? listenerEffects : immediateEffects).push(e);
			effect.length = 0;
			effect.push(...immediateEffects, ...listenerEffects);
			block.deferredEffectIndex = immediateEffects.length;
		} else {
			block.deferredOperationIndex = operation.length;
			block.deferredEffectIndex = effect.length;
		}
		const resolveBoundaries = (dynamic) => {
			const oper = dynamic.operation;
			if (oper && isBlockOperation(oper) && oper.effectIndex !== void 0) {
				let lo = 0;
				let hi = block.deferredEffectIndex;
				while (lo < hi) {
					const mid = lo + hi >> 1;
					if (effectOrder.get(effect[mid]) < oper.effectIndex) lo = mid + 1;
					else hi = mid;
				}
				oper.effectIndex = lo;
				if (operationIndexes) oper.operationIndex = operationIndexes[oper.operationIndex];
			}
			for (const child of dynamic.children) resolveBoundaries(child);
		};
		resolveBoundaries(block.dynamic);
	}
	create(node, index) {
		return new TransformContext(this.ir, node, _vue_shared.EMPTY_OBJ, this, index);
	}
	shiftOperationBoundaries(index, offset, dynamic = this.dynamic) {
		const operation = dynamic.operation;
		if (operation && isBlockOperation(operation) && operation.operationIndex !== void 0 && operation.operationIndex >= index) operation.operationIndex += offset;
		for (const child of dynamic.children) this.shiftOperationBoundaries(index, offset, child);
	}
	getChildContextInfo() {
		const node = this.node;
		const cached = this.childInfo;
		if (cached && cached.node === node) return cached;
		const { children } = node;
		const isLastEffectiveChild = new Array(children.length);
		let hasFollowingEffectiveChild = false;
		for (let i = children.length - 1; i >= 0; i--) {
			isLastEffectiveChild[i] = !hasFollowingEffectiveChild;
			if (!isComponentNode(children[i])) hasFollowingEffectiveChild = true;
		}
		const hasSingleRoot = hasSingleRootChild(children);
		const childInfo = {
			node,
			hasSingleRootChild: hasSingleRoot,
			hasSingleSlotRootChild: node.type === 1 && node.tagType === 1 && !isBuiltInComponent(node.tag) && (children.some(isSlotTemplate) ? hasSingleRootChild(children.filter((child) => !isSlotTemplate(child))) : hasSingleRoot),
			isLastEffectiveChild
		};
		this.childInfo = childInfo;
		return childInfo;
	}
	isSlotRootChild(childInfo) {
		const node = this.node;
		if (node.type !== 1) return false;
		if (node.tagType === 1) return childInfo.hasSingleSlotRootChild;
		return node.tagType === 3 && childInfo.hasSingleRootChild && (isSlotTemplate(node) || this.isSlotRoot && !(0, _vue_compiler_dom.findDir)(node, "for"));
	}
	isSingleRootChild(childInfo) {
		if (!childInfo.hasSingleRootChild) return false;
		const node = this.node;
		if (node.type === 0) return true;
		if (node.type !== 1) return false;
		if (node.tagType === 3) return this.isSingleRoot && !(0, _vue_compiler_dom.findDir)(node, "for");
		return isTransitionNode(node) || isKeepAliveTag(node.tag);
	}
};
function hasSingleRootChild(children) {
	let nonCommentChildren = 0;
	let hasEncounteredIf = false;
	let isSingleIfBlock = true;
	for (const child of children) {
		if ((0, _vue_compiler_dom.isCommentOrWhitespace)(child)) continue;
		nonCommentChildren++;
		if (isIfChild(child)) {
			if (hasEncounteredIf) isSingleIfBlock = false;
			hasEncounteredIf = true;
		} else if (!hasEncounteredIf || !isElseChild(child)) isSingleIfBlock = false;
	}
	return nonCommentChildren === 1 || isSingleIfBlock;
}
function hasCommentRootChild(children) {
	return children[0].type === 3 || children[children.length - 1].type === 3;
}
function isIfChild(child) {
	return child.type === 9 || child.type === 1 && !!(0, _vue_compiler_dom.findDir)(child, "if");
}
function isElseChild(child) {
	return child.type === 1 && !!(0, _vue_compiler_dom.findDir)(child, /^else(-if)?$/, true);
}
const defaultOptions = {
	filename: "",
	prefixIdentifiers: true,
	hoistStatic: false,
	hmr: false,
	cacheHandlers: false,
	nodeTransforms: [],
	directiveTransforms: {},
	transformHoist: null,
	isBuiltInComponent: _vue_shared.NOOP,
	isCustomElement: _vue_shared.NOOP,
	isUserComponent(element) {
		return element.tagType === 1;
	},
	expressionPlugins: [],
	scopeId: null,
	slotted: true,
	ssr: false,
	inSSR: false,
	ssrCssVars: ``,
	bindingMetadata: _vue_shared.EMPTY_OBJ,
	inline: false,
	isTS: false,
	onError: _vue_compiler_dom.defaultOnError,
	onWarn: _vue_compiler_dom.defaultOnWarn
};
function transform(node, options = {}) {
	const ir = {
		type: 0,
		node,
		source: node.source,
		template: new TemplateRegistry(),
		component: /* @__PURE__ */ new Set(),
		directive: /* @__PURE__ */ new Set(),
		block: newBlock(node),
		hasTemplateRef: false,
		reservedNames: collectReservedNames(options.bindingMetadata)
	};
	const context = new TransformContext(ir, node, options);
	transformNode(context);
	finalizeIfChains(context);
	context.finalizeBlock(ir.block);
	ir.node.imports = context.imports;
	ir.node.transformed = true;
	return ir;
}
function finalizeIfChains(context) {
	context.ifHeads.forEach((inVOnce, head) => {
		if (!head.negative) return;
		let conditions = 1;
		let allOnce = !!head.once;
		let cur = head.negative;
		while (cur && cur.type === 15) {
			conditions++;
			if (!cur.once) allOnce = false;
			cur = cur.negative;
		}
		head.once = inVOnce || allOnce;
		if (!head.once) head.index = context.nextIfIndex(conditions + 1);
	});
}
function transformNode(context) {
	let { node } = context;
	const { nodeTransforms } = context.options;
	const exitFns = [];
	for (const nodeTransform of nodeTransforms) {
		const onExit = nodeTransform(node, context);
		if (onExit) {
			if ((0, _vue_shared.isArray)(onExit)) exitFns.push(...onExit);
			else exitFns.push(onExit);
		}
		if (!context.node) return;
		else node = context.node;
	}
	context.node = node;
	let i = exitFns.length;
	while (i--) exitFns[i]();
	if (context.node.type === 0) context.registerTemplate();
}
function createStructuralDirectiveTransform(name, fn) {
	const matches = (n) => (0, _vue_shared.isString)(name) ? n === name : name.includes(n);
	return (node, context) => {
		if (node.type === 1) {
			const { props } = node;
			if (node.tagType === 3 && props.some(_vue_compiler_dom.isVSlot)) return;
			const exitFns = [];
			for (const prop of props) if (prop.type === 7 && matches(prop.name)) {
				const onExit = fn(node, prop, context);
				if (onExit) exitFns.push(onExit);
			}
			return exitFns;
		}
	};
}
/**
* Build a "next-id" map from an occupied number set.
* For each consecutive range [start..end], map every v in the range to end + 1.
* Example: input [0, 1, 2, 4] => { 0: 3, 1: 3, 2: 3, 4: 5 }.
*/
function buildNextIdMap(nums) {
	const map = /* @__PURE__ */ new Map();
	const arr = Array.from(new Set(nums)).sort((a, b) => a - b);
	for (let i = 0; i < arr.length; i++) {
		let start = arr[i];
		let end = start;
		while (i + 1 < arr.length && arr[i + 1] === end + 1) {
			i++;
			end = arr[i];
		}
		for (let v = start; v <= end; v++) map.set(v, end + 1);
	}
	return map;
}
/**
* Return the available id for n using a map built by buildNextIdMap:
* - If n is not occupied, return n.
* - If n is occupied, return the mapped value
*/
function getNextId(map, n) {
	if (map && map.has(n)) return map.get(n);
	return n;
}
function isComponentNode(node) {
	return node.type === 1 && node.tagType === 1;
}
// packages/compiler-vapor/src/generators/utils.ts
/**
* Run a helper call inside the once ambient: a helper that creates its own
* effects at a v-once site has them run once like compiled ones do.
*/
function genOnce(call, context) {
	return genCall(context.helper("withOnce"), ["() => ", call]);
}
const IMPORT_EXP_START = "__IMPORT_EXP_START__";
const IMPORT_EXP_END = "__IMPORT_EXP_END__";
const IMPORT_EXPR_RE = new RegExp(`${IMPORT_EXP_START}(.*?)${IMPORT_EXP_END}`, "g");
const NEWLINE = Symbol(`newline`);
/** increase offset but don't push actual code */
const LF = Symbol(`line feed`);
const INDENT_START = Symbol(`indent start`);
const INDENT_END = Symbol(`indent end`);
const pointMapping = Symbol();
function isNestedFragments(frag) {
	return (0, _vue_shared.isArray)(frag) && typeof frag[1] !== "number";
}
function buildCodeFragment(...frag) {
	return [
		frag,
		frag.push.bind(frag),
		frag.unshift.bind(frag)
	];
}
function genMulti([left, right, seg, placeholder], ...frags) {
	const frag = [left];
	pushJoined(frag, frags, seg, placeholder);
	frag.push(right);
	return frag;
}
function pushJoined(frag, frags, seg, placeholder) {
	let end = frags.length;
	if (placeholder) while (end > 0 && !frags[end - 1]) end--;
	let first = true;
	for (let i = 0; i < end; i++) {
		let fn = frags[i];
		if (!fn) {
			if (!placeholder) continue;
			fn = placeholder;
		}
		if (!first) frag.push(seg);
		frag.push(fn);
		first = false;
	}
}
const DELIMITERS_ARRAY = [
	"[",
	"]",
	", "
];
const DELIMITERS_ARRAY_NEWLINE = [
	[
		"[",
		INDENT_START,
		NEWLINE
	],
	[
		INDENT_END,
		NEWLINE,
		"]"
	],
	[",", NEWLINE]
];
const DELIMITERS_OBJECT = [
	"{ ",
	" }",
	", "
];
const DELIMITERS_OBJECT_NEWLINE = [
	[
		"{",
		INDENT_START,
		NEWLINE
	],
	[
		INDENT_END,
		NEWLINE,
		"}"
	],
	[",", NEWLINE]
];
function genPointMapping(code, position) {
	return [
		code,
		-2,
		{
			start: position,
			end: position,
			source: "",
			[pointMapping]: true
		}
	];
}
/**
* Map the declaration once: its initializer starts on the same line and
* inherits that mapping. Map the closing parenthesis separately so coverage
* tools can resolve the end of a multiline call without guessing.
*/
function genDeclaration(id, loc, name, ...args) {
	const declaration = `const n${id} = `;
	const call = genCall(name, ...args);
	if (!loc || loc === _vue_compiler_dom.locStub) return [declaration, call];
	return [genPointMapping(declaration, loc.start), mapCallEnd(call, loc)];
}
function genCall(name, ...frags) {
	const hasPlaceholder = (0, _vue_shared.isArray)(name);
	const fnName = hasPlaceholder ? name[0] : name;
	const placeholder = hasPlaceholder ? name[1] : "null";
	const frag = [fnName, "("];
	pushJoined(frag, frags, ", ", placeholder);
	frag.push(")");
	return frag;
}
function mapCallEnd(call, loc) {
	if (loc && loc !== _vue_compiler_dom.locStub) call[call.length - 1] = genPointMapping(")", loc.end);
	return call;
}
function getParserOptions(plugins) {
	return { plugins: plugins ? plugins.some((plugin) => plugin === "typescript") ? plugins : [...plugins, "typescript"] : ["typescript"] };
}
function codeFragmentToString(code, context) {
	const { options: { sourceMap } } = context;
	const filename = context.options.relativeFilename || context.options.filename;
	let map;
	if (sourceMap) {
		map = new source_map_js.SourceMapGenerator();
		map.setSourceContent(filename, context.ir.source);
		map._sources.add(filename);
	}
	let codegen = "";
	const pos = {
		line: 1,
		column: 1,
		offset: 0
	};
	let indentLevel = 0;
	emit(code);
	return [codegen, map];
	function emit(code) {
		for (let frag of code) {
			if (!frag) continue;
			if (isNestedFragments(frag)) {
				emit(frag);
				continue;
			}
			let code;
			let newlineIndex = -2;
			let loc;
			let name;
			if (frag === NEWLINE) {
				code = `\n${`  `.repeat(indentLevel)}`;
				newlineIndex = 0;
			} else if (frag === INDENT_START) {
				indentLevel++;
				continue;
			} else if (frag === INDENT_END) {
				indentLevel--;
				continue;
			} else if (frag === LF) {
				pos.line++;
				pos.column = 0;
				pos.offset++;
				continue;
			} else if ((0, _vue_shared.isString)(frag)) code = frag;
			else {
				const mapped = frag;
				code = mapped[0];
				newlineIndex = mapped[1];
				loc = mapped[2];
				name = mapped[3];
			}
			codegen += code;
			if (map) {
				if (loc && loc !== _vue_compiler_dom.locStub) addMapping(loc.start, name);
				if (newlineIndex === -3) (0, _vue_compiler_dom.advancePositionWithMutation)(pos, code);
				else {
					pos.offset += code.length;
					if (newlineIndex === -2) pos.column += code.length;
					else {
						if (newlineIndex === -1) newlineIndex = code.length - 1;
						pos.line++;
						pos.column = code.length - newlineIndex;
					}
				}
				if (loc && loc !== _vue_compiler_dom.locStub && !(pointMapping in loc)) addMapping(loc.end);
			}
		}
	}
	function addMapping(loc, name = null) {
		const { _names, _mappings } = map;
		if (name !== null && !_names.has(name)) _names.add(name);
		_mappings.add({
			originalLine: loc.line,
			originalColumn: loc.column - 1,
			generatedLine: pos.line,
			generatedColumn: pos.column - 1,
			source: filename,
			name
		});
	}
}
/** Formats a numeric flags argument with its dev-only name annotation. */
function genFlags(flags, names) {
	return `${flags} /* ${names.join(", ")} */`;
}
// packages/compiler-vapor/src/generators/dom.ts
function genInsertNode({ parent, element, anchor }, { helper }) {
	return [NEWLINE, genCall(helper("insert"), `n${element}`, `n${parent}`, anchor === void 0 ? void 0 : `n${anchor}`)];
}
// packages/compiler-vapor/src/generators/expression.ts
function genExpression(node, context, assignment, asParams = false) {
	var _context$identifiers$;
	node = context.getExpressionReplacement(node);
	const { content, ast, isStatic, loc } = node;
	const { options } = context;
	const { inline } = options;
	if (isStatic) return [[
		JSON.stringify(content),
		-2,
		loc
	]];
	if (!content.trim()) return [[
		"void 0",
		-2,
		loc
	]];
	if (ast === false || ast === void 0 || !((_context$identifiers$ = context.identifiers[content]) === null || _context$identifiers$ === void 0 ? void 0 : _context$identifiers$.length) && isConstantExpression(node, options.bindingMetadata)) return [[
		content,
		-2,
		loc
	], assignment && ` = ${assignment}`];
	if (ast === null) return genIdentifier(content, context, loc, assignment);
	const target = assignment ? (0, _vue_compiler_dom.unwrapTSNode)(ast) : void 0;
	const isMemberTarget = (target === null || target === void 0 ? void 0 : target.type) === "MemberExpression" || (target === null || target === void 0 ? void 0 : target.type) === "OptionalMemberExpression";
	const ids = [];
	let localParams;
	const parentStackMap = /* @__PURE__ */ new Map();
	const parentStack = [];
	const knownIds = Object.create(null);
	let localsMap;
	(0, _vue_compiler_dom.walkIdentifiers)(ast, (id, parent, __, isReference, isLocal) => {
		if (isLocal) {
			if (!id.typeAnnotation && !id.optional) return;
			(localParams || (localParams = /* @__PURE__ */ new Set())).add(id);
		} else if (!isReference) return;
		ids.push(id);
		parentStackMap.set(id, parentStack.slice());
		if (inline && parent && parent.type === "AssignmentExpression" && parent.left === id) {
			const locals = {};
			for (const name in knownIds) locals[name] = null;
			(localsMap || (localsMap = /* @__PURE__ */ new Map())).set(id, locals);
		}
	}, asParams, parentStack, knownIds);
	if (ids.length) {
		const [frag, push] = buildCodeFragment();
		let lastEnd = 0;
		ids.sort((a, b) => a.start - b.start).forEach((id) => {
			const idStart = id.start - 1;
			const idEnd = id.end - 1;
			const source = content.slice(idStart, idEnd);
			const parentStack = parentStackMap.get(id);
			const parent = parentStack[parentStack.length - 1];
			let start = idStart;
			let end = idEnd;
			const cached = context.loopRefCache && isLoopRefValueMember(id, parent) && !isInFunction(parentStack) ? context.loopRefCache.get(source) : void 0;
			if (cached) {
				start = parent.start - 1;
				end = parent.end - 1;
			} else if (inline && options.bindingMetadata && options.bindingMetadata[source] === "setup-let" && parent && parent.type === "UpdateExpression" && parent.argument === id) {
				start = parent.start - 1;
				end = parent.end - 1;
			}
			if (start < lastEnd) return;
			const leadingText = content.slice(lastEnd, start);
			if (leadingText.length) push([leadingText, -3]);
			lastEnd = end;
			if (cached) {
				push([cached, -2]);
				return;
			}
			push(genIdentifier(asParams ? id.name : source, context, {
				start: (0, _vue_compiler_dom.advancePositionWithClone)(node.loc.start, source, start),
				end: (0, _vue_compiler_dom.advancePositionWithClone)(node.loc.start, source, end),
				source
			}, isMemberTarget ? void 0 : assignment, id, parent, parentStack, node, localsMap && localsMap.get(id)));
		});
		if (lastEnd < content.length) push([content.slice(lastEnd), -3]);
		if (assignment && isMemberTarget) {
			if (_vue_compiler_dom.TS_NODE_TYPES.includes(ast.type)) {
				frag.unshift("(");
				push(")");
			}
			push(` = ${assignment}`);
		}
		return frag;
	} else return [[
		content,
		-3,
		loc
	]];
}
function genIdentifier(raw, context, loc, assignment, id, parent, parentStack, sourceNode, locals) {
	const { options, helper, identifiers } = context;
	const { inline, bindingMetadata } = options;
	let name = raw;
	const idMap = identifiers[raw];
	if (idMap && idMap.length) {
		let replacement = idMap[0];
		if ((0, _vue_shared.isString)(replacement)) {
			if (context.loopRefCache && !isInFunction(parentStack)) replacement = replaceCachedLoopRef(replacement, context.loopRefCache);
			if (parent && parent.type === "ObjectProperty" && parent.shorthand) return [[
				`${name}: ${replacement}`,
				-2,
				loc
			]];
			else return [[
				replacement,
				-2,
				loc
			]];
		} else {
			const exp = context.loopRefCache && isInFunction(parentStack) ? context.withLoopRefCache(void 0, () => genExpression(replacement, context, assignment)) : genExpression(replacement, context, assignment);
			if (parent && parent.type === "ObjectProperty" && parent.shorthand) return [`${name}: `, exp];
			return exp;
		}
	}
	let prefix;
	const binding = bindingMetadata && (0, _vue_shared.hasOwn)(bindingMetadata, raw) ? bindingMetadata[raw] : void 0;
	let type = (0, _vue_shared.isString)(binding) ? binding : void 0;
	if (inline && !type && raw[0] !== "$" && canPrefix(raw)) type = "props";
	const isDestructureAssignment = parent && (0, _vue_compiler_dom.isInDestructureAssignment)(parent, parentStack || []);
	const isAssignmentLVal = parent && parent.type === "AssignmentExpression" && parent.left === id;
	const isUpdateArg = parent && parent.type === "UpdateExpression" && parent.argument === id;
	if ((0, _vue_compiler_dom.isStaticProperty)(parent) && parent.shorthand && !(inline && type === "setup-let" && isDestructureAssignment)) prefix = `${raw}: `;
	if (inline) switch (type) {
		case "setup-let":
			if (isAssignmentLVal) {
				const { right, operator } = parent;
				const source = sourceNode;
				const sourceContent = source.content;
				const rightStart = right.start - 1;
				const rightEnd = right.end - 1;
				const rightContent = sourceContent.slice(rightStart, rightEnd);
				const rightExp = (0, _vue_compiler_dom.createSimpleExpression)(rightContent, false, {
					start: (0, _vue_compiler_dom.advancePositionWithClone)(source.loc.start, sourceContent, rightStart),
					end: (0, _vue_compiler_dom.advancePositionWithClone)(source.loc.start, sourceContent, rightEnd),
					source: rightContent
				});
				rightExp.ast = (0, _vue_compiler_dom.isSimpleIdentifier)(rightContent) ? null : (0, _babel_parser.parseExpression)(`(${rightContent})`, {
					...getParserOptions(context.options.expressionPlugins),
					sourceType: "module"
				});
				return [
					prefix,
					`${helper("isRef")}(${raw}) ? ${raw}.value ${operator} `,
					context.withLoopRefCache(isInFunction(parentStack) ? void 0 : context.loopRefCache, () => context.withId(() => genExpression(rightExp, context), locals)),
					` : `,
					[
						raw,
						-2,
						loc,
						name
					]
				];
			} else if (isUpdateArg) {
				const { prefix: isPrefix, operator } = parent;
				const updatePrefix = isPrefix ? operator : ``;
				const updatePostfix = isPrefix ? `` : operator;
				raw = `${helper("isRef")}(${raw}) ? ${updatePrefix}${raw}.value${updatePostfix} : ${updatePrefix}${raw}${updatePostfix}`;
			} else if (!isDestructureAssignment) name = raw = assignment ? `${helper("isRef")}(${raw}) ? (${raw}.value = ${assignment}) : (${raw} = ${assignment})` : unref();
			break;
		case "setup-ref":
			name = raw = withAssignment(`${raw}.value`);
			break;
		case "setup-maybe-ref":
			raw = isAssignmentLVal || isUpdateArg || isDestructureAssignment ? name = `${raw}.value` : assignment ? `${helper("isRef")}(${raw}) ? (${raw}.value = ${assignment}) : null` : unref();
			break;
		case "props":
			raw = (0, _vue_shared.genPropsAccessExp)(raw);
			break;
		case "props-aliased":
			raw = (0, _vue_shared.genPropsAccessExp)(bindingMetadata.__propsAliases[raw]);
			break;
		default: raw = withAssignment(raw);
	}
	else {
		if (type || canPrefix(raw)) {
			if (type === "props-aliased") raw = `$props['${bindingMetadata.__propsAliases[raw]}']`;
			else raw = `${type === "props" ? "$props" : type && type.startsWith("setup") || type === "literal-const" ? "$setup" : "_ctx"}.${raw}`;
		}
		raw = withAssignment(raw);
	}
	return [prefix, [
		raw,
		-2,
		loc,
		name
	]];
	function withAssignment(s) {
		return assignment ? `${s} = ${assignment}` : s;
	}
	function unref() {
		const wrapped = `${helper("unref")}(${raw})`;
		return parentStack && (0, _vue_compiler_dom.isInNewExpression)(parentStack) ? `(${wrapped})` : wrapped;
	}
}
function canPrefix(name) {
	if ((0, _vue_shared.isGloballyAllowed)(name)) return false;
	if (name === "require" || name === "$props" || name === "$emit" || name === "$attrs" || name === "$slots") return false;
	return true;
}
const loopRefValueRE = /\b(_for_(?:item|key|index)\d+)\.value\b/;
function replaceCachedLoopRef(str, cache) {
	return str.replace(loopRefValueRE, (match, refVar) => cache.get(refVar) || match);
}
function isInFunction(parentStack) {
	return !!parentStack && parentStack.some(_vue_compiler_dom.isFunctionType);
}
function isLoopRefValueMember(id, parent) {
	return !!parent && parent.type === "MemberExpression" && !parent.computed && parent.object === id && parent.property.type === "Identifier" && parent.property.name === "value";
}
function isMutatedTarget(node, parent, parentStack) {
	if (!parent) return false;
	return parent.type === "AssignmentExpression" && parent.left === node || parent.type === "UpdateExpression" && parent.argument === node || (0, _vue_compiler_dom.isInDestructureAssignment)(parent, parentStack);
}
/**
* Collects v-for loop refs (`_for_itemN.value`, etc.) that are read
* unconditionally at least once and referenced at least twice outside nested
* functions within a props factory, mapping each loop ref to a local variable.
*/
function collectLoopRefCache(expressions, context) {
	const total = /* @__PURE__ */ new Map();
	const eager = /* @__PURE__ */ new Set();
	const updated = /* @__PURE__ */ new Set();
	const localNames = /* @__PURE__ */ new Set();
	const countRef = (refVar, lazy) => {
		total.set(refVar, (total.get(refVar) || 0) + 1);
		if (!lazy) eager.add(refVar);
	};
	const recordId = (name, lazy, mutated) => {
		const idMap = context.identifiers[name];
		if (!idMap || !idMap.length) return;
		const replacement = idMap[0];
		if ((0, _vue_shared.isString)(replacement)) {
			const match = loopRefValueRE.exec(replacement);
			if (!match) return;
			const refVar = match[1];
			if (!context.loopRefs.has(refVar)) return;
			if (mutated && replacement === match[0]) updated.add(refVar);
			else countRef(refVar, lazy);
		} else recordExpr(replacement, lazy);
	};
	const recordExpr = (exp, parentLazy) => {
		exp = context.getExpressionReplacement(exp);
		if (exp.isStatic || exp.ast === false || exp.ast === void 0 || !exp.content.trim()) return;
		if (exp.ast === null) {
			recordId(exp.content, parentLazy, false);
			return;
		}
		(0, _vue_compiler_dom.walkIdentifiers)(exp.ast, (id, parent, parentStack, isReference, isLocal) => {
			if (isLocal || parent && (parent.type === "FunctionExpression" || parent.type === "ClassExpression") && parent.id === id) {
				localNames.add(id.name);
				return;
			}
			if (!isReference || isInFunction(parentStack)) return;
			const lazy = parentLazy || isLazilyEvaluated(parentStack, id);
			if (context.loopRefs.has(id.name) && isLoopRefValueMember(id, parent)) {
				if (isMutatedTarget(parent, parentStack[parentStack.length - 2], parentStack.slice(0, -1))) updated.add(id.name);
				else countRef(id.name, lazy);
				return;
			}
			recordId(id.name, lazy, isMutatedTarget(id, parent, parentStack));
		}, true);
	};
	for (const exp of expressions) recordExpr(exp, false);
	let cache;
	for (const [refVar, count] of total) if (count >= 2 && eager.has(refVar) && !updated.has(refVar)) {
		const hint = context.loopRefs.get(refVar);
		const localName = context.getUniqueLocalName(hint, localNames);
		(cache || (cache = /* @__PURE__ */ new Map())).set(refVar, localName);
	}
	return cache;
}
function processExpressions(context, expressions) {
	const expressionReplacements = /* @__PURE__ */ new Map();
	const { seenVariable, variableToExpMap, expressionRecords, seenIdentifier, localNames, updatedVariable, eagerVariable } = analyzeExpressions(expressions);
	const reservedNames = /* @__PURE__ */ new Set([...seenIdentifier, ...localNames]);
	const varDeclarations = processRepeatedVariables(context, seenVariable, variableToExpMap, expressionRecords, seenIdentifier, updatedVariable, eagerVariable, reservedNames, expressionReplacements);
	const expDeclarations = processRepeatedExpressions(context, expressions, varDeclarations, updatedVariable, expressionRecords, reservedNames, expressionReplacements);
	return {
		...genDeclarations([...varDeclarations, ...expDeclarations], context, localNames),
		expressionReplacements
	};
}
function analyzeExpressions(expressions) {
	const seenVariable = Object.create(null);
	const variableToExpMap = /* @__PURE__ */ new Map();
	const expressionRecords = /* @__PURE__ */ new Map();
	const seenIdentifier = /* @__PURE__ */ new Set();
	const localNames = /* @__PURE__ */ new Set();
	const updatedVariable = /* @__PURE__ */ new Set();
	const eagerVariable = /* @__PURE__ */ new Set();
	const getRecord = (exp) => {
		let record = expressionRecords.get(exp);
		if (!record) expressionRecords.set(exp, record = { variables: [] });
		return record;
	};
	const registerVariable = (name, exp, isIdentifier, loc, parentStack = []) => {
		if (isIdentifier) seenIdentifier.add(name);
		seenVariable[name] = (seenVariable[name] || 0) + 1;
		variableToExpMap.set(name, (variableToExpMap.get(name) || /* @__PURE__ */ new Set()).add(exp));
		getRecord(exp).variables.push({
			name,
			loc
		});
		if (parentStack.some((p) => p.type === "UpdateExpression" || p.type === "AssignmentExpression")) updatedVariable.add(name);
		if (isIdentifier || !isLazilyEvaluated(parentStack)) eagerVariable.add(name);
	};
	for (const exp of expressions) {
		if (!exp.ast) {
			exp.ast === null && registerVariable(exp.content, exp, true);
			continue;
		}
		const seenParents = /* @__PURE__ */ new Set();
		const seenIds = /* @__PURE__ */ new Set();
		const knownIds = Object.create(null);
		(0, _vue_compiler_dom.walkIdentifiers)(exp.ast, (currentNode, parent, parentStack, isReference, isLocal) => {
			if (isLocal || parent && (parent.type === "FunctionExpression" || parent.type === "ClassExpression") && parent.id === currentNode) {
				localNames.add(currentNode.name);
				return;
			}
			if (!isReference) return;
			if (parent && isMemberExpression$3(parent) && !seenParents.has(parent)) {
				var _parentStack$index;
				seenParents.add(parent);
				let hasGlobalIdentifier = false;
				let hasLocalIdentifier = false;
				const memberExp = extractMemberExpression(parent, (id) => {
					if (knownIds[id.name] || id.name === "arguments") {
						hasLocalIdentifier = true;
						return;
					}
					if ((0, _vue_shared.isGloballyAllowed)(id.name)) hasGlobalIdentifier = true;
					if (!seenIds.has(id)) {
						seenIds.add(id);
						registerVariable(id.name, exp, true, {
							start: id.start,
							end: id.end
						});
					}
				});
				if (memberExp === void 0) return;
				const parentOfMemberExp = parentStack[parentStack.length - 2];
				if (parentOfMemberExp && isCallExpression(parentOfMemberExp)) return;
				let chainChild = parent;
				let index = parentStack.length - 2;
				while (((_parentStack$index = parentStack[index]) === null || _parentStack$index === void 0 ? void 0 : _parentStack$index.type) === "TSNonNullExpression") chainChild = parentStack[index--];
				const chainParent = parentStack[index];
				if (chainParent && chainParent.type === "OptionalMemberExpression" && !chainParent.optional && chainParent.object === chainChild) return;
				if (hasGlobalIdentifier || hasLocalIdentifier) return;
				registerVariable(memberExp, exp, false, {
					start: parent.start,
					end: parent.end
				}, parentStack);
			} else if (!seenIds.has(currentNode)) {
				seenIds.add(currentNode);
				registerVariable(currentNode.name, exp, true, {
					start: currentNode.start,
					end: currentNode.end
				}, parentStack);
			}
		}, true, [], knownIds);
	}
	return {
		seenVariable,
		seenIdentifier,
		localNames,
		variableToExpMap,
		expressionRecords,
		updatedVariable,
		eagerVariable
	};
}
function getProcessedExpression(exp, expressionReplacements) {
	return expressionReplacements.get(exp) || exp;
}
function setExpressionReplacement(expressionReplacements, exp, content, ast) {
	expressionReplacements.set(exp, (0, _vue_shared.extend)({ ast }, (0, _vue_compiler_dom.createSimpleExpression)(content, exp.isStatic, exp.loc, exp.constType)));
}
/**
* Whether a node is only evaluated lazily, given its ancestor chain - i.e. it
* may be skipped entirely when a preceding condition is not met.
*/
const isLazilyEvaluated = (parentStack, node) => {
	let i = parentStack.length - 1;
	let child = node || parentStack[i--];
	for (; i >= 0; i--) {
		const parent = parentStack[i];
		switch (parent.type) {
			case "ConditionalExpression":
				if (parent.test !== child) return true;
				break;
			case "LogicalExpression":
				if (parent.right === child) return true;
				break;
			case "AssignmentExpression":
				if (parent.right === child && (parent.operator === "&&=" || parent.operator === "||=" || parent.operator === "??=")) return true;
				break;
			case "OptionalCallExpression":
				if (parent.arguments.includes(child)) return true;
				break;
			case "OptionalMemberExpression":
				if (parent.computed && parent.property === child) return true;
				break;
			default: if ((0, _vue_compiler_dom.isFunctionType)(parent)) return true;
		}
		child = parent;
	}
	return false;
};
function processRepeatedVariables(context, seenVariable, variableToExpMap, expressionRecords, seenIdentifier, updatedVariable, eagerVariable, reservedNames, expressionReplacements) {
	const declarations = [];
	const declaredNames = /* @__PURE__ */ new Set();
	const replacementPlan = /* @__PURE__ */ new Map();
	for (const [name, exps] of variableToExpMap) {
		if (updatedVariable.has(name)) continue;
		if (!eagerVariable.has(name)) continue;
		if ((0, _vue_shared.isGloballyAllowed)(name)) continue;
		if (seenVariable[name] > 1) {
			const isIdentifier = seenIdentifier.has(name);
			const varName = isIdentifier ? name : getUniqueDeclarationName(genVarName(name), reservedNames);
			exps.forEach((node) => {
				if (node.ast && varName !== name) {
					for (const variable of getExpressionVariables(expressionRecords, node)) if (variable.name === name && variable.loc) queueContentReplacement(replacementPlan, node, {
						start: variable.loc.start - 1,
						end: variable.loc.end - 1,
						content: varName
					});
				}
			});
			if (!declaredNames.has(varName) && (!isIdentifier || shouldDeclareVariable(name, expressionRecords, exps))) {
				declaredNames.add(varName);
				declarations.push({
					name: varName,
					isIdentifier,
					value: (0, _vue_shared.extend)({ ast: isIdentifier ? null : parseExp(context, name) }, (0, _vue_compiler_dom.createSimpleExpression)(name)),
					rawName: name,
					exps,
					seenCount: seenVariable[name]
				});
			}
		}
	}
	applyReplacementPlan(context, expressionReplacements, replacementPlan);
	return declarations;
}
function shouldDeclareVariable(name, expressionRecords, exps) {
	const variableUsages = [];
	let allSingleVariable = true;
	let hasRepeatedName = false;
	let hasDifferentLength = false;
	outer: for (const exp of exps) {
		const variables = getExpressionVariables(expressionRecords, exp);
		if (allSingleVariable && variables.length !== 1) allSingleVariable = false;
		if (!hasDifferentLength && variableUsages.length > 0 && variables.length !== variableUsages[0].length) hasDifferentLength = true;
		let nameCount = 0;
		for (const variable of variables) if (variable.name === name && ++nameCount > 1) {
			hasRepeatedName = true;
			break outer;
		}
		variableUsages.push(variables);
	}
	if (allSingleVariable) return true;
	if (hasRepeatedName) return true;
	const first = variableUsages[0];
	if (hasDifferentLength) {
		for (const variables of variableUsages) {
			if (variables.length === first.length) continue;
			const longer = variables.length > first.length ? variables : first;
			const shorter = variables.length > first.length ? first : variables;
			const shorterNames = /* @__PURE__ */ new Set();
			for (const variable of shorter) shorterNames.add(variable.name);
			let isSubset = true;
			for (const variable of longer) if (!shorterNames.has(variable.name)) {
				isSubset = false;
				break;
			}
			if (isSubset) return false;
		}
		return true;
	}
	for (const variables of variableUsages) for (let i = 0; i < variables.length; i++) if (variables[i].name !== first[i].name) return true;
	return false;
}
function processRepeatedExpressions(context, expressions, varDeclarations, updatedVariable, expressionRecords, reservedNames, expressionReplacements) {
	const declarations = [];
	const seenExp = /* @__PURE__ */ new Map();
	for (const exp of expressions) {
		var _expressionRecords$ge;
		const vars = (_expressionRecords$ge = expressionRecords.get(exp)) === null || _expressionRecords$ge === void 0 ? void 0 : _expressionRecords$ge.variables;
		if (!vars) continue;
		const processed = getProcessedExpression(exp, expressionReplacements);
		if (canCacheExpression(processed, vars, updatedVariable)) {
			const seen = seenExp.get(processed.content);
			if (seen) seen.count++;
			else seenExp.set(processed.content, {
				count: 1,
				first: exp
			});
		}
	}
	const repeatedExpressions = [...seenExp].sort(([contentA], [contentB]) => contentB.length - contentA.length);
	for (const [content, { count, first }] of repeatedExpressions) if (count > 1) {
		const removedDeclarations = [];
		for (let i = varDeclarations.length - 1; i >= 0; i--) {
			const item = varDeclarations[i];
			if ([...item.exps].every((node) => getProcessedExpression(node, expressionReplacements).content === content && item.seenCount === count)) {
				removedDeclarations.push({
					name: item.name,
					rawName: item.rawName
				});
				reservedNames.delete(item.name);
				varDeclarations.splice(i, 1);
			}
		}
		const value = (0, _vue_shared.extend)({}, getProcessedExpression(first, expressionReplacements));
		const restorePlan = [];
		for (const { name, rawName } of removedDeclarations) restorePlan.push(...findIdentifierReplacements(value, name, rawName));
		if (restorePlan.length) {
			value.content = applyContentReplacements(value.content, restorePlan);
			if (value.ast) value.ast = parseExp(context, value.content);
		}
		const varName = getUniqueDeclarationName(genVarName(content), reservedNames);
		declarations.push({
			name: varName,
			value
		});
		for (const exp of expressions) {
			const processed = getProcessedExpression(exp, expressionReplacements);
			if (processed.content === content) setExpressionReplacement(expressionReplacements, exp, varName, null);
			else if (!content.includes("?.") && processed.content.includes(content)) {
				const replacements = findContentReplacements(processed, content, varName);
				if (replacements.length) {
					const replacedContent = applyContentReplacements(processed.content, replacements);
					setExpressionReplacement(expressionReplacements, exp, replacedContent, parseExp(context, replacedContent));
				}
			}
		}
	}
	return declarations;
}
function canCacheExpression(processed, vars, updatedVariable) {
	if (!processed.ast || processed.ast.type === "Identifier") return false;
	for (const { name } of vars) if (updatedVariable.has(name) || (0, _vue_shared.isGloballyAllowed)(name)) return false;
	return true;
}
function getExpressionVariables(expressionRecords, exp) {
	var _expressionRecords$ge2;
	return ((_expressionRecords$ge2 = expressionRecords.get(exp)) === null || _expressionRecords$ge2 === void 0 ? void 0 : _expressionRecords$ge2.variables) || [];
}
function queueContentReplacement(replacementPlan, exp, replacement) {
	const replacements = replacementPlan.get(exp);
	if (replacements) replacements.push(replacement);
	else replacementPlan.set(exp, [replacement]);
}
function applyReplacementPlan(context, expressionReplacements, replacementPlan) {
	for (const [exp, replacements] of replacementPlan) {
		const content = applyContentReplacements(getProcessedExpression(exp, expressionReplacements).content, replacements);
		setExpressionReplacement(expressionReplacements, exp, content, parseExp(context, content));
	}
}
function findContentReplacements(exp, content, replacement) {
	const nodeRanges = getNodeRanges(exp);
	if (!nodeRanges.size) return [];
	const replacements = [];
	let searchStart = 0;
	let start = exp.content.indexOf(content, searchStart);
	while (start !== -1) {
		const end = start + content.length;
		if (nodeRanges.has(`${start}:${end}`)) {
			replacements.push({
				start,
				end,
				content: replacement
			});
			searchStart = end;
		} else searchStart = start + 1;
		start = exp.content.indexOf(content, searchStart);
	}
	return replacements;
}
function findIdentifierReplacements(exp, name, replacement) {
	const replacements = [];
	for (const { start, end } of getIdentifierRanges(exp)) if (exp.content.slice(start, end) === name) replacements.push({
		start,
		end,
		content: replacement
	});
	return replacements;
}
function getNodeRanges(exp) {
	const ranges = /* @__PURE__ */ new Set();
	if (!exp.ast || typeof exp.ast !== "object") return ranges;
	(0, estree_walker.walk)(exp.ast, { enter(node) {
		if ((0, _vue_compiler_dom.isFunctionType)(node) || node.type === "TemplateElement" || node.type.startsWith("TS") && !_vue_compiler_dom.TS_NODE_TYPES.includes(node.type)) return this.skip();
		if (node.start != null && node.end != null) ranges.add(`${node.start - 1}:${node.end - 1}`);
	} });
	return ranges;
}
function getIdentifierRanges(exp) {
	if (!exp.ast || typeof exp.ast !== "object") return [];
	const identifiers = [];
	(0, _vue_compiler_dom.walkIdentifiers)(exp.ast, (id) => {
		identifiers.push({
			start: id.start - 1,
			end: id.end - 1
		});
	}, false);
	return identifiers;
}
function applyContentReplacements(content, replacements) {
	replacements.sort((a, b) => a.start - b.start || b.end - a.end);
	let result = "";
	let offset = 0;
	for (const { start, end, content: replacement } of replacements) {
		if (start < offset) continue;
		result += content.slice(offset, start) + replacement;
		offset = end;
	}
	return result + content.slice(offset);
}
function genDeclarations(declarations, context, localNames) {
	const [frag, push] = buildCodeFragment();
	const ids = Object.create(null);
	const scopeNames = new Set(localNames);
	declarations.forEach(({ name, isIdentifier, value }) => {
		if (isIdentifier) {
			const varName = ids[name] = context.getUniqueLocalName(`_${name}`, scopeNames);
			push(`const ${varName} = `, genExpression(value, context), NEWLINE);
		}
	});
	declarations.forEach(({ name, isIdentifier, value }) => {
		if (!isIdentifier) {
			const varName = context.getUniqueLocalName(`_${name}`, scopeNames);
			push(`const ${varName} = `, context.withId(() => genExpression(value, context), ids), NEWLINE);
			ids[name] = varName;
		}
	});
	return {
		ids,
		frag
	};
}
function parseExp(context, content) {
	return (0, _babel_parser.parseExpression)(`(${content})`, getParserOptions(context.options.expressionPlugins));
}
function genVarName(exp) {
	return `${exp.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_").replace(/_+$/, "").replace(/^\d/, "_$&")}`;
}
function getUniqueDeclarationName(baseName, reservedNames) {
	const normalizedBase = baseName || "exp";
	let name = normalizedBase;
	let i = 1;
	while (reservedNames.has(name)) name = `${normalizedBase}_${i++}`;
	reservedNames.add(name);
	return name;
}
/**
* Returns the source of a member expression, or `undefined` if it contains a
* node that cannot be extracted, e.g. `foo[bar ? 'a' : 'b']`. Such expressions
* must not be cached - the extracted source would be incomplete.
*/
function extractMemberExpression(exp, onIdentifier) {
	if (!exp) return;
	switch (exp.type) {
		case "Identifier":
			onIdentifier(exp);
			return exp.name;
		case "StringLiteral": return exp.extra ? exp.extra.raw : exp.value;
		case "NumericLiteral": return exp.value.toString();
		case "BinaryExpression": {
			var _exp$extra;
			const left = extractMemberExpression(exp.left, onIdentifier);
			const right = extractMemberExpression(exp.right, onIdentifier);
			if (left === void 0 || right === void 0) return;
			const expression = `${left} ${exp.operator} ${right}`;
			return ((_exp$extra = exp.extra) === null || _exp$extra === void 0 ? void 0 : _exp$extra.parenthesized) ? `(${expression})` : expression;
		}
		case "CallExpression":
		case "OptionalCallExpression": {
			const callee = extractMemberExpression(exp.callee, onIdentifier);
			const args = exp.arguments.map((arg) => extractMemberExpression(arg, onIdentifier));
			if (callee === void 0 || args.some((arg) => arg === void 0)) return;
			return `${callee}${exp.type === "OptionalCallExpression" ? "?." : ""}(${args.join(", ")})`;
		}
		case "MemberExpression":
		case "OptionalMemberExpression": {
			const object = extractMemberExpression(exp.object, onIdentifier);
			const property = extractMemberExpression(exp.property, exp.computed ? onIdentifier : _vue_shared.NOOP);
			if (object === void 0 || property === void 0) return;
			const optional = exp.type === "OptionalMemberExpression" && exp.optional;
			return `${object}${exp.computed ? `${optional ? "?." : ""}[${property}]` : `${optional ? "?." : "."}${property}`}`;
		}
		case "TSNonNullExpression": return extractMemberExpression(exp.expression, onIdentifier);
		default: return;
	}
}
const isCallExpression = (node) => {
	return node.type === "CallExpression" || node.type === "OptionalCallExpression";
};
const isMemberExpression$3 = (node) => {
	return node.type === "MemberExpression" || node.type === "OptionalMemberExpression" || node.type === "TSNonNullExpression";
};
// packages/compiler-vapor/src/generators/event.ts
function genSetEvent(oper, context) {
	const { helper } = context;
	const { element, key, keyOverride, value, modifiers, delegate, effect } = oper;
	let handler;
	if (delegate) {
		context.delegates.add(key.content);
		if (!context.block.operation.some(isSameDelegateEvent)) {
			if (modifiers.keys.length || modifiers.nonKeys.length) return [
				NEWLINE,
				`n${element}.$evt${key.content} = `,
				genEventHandler(context, value, modifiers, { modifierHelper: "vapor" })
			];
			const owner = context.inSlotBlock ? `${helper("getEventOwner")}()` : context.getEventOwnerIdent();
			return [
				NEWLINE,
				`n${element}.$evt${key.content} = `,
				genHandler(),
				NEWLINE,
				`n${element}.$evti = ${owner}`
			];
		}
	}
	const name = genName();
	const eventOptions = genEventOptions();
	return [NEWLINE, genCall(helper(effect ? "onBinding" : delegate ? "delegate" : "on"), `n${element}`, name, genHandler(), eventOptions)];
	function genHandler() {
		return handler || (handler = genEventHandler(context, value, modifiers, { hoisted: oper }));
	}
	function genName() {
		const expr = genExpression(key, context);
		if (keyOverride) {
			const find = JSON.stringify(keyOverride[0]);
			const replacement = JSON.stringify(keyOverride[1]);
			const wrapped = [
				"(",
				expr,
				")"
			];
			return [
				wrapped,
				` === ${find} ? ${replacement} : `,
				wrapped
			];
		}
		return expr;
	}
	function genEventOptions() {
		let { options } = modifiers;
		if (!options.length) return;
		return genMulti(DELIMITERS_OBJECT_NEWLINE, ...options.map((option) => [`${option}: true`]));
	}
	function isSameDelegateEvent(op) {
		if (op.type === 7 && op !== oper && op.delegate && op.element === oper.element && op.key.content === key.content) return true;
	}
}
function genSetDynamicEvents(oper, context) {
	const { helper } = context;
	return [NEWLINE, genCall(helper("setDynamicEvents"), `n${oper.element}`, genExpression(oper.event, context))];
}
function genHoistedHandlers(effects, context) {
	const [frag, push] = buildCodeFragment();
	const declare = (node, key, value, modifiers) => {
		const name = getUniqueHandlerName(context, `_on_${key.content}`);
		context.hoistedHandlers.set(node, name);
		push(NEWLINE, `const ${name} = `, genEventHandler(context, value, modifiers));
	};
	for (const { operations } of effects) for (const oper of operations) if (oper.type === 7) declare(oper, oper.key, oper.value, oper.modifiers);
	else if (oper.type === 4) for (const props of oper.props) {
		if (!(0, _vue_shared.isArray)(props)) continue;
		for (const prop of props) if (prop.handler) declare(prop, prop.key, prop.values[0], prop.handlerModifiers);
	}
	return frag;
}
function getUniqueHandlerName(context, name) {
	return context.getUniqueLocalName(genVarName(name));
}
function genEventHandler(context, value, modifiers = {
	nonKeys: [],
	keys: []
}, options = {}) {
	const { asComponentProp = false, modifierHelper = "runtime", hoisted } = options;
	const hoistedName = hoisted && context.hoistedHandlers.get(hoisted);
	if (hoistedName) return [hoistedName];
	const useVaporModifierHelper = modifierHelper === "vapor";
	let handlerExp = ["() => {}"];
	if (value && value.content.trim()) {
		let exp;
		if ((0, _vue_compiler_dom.isMemberExpression)(value, context.options)) {
			exp = genExpression(value, context);
			if (!isConstantBinding(value, context) && !asComponentProp) {
				const isTSNode = value.ast && _vue_compiler_dom.TS_NODE_TYPES.includes(value.ast.type);
				exp = [
					`e => `,
					isTSNode ? "(" : "",
					exp,
					isTSNode ? ")" : "",
					`(e)`
				];
			}
		} else exp = context.withLoopRefCache(void 0, () => {
			if ((0, _vue_compiler_dom.isFnExpression)(value, context.options)) return genExpression(value, context);
			const referencesEvent = value.content.includes("$event");
			const hasMultipleStatements = value.content.includes(";");
			const expr = referencesEvent ? context.withId(() => genExpression(value, context), { $event: null }) : genExpression(value, context);
			return [
				referencesEvent ? "$event => " : "() => ",
				hasMultipleStatements ? "{" : "(",
				expr,
				hasMultipleStatements ? "}" : ")"
			];
		});
		handlerExp = exp;
	}
	const { keys, nonKeys } = modifiers;
	if (nonKeys.length) handlerExp = genWithModifiers(context, handlerExp, nonKeys, useVaporModifierHelper && !keys.length);
	if (keys.length) handlerExp = genWithKeys(context, handlerExp, keys, useVaporModifierHelper);
	return handlerExp;
}
function genWithModifiers(context, handler, nonKeys, useVaporHelper = false) {
	return genCall(context.helper(useVaporHelper ? "withVaporModifiers" : "withModifiers"), handler, JSON.stringify(nonKeys));
}
function genWithKeys(context, handler, keys, useVaporHelper = false) {
	return genCall(context.helper(useVaporHelper ? "withVaporKeys" : "withKeys"), handler, JSON.stringify(keys));
}
function isConstantBinding(value, context) {
	var _context$identifiers$;
	if (value.ast === null && !((_context$identifiers$ = context.identifiers[value.content]) === null || _context$identifiers$ === void 0 ? void 0 : _context$identifiers$.length)) {
		if (context.options.bindingMetadata[value.content] === "setup-const") return true;
	}
}
// packages/compiler-vapor/src/generators/prop.ts
const helpers = {
	setElementText: { name: "setElementText" },
	setHtml: { name: "setHtml" },
	setClass: { name: "setClass" },
	setClassName: { name: "setClassName" },
	setStyle: { name: "setStyle" },
	setValue: { name: "setValue" },
	setAttr: {
		name: "setAttr",
		needKey: true
	},
	setProp: {
		name: "setProp",
		needKey: true
	},
	setDOMProp: {
		name: "setDOMProp",
		needKey: true
	}
};
function genSetProp(oper, context) {
	const { helper } = context;
	const { prop: { key, values, modifier }, tag, isSVG } = oper;
	if (!modifier && (0, _vue_shared.isOn)(key.content)) return genSetListener(oper, context);
	if (oper.classToggle) {
		const className = genSetClassName(oper, context);
		if (className) return className;
	}
	const resolvedHelper = getRuntimeHelper(tag, isSVG, key.content, modifier);
	const propValue = genPropValue(values, context);
	const call = genCall([helper(resolvedHelper.name), null], `n${oper.element}`, resolvedHelper.needKey ? genExpression(key, context) : false, propValue, resolvedHelper.isSVG && "true");
	return [NEWLINE, call];
}
const optionsModifierRE = /(Once|Passive|Capture)$/;
const optionsModifierEventRE = /^on:?(?:Once|Passive|Capture)$/;
function genSetListener(oper, context) {
	const { helper } = context;
	const { element, effect, prop } = oper;
	const value = genPropValue(prop.values, context);
	if (effect) return [NEWLINE, genCall(helper("setListener"), `n${element}`, JSON.stringify(prop.key.content), value)];
	let name = prop.key.content;
	const options = [];
	let m;
	while ((m = name.match(optionsModifierRE)) && !optionsModifierEventRE.test(name)) {
		name = name.slice(0, name.length - m[1].length);
		options.push([`${m[1].toLowerCase()}: true`]);
	}
	const event = name[2] === ":" ? name.slice(3) : (0, _vue_shared.hyphenate)(name.slice(2));
	return [NEWLINE, genCall(helper("on"), `n${element}`, JSON.stringify(event), value, options.length ? genMulti(DELIMITERS_OBJECT, ...options) : void 0)];
}
const MAX_CLASS_NAME_ENTRIES = 31;
function genSetClassName(oper, context) {
	const info = resolveClassName(oper.prop.values, context);
	if (!info) return;
	const { helper } = context;
	let dynamicIndex = -1;
	let dynamicCount = 0;
	for (let i = 0; i < info.entries.length; i++) if (info.entries[i].condition) {
		dynamicIndex = i;
		dynamicCount++;
	}
	if (dynamicCount <= 1) {
		let before = info.prefix;
		let after = "";
		for (let i = 0; i < info.entries.length; i++) {
			const entry = info.entries[i];
			if (entry.value) {
				if (dynamicCount === 0 || i < dynamicIndex) before = appendClass$1(before, entry.className);
				else after = appendClass$1(after, entry.className);
			}
		}
		after = appendClass$1(after, info.suffix);
		let valueFrag;
		if (dynamicCount === 0) valueFrag = [JSON.stringify(appendClass$1(before, after))];
		else {
			const entry = info.entries[dynamicIndex];
			const whenTrue = appendClass$1(appendClass$1(before, entry.className), after);
			const whenFalse = appendClass$1(appendClass$1(before, entry.altClassName || ""), after);
			const consequent = entry.negate ? whenFalse : whenTrue;
			const alternate = entry.negate ? whenTrue : whenFalse;
			valueFrag = [
				"(",
				genExpression(entry.condition, context),
				`) ? ${JSON.stringify(consequent)} : ${JSON.stringify(alternate)}`
			];
		}
		const call = genCall(helper("setClass"), `n${oper.element}`, valueFrag, oper.isSVG ? "true" : "false", "true");
		return [NEWLINE, call];
	}
	if (oper.isSVG) return;
	let prefix = info.prefix;
	let suffix = info.suffix;
	const activeEntries = [];
	for (const entry of info.entries) {
		if (entry.altClassName !== void 0) return;
		if (entry.value !== false) activeEntries.push(entry);
	}
	while (activeEntries.length && activeEntries[0].value) prefix = appendClass$1(prefix, activeEntries.shift().className);
	let trailing = "";
	while (activeEntries.length && activeEntries[activeEntries.length - 1].value) trailing = appendClass$1(activeEntries.pop().className, trailing);
	suffix = appendClass$1(trailing, suffix);
	if (activeEntries.length > MAX_CLASS_NAME_ENTRIES) return;
	const flags = genClassFlags(activeEntries, context);
	const classFragments = activeEntries.map((entry) => JSON.stringify(` ${entry.className}`));
	return [NEWLINE, genCall([helper("setClassName"), "\"\""], `n${oper.element}`, flags, genMulti(DELIMITERS_ARRAY, ...classFragments), prefix && JSON.stringify(prefix), suffix && JSON.stringify(suffix))];
}
function canToggleToEmptyClass(values) {
	const info = resolveClassName(values);
	return !!info && !info.prefix && !info.suffix && info.entries.every((entry) => !entry.value && entry.altClassName == null);
}
function resolveClassName(values, context) {
	let prefix = "";
	let suffix = "";
	const entries = [];
	let sawDynamic = false;
	let sawSuffix = false;
	for (const rawValue of values) {
		const value = context ? context.getExpressionReplacement(rawValue) : rawValue;
		const staticValue = getLiteralExpressionValue(value, true);
		if (staticValue != null) {
			const normalized = (0, _vue_shared.normalizeClass)(staticValue);
			if (normalized) {
				if (sawSuffix) suffix = appendClass$1(suffix, normalized);
				else if (sawDynamic) {
					sawSuffix = true;
					suffix = appendClass$1(suffix, normalized);
				} else prefix = appendClass$1(prefix, normalized);
			}
			continue;
		}
		const ast = value.ast;
		if (!ast || sawSuffix) return;
		sawDynamic = true;
		if (ast.type === "ObjectExpression") {
			if (!resolveObjectClassName(value, ast, entries, context)) return;
		} else if (ast.type === "ConditionalExpression") {
			if (!resolveConditionalClassName(value, ast, entries, context)) return;
		} else return;
	}
	return entries.length ? {
		prefix,
		suffix,
		entries
	} : void 0;
}
function resolveObjectClassName(source, ast, entries, context) {
	const keys = ast.properties.length > 1 ? /* @__PURE__ */ new Set() : void 0;
	for (const prop of ast.properties) {
		if (prop.type !== "ObjectProperty" || prop.computed) return false;
		const rawClassName = getObjectPropertyName$1(prop);
		if (rawClassName == null) return false;
		if (keys) {
			if ((0, _vue_shared.isIntegerKey)(rawClassName) || keys.has(rawClassName)) return false;
			keys.add(rawClassName);
		}
		const className = (0, _vue_shared.normalizeClass)(rawClassName);
		if (!className) continue;
		const value = getBooleanValue(prop.value);
		entries.push({
			className,
			value,
			condition: value == null && context ? createSubExpression(source, prop.value, context) : void 0
		});
	}
	return true;
}
function resolveConditionalClassName(source, ast, entries, context) {
	const consequent = getStringClassValue(ast.consequent);
	const alternate = getStringClassValue(ast.alternate);
	if (consequent == null || alternate == null || !consequent && !alternate) return false;
	if (consequent && alternate === "") entries.push({
		className: consequent,
		condition: context && createSubExpression(source, ast.test, context)
	});
	else if (alternate && consequent === "") entries.push({
		className: alternate,
		condition: context && createSubExpression(source, ast.test, context),
		negate: true
	});
	else entries.push({
		className: consequent,
		altClassName: alternate,
		condition: context && createSubExpression(source, ast.test, context)
	});
	return true;
}
function genClassFlags(entries, context) {
	const values = [];
	entries.forEach((entry, index) => {
		if (index) values.push(" | ");
		const bit = 1 << index;
		if (entry.value != null) {
			values.push(entry.value ? String(bit) : "0");
			return;
		}
		values.push("((", genExpression(entry.condition, context), ")", entry.negate ? ` ? 0 : ${bit}` : ` ? ${bit} : 0`, ")");
	});
	return values;
}
function appendClass$1(base, value) {
	return base ? value ? `${base} ${value}` : base : value;
}
function getObjectPropertyName$1(prop) {
	const key = prop.key;
	if (key.type === "Identifier") return key.name;
	else if (key.type === "StringLiteral") return key.value;
	else if (key.type === "NumericLiteral") return String(key.value);
}
function getStringClassValue(node) {
	if (node.type === "StringLiteral") return (0, _vue_shared.normalizeClass)(node.value);
	else if (node.type === "TemplateLiteral" && node.expressions.length === 0) return (0, _vue_shared.normalizeClass)(node.quasis[0].value.cooked || "");
	else if (node.type === "NullLiteral" || node.type === "BooleanLiteral" && !node.value) return "";
}
function getBooleanValue(node) {
	if (node.type === "BooleanLiteral") return node.value;
}
function createSubExpression(source, node, context) {
	const start = node.start == null ? 0 : node.start - 1;
	const end = node.end == null ? source.content.length : node.end - 1;
	const content = source.content.slice(start, end);
	const expression = (0, _vue_compiler_dom.createSimpleExpression)(content, false, {
		start: (0, _vue_compiler_dom.advancePositionWithClone)(source.loc.start, source.content, start),
		end: (0, _vue_compiler_dom.advancePositionWithClone)(source.loc.start, source.content, end),
		source: content
	});
	expression.ast = (0, _vue_compiler_dom.isSimpleIdentifier)(content) ? null : (0, _babel_parser.parseExpression)(`(${content})`, getParserOptions(context.options.expressionPlugins));
	return expression;
}
function genDynamicProps(oper, context) {
	const { helper } = context;
	const values = oper.props.map((props) => {
		if (Array.isArray(props)) return genLiteralObjectProps(props, context);
		if (props.kind === 1) return genLiteralObjectProps([props], context);
		const value = genExpression(props.value, context);
		return props.handler ? genCall(helper("toHandlers"), value, "true") : value;
	});
	const call = genCall(helper("setDynamicProps"), `n${oper.element}`, genMulti(DELIMITERS_ARRAY, ...values), genDynamicPropNames$1(oper.props, context), oper.isSVG && "true");
	return [NEWLINE, call];
}
function genSyncSelectValue(oper, context) {
	return [NEWLINE, genCall(context.helper("syncSelectValue"), `n${oper.element}`)];
}
function genDynamicPropNames$1(props, context, componentKeys) {
	const { bindingMetadata } = context.options;
	const names = [];
	let hasStatic = false;
	for (const group of props) {
		if (!Array.isArray(group)) continue;
		for (const prop of group) {
			const { key, values, modifier, handler } = prop;
			if (!key.isStatic || modifier === "." || handler || key.content === "class" || key.content === "style" || componentKeys && (key.content === "key" || isListenerProp(prop))) continue;
			if (values.some((v) => !v.isStatic && !isConstantBinding$1(context.getExpressionReplacement(v), bindingMetadata, (name) => {
				var _context$identifiers$;
				return !!((_context$identifiers$ = context.identifiers[name]) === null || _context$identifiers$ === void 0 ? void 0 : _context$identifiers$.length);
			}))) names.push(getStaticPropKeyName(prop));
			else hasStatic = true;
		}
	}
	if (componentKeys === "fixed" && !hasStatic) return false;
	if (!names.length) return componentKeys === "fixed" ? "0" : false;
	const json = JSON.stringify(names);
	let id = context.dynamicPropNames.get(json);
	if (!id) context.dynamicPropNames.set(json, id = context.kName(context.dynamicPropNames.size));
	return id;
}
function genLiteralObjectProps(props, context) {
	const entries = [];
	const listeners = createHandlerGroups(entries);
	for (const prop of props) if (isListenerProp(prop)) listeners.add(getStaticPropKeyName(prop, true), genPropKey(prop, context, true), prop.handler ? genEventHandler(context, prop.values[0], prop.handlerModifiers, { hoisted: prop }) : genPropValue(prop.values, context));
	else entries.push([
		genPropKey(prop, context),
		`: `,
		genPropValue(prop.values, context)
	]);
	listeners.fill();
	return genMulti(DELIMITERS_OBJECT, ...entries);
}
function isListenerProp(prop) {
	return prop.handler || !prop.modifier && !prop.model && prop.key.isStatic && (0, _vue_shared.isOn)(prop.key.content);
}
function createHandlerGroups(entries, prefixOrDelimiters = DELIMITERS_ARRAY, delimiters = DELIMITERS_ARRAY) {
	const prefix = typeof prefixOrDelimiters === "string" ? prefixOrDelimiters : "";
	if (typeof prefixOrDelimiters !== "string") delimiters = prefixOrDelimiters;
	const groups = /* @__PURE__ */ new Map();
	return {
		add(name, keyFrag, handler) {
			let group = groups.get(name);
			if (!group) {
				groups.set(name, group = {
					keyFrag,
					handlers: [],
					index: entries.length
				});
				entries.push([]);
			}
			group.handlers.push(handler);
		},
		fill() {
			for (const { keyFrag, handlers, index } of groups.values()) entries[index] = [
				keyFrag,
				": ",
				prefix,
				handlers.length > 1 ? genMulti(delimiters, ...handlers) : handlers[0]
			];
		}
	};
}
function getStaticPropKeyName({ key, modifier, handler, handlerModifiers }, preserveCase = false) {
	return (handler ? preserveCase && /[A-Z]/.test(key.content) ? `on:${key.content}` : (0, _vue_shared.toHandlerKey)((0, _vue_shared.camelize)(key.content)) : (modifier || "") + key.content) + getHandlerModifierPostfix(handlerModifiers);
}
function getHandlerModifierPostfix(handlerModifiers) {
	return handlerModifiers && handlerModifiers.options ? handlerModifiers.options.map(_vue_shared.capitalize).join("") : "";
}
function genPropKey(prop, context, preserveCase = false) {
	const { key: node, modifier, runtimeCamelize, handler, handlerModifiers, model } = prop;
	const { helper } = context;
	const handlerModifierPostfix = getHandlerModifierPostfix(handlerModifiers);
	if (node.isStatic) {
		const keyName = getStaticPropKeyName(prop, preserveCase);
		return [[
			(0, _vue_compiler_dom.isSimpleIdentifier)(keyName) ? keyName : JSON.stringify(keyName),
			-2,
			node.loc
		]];
	}
	let key = genExpression(node, context);
	if (runtimeCamelize) {
		key.push(" || \"\"");
		key = genCall(helper("camelize"), key);
	} else if (modifier) key = [
		"(",
		key,
		" || \"\"",
		")"
	];
	else if (!handler && !model) key = node.ast === null ? [key, " || \"\""] : [
		"(",
		key,
		") || \"\""
	];
	if (handler) key = genCall(helper("toHandlerKey"), key);
	return [
		"[",
		modifier && `${JSON.stringify(modifier)} + `,
		key,
		handlerModifierPostfix ? ` + ${JSON.stringify(handlerModifierPostfix)}` : void 0,
		"]"
	];
}
function genPropValue(values, context) {
	if (values.length === 1) return genExpression(values[0], context);
	return genMulti(DELIMITERS_ARRAY, ...values.map((expr) => genExpression(expr, context)));
}
function getRuntimeHelper(tag, isSVG, key, modifier) {
	const tagName = tag.toUpperCase();
	if (modifier) {
		if (modifier === ".") return getSpecialHelper(key, tagName, isSVG) || helpers.setDOMProp;
		else return isSVG ? (0, _vue_shared.extend)({ isSVG: true }, helpers.setAttr) : helpers.setAttr;
	}
	const helper = getSpecialHelper(key, tagName, isSVG);
	if (helper) return helper;
	if (/aria[A-Z]/.test(key)) return helpers.setDOMProp;
	if (isSVG) return (0, _vue_shared.extend)({ isSVG: true }, helpers.setAttr);
	if ((0, _vue_shared.shouldSetAsAttr)(tagName, key) || key.includes("-")) return helpers.setAttr;
	return helpers.setProp;
}
function getSpecialHelper(keyName, tagName, isSVG) {
	if (keyName === "value" && (0, _vue_shared.canSetValueDirectly)(tagName)) return helpers.setValue;
	else if (keyName === "class") return (0, _vue_shared.extend)({ isSVG }, helpers.setClass);
	else if (keyName === "style") return helpers.setStyle;
	else if (keyName === "innerHTML") return helpers.setHtml;
	else if (keyName === "textContent") return helpers.setElementText;
}
// packages/compiler-vapor/src/generators/modifier.ts
function genDirectiveModifiers(modifiers) {
	return modifiers.map((value) => `${(0, _vue_compiler_dom.isSimpleIdentifier)(value) ? value : JSON.stringify(value)}: true`).join(", ");
}
// packages/compiler-vapor/src/generators/vModel.ts
const helperMap = {
	text: "applyTextModel",
	radio: "applyRadioModel",
	checkbox: "applyCheckboxModel",
	select: "applySelectModel",
	dynamic: "applyDynamicModel"
};
function genVModel(oper, context) {
	const { modelType, element, dir: { exp, modifiers } } = oper;
	return genCall(context.helper(helperMap[modelType]), `n${element}`, [
		`() => (`,
		genExpression(exp, context),
		`)`
	], genModelHandler(exp, context), modifiers.length ? `{ ${genDirectiveModifiers(modifiers.map((e) => e.content))} }` : void 0);
}
function genModelHandler(exp, context) {
	const value = context.options.inline && context.bindingNames.has("_value") ? context.getUniqueLocalName("_value") : "_value";
	return [
		`${context.options.isTS ? `(${value}: any)` : value} => (`,
		context.withLoopRefCache(void 0, () => genExpression(exp, context, value)),
		")"
	];
}
// packages/compiler-vapor/src/generators/component.ts
function genStaticModifierPropKey(name) {
	const key = (0, _vue_shared.getModifierPropName)(name);
	return [(0, _vue_compiler_dom.isSimpleIdentifier)(key) ? key : JSON.stringify(key)];
}
function genCreateComponent(operation, context, loc) {
	const { helper } = context;
	const singleUseAssetComponentNames = context.singleUseAssetComponentNames;
	const useAssetComponentHelper = operation.asset && !operation.dynamic && context.block === context.ir.block && !!singleUseAssetComponentNames && singleUseAssetComponentNames.has(operation.tag);
	const maybeSelfReference = useAssetComponentHelper && operation.tag.endsWith("__self");
	const { root, props, slots, once } = operation;
	let isBuiltIn = false;
	const tag = genTag();
	const isRuntimeDynamicComponent = !!(operation.dynamic && !operation.dynamic.isStatic);
	const hasDynamicKeys = props.length > 1 || props.length === 1 && !(0, _vue_shared.isArray)(props[0]);
	const nsArg = !isRuntimeDynamicComponent && (operation.useCreateElement || operation.asset || !!operation.dynamic) && operation.ns ? String(operation.ns) : false;
	const slotDeclarations = [];
	const rawSlots = genRawSlots(slots, context, slotDeclarations, !isBuiltIn);
	const constDecls = [];
	let rawProps = genComponentProps(operation, context, constDecls, hasDynamicKeys);
	if (operation.wrapperNs && rawProps) {
		const [ns, wrapperTag] = operation.wrapperNs;
		rawProps = genCall(helper("setTagNs"), rawProps, String(ns), wrapperTag !== void 0 && JSON.stringify(wrapperTag));
	}
	const flagsArg = genComponentFlags(operation, hasDynamicKeys, isRuntimeDynamicComponent);
	return [
		NEWLINE,
		constDecls,
		slotDeclarations.length ? genMulti([
			"let ",
			NEWLINE,
			", "
		], ...slotDeclarations) : [],
		genDeclaration(operation.id, loc, isRuntimeDynamicComponent ? helper("createDynamicComponent") : operation.useCreateElement ? helper(operation.customElement ? "createCustomElement" : "createPlainElement") : useAssetComponentHelper ? helper("createAssetComponent") : operation.asset ? helper("createComponentWithFallback") : helper("createComponent"), tag, rawProps, rawSlots, flagsArg, isRuntimeDynamicComponent ? operation.key && [
			"() => (",
			genExpression(operation.key, context),
			")"
		] : once && "true", useAssetComponentHelper ? maybeSelfReference && "true" : nsArg, useAssetComponentHelper && nsArg)
	];
	function genTag() {
		if (operation.useCreateElement) return JSON.stringify(operation.tag);
		else if (operation.dynamic) {
			if (operation.dynamic.isStatic) return genCall(helper("resolveOwnerComponent"), genExpression(operation.dynamic, context));
			else return [
				"() => (",
				genExpression(operation.dynamic, context),
				")"
			];
		} else if (useAssetComponentHelper) {
			const name = maybeSelfReference ? operation.tag.slice(0, -6) : operation.tag;
			return JSON.stringify(name);
		} else if (operation.asset) return (0, _vue_compiler_dom.toValidAssetId)(operation.tag, "component");
		else {
			const { tag } = operation;
			const builtInTag = isBuiltInComponent(tag);
			if (builtInTag) {
				isBuiltIn = true;
				if (!context.inSlotBlock || operation.parent != null) {
					if (builtInTag === "VaporTransition" && isDefaultTransition(root, props)) return helper("VaporDefaultTransition");
					if (builtInTag === "VaporTransitionGroup" && isStaticTransitionGroup(root, props, slots)) return helper("VaporStaticTransitionGroup");
					if (builtInTag === "VaporKeepAlive" && isSimpleKeepAlive(root, props)) return helper("VaporSimpleKeepAlive");
					if (builtInTag === "VaporTeleport" && isStaticTeleport(root, props, context)) return helper("VaporStaticTeleport");
				}
				return helper(builtInTag);
			}
			const dotIndex = tag.indexOf(".");
			if (dotIndex > 0) {
				const ns = tag.slice(0, dotIndex);
				const { identifiers } = context;
				const scoped = identifiers[ns];
				identifiers[ns] = [];
				const nsExp = genExpression((0, _vue_shared.extend)((0, _vue_compiler_dom.createSimpleExpression)(ns, false), { ast: null }), context);
				identifiers[ns] = scoped;
				return [nsExp, tag.slice(dotIndex)];
			}
			return genExpression((0, _vue_shared.extend)((0, _vue_compiler_dom.createSimpleExpression)(tag, false), { ast: null }), context);
		}
	}
}
function isDefaultTransition(root, props) {
	if (root) return false;
	for (let i = 0; i < props.length; i++) {
		const p = props[i];
		if (!(0, _vue_shared.isArray)(p)) return false;
		for (let j = 0; j < p.length; j++) {
			const prop = p[j];
			if (!prop.handler && prop.key.content === "mode" && (prop.values.length !== 1 || !prop.values[0].isStatic || prop.values[0].content !== "" && prop.values[0].content !== "default")) return false;
		}
	}
	return true;
}
function isSimpleKeepAlive(root, props) {
	if (root) return false;
	for (let i = 0; i < props.length; i++) {
		const p = props[i];
		if (!(0, _vue_shared.isArray)(p)) return false;
		for (let j = 0; j < p.length; j++) {
			const prop = p[j];
			if (!prop.handler && (prop.key.content === "include" || prop.key.content === "exclude")) return false;
		}
	}
	return true;
}
function isStaticTeleport(root, props, context) {
	if (root || props.length > 1) return false;
	const p = props[0];
	if (!p) return true;
	if (!(0, _vue_shared.isArray)(p)) return false;
	for (let i = 0; i < p.length; i++) {
		const prop = p[i];
		if (isListenerProp(prop) || !isDirectStaticLiteralProp(prop, context) || prop.key.content === "disabled" || prop.key.content === "defer") return false;
	}
	return true;
}
function isStaticTransitionGroup(root, props, slots) {
	if (root) return false;
	for (let i = 0; i < slots.length; i++) if (slots[i].slotType !== 0) return false;
	for (let i = 0; i < props.length; i++) {
		const p = props[i];
		if (!(0, _vue_shared.isArray)(p)) return false;
		for (let j = 0; j < p.length; j++) {
			const prop = p[j];
			if (prop.key.content === "tag" && (prop.values.length !== 1 || !prop.values[0].isStatic)) return false;
		}
	}
	return true;
}
function genDynamicComponentFlags(root, once, slotRoot, nsOrExtra, ns) {
	let flags = 0;
	const names = [];
	const extraFlags = Array.isArray(nsOrExtra) ? nsOrExtra : void 0;
	const namespace = Array.isArray(nsOrExtra) ? ns : nsOrExtra;
	if (root === true) {
		flags |= 1;
		names.push("SINGLE_ROOT");
	} else if (root === 3) {
		flags |= 64;
		names.push("SINGLE_ROOT_WITH_COMMENTS");
	} else if (root) {
		flags |= 32;
		names.push("SLOT_SINGLE_ROOT");
	}
	if (once) {
		flags |= 2;
		names.push("ONCE");
	}
	if (slotRoot) {
		flags |= 4;
		names.push("SLOT_ROOT");
	}
	if (extraFlags) for (const [flag, name] of extraFlags) {
		flags |= flag;
		names.push(name);
	}
	if (namespace === 1) {
		flags |= 8;
		names.push("NS_SVG");
	} else if (namespace === 2) {
		flags |= 16;
		names.push("NS_MATHML");
	}
	return flags ? genFlags(flags, names) : false;
}
function genComponentFlags({ root, once, slotRoot, ns }, hasDynamicKeys, isDynamic) {
	const rootFlags = root === true ? 1 : root || 0;
	let flags = 0;
	const names = [];
	const add = (flag, name) => {
		flags |= flag;
		names.push(name);
	};
	if (rootFlags & 1) add(1, "SINGLE_ROOT");
	if (rootFlags & 2) add(2, "WITH_COMMENTS");
	if (rootFlags & 4) add(4, "SLOT_SINGLE_ROOT");
	if (hasDynamicKeys) add(8, "DYNAMIC_PROPS");
	if (isDynamic) {
		if (once) add(16, "ONCE");
		if (slotRoot) add(32, "SLOT_ROOT");
		if (ns === 1) add(64, "NS_SVG");
		else if (ns === 2) add(128, "NS_MATHML");
	}
	return flags ? genFlags(flags, names) : false;
}
function isStaticListener(prop, context) {
	return prop.values.every((value) => {
		var _context$identifiers$;
		if (prop.handler ? !(0, _vue_compiler_dom.isMemberExpression)(value, context.options) : isDirectConstantValue(value, context)) return true;
		return value.ast === null && !((_context$identifiers$ = context.identifiers[value.content]) === null || _context$identifiers$ === void 0 ? void 0 : _context$identifiers$.length) && context.options.bindingMetadata[value.content] === "setup-const";
	});
}
function isNonPrimitiveStaticLiteralProp(prop, context) {
	if (!isDirectStaticLiteralProp(prop, context)) return false;
	const ast = context.getExpressionReplacement(prop.values[0]).ast;
	return !!ast && (ast.type === "ObjectExpression" || ast.type === "ArrayExpression");
}
function genComponentProps(operation, context, constDecls, hasDynamicKeys) {
	const { props } = operation;
	if (!props.length) return;
	const mayFallbackToPlainElement = !operation.customElement && (operation.useCreateElement || !!operation.dynamic || operation.asset && !operation.tag.includes("-") && operation.tag === operation.tag.toLowerCase());
	if (!hasDynamicKeys) {
		const staticProps = props[0];
		if (!staticProps.length) return;
		if (isStaticProps(staticProps, context)) return genComponentObjectProps(staticProps, context, constDecls, false);
		return attachFactoryMeta(genPropsFactory(props, context, true, () => genComponentObjectProps(staticProps, context, constDecls, true)), staticProps, mayFallbackToPlainElement ? genDynamicPropNames$1(props, context, "fixed") : void 0, context);
	}
	const { helper } = context;
	const first = props[0];
	const single = props.length === 1 && !(0, _vue_shared.isArray)(first) && first.kind === 0 ? first : void 0;
	const fn = genPropsFactory(props, context, !!single && !single.handler, () => {
		const mergeArgs = [];
		for (const p of props) {
			if ((0, _vue_shared.isArray)(p)) {
				if (p.length) mergeArgs.push(genComponentObjectProps(p, context, constDecls, true));
				continue;
			}
			if (p.kind === 1) {
				if (p.model) {
					const entries = [genProp(p, context)];
					entries.push([
						"[\"onUpdate:\" + ",
						genExpression(p.key, context),
						"]: ",
						genModelHandler(p.values[0], context)
					]);
					const { modelModifiers } = p;
					if (modelModifiers && modelModifiers.length) {
						const modName = context.getUniqueLocalName("_m");
						constDecls.push(`const ${modName} = { ${genDirectiveModifiers(modelModifiers)} }`, NEWLINE);
						entries.push([
							"[",
							genExpression(p.key, context),
							` + "Modifiers"]: ${modName}`
						]);
					}
					mergeArgs.push(genMulti(DELIMITERS_OBJECT_NEWLINE, ...entries));
				} else mergeArgs.push(genMulti(DELIMITERS_OBJECT, genProp(p, context)));
			} else {
				const expr = genExpression(p.value, context);
				mergeArgs.push(p.handler ? genCall(helper("toHandlers"), expr) : expr);
			}
		}
		return single ? mergeArgs[0] : genCall(helper("mergeProps"), ...mergeArgs);
	});
	const hydrationKeys = mayFallbackToPlainElement ? genDynamicPropNames$1(props, context, "dynamic") : void 0;
	return attachFactoryMeta(fn, (0, _vue_shared.isArray)(first) ? first : void 0, hydrationKeys, context);
}
function genPropsFactory(props, context, parens, genBody) {
	const cache = context.loopRefs.size ? collectLoopRefCache(collectFactoryExpressions(props, context), context) : void 0;
	if (!cache) return parens ? [
		"() => (",
		genBody(),
		")"
	] : ["() => ", genBody()];
	const decls = [];
	for (const [refVar, localName] of cache) decls.push(`const ${localName} = ${refVar}.value`, NEWLINE);
	const body = context.withLoopRefCache(cache, genBody);
	return [
		"() => {",
		INDENT_START,
		NEWLINE,
		...decls,
		"return ",
		body,
		INDENT_END,
		NEWLINE,
		"}"
	];
}
function collectFactoryExpressions(props, context) {
	const expressions = [];
	for (const p of props) {
		if (!(0, _vue_shared.isArray)(p) && p.kind === 0) {
			expressions.push(p.value);
			continue;
		}
		for (const prop of (0, _vue_shared.isArray)(p) ? p : [p]) {
			expressions.push(prop.key);
			if (prop.model) expressions.push(prop.key);
			if (prop.handler) {
				if ((0, _vue_compiler_dom.isMemberExpression)(prop.values[0], context.options)) expressions.push(prop.values[0]);
			} else if (isListenerProp(prop) || !isNonPrimitiveStaticLiteralProp(prop, context)) expressions.push(...prop.values);
		}
	}
	return expressions;
}
function attachFactoryMeta(fn, staticProps, hydrationKeys, context) {
	const meta = [];
	if (staticProps) {
		for (const prop of staticProps) if (prop.key.isStatic && prop.key.content === "key" && !prop.handler && (prop.values[0].isStatic || isStaticExpression(context.getExpressionReplacement(prop.values[0]), context.options.bindingMetadata, (name) => {
			var _context$identifiers$2;
			return !!((_context$identifiers$2 = context.identifiers[name]) === null || _context$identifiers$2 === void 0 ? void 0 : _context$identifiers$2.length);
		}))) {
			meta.push(["key: ", genPropValue(prop.values, context)]);
			break;
		}
	}
	if (hydrationKeys) meta.push([`_d: ${hydrationKeys}`]);
	if (!meta.length) return fn;
	return genCall(context.helper("extend"), fn, genMulti(DELIMITERS_OBJECT, ...meta));
}
function genComponentObjectProps(props, context, constDecls, inFactory) {
	const args = [];
	const handlerGroups = createHandlerGroups(args, DELIMITERS_ARRAY_NEWLINE);
	for (const prop of props) {
		if (isListenerProp(prop)) {
			const keyName = getStaticPropKeyName(prop);
			const keyFrag = genPropKey(prop, context);
			let handler = prop.handler ? genEventHandler(context, prop.values[0], prop.handlerModifiers, { asComponentProp: true }) : [
				"(",
				genPropValue(prop.values, context),
				")"
			];
			const modifiers = prop.handlerModifiers;
			if (prop.handler && (!(0, _vue_compiler_dom.isMemberExpression)(prop.values[0], context.options) || inFactory && modifiers && (modifiers.keys.length || modifiers.nonKeys.length) && isStaticListener(prop, context))) {
				const name = getUniqueHandlerName(context, `_on_${prop.key.content}`);
				constDecls.push(`const ${name} = `, handler, NEWLINE);
				handler = [name];
			}
			handlerGroups.add(keyName, keyFrag, handler);
			continue;
		}
		if (inFactory && isNonPrimitiveStaticLiteralProp(prop, context)) {
			const val = context.withLoopRefCache(void 0, () => genNormalizedPropValue(prop, context));
			const constName = context.getUniqueLocalName("_p");
			constDecls.push(`const ${constName} = `, val, NEWLINE);
			args.push([genPropKey(prop, context), `: ${constName}`]);
		} else args.push(genProp(prop, context));
		if (prop.model) {
			const name = (0, _vue_shared.camelize)(prop.key.content);
			const keyName = `onUpdate:${name}`;
			const keyFrag = [JSON.stringify(keyName)];
			const handlerName = getUniqueHandlerName(context, `_on_update_${name}`);
			constDecls.push(`const ${handlerName} = `, genModelHandler(prop.values[0], context), NEWLINE);
			handlerGroups.add(keyName, keyFrag, [handlerName]);
			const { modelModifiers } = prop;
			if (modelModifiers && modelModifiers.length) {
				const modName = context.getUniqueLocalName("_m");
				constDecls.push(`const ${modName} = { ${genDirectiveModifiers(modelModifiers)} }`, NEWLINE);
				args.push([genStaticModifierPropKey(prop.key.content), `: ${modName}`]);
			}
		}
	}
	handlerGroups.fill();
	return genMulti(args.length > 1 ? DELIMITERS_OBJECT_NEWLINE : DELIMITERS_OBJECT, ...args);
}
function genNormalizedPropValue(prop, context) {
	let values = genPropValue(prop.values, context);
	if (prop.normalize) values = genCall(context.helper(prop.normalize === "class" ? "normalizeClass" : "normalizeStyle"), values);
	if (prop.toDisplayString) values = genCall(context.helper("toDisplayString"), values);
	return values;
}
function genProp(prop, context) {
	return [
		genPropKey(prop, context),
		": ",
		prop.handler ? genEventHandler(context, prop.values[0], prop.handlerModifiers, { asComponentProp: true }) : genNormalizedPropValue(prop, context)
	];
}
function isStaticProps(props, context) {
	return props.every((prop) => isListenerProp(prop) ? isStaticListener(prop, context) : isDirectStaticLiteralProp(prop, context));
}
function isDirectStaticLiteralProp(prop, context) {
	return prop.key.isStatic && prop.values.length === 1 && !prop.handler && !prop.model && isDirectConstantValue(prop.values[0], context);
}
function isDirectConstantValue(value, context) {
	value = context.getExpressionReplacement(value);
	if (value.isStatic) return true;
	const ast = value.ast;
	if (ast === null) {
		var _context$identifiers$3;
		return value.content === "undefined" || !((_context$identifiers$3 = context.identifiers[value.content]) === null || _context$identifiers$3 === void 0 ? void 0 : _context$identifiers$3.length) && isStaticExpression(value, context.options.bindingMetadata);
	}
	if (!ast) return false;
	return isDirectConstantAst(ast);
}
function isDirectConstantAst(node) {
	switch (node.type) {
		case "ArrayExpression": return node.elements.every((element) => element === null || element.type !== "SpreadElement" && isDirectConstantAst(element));
		case "ObjectExpression": return node.properties.every((prop) => prop.type === "ObjectProperty" && !prop.computed && isDirectConstantAst(prop.value));
	}
	return isDirectTemplateConstantAst(node);
}
function isDirectTemplateConstantAst(node) {
	switch (node.type) {
		case "StringLiteral":
		case "NumericLiteral":
		case "BooleanLiteral":
		case "NullLiteral":
		case "BigIntLiteral": return true;
		case "Identifier": return node.name === "undefined";
		case "UnaryExpression": return (node.operator === "-" || node.operator === "+" || node.operator === "!" || node.operator === "void") && isDirectTemplateConstantAst(node.argument);
		case "TemplateLiteral": return node.expressions.every((expression) => isDirectTemplateConstantAst(expression));
	}
	return false;
}
function genRawSlots(slots, context, slotDeclarations, emitNonStableFlag = true) {
	if (!slots.length) return;
	slots = [...slots.filter((slot) => !isConditionalOrLoopSlot(slot)), ...slots.filter(isConditionalOrLoopSlot)];
	const staticSlots = slots[0];
	if (staticSlots.slotType === 0) {
		const defaultSlot = getSingleDefaultSlot(staticSlots);
		if (defaultSlot && slots.length === 1) return genSlotBlockWithProps(defaultSlot, context, emitNonStableFlag);
		return genStaticSlots(staticSlots, context, slotDeclarations, slots.length > 1 ? slots.slice(1) : void 0, /* @__PURE__ */ new Set(), emitNonStableFlag);
	} else return genStaticSlots({
		slotType: 0,
		slots: {}
	}, context, slotDeclarations, slots, false, emitNonStableFlag);
}
function isConditionalOrLoopSlot(slot) {
	return slot.slotType === 3 || slot.slotType === 2;
}
function getSingleDefaultSlot({ slots }) {
	const names = Object.keys(slots);
	return names.length === 1 && names[0] === "default" ? slots.default : void 0;
}
function genStaticSlots({ slots }, context, slotDeclarations, dynamicSlots, usedSlotTemplates = false, emitNonStableFlag = true) {
	const args = Object.keys(slots).map((name) => [`${JSON.stringify(name)}: `, genSlotBlockWithProps(slots[name], context, emitNonStableFlag, usedSlotTemplates)]);
	if (dynamicSlots) {
		const slotsFrag = genDynamicSlots(dynamicSlots, context, slotDeclarations);
		args.push([`$: `, dynamicSlots.every((slot) => slot.slotType !== 2) ? genCall(context.helper("createDynamicSlots"), slotsFrag) : slotsFrag]);
	}
	return genMulti(DELIMITERS_OBJECT_NEWLINE, ...args);
}
function genDynamicSlots(slots, context, slotDeclarations) {
	return genMulti(DELIMITERS_ARRAY_NEWLINE, ...slots.map((slot) => slot.slotType === 0 ? genStaticSlots(slot, context, slotDeclarations) : slot.slotType === 4 ? slot.slots.content : genDynamicSlot(slot, context, slotDeclarations, slot.slotType !== 2)));
}
function genDynamicSlot(slot, context, slotDeclarations, withFunction = false) {
	let frag;
	switch (slot.slotType) {
		case 1:
			frag = genBasicDynamicSlot(slot, context, slotDeclarations);
			break;
		case 2:
			frag = genLoopSlot(slot, context);
			break;
		case 3: frag = genConditionalSlot(slot, context, slotDeclarations);
	}
	if (!withFunction) return frag;
	return [
		"() => (",
		frag,
		")"
	];
}
function genBasicDynamicSlot(slot, context, slotDeclarations) {
	const { name, fn } = slot;
	const slotName = context.getUniqueLocalName("s");
	slotDeclarations.push(slotName);
	return genMulti(DELIMITERS_OBJECT_NEWLINE, ["name: ", genExpression(name, context)], [
		`fn: ${slotName} || (${slotName} = `,
		genSlotBlockWithProps(fn, context, false, false),
		")"
	]);
}
function genLoopSlot(slot, context) {
	const { name, fn, loop, keyProp } = slot;
	const { value, key, index, source } = loop;
	const { params, idMap, getRawIdMap, exitScope } = genLoopAliases(value, key, index, context);
	const renderSlot = [
		genMulti([
			"(",
			")",
			", "
		], ...params),
		" => ",
		context.withId(() => genSlotBlockWithProps(fn, context, false, false), idMap)
	];
	exitScope();
	const rawIdMap = getRawIdMap();
	const rawParams = context.withId(() => genAliasParams(value, key, index, context), rawIdMap);
	const getName = [
		rawParams,
		" => (",
		context.withId(() => genExpression(name, context), rawIdMap),
		")"
	];
	const getKey = keyProp && [
		rawParams,
		" => (",
		context.withId(() => genExpression(keyProp, context), rawIdMap),
		")"
	];
	return [genCall(context.helper("createForSlots"), [
		"() => (",
		genExpression(source, context),
		")"
	], renderSlot, getName, getKey)];
}
function genConditionalSlot(slot, context, slotDeclarations) {
	const { condition, positive, negative } = slot;
	return [
		genExpression(condition, context),
		INDENT_START,
		NEWLINE,
		"? ",
		genDynamicSlot(positive, context, slotDeclarations),
		NEWLINE,
		": ",
		negative ? genDynamicSlot(negative, context, slotDeclarations) : ["void 0"],
		INDENT_END
	];
}
function genSlotBlockWithProps(oper, context, emitNonStableFlag = true, usedSlotTemplates) {
	let propsName;
	let exitScope;
	let depth;
	const { props } = oper;
	const idToPathMap = props ? parseValueDestructure(props, context) : /* @__PURE__ */ new Map();
	if (props) {
		if (props.ast) {
			[depth, exitScope] = context.enterScope();
			propsName = `_slotProps${depth}`;
		} else propsName = props.content;
	}
	const idMap = idToPathMap.size ? buildDestructureIdMap(idToPathMap, propsName || "", context.options.expressionPlugins) : {};
	if (propsName) idMap[propsName] = null;
	const exitSlotBlock = context.enterSlotBlock();
	const hasStableRoot = markSlotRootOperations(oper, context);
	const needsNonStableMark = emitNonStableFlag && !hasStableRoot;
	let blockFn = context.withId(() => genBlock(oper, context, propsName ? [propsName] : [], needsNonStableMark ? false : usedSlotTemplates), idMap);
	if (needsNonStableMark) blockFn = genCall(context.helper("markNonStableSlot"), blockFn);
	exitSlotBlock();
	exitScope && exitScope();
	return blockFn;
}
function needsVaporCtx(block) {
	return hasComponentOrSlotInBlock(block);
}
function hasComponentOrSlotInBlock(block) {
	if (hasComponentOrSlotInOperations(block.operation)) return true;
	return hasComponentOrSlotInDynamic(block.dynamic);
}
function hasComponentOrSlotInDynamic(dynamic) {
	if (dynamic.operation) {
		const type = dynamic.operation.type;
		if (type === 12 || type === 13) return true;
		if (type === 15) {
			if (hasComponentOrSlotInIf(dynamic.operation)) return true;
		}
		if (type === 16) {
			if (hasComponentOrSlotInBlock(dynamic.operation.render)) return true;
		}
	}
	for (const child of dynamic.children) if (hasComponentOrSlotInDynamic(child)) return true;
	return false;
}
function hasComponentOrSlotInOperations(operations) {
	for (const op of operations) switch (op.type) {
		case 12:
		case 13: return true;
		case 15:
			if (hasComponentOrSlotInIf(op)) return true;
			break;
		case 16: if (hasComponentOrSlotInBlock(op.render)) return true;
	}
	return false;
}
function hasComponentOrSlotInIf(node) {
	if (hasComponentOrSlotInBlock(node.positive)) return true;
	if (node.negative) {
		if ("positive" in node.negative) return hasComponentOrSlotInIf(node.negative);
		else return hasComponentOrSlotInBlock(node.negative);
	}
	return false;
}
// packages/compiler-vapor/src/generators/text.ts
function genSetText(oper, context, once = false) {
	const { helper } = context;
	const { element, values, generated } = oper;
	const texts = combineValues(values, context);
	return [NEWLINE, genCall(helper(once ? "setTextOnce" : "setText"), `${generated ? "x" : "n"}${element}`, texts)];
}
function combineValues(values, context) {
	return values.flatMap((value, i) => {
		let exp = genExpression(value, context);
		if (getLiteralExpressionValue(value, true) == null) exp = genCall(context.helper("toDisplayString"), exp);
		if (i > 0) exp.unshift(" + ");
		return exp;
	});
}
function genGetTextChild(oper, context) {
	return [NEWLINE, `const x${oper.parent} = ${context.helper("txt")}(n${oper.parent})`];
}
// packages/compiler-vapor/src/generators/for.ts
function genFor(oper, context, loc) {
	const { helper } = context;
	const { source, value, key, index, render, keyProp, id, component, sharedScope, onlyChild, slotRoot, wrappedRows } = oper;
	const isAlias = (exp) => exp.ast === null && (exp.content === (value === null || value === void 0 ? void 0 : value.content) || exp.content === (key === null || key === void 0 ? void 0 : key.content));
	const literalList = (!keyProp || keyProp.isStatic || isAlias(keyProp)) && isLiteralList(source, context);
	const sourceExpr = [
		"() => (",
		genExpression(source, context),
		")"
	];
	const { params, idMap, getRawIdMap, exitScope } = genLoopAliases(value, key, index, context);
	const { selectorPatterns, keyOnlyBindingPatterns } = matchPatterns(render, keyProp, idMap, context);
	const selectorDeclarations = [];
	const selectorName = (i) => selectorPatterns.length > 1 ? `_selector${id}_${i}` : `_selector${id}`;
	for (let i = 0; i < selectorPatterns.length; i++) {
		const { selector } = selectorPatterns[i];
		selectorDeclarations.push(`const ${selectorName(i)} = `, genCall(helper("createSelector"), [`() => `, genExpression(selector, context)]), NEWLINE);
	}
	const blockFn = context.withId(() => {
		const frag = [];
		frag.push("(", params.join(", "), ") => {", INDENT_START);
		if (selectorPatterns.length || keyOnlyBindingPatterns.length) frag.push(genBlockContent(render, context, (effect) => {
			const i = selectorPatterns.findIndex((p) => p.effect === effect);
			if (i > -1) {
				const patternFrag = [
					NEWLINE,
					`${selectorName(i)}(`,
					genExpression(keyProp, context),
					`, () => {`,
					INDENT_START
				];
				for (const oper of effect.operations) patternFrag.push(genOperation(oper, context));
				patternFrag.push(INDENT_END, NEWLINE, `})`);
				return patternFrag;
			}
			if (keyOnlyBindingPatterns.includes(effect)) return effect.operations.map((oper) => oper.type === 6 ? genSetText(oper, context, true) : genOperation(oper, context));
		}));
		else {
			const block = literalList && render.effect.length && render.effect.every(canRenderOnce) ? {
				...render,
				effect: render.effect.map((e) => ({
					...e,
					once: true
				}))
			} : render;
			const keyOnlyComp = !slotRoot && !oper.once && !literalList && keyProp && !keyProp.isStatic && findKeyOnlyComponent(block, keyProp, context);
			if (keyOnlyComp) {
				keyOnlyComp.once = true;
				try {
					frag.push(genBlockContent(block, context));
				} finally {
					keyOnlyComp.once = false;
				}
			} else frag.push(genBlockContent(block, context));
		}
		frag.push(INDENT_END, NEWLINE, "}");
		return frag;
	}, idMap);
	exitScope();
	const flags = genForFlags(onlyChild, component, isFragmentBlock(render), !component && isSingleNodeBlock(render), oper.once || literalList, slotRoot, wrappedRows, sharedScope);
	const onResetCalls = [];
	for (let i = 0; i < selectorPatterns.length; i++) onResetCalls.push(NEWLINE, `n${id}.onReset(${selectorName(i)}.reset)`);
	return [
		NEWLINE,
		selectorDeclarations,
		genDeclaration(id, loc, [helper("createFor"), "undefined"], sourceExpr, blockFn, genCallback(keyProp), flags),
		onResetCalls
	];
	function canRenderOnce({ once, expressions, operations }) {
		if (once) return true;
		return expressions.length > 0 && expressions.every(isAlias) && operations.every((op) => op.type === 6 || op.type === 3 && !isListenerProp(op.prop));
	}
	function genCallback(expr) {
		if (!expr) return false;
		return context.withId(() => [
			genAliasParams(value, key, index, context),
			" => (",
			genExpression(expr, context),
			")"
		], getRawIdMap());
	}
}
function genLoopAliases(value, key, index, context) {
	const plugins = context.options.expressionPlugins;
	const idToPathMap = parseValueDestructure(value, context);
	const keyToPathMap = parseValueDestructure(key, context);
	const indexToPathMap = parseValueDestructure(index, context);
	const [depth, exitScopeId] = context.enterScope();
	const registerLoopRef = (refVar, expr, fallback) => context.loopRefs.set(refVar, expr && expr.ast === null ? `_${expr.content}` : fallback);
	const itemVar = `_for_item${depth}`;
	registerLoopRef(itemVar, value, "_item");
	const idMap = buildDestructureIdMap(idToPathMap, `${itemVar}.value`, plugins);
	idMap[itemVar] = null;
	const params = [itemVar];
	if (key) {
		const keyVar = `_for_key${depth}`;
		registerLoopRef(keyVar, key, "_key");
		params.push(keyVar);
		Object.assign(idMap, buildDestructureIdMap(keyToPathMap, `${keyVar}.value`, plugins));
		idMap[keyVar] = null;
	} else if (index) params.push("_");
	if (index) {
		const indexVar = `_for_index${depth}`;
		registerLoopRef(indexVar, index, "_index");
		params.push(indexVar);
		Object.assign(idMap, buildDestructureIdMap(indexToPathMap, `${indexVar}.value`, plugins));
		idMap[indexVar] = null;
	}
	const exitScope = () => {
		for (const param of params) context.loopRefs.delete(param);
		exitScopeId();
	};
	const getRawIdMap = () => {
		const rawIdMap = {};
		const collect = (map) => map.forEach((_, id) => rawIdMap[id] = null);
		collect(idToPathMap);
		collect(keyToPathMap);
		collect(indexToPathMap);
		return rawIdMap;
	};
	return {
		params,
		idMap,
		getRawIdMap,
		exitScope
	};
}
function isLiteralList(source, context) {
	const { ast, content } = source;
	if (ast === null) {
		var _context$identifiers$, _bindingMetadata$__li, _bindingMetadata$__li2;
		const { bindingMetadata } = context.options;
		return !((_context$identifiers$ = context.identifiers[content]) === null || _context$identifiers$ === void 0 ? void 0 : _context$identifiers$.length) && (bindingMetadata[content] === "literal-const" || ((_bindingMetadata$__li = bindingMetadata.__literalArrays) === null || _bindingMetadata$__li === void 0 || (_bindingMetadata$__li2 = _bindingMetadata$__li.has) === null || _bindingMetadata$__li2 === void 0 ? void 0 : _bindingMetadata$__li2.call(_bindingMetadata$__li, content)));
	}
	return ast && ((0, _vue_compiler_dom.isStaticNode)(ast) || ast.type === "ArrayExpression" && ast.elements.every((e) => e && (0, _vue_compiler_dom.isStaticNode)(e)));
}
function genForFlags(onlyChild, component, isFragment, isSingleNode, once, slotRoot, wrappedRows, sharedScope) {
	let flags = 0;
	const names = [];
	if (onlyChild) {
		flags |= 1;
		names.push("FAST_REMOVE");
	}
	if (component) {
		flags |= 2;
		names.push("IS_COMPONENT");
	}
	if (isFragment) {
		flags |= 16;
		names.push("IS_FRAGMENT");
	}
	if (isSingleNode) {
		flags |= 8;
		names.push("IS_SINGLE_NODE");
	}
	if (once) {
		flags |= 4;
		names.push("ONCE");
	}
	if (slotRoot) {
		flags |= 32;
		names.push("SLOT_ROOT");
	}
	if (wrappedRows) {
		flags |= 64;
		names.push("WRAPPED_ROWS");
	}
	if (sharedScope) {
		flags |= 128;
		names.push("SHARED_SCOPE");
	}
	if (!flags) return;
	return genFlags(flags, names);
}
function findKeyOnlyComponent(block, keyProp, context) {
	const child = getSingleReturnedChild(block);
	const oper = child && child.operation;
	if (!oper || oper.type !== 12 || oper.once || oper.dynamic || oper.useCreateElement || oper.slots.length || isBuiltInComponent(oper.tag) || oper.props.length !== 1 || !(0, _vue_shared.isArray)(oper.props[0])) return;
	const key = keyProp.content.trim();
	let hasKeyBinding = false;
	for (const prop of oper.props[0]) {
		if (prop.model || !prop.key.isStatic) return;
		if (isListenerProp(prop)) {
			if (!isStaticListener(prop, context)) return;
			continue;
		}
		if (isDirectStaticLiteralProp(prop, context)) continue;
		if (prop.values.length !== 1 || prop.values[0].content.trim() !== key) return;
		hasKeyBinding = true;
	}
	return hasKeyBinding ? oper : void 0;
}
function isSingleNodeBlock(block) {
	const child = getSingleReturnedChild(block);
	return !!child && child.template != null;
}
function isFragmentBlock(block) {
	const child = getSingleReturnedChild(block);
	const operation = child && child.operation;
	if (!operation) return false;
	return operation.type === 13 || operation.type === 16 || operation.type === 17 || operation.type === 15 && !operation.once || operation.type === 12 && !operation.once && !!operation.dynamic && !operation.dynamic.isStatic;
}
function getSingleReturnedChild(block) {
	if (block.returns.length !== 1) return;
	const id = block.returns[0];
	for (const child of block.dynamic.children) if (child.id === id) return child;
}
function genAliasParams(value, key, index, context) {
	return genMulti([
		"(",
		")",
		", "
	], value ? genExpression(value, context, void 0, true) : key || index ? "_" : void 0, key ? genExpression(key, context, void 0, true) : index ? "__" : void 0, index && genExpression(index, context, void 0, true));
}
function parseValueDestructure(value, context, inlineDefaults = false) {
	const map = /* @__PURE__ */ new Map();
	if (value) {
		const rawValue = value.content;
		if (value.ast) {
			const isDom2 = !!context.options.platform;
			const bindings = /* @__PURE__ */ new Set();
			(0, _vue_compiler_dom.walkFunctionParams)(value.ast, (id) => bindings.add(id));
			(0, _vue_compiler_dom.walkIdentifiers)(value.ast, (id, _, parentStack) => {
				if (bindings.has(id)) {
					const steps = [];
					let isDynamic = false;
					for (let i = 0; i < parentStack.length; i++) {
						const parent = parentStack[i];
						const child = parentStack[i + 1] || id;
						if (parent.type === "ObjectProperty" && parent.value === child) {
							if (parent.key.type === "StringLiteral") steps.push(`[${JSON.stringify(parent.key.value)}]`);
							else if (parent.computed) {
								isDynamic = true;
								steps.push(`[${rawValue.slice(parent.key.start - 1, parent.key.end - 1)}]`);
							} else steps.push(`.${parent.key.name}`);
						} else if (parent.type === "ArrayPattern") {
							const index = parent.elements.indexOf(child);
							if (child.type === "RestElement") steps.push(`.slice(${index})`);
							else steps.push(`[${index}]`);
						} else if (parent.type === "ObjectPattern" && child.type === "RestElement") {
							const helper = isDom2 ? context.helper("getSharedDataRestElement") : context.helper("getRestElement");
							const args = "[" + parent.properties.filter((p) => p.type === "ObjectProperty").map((p) => {
								if (p.key.type === "StringLiteral") return JSON.stringify(p.key.value);
								else if (p.computed) {
									isDynamic = true;
									return rawValue.slice(p.key.start - 1, p.key.end - 1);
								} else return JSON.stringify(p.key.name);
							}).join(", ") + "]";
							steps.push({
								helper,
								args
							});
						}
						if (child.type === "AssignmentPattern" && (parent.type === "ObjectProperty" || parent.type === "ArrayPattern" || parent.type === "ArrowFunctionExpression")) {
							isDynamic = true;
							const rawDefault = rawValue.slice(child.right.start - 1, child.right.end - 1);
							if (inlineDefaults) {
								steps.push({ defaultValue: rawDefault });
								continue;
							}
							const helper = isDom2 ? context.helper("getSharedDataDefaultValue") : context.helper("getDefaultValue");
							steps.push({
								helper,
								args: isDom2 ? rawDefault : `() => (${rawDefault})`
							});
						}
					}
					map.set(id.name, {
						steps,
						dynamic: isDynamic
					});
				}
			}, true);
		} else if (rawValue) map.set(rawValue, null);
	}
	return map;
}
function buildDestructureIdMap(idToPathMap, baseAccessor, plugins) {
	const idMap = {};
	idToPathMap.forEach((pathInfo, id) => {
		let path = baseAccessor;
		if (pathInfo) {
			for (const step of pathInfo.steps) if (typeof step === "string") path += step;
			else if ("defaultValue" in step) path = `((getDefault, value = getDefault()) => value)(() => (${step.defaultValue}), ${path})`;
			else {
				idMap[step.helper] = null;
				path = `${step.helper}(${path}, ${step.args})`;
			}
			if (pathInfo.dynamic) {
				const node = idMap[id] = (0, _vue_compiler_dom.createSimpleExpression)(path);
				node.ast = (0, _babel_parser.parseExpression)(`(${path})`, getParserOptions(plugins));
			} else idMap[id] = path;
		} else idMap[id] = path;
	});
	return idMap;
}
function isSelectValueEffect(effect) {
	return !!effect.once && effect.operations.some((oper) => oper.type === 5 || oper.type === 3 && oper.tag === "select" && oper.prop.key.content === "value");
}
function matchPatterns(render, keyProp, idMap, context) {
	const selectorPatterns = [];
	const keyOnlyBindingPatterns = [];
	if (keyProp === void 0 || keyProp.isStatic || render.effect.some(isSelectValueEffect)) return {
		keyOnlyBindingPatterns,
		selectorPatterns
	};
	const modelElements = new Set(render.operation.filter(isVModelOperation).map((oper) => oper.element));
	const lastOrderedProp = /* @__PURE__ */ new Map();
	for (let i = 0; i < render.effect.length; i++) {
		const effect = render.effect[i];
		if (effect.once) {
			for (const operation of effect.operations) if (operation.type === 3) lastOrderedProp.set(operation.element, i);
		}
	}
	for (let index = 0; index < render.effect.length; index++) {
		const effect = render.effect[index];
		if (effect.once || effect.operations.some((operation) => {
			var _lastOrderedProp$get;
			return operation.type === 7 || isVModelListener(operation, modelElements) || operation.type === 3 && index < ((_lastOrderedProp$get = lastOrderedProp.get(operation.element)) !== null && _lastOrderedProp$get !== void 0 ? _lastOrderedProp$get : -1);
		})) continue;
		const selector = matchSelectorPattern(effect, keyProp.content, idMap, context);
		if (selector) {
			selectorPatterns.push(selector);
			continue;
		}
		if (isKeyOnlyBindingEffect(effect, keyProp.content)) keyOnlyBindingPatterns.push(effect);
	}
	return {
		keyOnlyBindingPatterns,
		selectorPatterns
	};
}
function matchKeyOnlyBindingPattern(effect, key) {
	return isKeyOnlyBindingEffect(effect, key) ? { effect } : void 0;
}
function isKeyOnlyBindingEffect(effect, key) {
	if (effect.expressions.length !== 1) return false;
	const { ast, content } = effect.expressions[0];
	return typeof ast === "object" && ast !== null ? isKeyOnlyBinding(ast, key, content) : false;
}
function matchSelectorPattern(effect, key, idMap, context) {
	if (effect.expressions.length === 1) {
		const { ast, content, loc } = effect.expressions[0];
		if (typeof ast === "object" && ast) {
			const matcheds = [];
			(0, estree_walker.walk)(ast, { enter(node) {
				if (typeof node === "object" && node && node.type === "BinaryExpression" && node.operator === "===" && node.left.type !== "PrivateName") {
					const { left, right } = node;
					for (const [a, b] of [[left, right], [right, left]]) {
						if (content.slice(a.start - 1, a.end - 1) !== key) continue;
						if (!isKeyOnlyBinding(b, key, content) && !readsLoopAlias(b, idMap)) matcheds.push([a, b]);
					}
				}
			} });
			if (matcheds.length === 1) {
				const [key, selector] = matcheds[0];
				let hasExtraId = false;
				(0, _vue_compiler_dom.walkIdentifiers)(ast, (id) => {
					if (id.start !== key.start && id.start !== selector.start) hasExtraId = true;
				}, false);
				if (!hasExtraId) {
					const start = selector.start - 1;
					const end = selector.end - 1;
					const name = content.slice(start, end);
					const selectorExpression = (0, _vue_compiler_dom.createSimpleExpression)(name, false, {
						start: (0, _vue_compiler_dom.advancePositionWithClone)(loc.start, content, start),
						end: (0, _vue_compiler_dom.advancePositionWithClone)(loc.start, content, end),
						source: name
					});
					selectorExpression.ast = (0, _babel_parser.parseExpression)(`(${name})`, getParserOptions(context.options.expressionPlugins));
					return {
						effect,
						selector: selectorExpression
					};
				}
			}
		}
	}
}
function readsLoopAlias(ast, idMap) {
	let found = false;
	(0, _vue_compiler_dom.walkIdentifiers)(ast, (id) => {
		if (!(0, _vue_shared.isGloballyAllowed)(id.name) && idMap[id.name]) found = true;
	}, false);
	return found;
}
function isKeyOnlyBinding(expr, key, source) {
	let only = true;
	(0, estree_walker.walk)(expr, { enter(node) {
		if (source.slice(node.start - 1, node.end - 1) === key) {
			this.skip();
			return;
		}
		if (node.type === "Identifier") only = false;
	} });
	return only;
}
// packages/compiler-vapor/src/generators/html.ts
function genSetHtml(oper, context) {
	const { helper } = context;
	const { value, element } = oper;
	return [NEWLINE, genCall(helper("setHtml"), `n${element}`, genExpression(value, context))];
}
// packages/compiler-vapor/src/generators/if.ts
function genIf(oper, context, loc) {
	const { helper } = context;
	const [frag, push] = buildCodeFragment();
	if (!oper.negative) {
		const { condition, positive, once, slotRoot, positiveNoScope, positiveMultiRoot } = oper;
		const conditionExpr = [
			"() => (",
			genExpression(condition, context),
			")"
		];
		const renderArg = genBlock(positive, context);
		const flags = genIfFlags(false, once, slotRoot, void 0);
		const noScopeMask = positiveNoScope ? "1" : false;
		const multiRootMask = positiveMultiRoot ? "1" : false;
		push(NEWLINE, genDeclaration(oper.id, loc, [helper("createIf"), "0"], conditionExpr, renderArg, flags, noScopeMask, multiRootMask));
		return frag;
	}
	const selector = ["() => "];
	const branches = [];
	const noScopeBits = [];
	const multiRootBits = [];
	let slotRoot = false;
	let hasElse = false;
	let node = oper;
	let multiCond = false;
	for (let i = 0;; i++) {
		if (i > 0) {
			if (!multiCond) {
				selector.push(INDENT_START);
				multiCond = true;
			}
			selector.push(NEWLINE);
			const { elseIfLoc } = node;
			if (elseIfLoc && elseIfLoc !== _vue_compiler_dom.locStub) selector.push(genPointMapping(": ", elseIfLoc.start));
			else selector.push(": ");
		}
		selector.push("(", genExpression(node.condition, context), `) ? ${i}`);
		branches.push(node.positive);
		noScopeBits.push(!!node.positiveNoScope);
		multiRootBits.push(!!node.positiveMultiRoot);
		if (node.slotRoot) slotRoot = true;
		const { negative } = node;
		if (negative && negative.type === 15) {
			node = negative;
			continue;
		}
		if (negative) {
			hasElse = true;
			branches.push(negative);
			noScopeBits.push(!!node.negativeNoScope);
			multiRootBits.push(!!node.negativeMultiRoot);
		}
		const tail = hasElse ? branches.length - 1 : ~branches.length;
		if (multiCond) selector.push(NEWLINE, `: ${tail}`, INDENT_END);
		else selector.push(` : ${tail}`);
		break;
	}
	const renderArg = genChainRender(branches, context);
	const flags = genIfFlags(true, oper.once, slotRoot, oper.index);
	const noScopeMask = genBranchMask(noScopeBits, context);
	const multiRootMask = genBranchMask(multiRootBits, context);
	push(NEWLINE, genDeclaration(oper.id, loc, [helper("createIf"), "0"], selector, renderArg, flags, noScopeMask, multiRootMask));
	return frag;
}
function genChainRender(branches, context) {
	const { sourceMap, isProd, isTS } = context.options;
	const factories = !sourceMap || isProd ? branches.map((b) => getSingleTemplateFactory(b)) : void 0;
	if (factories && factories.every(Boolean)) {
		const p = isTS ? "(_i: number)" : "_i";
		if (!(sourceMap && new Set(factories.map((f) => f.template)).size < factories.length)) {
			const names = factories.map((f) => context.tName(f.template));
			let expr;
			if (names.length === 2) expr = `${p} => (_i ? ${names[1]}() : ${names[0]}())`;
			else if (names.length === 3) expr = `${p} => (_i === 0 ? ${names[0]}() : _i === 1 ? ${names[1]}() : ${names[2]}())`;
			else expr = `${p} => { switch (_i) { ${names.map((n, i) => i === names.length - 1 ? `default: return ${n}()` : `case ${i}: return ${n}()`).join("; ")} } }`;
			return [context.hoistDecl("_if", expr)];
		}
		const callOf = (f) => {
			const name = context.tName(f.template);
			return [f.loc && f.loc !== _vue_compiler_dom.locStub ? genPointMapping(name, f.loc.start) : name, "()"];
		};
		if (factories.length === 2) return [
			`${p} => (_i ? `,
			...callOf(factories[1]),
			" : ",
			...callOf(factories[0]),
			")"
		];
	}
	const param = context.getUniqueLocalName("_i");
	const paramHeader = isTS ? `(${param}: number)` : param;
	const [frag, push] = buildCodeFragment();
	push(`${paramHeader} => {`, INDENT_START);
	if (branches.length <= 3) for (let i = 0; i < branches.length; i++) {
		const factory = factories && factories[i];
		if (i === branches.length - 1) {
			if (factory) push(NEWLINE, `return ${context.tName(factory.template)}()`);
			else push(genBlockContent(branches[i], context));
		} else if (factory) push(NEWLINE, `if (${param} === ${i}) return ${context.tName(factory.template)}()`);
		else push(NEWLINE, `if (${param} === ${i}) {`, INDENT_START, genBlockContent(branches[i], context), INDENT_END, NEWLINE, "}");
	}
	else {
		push(NEWLINE, `switch (${param}) {`, INDENT_START);
		for (let i = 0; i < branches.length; i++) {
			const factory = factories && factories[i];
			const label = i === branches.length - 1 ? "default:" : `case ${i}:`;
			if (factory) push(NEWLINE, `${label} return ${context.tName(factory.template)}()`);
			else push(NEWLINE, `${label} {`, INDENT_START, genBlockContent(branches[i], context), INDENT_END, NEWLINE, "}");
		}
		push(INDENT_END, NEWLINE, "}");
	}
	push(INDENT_END, NEWLINE, "}");
	return frag;
}
function genBranchMask(bits, context) {
	if (!bits.some(Boolean)) return false;
	if (bits.length <= 32) {
		let mask = 0;
		for (let i = 0; i < bits.length; i++) if (bits[i]) mask |= 1 << i;
		return String(mask);
	}
	const words = new Array(Math.ceil(bits.length / 32)).fill(0);
	for (let i = 0; i < bits.length; i++) if (bits[i]) words[i >> 5] |= 1 << i;
	return context.hoistDecl("_m", `[${words.join(", ")}]`);
}
function genIfFlags(inChain, once, slotRoot, index) {
	let flags = 0;
	const names = [];
	if (once) {
		flags |= 16;
		names.push("ONCE");
	}
	if (inChain) {
		flags |= 2;
		names.push("CHAIN");
	}
	if (slotRoot) {
		flags |= 128;
		names.push("SLOT_ROOT");
	}
	if (!once && index !== void 0) {
		flags |= index + 1 << 8;
		names.push(`KEYED_INDEX_${index}`);
	}
	if (!flags) return false;
	return genFlags(flags, names);
}
function genIfChainFlags(once, slotRoot, index) {
	let flags = 0;
	const names = [];
	if (once) {
		flags |= 16;
		names.push("ONCE");
	} else {
		flags |= index + 1 << 8;
		names.push(`KEYED_INDEX_${index}`);
	}
	if (slotRoot) {
		flags |= 128;
		names.push("SLOT_ROOT");
	}
	return genFlags(flags, names);
}
// packages/compiler-vapor/src/generators/templateRef.ts
const setTemplateRefIdent = `_setTemplateRef`;
function genSetTemplateRef(oper, context) {
	const [refValue, refKey, maybeDynamicType] = genRefValue(oper.value, context);
	if (!oper.refFor && oper.value.isStatic && !maybeDynamicType) return [NEWLINE, genCall(context.helper("setStaticTemplateRef"), `n${oper.element}`, refValue, refKey)];
	context.needsTemplateRefSetter = true;
	return [NEWLINE, genCall(setTemplateRefIdent, `n${oper.element}`, refValue, oper.refFor && "true", refKey)];
}
function genSetTemplateRefBinding(oper, context) {
	const [refValue, refKey] = genRefValue(oper.value, context);
	return [NEWLINE, genCall(context.helper("setTemplateRefBinding"), `n${oper.element}`, ["() => ", refValue], refKey)];
}
function genRefValue(value, context) {
	if (value && context.options.inline) {
		const binding = context.options.bindingMetadata[value.content];
		if (binding === "setup-let" || binding === "setup-ref" || binding === "setup-maybe-ref") return [
			[value.content],
			JSON.stringify(value.content),
			binding !== "setup-ref"
		];
	}
	return [genExpression(value, context)];
}
// packages/compiler-vapor/src/generators/slotOutlet.ts
function genSlotOutlet(oper, context, loc) {
	const { helper } = context;
	const { id, name, fallback, flags } = oper;
	const [frag, push] = buildCodeFragment();
	let fallbackArg;
	if (fallback) {
		if (context.inSlotBlock) markSlotRootOperations(fallback, context);
		fallbackArg = genBlock(fallback, context);
	}
	const createSlot = helper(oper.hasRef ? "createRefSlot" : !name.isStatic && fallback ? "createDynamicSlot" : "createSlot");
	const constDecls = [];
	const rawPropsArg = genSlotProps(oper, context, constDecls);
	const nameIsLast = !rawPropsArg && !fallbackArg && !flags;
	const omitDefaultName = name.isStatic && name.content === "default" && nameIsLast;
	const mappedName = context.getExpressionReplacement(name);
	const nameArg = omitDefaultName ? void 0 : name.isStatic ? loc && nameIsLast && mappedName.isStatic ? [genPointMapping(JSON.stringify(mappedName.content), mappedName.loc.start)] : genExpression(name, context) : [
		"() => (",
		genExpression(name, context),
		")"
	];
	push(NEWLINE, ...constDecls, genDeclaration(id, loc, createSlot, nameArg, rawPropsArg, fallbackArg, genSlotFlags(flags)));
	return frag;
}
function genSlotProps({ props, flags }, context, constDecls) {
	if (!props.length) return;
	const first = props[0];
	if (!(flags & 8)) {
		const fixedProps = first;
		if (!fixedProps.length) return;
		if (isStaticProps(fixedProps, context)) return genComponentObjectProps(fixedProps, context, constDecls, false);
		return genPropsFactory(props, context, true, () => genComponentObjectProps(fixedProps, context, constDecls, true));
	}
	const { helper } = context;
	const plain = props.length === 1 && (0, _vue_shared.isArray)(first) && !first.some((prop) => !prop.key.isStatic && !prop.handler);
	return genPropsFactory(props, context, plain, () => {
		const groups = props.map((group) => {
			if ((0, _vue_shared.isArray)(group)) return genComponentObjectProps(group, context, constDecls, true);
			const value = genExpression(group.value, context);
			return group.handler ? genCall(helper("toHandlers"), value) : value;
		});
		let value = groups[0];
		if (groups.length > 1) value = genCall(helper("mergeProps"), ...groups);
		else if ((0, _vue_shared.isArray)(first)) {
			if (!plain) value = genCall(helper("normalizeProps"), value);
		} else if (!first.handler) value = genCall(helper("normalizeProps"), genCall(helper("guardReactiveProps"), value));
		return value;
	});
}
function genSlotFlags(flags) {
	if (!flags) return;
	const names = [];
	if (flags & 1) names.push("NO_SLOTTED");
	if (flags & 2) names.push("ONCE");
	if (flags & 4) names.push("FORWARDED");
	if (flags & 8) names.push("DYNAMIC_PROPS");
	return genFlags(flags, names);
}
// packages/compiler-vapor/src/generators/vShow.ts
function genVShow(oper, context) {
	const { element, display } = oper;
	return genCall(context.helper("applyVShow"), `n${element}`, [
		`() => (`,
		genExpression(oper.dir.exp, context),
		`)`
	], display && JSON.stringify(display));
}
// packages/compiler-vapor/src/generators/directive.ts
function genBuiltinDirective(oper, context) {
	let call;
	switch (oper.name) {
		case "show":
			call = genVShow(oper, context);
			break;
		case "model":
			call = genVModel(oper, context);
			break;
		default: return [];
	}
	return [NEWLINE, oper.once ? genOnce(call, context) : call];
}
/**
* user directives via `withVaporDirectives`, emitted at the end of the block
* so the element's props, children and v-model are in place first
*/
function genCustomDirectives(operations, context) {
	const byElement = /* @__PURE__ */ new Map();
	for (const oper of operations) if (oper.type === 14 && !oper.builtin) {
		const dirs = byElement.get(oper.element);
		if (dirs) dirs.push(oper);
		else byElement.set(oper.element, [oper]);
	}
	const [frag, push] = buildCodeFragment();
	for (const dirs of byElement.values()) push(genElementDirectives(dirs, context));
	return frag;
}
function genElementDirectives(opers, context) {
	const { helper } = context;
	const element = `n${opers[0].element}`;
	const directiveItems = opers.map(genDirectiveItem);
	const directives = genMulti(DELIMITERS_ARRAY, ...directiveItems);
	const call = genCall(helper("withVaporDirectives"), element, directives);
	return [NEWLINE, opers[0].once ? genOnce(call, context) : call];
	function genDirectiveItem({ dir, name, asset }) {
		const directiveVar = asset ? (0, _vue_compiler_dom.toValidAssetId)(name, "directive") : genExpression((0, _vue_shared.extend)((0, _vue_compiler_dom.createSimpleExpression)(name, false), { ast: null }), context);
		const value = dir.exp && [
			"() => (",
			genExpression(dir.exp, context),
			")"
		];
		const argument = dir.arg && [
			"() => (",
			genExpression(dir.arg, context),
			")"
		];
		const modifiers = !!dir.modifiers.length && [
			"{ ",
			genDirectiveModifiers(dir.modifiers.map((m) => m.content)),
			" }"
		];
		return genMulti(DELIMITERS_ARRAY.concat("void 0"), directiveVar, value, argument, modifiers);
	}
}
// packages/compiler-vapor/src/generators/key.ts
function genKey(oper, context, loc) {
	const { id, value, block, slotRoot } = oper;
	const [frag, push] = buildCodeFragment();
	const blockFn = genBlock(block, context);
	push(NEWLINE, genDeclaration(id, loc, context.helper("createKeyedFragment"), [
		`() => (`,
		genExpression(value, context),
		")"
	], blockFn, slotRoot ? "true" : false));
	return frag;
}
function genSetBlockKey(oper, context) {
	return [NEWLINE, genCall(context.helper("setBlockKey"), `n${oper.element}`, genExpression(oper.value, context))];
}
// packages/compiler-vapor/src/generators/operation.ts
function genOperations(opers, context) {
	const [frag, push] = buildCodeFragment();
	for (const operation of opers) push(genOperationWithInsertionState(operation, context));
	return frag;
}
function genOperationWithInsertionState(oper, context, loc) {
	const [frag, push] = buildCodeFragment();
	if (isBlockOperation(oper) && oper.parent) push(genInsertionState(oper, context));
	push(genOperation(oper, context, loc));
	return frag;
}
function genOperation(oper, context, loc) {
	switch (oper.type) {
		case 2: return genSetBlockKey(oper, context);
		case 3: return genSetProp(oper, context);
		case 4: return genDynamicProps(oper, context);
		case 5: return genSyncSelectValue(oper, context);
		case 6: return genSetText(oper, context);
		case 7: return genSetEvent(oper, context);
		case 8: return genSetDynamicEvents(oper, context);
		case 9: return genSetHtml(oper, context);
		case 10: return genSetTemplateRef(oper, context);
		case 11: return genInsertNode(oper, context);
		case 15: return genIf(oper, context, loc);
		case 16: return genFor(oper, context, loc);
		case 17: return genKey(oper, context, loc);
		case 12: return genCreateComponent(oper, context, loc);
		case 13: return genSlotOutlet(oper, context, loc);
		case 14: return genBuiltinDirective(oper, context);
		case 18: return genGetTextChild(oper, context);
		case 19: return [];
		case 20: return [];
		default: throw new Error(`Unhandled operation type in genOperation: ${oper}`);
	}
}
function genEffects(effects, context, genLifted) {
	const [frag, push] = buildCodeFragment();
	let reactive = [];
	let lifted = [];
	const flush = () => {
		push(genReactiveEffects(reactive, context), lifted);
		reactive = [];
		lifted = [];
	};
	for (const effect of effects) {
		const liftedFrag = genLifted && genLifted(effect);
		if (liftedFrag) {
			if (reactive.length) lifted.push(liftedFrag);
			else push(liftedFrag);
		} else if (effect.once) {
			flush();
			push(genOperations(effect.operations, context));
		} else {
			if (lifted.length && effect.operations.some((oper) => oper.type === 10)) flush();
			reactive.push(effect);
		}
	}
	flush();
	return frag;
}
function genReactiveEffects(effects, context) {
	const { helper } = context;
	const expressions = effects.flatMap((effect) => effect.expressions);
	const [frag, push, unshift] = buildCodeFragment();
	let operationsCount = 0;
	const { ids, frag: declarationFrags, expressionReplacements } = processExpressions(context, expressions);
	if (!declarationFrags.length) {
		const effect = effects.length === 1 ? effects[0] : void 0;
		const operation = effect && effect.operations.length === 1 ? effect.operations[0] : void 0;
		if (operation && operation.type === 10 && !operation.refFor) return genSetTemplateRefBinding(operation, context);
	}
	const handlerFrags = genHoistedHandlers(effects, context);
	return context.withExpressionReplacements(expressionReplacements, () => {
		push(declarationFrags);
		context.withId(() => {
			for (let i = 0; i < effects.length; i++) {
				const effect = effects[i];
				operationsCount += effect.operations.length;
				const frags = genEffect(effect, context);
				i > 0 && push(NEWLINE);
				push(frags);
			}
		}, ids);
		if (countNewlines(frag) > 1 || operationsCount > 1 || declarationFrags.length > 0) {
			unshift(`{`, INDENT_START, NEWLINE);
			push(INDENT_END, NEWLINE, "}");
		}
		if (effects.length) {
			unshift(NEWLINE, `${helper("renderEffect")}(() => `);
			push(`)`);
		}
		unshift(handlerFrags);
		return frag;
	});
}
function genEffect({ operations }, context) {
	const [frag, push] = buildCodeFragment();
	const operationsExps = genOperations(operations, context);
	if (countNewlines(operationsExps) > 1) push(operationsExps);
	else push(withoutNewlines(operationsExps));
	return frag;
}
function countNewlines(frags) {
	let count = 0;
	for (const frag of frags) if (frag === NEWLINE) count++;
	else if (isNestedFragments(frag)) count += countNewlines(frag);
	return count;
}
function withoutNewlines(frags, out = []) {
	for (const frag of frags) {
		if (frag === NEWLINE) continue;
		if (isNestedFragments(frag)) withoutNewlines(frag, out);
		else out.push(frag);
	}
	return out;
}
function genInsertionState(operation, context) {
	const { parent, anchor, appendIndex } = operation;
	return [NEWLINE, genCall(context.helper("setInsertionState"), `n${parent}`, anchor != null ? `n${anchor}` : appendIndex ? String(appendIndex) : void 0)];
}
// packages/compiler-vapor/src/generators/template.ts
function genTemplates(templates, context) {
	const result = [];
	templates.forEach(({ content, ns, root, static: isStatic }, i) => {
		let args = JSON.stringify(content).replace(IMPORT_EXPR_RE, `" + $1 + "`);
		const flags = (root ? 1 : 0) | (isStatic ? 2 : 0);
		if (flags || ns) args += `, ${flags}`;
		if (ns) args += `, ${ns}`;
		result.push(`const ${context.tName(i)} = ${context.helper("template")}(${args})\n`);
	});
	return result.join("");
}
function genSelf(dynamic, context, flushBeforeDynamic) {
	const [frag, push] = buildCodeFragment();
	const { id, template, operation, hasDynamicChild } = dynamic;
	if (id !== void 0 && template !== void 0) {
		if (operation && operation.type === 11 && operation.appendIndex !== void 0) push(genInsertionState(operation, context));
		push(NEWLINE, genDeclaration(id, dynamic.loc, context.tName(template)));
	}
	if (operation) push(genOperationWithInsertionState(operation, context, dynamic.loc));
	if (hasDynamicChild) push(genChildren(dynamic, context, push, `n${id}`, flushBeforeDynamic));
	return frag;
}
function genChildren(dynamic, context, pushBlock, from = `n${dynamic.id}`, flushBeforeDynamic) {
	const [frag, push] = buildCodeFragment();
	let prev;
	for (const child of dynamic.children) {
		const { access } = child;
		if (!access) {
			flushBeforeDynamic && flushBeforeDynamic(child, push);
			push(genSelf(child, context, flushBeforeDynamic));
			continue;
		}
		const accessPath = genAccessPath(context, from, access, prev, child.isText);
		switch (access.kind) {
			case 3:
				push(genChildren(child, context, pushBlock, accessPath, flushBeforeDynamic));
				continue;
			case 4:
				push(genChildren(child, context, pushBlock, [
					"(",
					prev,
					" = ",
					accessPath,
					")"
				], flushBeforeDynamic));
				continue;
			case 2:
				pushBlock(NEWLINE, `${prev} = `, accessPath);
				break;
			case 1:
				prev = context.pName(context.block.tempId++);
				pushBlock(NEWLINE, `let ${prev} = `, accessPath);
				break;
			case 0:
				prev = `n${access.id}`;
				pushBlock(NEWLINE, `const ${prev} = `, accessPath);
		}
		if (child.operation) {
			flushBeforeDynamic && flushBeforeDynamic(child, push);
			push(genSelf(child, context, flushBeforeDynamic));
		} else if (child.hasDynamicChild) push(genChildren(child, context, pushBlock, prev, flushBeforeDynamic));
	}
	return frag;
}
/**
* Build one DOM lookup path while preserving the fast sibling walk:
* adjacent nodes use _next(prev), otherwise fall back to _nthChild(parent).
*/
function genAccessPath({ helper }, from, { index, adjacent }, prev, isText) {
	const textHint = isText ? "true" : void 0;
	if (adjacent) return genCall(helper("next"), prev, textHint);
	if (index === 0) return genCall(helper("child"), from, textHint);
	if (index === 1) {
		const firstChild = genCall(helper("child"), from);
		return genCall(helper("next"), firstChild, textHint);
	}
	return genCall(helper("nthChild"), from, String(index), textHint);
}
// packages/compiler-vapor/src/generators/block.ts
function getSingleTemplateFactory(block) {
	if (block.operation.length || block.effect.length || block.returns.length !== 1) return;
	let target;
	for (const child of block.dynamic.children) {
		if (child.operation || child.hasDynamicChild || child.access) return;
		if (child.id !== void 0 && child.template !== void 0) {
			if (target) return;
			target = child;
		}
	}
	if (target && target.id === block.returns[0]) return {
		template: target.template,
		loc: target.loc
	};
}
function genBlock(oper, context, args = [], usedSlotTemplates) {
	const { sourceMap, isProd } = context.options;
	if (usedSlotTemplates !== false && !args.length && (!sourceMap || isProd)) {
		const single = getSingleTemplateFactory(oper);
		if (single && !(usedSlotTemplates === null || usedSlotTemplates === void 0 ? void 0 : usedSlotTemplates.has(single.template))) {
			usedSlotTemplates === null || usedSlotTemplates === void 0 || usedSlotTemplates.add(single.template);
			const name = context.tName(single.template);
			return sourceMap && single.loc && single.loc !== _vue_compiler_dom.locStub ? [genPointMapping(name, single.loc.start)] : [name];
		}
	}
	return [
		"(",
		args,
		") => {",
		INDENT_START,
		genBlockContent(oper, context),
		INDENT_END,
		NEWLINE,
		"}"
	];
}
function genBlockContent(block, context, genLifted) {
	const [frag, push] = buildCodeFragment();
	const { dynamic, effect, operation, returns, deferredOperationIndex, deferredEffectIndex } = block;
	const resetBlock = context.enterBlock(block);
	let operationIndex = 0;
	let effectIndex = 0;
	const flushPendingOperations = (operationEnd, effectEnd, push) => {
		while (operationIndex < operationEnd) {
			push(genOperationWithInsertionState(operation[operationIndex], context));
			operationIndex++;
		}
		if (effectIndex < effectEnd) {
			push(genEffects(effect.slice(effectIndex, effectEnd), context, genLifted));
			effectIndex = effectEnd;
		}
	};
	const flushBeforeDynamic = (dynamic, push) => {
		const operation = dynamic.operation;
		if (operation && isBlockOperation(operation) && operation.operationIndex !== void 0 && operation.effectIndex !== void 0) flushPendingOperations(operation.operationIndex, operation.effectIndex, push);
	};
	for (const child of dynamic.children) {
		flushBeforeDynamic(child, push);
		push(genSelf(child, context, flushBeforeDynamic));
	}
	if (operationIndex < deferredOperationIndex) push(genOperations(operation.slice(operationIndex, deferredOperationIndex), context));
	if (effectIndex < deferredEffectIndex) push(genEffects(effect.slice(effectIndex, deferredEffectIndex), context, genLifted));
	if (deferredOperationIndex < operation.length) push(genOperations(operation.slice(deferredOperationIndex), context));
	if (deferredEffectIndex < effect.length) push(genEffects(effect.slice(deferredEffectIndex), context));
	push(genCustomDirectives(operation, context));
	push(NEWLINE, `return `);
	const returnNodes = returns.map((n) => `n${n}`);
	push(returnNodes.length > 1 ? genMulti(DELIMITERS_ARRAY, ...returnNodes) : [returnNodes[0] || "[]"]);
	resetBlock();
	return frag;
}
function genRootAssets(context) {
	const { ir } = context;
	const singleUse = context.singleUseAssetComponentNames = collectSingleUseAssetComponents(ir.block, ir.component);
	const frag = [];
	for (let name of ir.component) {
		if (singleUse.has(name)) continue;
		const id = (0, _vue_compiler_dom.toValidAssetId)(name, "component");
		const maybeSelfReference = name.endsWith("__self");
		if (maybeSelfReference) name = name.slice(0, -6);
		frag.push(NEWLINE, `const ${id} = `, genCall(context.helper("resolveComponent"), JSON.stringify(name), maybeSelfReference ? "true" : void 0));
	}
	for (const name of ir.directive) frag.push(NEWLINE, `const ${(0, _vue_compiler_dom.toValidAssetId)(name, "directive")} = `, genCall(context.helper("resolveDirective"), JSON.stringify(name)));
	return frag;
}
function markSlotRootOperations(block, context) {
	const roots = getReturnedDynamics(block);
	if (hasStableSlotRoots(roots, context)) return true;
	for (let i = 0; i < roots.length; i++) {
		const child = roots[i];
		const operation = child && child.operation;
		if (!operation) continue;
		if (operation.type === 15) markSlotRootIf(operation, context);
		else if (operation.type === 16) markSlotRootFor(operation, context);
		else if (operation.type === 17) {
			operation.slotRoot = true;
			markSlotRootOperations(operation.block, context);
		} else if (operation.type === 12) markSlotRootComponent(operation);
		else if (operation.type === 13) operation.flags |= 4;
	}
	return false;
}
function markSlotRootIf(operation, context) {
	if (!operation.once) operation.slotRoot = true;
	markSlotRootOperations(operation.positive, context);
	const negative = operation.negative;
	if (!negative) return;
	if (negative.type === 15) markSlotRootIf(negative, context);
	else markSlotRootOperations(negative, context);
}
function markSlotRootFor(operation, context) {
	if (!operation.once) operation.slotRoot = true;
	markSlotRootOperations(operation.render, context);
}
function markSlotRootComponent(operation) {
	if (!operation.once && operation.dynamic && !operation.dynamic.isStatic) operation.slotRoot = true;
}
function getReturnedDynamics(block) {
	const { children } = block.dynamic;
	const byId = /* @__PURE__ */ new Map();
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (child.id !== void 0) byId.set(child.id, child);
	}
	return block.returns.map((id) => byId.get(id));
}
const commentOnlyTemplateRE = /^(?:<!--[\s\S]*?-->)+$/;
function hasStableSlotRoot(block, context) {
	return hasStableSlotRoots(getReturnedDynamics(block), context);
}
function hasStableSlotRoots(roots, context) {
	for (let i = 0; i < roots.length; i++) {
		const child = roots[i];
		const operation = child && child.operation;
		if (!operation) {
			if (child && isStableTemplateSlotRoot(child, context)) return true;
			continue;
		}
		switch (operation.type) {
			case 12:
				if (!operation.dynamic || operation.dynamic.isStatic) return true;
				continue;
			case 17:
				if (hasStableSlotRoots(getReturnedDynamics(operation.block), context)) return true;
				continue;
			default: continue;
		}
	}
	return false;
}
function isStableTemplateSlotRoot(child, context) {
	if (child.template == null) return false;
	const content = context.ir.template.entries[child.template].content;
	return content !== "" && !commentOnlyTemplateRE.test(content.trim());
}
function collectSingleUseAssetComponents(block, assetComponents) {
	const usageMap = /* @__PURE__ */ new Map();
	visitBlock(block, true);
	const names = /* @__PURE__ */ new Set();
	for (const [name, usage] of usageMap) if (usage.count === 1 && usage.root && assetComponents.has(name)) names.add(name);
	return names;
	function visitBlock(block, rootCandidate) {
		visitDynamic(block.dynamic, rootCandidate);
	}
	function visitDynamic(dynamic, rootCandidate) {
		if (dynamic.operation) visitOperation(dynamic.operation, rootCandidate);
		for (const child of dynamic.children) visitDynamic(child, rootCandidate);
	}
	function visitOperation(operation, rootCandidate) {
		if (operation.type === 12) {
			if (operation.asset) {
				const usage = usageMap.get(operation.tag) || {
					count: 0,
					root: false
				};
				usage.count++;
				if (rootCandidate) usage.root = true;
				usageMap.set(operation.tag, usage);
			}
			visitSlots(operation.slots);
			return;
		}
		switch (operation.type) {
			case 15:
				visitBlock(operation.positive, false);
				if (operation.negative) {
					if (operation.negative.type === 15) visitOperation(operation.negative, false);
					else visitBlock(operation.negative, false);
				}
				break;
			case 16:
				visitBlock(operation.render, false);
				break;
			case 17:
				visitBlock(operation.block, false);
				break;
			case 13: if (operation.fallback) visitBlock(operation.fallback, false);
		}
	}
	function visitSlots(slots) {
		for (const slot of slots) switch (slot.slotType) {
			case 0:
				for (const name in slot.slots) visitBlock(slot.slots[name], false);
				break;
			case 1:
			case 2:
				visitBlock(slot.fn, false);
				break;
			case 3:
				visitSlots([slot.positive]);
				if (slot.negative) visitSlots([slot.negative]);
		}
	}
}
// packages/compiler-vapor/src/generate.ts
const helperNameAliases = {
	withVaporKeys: "withKeys",
	withVaporModifiers: "withModifiers"
};
var CodegenContext = class {
	getEventOwnerIdent() {
		return this.eventOwnerIdent || (this.eventOwnerIdent = this.getUniqueLocalName("_evtOwner"));
	}
	hoistDecl(prefix, expr) {
		let name = this.hoistedDecls.get(expr);
		if (!name) {
			name = this.getUniqueLocalName(prefix);
			this.hoistedDecls.set(expr, name);
		}
		return name;
	}
	withLoopRefCache(cache, fn) {
		const prev = this.loopRefCache;
		this.loopRefCache = cache;
		try {
			return fn();
		} finally {
			this.loopRefCache = prev;
		}
	}
	withExpressionReplacements(map, fn) {
		if (map.size === 0) return fn();
		this.expressionReplacements.unshift(map);
		try {
			return fn();
		} finally {
			(0, _vue_shared.remove)(this.expressionReplacements, map);
		}
	}
	getExpressionReplacement(node) {
		for (const map of this.expressionReplacements) {
			const replacement = map.get(node);
			if (replacement) return replacement;
		}
		return node;
	}
	withId(fn, map) {
		const { identifiers } = this;
		const ids = Object.keys(map);
		for (const id of ids) {
			identifiers[id] || (identifiers[id] = []);
			identifiers[id].unshift(map[id] || id);
		}
		const ret = fn();
		for (const id of ids) identifiers[id].shift();
		return ret;
	}
	enterBlock(block) {
		const parent = this.block;
		this.block = block;
		return () => this.block = parent;
	}
	enterSlotBlock() {
		const parent = this.inSlotBlock;
		this.inSlotBlock = true;
		return () => this.inSlotBlock = parent;
	}
	enterScope() {
		return [this.scopeLevel++, () => this.scopeLevel--];
	}
	getUniqueLocalName(base, scopeNames = this.generatedLocalNames) {
		const name = this.findAvailableName(base, scopeNames);
		scopeNames.add(name);
		this.generatedLocalNames.add(name);
		return name;
	}
	isNameAvailable(name, reservedNames) {
		var _this$identifiers$nam;
		if (name === "_ctx" || name === "__props" || name === "$setup" || name === "_setTemplateRef") return false;
		if (this.bindingNames.has(name) || reservedNames.has(name)) return false;
		if ((_this$identifiers$nam = this.identifiers[name]) === null || _this$identifiers$nam === void 0 ? void 0 : _this$identifiers$nam.length) return false;
		return !this.helperAliases.has(name);
	}
	findAvailableName(base, reservedNames) {
		if (this.isNameAvailable(base, reservedNames)) return base;
		const map = this.nextIdMap.get(base);
		let next = 1;
		while (true) {
			const id = getNextId(map, next);
			const name = `${base}${id}`;
			if (this.isNameAvailable(name, reservedNames)) return name;
			next = id + 1;
		}
	}
	tName(i) {
		let name = this.templateVars.get(i);
		if (name) return name;
		const map = this.nextIdMap.get("t");
		let lastId = this.lastIdMap.get("t") || -1;
		for (let j = this.lastTIndex + 1; j <= i; j++) this.templateVars.set(j, name = `t${lastId = getNextId(map, Math.max(j, lastId + 1))}`);
		this.lastIdMap.set("t", lastId);
		this.lastTIndex = i;
		return name;
	}
	pName(i) {
		return this.idName("p", i);
	}
	kName(i) {
		return this.idName("k", i);
	}
	idName(prefix, i) {
		const map = this.nextIdMap.get(prefix);
		let lastId = this.lastIdMap.get(prefix) || -1;
		this.lastIdMap.set(prefix, lastId = getNextId(map, Math.max(i, lastId + 1)));
		return `${prefix}${lastId}`;
	}
	constructor(ir, options) {
		this.ir = ir;
		this.helpers = /* @__PURE__ */ new Map();
		this.helperAliases = /* @__PURE__ */ new Set();
		this.hoistedHandlers = /* @__PURE__ */ new Map();
		this.needsTemplateRefSetter = false;
		this.inSlotBlock = false;
		this.helper = (name) => {
			if (this.helpers.has(name)) return this.helpers.get(name);
			const base = `_${helperNameAliases[name] || name}`;
			const alias = this.findAvailableName(base, this.generatedLocalNames);
			this.helpers.set(name, alias);
			this.helperAliases.add(alias);
			return alias;
		};
		this.delegates = /* @__PURE__ */ new Set();
		this.dynamicPropNames = /* @__PURE__ */ new Map();
		this.hoistedDecls = /* @__PURE__ */ new Map();
		this.identifiers = Object.create(null);
		this.loopRefs = /* @__PURE__ */ new Map();
		this.expressionReplacements = [];
		this.scopeLevel = 0;
		this.templateVars = /* @__PURE__ */ new Map();
		this.nextIdMap = /* @__PURE__ */ new Map();
		this.lastIdMap = /* @__PURE__ */ new Map();
		this.generatedLocalNames = /* @__PURE__ */ new Set();
		this.lastTIndex = -1;
		const defaultOptions = {
			mode: "module",
			prefixIdentifiers: true,
			sourceMap: false,
			isProd: false,
			filename: `template.vue.html`,
			scopeId: null,
			runtimeGlobalName: `Vue`,
			runtimeModuleName: `vue`,
			ssrRuntimeModuleName: "vue/server-renderer",
			ssr: false,
			isTS: false,
			inSSR: false,
			inline: false,
			bindingMetadata: {},
			expressionPlugins: []
		};
		this.options = (0, _vue_shared.extend)(defaultOptions, options);
		this.block = ir.block;
		this.bindingNames = ir.reservedNames.names;
		for (const [prefix, nums] of ir.reservedNames.ids) this.nextIdMap.set(prefix, buildNextIdMap(nums));
	}
};
function generate(ir, options = {}) {
	const [frag, push] = buildCodeFragment();
	const context = new CodegenContext(ir, options);
	const { inline, bindingMetadata } = options;
	const functionName = "render";
	const args = ["_ctx"];
	if (bindingMetadata && !inline) args.push("$props", "$emit", "$attrs", "$slots", "$setup");
	const signature = (options.isTS ? args.map((arg) => `${arg}: any`) : args).join(", ");
	if (!inline) push(NEWLINE, `export function ${functionName}(${signature}) {`);
	push(INDENT_START);
	const templateRefSetterHelper = ir.hasTemplateRef ? context.helper("createTemplateRefSetter") : void 0;
	const assets = genRootAssets(context);
	const body = genBlockContent(ir.block, context);
	if (context.needsTemplateRefSetter) push(NEWLINE, `const ${setTemplateRefIdent} = ${templateRefSetterHelper}()`);
	else if (templateRefSetterHelper) {
		context.helpers.delete("createTemplateRefSetter");
		context.helperAliases.delete(templateRefSetterHelper);
	}
	if (context.eventOwnerIdent) push(NEWLINE, `const ${context.eventOwnerIdent} = ${context.helper("getEventOwner")}()`);
	push(assets, body);
	push(INDENT_END, NEWLINE);
	if (!inline) push("}");
	const delegates = genDelegates(context);
	const scopeId = options.scopeId ? `${context.helper("enableScopeId")}()\n` : "";
	const templates = genTemplates(ir.template.entries, context);
	const preamble = genHelperImports(context) + genAssetImports(context) + templates + genDynamicPropNames(context) + genHoistedDecls(context) + delegates + scopeId;
	if (!inline) {
		let newlineCount = 0;
		for (let i = preamble.indexOf("\n"); i !== -1; i = preamble.indexOf("\n", i + 1)) newlineCount++;
		if (newlineCount) frag.unshift(...new Array(newlineCount).fill(LF));
	}
	let [code, map] = codeFragmentToString(frag, context);
	if (!inline) code = preamble + code;
	return {
		code,
		ast: ir,
		preamble,
		map: map && map.toJSON(),
		helpers: new Set(Array.from(context.helpers.keys()))
	};
}
function genDynamicPropNames({ dynamicPropNames }) {
	let code = "";
	for (const [json, id] of dynamicPropNames) code += `const ${id} = ${json}\n`;
	return code;
}
function genHoistedDecls({ hoistedDecls }) {
	let code = "";
	for (const [expr, id] of hoistedDecls) code += `const ${id} = ${expr}\n`;
	return code;
}
function genDelegates({ delegates, helper }) {
	return delegates.size ? `${helper("delegateEvents")}(${Array.from(delegates).map((v) => `"${v}"`).join(", ")})\n` : "";
}
function genHelperImports({ helpers, options }) {
	let imports = "";
	if (helpers.size) imports += `import { ${Array.from(helpers).map(([h, alias]) => `${h} as ${alias}`).join(", ")} } from '${options.runtimeModuleName}';\n`;
	return imports;
}
function genAssetImports({ ir }) {
	const assetImports = ir.node.imports;
	let imports = "";
	for (const assetImport of assetImports) {
		const name = assetImport.exp.content;
		imports += `import ${name} from '${assetImport.path}';\n`;
	}
	return imports;
}
// packages/compiler-vapor/src/htmlNesting.ts
const isPClosingTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("address,article,aside,blockquote,dd,details,dialog,div,dl,dt,fieldset,figcaption,figure,footer,form,h1,h2,h3,h4,h5,h6,header,hgroup,hr,li,main,menu,nav,ol,p,pre,section,summary,table,ul");
const isForeign = (ns) => ns !== 0;
const isScopeBoundaryTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("caption,object,select,table,td,th");
const isFormattingMarkerTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("caption,object,td,th");
const isSpecialTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("address,area,article,aside,base,blockquote,body,br,button,caption,col,colgroup,dd,details,div,dl,dt,embed,fieldset,figcaption,figure,footer,form,h1,h2,h3,h4,h5,h6,head,header,hgroup,hr,html,iframe,img,input,li,link,main,menu,meta,nav,noscript,object,ol,p,param,pre,script,section,select,source,style,summary,table,tbody,td,template,textarea,tfoot,th,thead,title,tr,track,ul,wbr");
const endsListItemSearch = (tag) => isSpecialTag(tag) && tag !== "address" && tag !== "div" && tag !== "p";
/**
* End tags with handling of their own pop whatever is still open below them.
* Any other end tag is ignored when it meets a special element on its way up
* the stack, and a formatting end tag runs the adoption agency around one, so
* under those an open special descendant has to close itself.
*/
const popsOpenDescendants = /*@__PURE__*/ (0, _vue_shared.makeMap)("address,article,aside,blockquote,button,caption,colgroup,dd,details,dialog,div,dl,dt,fieldset,figcaption,figure,footer,h1,h2,h3,h4,h5,h6,header,hgroup,li,main,menu,nav,object,ol,p,pre,section,summary,table,tbody,td,tfoot,th,thead,tr,ul");
/**
* Html start tags that end foreign content: the parser pops the open svg or
* mathml elements and inserts these in the html namespace, while vdom creates
* them in the foreign namespace their ast node carries. Only at html
* integration points (`foreignObject`, `mi`, ...) do html children stay.
*/
const isForeignBreakoutTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("b,blockquote,body,br,code,dd,div,dl,dt,em,embed,h1,h2,h3,h4,h5,h6,head,hr,i,img,li,menu,meta,ol,p,pre,ruby,s,small,span,strong,sub,sup,table,u,ul,var");
/**
* Table parts whose text content other than whitespace the parser
* foster-parents in front of the table.
*/
const isFosterParentingTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("colgroup,table,tbody,tfoot,thead,tr");
const isImpliedEndTag = /*@__PURE__*/ (0, _vue_shared.makeMap)("dd,dt,li,optgroup,option,p,rp,rt");
/**
* The scope the children of `tag` see, given the scope `tag` itself was
* written in (0 when it starts a template).
*/
function enterOpenScope(scope, tag, ns) {
	if (isForeign(ns)) {
		scope &= -104;
		return scope;
	}
	if (isScopeBoundaryTag(tag)) scope &= -8;
	if (isFormattingMarkerTag(tag)) scope &= -9;
	if (endsListItemSearch(tag)) scope &= -97;
	switch (tag) {
		case "p": return scope | 1;
		case "button": return scope & -2 | 2;
		case "ruby": return scope | 4;
		case "a": return scope | 8;
		case "form": return scope | 16;
		case "li": return scope | 32;
		case "dd":
		case "dt": return scope | 64;
	}
	return scope;
}
/**
* Whether the html parser places an element written under `parent` there, so
* that both can share a template string. Two layers: `isValidHTMLNesting`
* rejects what the parent itself cannot hold (table, row, select and raw-text
* content models, void parents), `closesOpenAncestor` the start tags that end
* an element still open above. The end-tag omission in transformElement
* assumes only elements passing both share a template.
*/
function keepsInTemplate(tag, ns, parentTag, scope) {
	return (0, _vue_compiler_dom.isValidHTMLNesting)(parentTag, tag) && !closesOpenAncestor(tag, ns, parentTag, scope);
}
/**
* Whether the html parser, on the start tag of `tag`, closes an element that
* is still open above it in the same template - the `<p>` of
* `<p><span><div>`, the `<li>` of `<li><span><li>`, a link inside a link. The
* element would then end up elsewhere than the compiler expects, so it has to
* go into a template of its own. Transcribed from the "in body" insertion mode
* of https://html.spec.whatwg.org/multipage/parsing.html#parsing-main-inbody
* for the native html tags the compiler knows; `scope` is what the parent
* leaves open (`enterOpenScope`).
*/
function closesOpenAncestor(tag, ns, parentTag, scope) {
	if (isForeign(ns)) return false;
	if (isPClosingTag(tag) && scope & 1) return true;
	switch (tag) {
		case "li": return !!(scope & 32);
		case "dd":
		case "dt": return !!(scope & 64);
		case "button": return !!(scope & 2);
		case "a": return !!(scope & 8);
		case "form": return !!(scope & 16);
		case "rt":
		case "rp": return !!(scope & 4) && isImpliedEndTag(parentTag);
	}
	return false;
}
// packages/compiler-vapor/src/transforms/vBind.ts
function normalizeBindShorthand(arg, context) {
	if (arg.type !== 4 || !arg.isStatic) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(53, arg.loc));
		return (0, _vue_compiler_dom.createSimpleExpression)("", true, arg.loc);
	}
	const propName = (0, _vue_shared.camelize)(arg.content);
	const exp = (0, _vue_compiler_dom.createSimpleExpression)(propName, false, arg.loc);
	exp.ast = null;
	return exp;
}
const transformVBind = (dir, node, context) => {
	const { loc, modifiers } = dir;
	let { exp } = dir;
	let arg = dir.arg;
	const modifiersString = modifiers.map((s) => s.content);
	if (!exp) exp = normalizeBindShorthand(arg, context);
	if (!exp.content.trim()) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(34, loc));
		exp = (0, _vue_compiler_dom.createSimpleExpression)("", true, loc);
	}
	if (node.tagType !== 2) arg = resolveExpression(arg);
	let camel = false;
	if (modifiersString.includes("camel")) {
		if (arg.isStatic) arg = (0, _vue_shared.extend)({}, arg, { content: (0, _vue_shared.camelize)(arg.content) });
		else camel = true;
	}
	const excludeNumber = node.tagType === 1 || node.tagType === 2 || !!context.options.isCustomElement(node.tag) || modifiersString.includes("prop") || !arg.isStatic || (0, _vue_shared.isSpecialBooleanAttr)(arg.content) || isCheckboxValueProp(node, arg.content) || !!context.options.platform && arg.isStatic && arg.content.length > 5 && arg.content.startsWith("data-") || !modifiersString.includes("attr") && (isFoldableBooleanAttr(arg.content) || isModelValueProp(node, arg.content) || isRuntimeOnlyProp(node, arg.content));
	exp = resolveExpression(exp, excludeNumber);
	if (arg.isStatic && isReservedProp(arg.content) && !(arg.content === "key" && node.tagType === 2)) return;
	return {
		key: arg,
		value: exp,
		runtimeCamelize: camel,
		modifier: modifiersString.includes("prop") ? "." : modifiersString.includes("attr") ? "^" : void 0
	};
};
// packages/compiler-vapor/src/transforms/transformKey.ts
const dynamicComponentKeys = /* @__PURE__ */ new WeakMap();
const transformKey = (node, context) => {
	if (node.type !== 1 || context.inVOnce || findDir$7(node, "for") || node.tagType === 3 && findDir$7(node, /^(if|else-if|else|slot)$/, true)) return;
	if (isComponentTag(node.tag) && findProp$1(node, "is", true, true)) {
		const prop = findProp$1(node, "key", false, true);
		if (prop) dynamicComponentKeys.set(node, prop.type === 6 ? (0, _vue_compiler_dom.createSimpleExpression)(prop.value ? prop.value.content : "", true) : prop.exp || normalizeBindShorthand(prop.arg, context));
		return;
	}
	const dir = findProp$1(node, "key", true, true);
	if (!dir || dir.type === 6) return;
	const parent = context.parent && context.parent.node;
	if (node.tagType === 2 && parent && parent.type === 1 && parent.props.includes(dir)) return;
	let value;
	value = dir.exp || normalizeBindShorthand(dir.arg, context);
	if (isStaticExpression(value, context.options.bindingMetadata, (name) => isScopeVariable(name, context))) return;
	let id = context.reference();
	context.dynamic.flags |= 6;
	context.dynamic.loc = dir.loc;
	context.node = node = wrapTemplate(node, ["key"]);
	const block = newBlock(node);
	const exitBlock = context.enterBlock(block);
	return () => {
		exitBlock();
		context.dynamic.operation = {
			type: 17,
			node,
			id,
			...context.effectBoundary(),
			value,
			block
		};
	};
};
// packages/compiler-vapor/src/transforms/vHtml.ts
function ignoreVHtmlChildren(node, context, clear) {
	if (!node.children.length) return;
	const dir = (0, _vue_compiler_dom.findDir)(node, "html");
	if (!dir) return;
	context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(55, dir.loc));
	if (clear === "node") node.children.length = 0;
	else context.childrenTemplate.length = 0;
}
const transformVHtml = (dir, node, context) => {
	let { exp, loc } = dir;
	if (!exp) {
		context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(54, loc));
		exp = EMPTY_EXPRESSION;
	}
	ignoreVHtmlChildren(node, context, "template");
	if (node.tagType === 1) return {
		key: (0, _vue_compiler_dom.createSimpleExpression)("innerHTML", true, loc),
		value: exp
	};
	context.registerEffect([exp], {
		type: 9,
		node,
		element: context.reference(),
		value: exp
	});
};
// packages/compiler-vapor/src/transforms/transformComment.ts
const transformComment = (node, context) => {
	if (node.type !== 3) return;
	if (context.nonTemplateNodes.has(node)) context.dynamic.flags |= 2;
	else if (getSiblingIf(context)) {
		context.comment.push(node);
		context.dynamic.flags |= 2;
	} else context.template += `<!--${node.content}-->`;
};
function getSiblingIf(context, reverse) {
	const siblings = context.parent.node.children;
	let sibling;
	let i = context.index;
	while (reverse ? --i >= 0 : ++i < siblings.length) {
		sibling = siblings[i];
		if (!(0, _vue_compiler_dom.isCommentOrWhitespace)(sibling)) break;
	}
	if (sibling && sibling.type === 1 && !(sibling.tagType === 3 && sibling.props.some(_vue_compiler_dom.isVSlot)) && sibling.props.some(({ type, name }) => type === 7 && ["else-if", reverse ? "if" : "else"].includes(name))) return sibling;
}
// packages/compiler-vapor/src/transforms/transformText.ts
const transformText = (node, context) => {
	if (context.nonTemplateNodes.has(node)) {
		context.dynamic.flags |= 2;
		return;
	}
	const isFragment = isFragmentNode(node);
	if ((isFragment || node.type === 1 && node.tagType === 0) && node.children.length) {
		let hasInterp = false;
		let isAllTextLike = true;
		for (const c of node.children) if (c.type === 5) hasInterp = true;
		else if (c.type !== 2) isAllTextLike = false;
		if (!isFragment && isAllTextLike && hasInterp) {
			const elementContext = context;
			if (shouldUseCreateElement(node, elementContext)) processCreateElementTextContainer(node.children, elementContext);
			else processTextContainer(node.children, elementContext);
		} else if (hasInterp) for (let i = 0; i < node.children.length; i++) {
			const c = node.children[i];
			const prev = node.children[i - 1];
			if (c.type === 5 && prev && prev.type === 2) context.nonTemplateNodes.add(prev);
		}
	} else if (node.type === 5) processInterpolation(context);
	else if (node.type === 2) {
		if (!node.content.trim() && getSiblingIf(context)) {
			context.dynamic.flags |= 2;
			return;
		}
		const parent = context.parent.node;
		const createElementParent = parent.type === 1 && shouldUseCreateElement(parent, context.parent);
		const isRootText = isFragmentNode(parent);
		const isRawText = createElementParent || isRootText;
		const { loc } = node;
		const newline = loc.source.indexOf("\n");
		const textStart = newline < 0 ? -1 : loc.source.search(/[^\t\n\f\r ]/);
		if (textStart > newline) context.dynamic.loc = {
			...loc,
			start: (0, _vue_compiler_dom.advancePositionWithClone)(loc.start, loc.source, textStart)
		};
		if (needsTextNode(parent, node.content, isRawText)) {
			materializeLiteralTextNode((0, _vue_compiler_dom.createSimpleExpression)(node.content, true, node.loc), context);
			return;
		}
		context.template += isRawText ? node.content : (0, _vue_shared.escapeHtml)(node.content);
	}
};
function processInterpolation(context) {
	const parentNode = context.parent.node;
	const values = processTextLikeChildren(collectAdjacentText(context), context);
	const isElementChild = parentNode.type === 1 && parentNode.tagType === 0;
	if (values.length === 0) {
		if (!isElementChild) context.dynamic.template = context.pushTemplate(context.options.platform ? TEXT_NODE_PLACEHOLDER : "");
		return;
	}
	const literalValues = values.map((v) => getLiteralExpressionValue(v));
	const text = literalValues.every((v) => v != null) ? literalValues.join("") : null;
	if (text !== null && parentNode.type !== 0 && (isElementChild || text !== "")) {
		const isRawText = !isElementChild || parentNode.type === 1 && shouldUseCreateElement(parentNode, context.parent);
		if (needsTextNode(parentNode, text, isRawText)) {
			materializeLiteralTextNode((0, _vue_compiler_dom.createSimpleExpression)(text, true, context.node.loc), context);
			return;
		}
		context.template += isRawText ? text : (0, _vue_shared.escapeHtml)(text);
		return;
	}
	const isDom2 = !!context.options.platform;
	let isTextNode = false;
	let isInComponentSlot = false;
	let shouldReuseParentText = false;
	if (isDom2) {
		const grandNode = context.parent.parent && context.parent.parent.node;
		function isComponent(node) {
			return !!(node && node.type === 1 && node.tagType === 1);
		}
		isInComponentSlot = parentNode.type === 1 && (parentNode.tagType === 1 || (0, _vue_compiler_dom.isTemplateNode)(parentNode) && isComponent(grandNode));
		shouldReuseParentText = !!(!isInComponentSlot && parentNode.loc.source.startsWith("<slot") && parentNode.type === 1 && parentNode.tag === "template" && grandNode && grandNode.tag === "text" && parentNode.children.every((child) => isTextLike(child)));
		isTextNode = isInComponentSlot || shouldReuseParentText;
	}
	context.template += isDom2 ? isTextNode ? TEXT_NODE_PLACEHOLDER : TEXT_PLACEHOLDER : " ";
	const id = context.reference();
	context.dynamic.isText = isElementChild;
	context.registerEffect(values, {
		type: 6,
		node: context.node,
		element: id,
		values
	});
}
function collectAdjacentText(context) {
	const children = context.parent.node.children;
	const nodes = [];
	const prev = children[context.index - 1];
	let index = prev && prev.type === 2 ? context.index - 1 : context.index;
	for (; index < children.length; index++) {
		const child = children[index];
		if (!isTextLike(child)) break;
		nodes.push(child);
	}
	return nodes;
}
function processTextContainer(children, context) {
	const values = processTextLikeChildren(children, context);
	const literals = values.map((value) => getLiteralExpressionValue(value));
	const text = literals.every((l) => l != null) ? literals.join("") : null;
	if (text !== null && !needsTextNode(context.node, text, false)) context.childrenTemplate = [(0, _vue_shared.escapeHtml)(text)];
	else {
		const textValues = text !== null ? [(0, _vue_compiler_dom.createSimpleExpression)(text, true, context.node.loc)] : values;
		context.childrenTemplate = [context.options.platform ? TEXT_PLACEHOLDER : " "];
		context.registerOperation({
			type: 18,
			node: context.node,
			parent: context.reference()
		});
		context.registerEffect(textValues, {
			type: 6,
			node: context.node,
			element: context.reference(),
			values: textValues,
			generated: true
		});
	}
}
function registerSyntheticTextChild(context, template, values) {
	const id = context.increaseId();
	context.dynamic.children[context.node.children.length] = {
		id,
		flags: 6,
		children: [],
		template: context.pushTemplate(template)
	};
	context.dynamic.hasDynamicChild = true;
	if (values && values.length) context.registerEffect(values, {
		type: 6,
		node: context.node,
		element: id,
		values
	});
	return id;
}
function processCreateElementTextContainer(children, context) {
	registerSyntheticTextChild(context, "", processTextLikeChildren(children, context));
}
/**
* Text that cannot be written into a template string and is created
* imperatively instead: unescaped text starting with "<" (the runtime only
* turns a template into a text node when it does not start with "<", see
* `template()` in runtime-vapor), and text other than ascii whitespace in a
* table part, which the parser would move in front of the table.
*/
function needsTextNode(parent, text, isRawText) {
	return isRawText && text[0] === "<" || !!parent && parent.type === 1 && parent.ns === 0 && isFosterParentingTag(parent.tag) && !(0, _vue_compiler_dom.isAllWhitespace)(text);
}
function materializeLiteralTextNode(value, context) {
	const id = context.reference();
	context.dynamic.flags |= 6;
	context.dynamic.template = context.pushTemplate("");
	context.registerEffect([value], {
		type: 6,
		node: context.node,
		element: id,
		values: [value]
	});
}
function processTextLikeChildren(nodes, context) {
	const exps = [];
	for (const node of nodes) {
		let exp;
		context.nonTemplateNodes.add(node);
		if (node.type === 2) exp = (0, _vue_compiler_dom.createSimpleExpression)(node.content, true, node.loc);
		else exp = node.content;
		if (exp.content) exps.push(exp);
	}
	return exps;
}
function isTextLike(node) {
	return node.type === 5 || node.type === 2;
}
// packages/compiler-vapor/src/transforms/vText.ts
const isRawTextContainer = /*@__PURE__*/ (0, _vue_shared.makeMap)("iframe,noembed,noframes,noscript,script,style,xmp");
function ignoreVTextChildren(node, context, clear) {
	if (!node.children.length) return;
	const dir = (0, _vue_compiler_dom.findDir)(node, "text", true);
	if (!dir) return;
	context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(57, dir.loc));
	if (clear === "node") node.children.length = 0;
	else context.childrenTemplate.length = 0;
}
const transformVText = (dir, node, context) => {
	let { exp, loc } = dir;
	if (!exp) {
		context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(56, loc));
		exp = EMPTY_EXPRESSION;
	}
	ignoreVTextChildren(node, context, "template");
	if ((0, _vue_shared.isVoidTag)(context.node.tag)) return;
	if (node.tagType === 1) return {
		key: (0, _vue_compiler_dom.createSimpleExpression)("textContent", true),
		value: exp,
		toDisplayString: !isConstantVTextExpression(exp, context.options.bindingMetadata)
	};
	const literal = getLiteralExpressionValue(exp);
	const useCreateElement = shouldUseCreateElement(context.node, context);
	if (literal != null && !needsTextNode(node, literal, false)) {
		if (useCreateElement || isRawTextContainer(node.tag)) {
			const id = registerSyntheticTextChild(context, "", [exp]);
			context.registerOperation({
				type: 11,
				node,
				elements: [id],
				parent: context.reference()
			});
		} else context.childrenTemplate = [(0, _vue_shared.escapeHtml)(literal)];
	} else {
		const textExp = literal != null ? (0, _vue_compiler_dom.createSimpleExpression)(literal, true, exp.loc) : exp;
		let id;
		if (useCreateElement) {
			id = registerSyntheticTextChild(context, "");
			context.registerOperation({
				type: 11,
				node,
				elements: [id],
				parent: context.reference()
			});
		} else {
			context.childrenTemplate = [context.options.platform ? TEXT_PLACEHOLDER : " "];
			context.registerOperation({
				type: 18,
				node,
				parent: context.reference()
			});
		}
		context.registerEffect([textExp], {
			type: 6,
			node,
			element: useCreateElement ? id : context.reference(),
			values: [textExp],
			generated: !useCreateElement
		});
	}
};
function isConstantVTextExpression(exp, bindings) {
	if (isConstantExpression(exp, bindings)) return true;
	if (exp.ast === null) {
		const type = bindings[exp.content];
		return type === "setup-const" || type === "literal-const";
	}
	if (!exp.ast) return false;
	let isConstant = true;
	(0, _vue_compiler_dom.walkIdentifiers)(exp.ast, (id, parent, _parentStack, isReferenced) => {
		if (parent && (0, _vue_compiler_dom.isStaticPropertyKey)(id, parent)) return;
		if (isReferenced && (bindings[id.name] || !(0, _vue_shared.isGloballyAllowed)(id.name) && id.name !== "require") || (parent === null || parent === void 0 ? void 0 : parent.type) === "CallExpression" || (parent === null || parent === void 0 ? void 0 : parent.type) === "NewExpression" || (parent === null || parent === void 0 ? void 0 : parent.type) === "MemberExpression") isConstant = false;
	}, true);
	return isConstant;
}
// packages/compiler-vapor/src/errors.ts
function createVaporCompilerError(code, loc) {
	return (0, _vue_compiler_dom.createCompilerError)(code, loc, VaporErrorMessages);
}
const VaporErrorCodes = {
	"X_V_PLACEHOLDER": 100,
	"100": "X_V_PLACEHOLDER",
	"X_DYNAMIC_FLATTEN_NOT_SUPPORTED": 101,
	"101": "X_DYNAMIC_FLATTEN_NOT_SUPPORTED",
	"X_V_MEMO_NOT_SUPPORTED": 102,
	"102": "X_V_MEMO_NOT_SUPPORTED",
	"X_VNODE_HOOKS_NOT_SUPPORTED": 103,
	"103": "X_VNODE_HOOKS_NOT_SUPPORTED",
	"__EXTEND_POINT__": 104,
	"104": "__EXTEND_POINT__"
};
const VaporErrorMessages = {
	[100]: `[placeholder]`,
	[101]: "The value of flatten attribute must be a static boolean value.",
	[102]: "v-memo is not supported in Vapor mode and will be ignored.",
	[103]: "@vue:xxx per-element lifecycle events are not supported in Vapor mode and will be ignored.",
	[104]: ``
};
// packages/compiler-vapor/src/transforms/transformElement.ts
const isReservedProp = /*#__PURE__*/ (0, _vue_shared.makeMap)(",key,ref,ref_for,ref_key,");
/**
* `true-value` / `false-value` are only read back by `v-model` on a checkbox,
* and they are dropped from the ssr output, so a checkbox that only carries
* them in the template has nothing left to read from after hydration. A
* dynamic `type` can still make the element a checkbox at runtime.
*/
function isCheckboxValueProp(node, key) {
	if (node.tag !== "input" || key !== "true-value" && key !== "false-value") return false;
	const type = findProp$1(node, "type");
	return type ? type.type === 7 || type.value.content === "checkbox" : (0, _vue_compiler_dom.hasDynamicKeyVBind)(node);
}
/**
* Props the template string cannot carry, so they have to be applied by a
* runtime prop setter instead:
* - `innerHTML` / `textContent` are dom properties that set the element's
*   content; as a content attribute they would only sit on the element and
*   the content would never be written, so vdom always sets them as a dom
*   property too, see `shouldSetAsProp`
* - `<textarea>` / `<select>` ignore a `value` content attribute, the value
*   only takes effect as a dom property - which is where vdom sends it too,
*   see `shouldSetAsProp`
* - `true-value` / `false-value`, see `isCheckboxValueProp`
* - camelCase dom properties like `defaultValue`, which the parser would
*   lowercase into a dead attribute outside svg (but not `tabIndex`)
*/
function isRuntimeOnlyProp(node, key) {
	return key === "innerHTML" || key === "textContent" || key === "value" && (node.tag === "textarea" || node.tag === "select") || isCheckboxValueProp(node, key) || node.ns !== 1 && /^[a-z]+[A-Z]/.test(key) && !(0, _vue_shared.isKnownHtmlAttr)(key.toLowerCase());
}
/**
* Props `v-model` reads back off the element as raw values (`_value`,
* `_trueValue`, `_falseValue`), so a number literal bound to them has to keep
* its type - vdom bails on `<option :value="1">` in its own static
* stringification for the same reason.
*
* Deliberately wider than `isRuntimeOnlyProp`: a literal `<input value="1">`
* belongs in the template string, only the type of a *bound* number has to
* survive. So `v-bind` consults both, `transformNativeElement` only that
* one.
*/
function isModelValueProp(node, key) {
	const { tag } = node;
	return key === "value" && (tag === "input" || tag === "option" || tag === "textarea" || tag === "select") || isCheckboxValueProp(node, key);
}
/**
* Boolean attributes are folded into the template from the value itself, which
* needs the type it was written with: `:disabled="0"` is `false`, while the
* `"0"` a stringified template attribute would carry is `true`. `hidden` is
* not a boolean attribute - it also takes `until-found` - but a number means
* the same thing there.
*/
function isFoldableBooleanAttr(key) {
	return (0, _vue_shared.isBooleanAttr)(key) || key === "hidden";
}
const transformElement = (node, context) => {
	let effectOrder = context.order;
	const getEffectOrder = () => ++effectOrder;
	let operationIndex = context.block.operation.length;
	const getOperationIndex = () => operationIndex++;
	if (node.type === 1 && (node.tagType === 0 || node.tagType === 1) && node.children.length) {
		ignoreVHtmlChildren(node, context, "node");
		ignoreVTextChildren(node, context, "node");
	}
	let parentSlots;
	if (node.type === 1 && (node.tagType === 1 || shouldUseCreateElement(node, context))) {
		parentSlots = context.slots;
		context.slots = [];
	}
	return function postTransformElement() {
		({node} = context);
		if (!(node.type === 1 && (node.tagType === 0 || node.tagType === 1))) return;
		const useCreateElement = shouldUseCreateElement(node, context);
		const isComponent = node.tagType === 1 || useCreateElement;
		const isDynamicComponent = isComponentTag(node.tag);
		const staticKey = dynamicComponentKeys.has(node) ? void 0 : resolveStaticKey(node, context, isComponent);
		const propsResult = buildProps(node, context, isComponent, isDynamicComponent, getEffectOrder);
		const singleRoot = context.isSingleRoot;
		if (isComponent) transformComponentElement(node, propsResult, staticKey, context.hasCommentSibling ? 3 : singleRoot || context.isSlotRoot && !useCreateElement && 2, context, isDynamicComponent, useCreateElement);
		else transformNativeElement(node, propsResult, staticKey, singleRoot, context, getEffectOrder, context.root === context.effectiveParent || canOmitEndTag(node, context), getOperationIndex);
		if (parentSlots) context.slots = parentSlots;
	};
};
function canOmitEndTag(node, context) {
	const { block, parent } = context;
	if (!parent) return false;
	if (!(context.templateScope & 128) || block !== parent.block) return true;
	if (context.templateCloseTags && (context.templateCloseTags.has(node.tag) || context.templateCloseTags.has("form") || context.templateCloseTags.has("li") && (node.tag === "ul" || node.tag === "ol") || (0, _vue_shared.isAlwaysCloseTag)(node.tag) || (0, _vue_shared.isFormattingTag)(node.tag)) || context.templateCloseBlocks && isSpecialTag(node.tag)) return false;
	if ((0, _vue_shared.isAlwaysCloseTag)(node.tag) && !context.isOnRightmostPath) return false;
	if ((0, _vue_shared.isFormattingTag)(node.tag) || parent.node.type === 1 && (node.tag === parent.node.tag || parent.node.ns !== 0 && node.ns !== parent.node.ns)) return context.isOnRightmostPath;
	return context.isLastEffectiveChild;
}
function getChildTemplateCloseState(context) {
	const { node } = context;
	if (node.type !== 1 || node.tagType !== 0 || shouldUseCreateElement(node, context)) return;
	const inheritedTags = context.templateCloseTags;
	const inheritedBlocks = context.templateCloseBlocks;
	if (canOmitEndTag(node, context) || (0, _vue_shared.isVoidTag)(node.tag)) return inheritedTags || inheritedBlocks ? {
		tags: inheritedTags,
		blocks: inheritedBlocks
	} : void 0;
	const tags = new Set(inheritedTags);
	tags.add(node.tag);
	return {
		tags,
		blocks: !popsOpenDescendants(node.tag)
	};
}
/**
* The parent whose template string the element would be written into: a
* plain element in the same block that is not created with createElement.
*/
function getTemplateParent(context) {
	const { parent, block } = context;
	if (!parent || block !== parent.block) return;
	const parentNode = parent.node;
	if (parentNode.type === 1 && parentNode.tagType === 0 && !shouldUseCreateElement(parentNode, parent)) return parent;
}
function transformComponentElement(node, propsResult, staticKey, root, context, isDynamicComponent, useCreateElement) {
	let dynamicComponent = isDynamicComponent ? resolveDynamicComponent(node) : void 0;
	let { tag } = node;
	let asset = !useCreateElement;
	let isTransitionGroup = false;
	if (!dynamicComponent && !useCreateElement) {
		const { isEasyComponent } = context.options;
		const isProp = findProp$1(node, "is");
		if (isProp && isProp.type === 6 && isVueIsValue(isProp)) tag = isProp.value.content.slice(4);
		const isEasyCom = isEasyComponent && isEasyComponent(tag);
		if (!isEasyCom) {
			const slotScopeTag = resolveSlotScopeReference(tag, context);
			const resolved = slotScopeTag || resolveSetupReference(tag, context);
			if (resolved) {
				tag = resolved;
				asset = false;
			}
			const builtInTag = isBuiltInComponent(tag);
			if (builtInTag) {
				tag = builtInTag;
				asset = false;
				isTransitionGroup = builtInTag === "VaporTransitionGroup";
			}
			if (builtInTag === "VaporKeepAlive") {
				const slots = context.slots.find((slots) => slots.slotType === 0);
				const block = slots && slots.slots.default;
				if (block && block.returns.length > 1) {
					const { children } = node;
					context.options.onError((0, _vue_compiler_dom.createCompilerError)(47, {
						start: children[0].loc.start,
						end: children[children.length - 1].loc.end,
						source: ""
					}));
				}
			}
			let slotScopeNamespace;
			const dotIndex = tag.indexOf(".");
			if (dotIndex > 0) {
				slotScopeNamespace = resolveSlotScopeReference(tag.slice(0, dotIndex), context);
				const ns = slotScopeNamespace || resolveSetupReference(tag.slice(0, dotIndex), context);
				if (ns) {
					tag = ns + tag.slice(dotIndex);
					asset = false;
				}
			}
			if (slotScopeTag && !builtInTag || slotScopeNamespace) {
				dynamicComponent = (0, _vue_compiler_dom.createSimpleExpression)(tag, false, node.loc);
				dynamicComponent.ast = (0, _vue_compiler_dom.isSimpleIdentifier)(tag) ? null : (0, _babel_parser.parseExpression)(`(${tag})`, getParserOptions(context.options.expressionPlugins));
			}
		}
		if (asset) {
			if (!isEasyCom && context.selfName && (0, _vue_shared.capitalize)((0, _vue_shared.camelize)(tag)) === context.selfName) tag += `__self`;
			context.component.add(tag);
		}
	}
	const props = propsResult[0] ? propsResult[1] : [propsResult[1]];
	if (staticKey && !useCreateElement && !context.options.platform) {
		const keyProp = {
			key: (0, _vue_compiler_dom.createSimpleExpression)("key", true),
			values: [staticKey]
		};
		if ((0, _vue_shared.isArray)(props[0])) props[0].push(keyProp);
		else props.unshift([keyProp]);
	}
	let wrapperNs;
	if (isTransitionGroup) {
		const { getNamespace } = context.options;
		if (node.ns) wrapperNs = [node.ns];
		else if (!getNamespace || getNamespace === _vue_compiler_dom.parserOptions.getNamespace) {
			const tagProp = findProp$1(node, "tag");
			if (tagProp && tagProp.type === 6) {
				const wrapperTag = tagProp.value.content;
				const ns = _vue_compiler_dom.parserOptions.getNamespace(wrapperTag, void 0, node.ns);
				if (ns) wrapperNs = [ns, wrapperTag];
			}
		}
	}
	context.dynamic.flags |= 6;
	const id = context.reference();
	const flatten = extractElementFlatten(node, propsResult, context);
	context.dynamic.operation = {
		type: 12,
		node,
		id,
		...context.effectBoundary(),
		tag,
		props,
		asset,
		root,
		slots: [...context.slots],
		once: context.inVOnce,
		dynamic: dynamicComponent,
		useCreateElement,
		customElement: useCreateElement && context.options.isCustomElement(node.tag) || void 0,
		flatten,
		ns: node.ns || void 0,
		wrapperNs,
		key: dynamicComponentKeys.get(node)
	};
	if (staticKey && (context.options.platform || useCreateElement || dynamicComponent)) context.registerOperation(createSetBlockKey(id, staticKey, node));
	context.slots = [];
}
function extractElementFlatten(node, propsResult, context, reportInvalid = true) {
	if (!context.options.platform) return;
	const flatten = extractStaticBooleanProp(propsResult, "flatten", reportInvalid ? (loc) => {
		context.options.onError(createVaporCompilerError(101, loc));
	} : void 0);
	if (flatten != null) node.flatten = flatten;
	return flatten;
}
function extractStaticBooleanProp(propsResult, name, onInvalid) {
	const groups = propsResult[0] ? propsResult[1] : [propsResult[1]];
	for (const props of groups) {
		if (!Array.isArray(props)) continue;
		for (let i = 0; i < props.length; i++) {
			const prop = props[i];
			if (prop.key.isStatic && prop.key.content === name && !prop.handler && !prop.model) {
				const value = parseStaticAttrBooleanExpression(prop.values[0]);
				props.splice(i, 1);
				if (value == null) {
					onInvalid && onInvalid(prop.values[0].loc);
					return;
				}
				return value;
			}
		}
	}
}
function isVueIsValue(prop) {
	return !!prop.value && prop.value.content.startsWith("vue:");
}
function resolveDynamicComponent(node) {
	const isProp = findProp$1(node, "is", false, true);
	if (!isProp) return;
	if (isProp.type === 6) return isProp.value && (0, _vue_compiler_dom.createSimpleExpression)(isProp.value.content, true);
	else return isProp.exp || (0, _vue_shared.extend)((0, _vue_compiler_dom.createSimpleExpression)(`is`, false, isProp.arg.loc), { ast: null });
}
function resolveSlotScopeReference(name, context) {
	const camelName = (0, _vue_shared.camelize)(name);
	for (const reference of [
		name,
		camelName,
		(0, _vue_shared.capitalize)(camelName)
	]) {
		let parent = context.parent;
		while (parent) {
			const { node } = parent;
			if (node.type === 1) {
				const slot = findDir$7(node, "slot");
				if (slot && hasScopeBinding(reference, slot.exp)) return reference;
				const vFor = findDir$7(node, "for");
				const aliases = vFor && vFor.forParseResult;
				if (aliases && [
					aliases.value,
					aliases.key,
					aliases.index
				].some((exp) => hasScopeBinding(reference, exp))) break;
			}
			parent = parent.parent;
		}
	}
}
function hasScopeBinding(name, exp) {
	return exp && (exp.ast ? exp.ast.params.some((param) => (0, _vue_compiler_dom.extractIdentifiers)(param).some((id) => id.name === name)) : exp.content === name);
}
function resolveSetupReference(name, context) {
	const bindings = context.options.bindingMetadata;
	if (!bindings || bindings.__isScriptSetup === false) return;
	const camelName = (0, _vue_shared.camelize)(name);
	const PascalName = (0, _vue_shared.capitalize)(camelName);
	const checkType = (type) => {
		if (bindings[name] === type) return name;
		if (bindings[camelName] === type) return camelName;
		if (bindings[PascalName] === type) return PascalName;
	};
	return checkType("setup-const") || checkType("setup-reactive-const") || checkType("literal-const") || checkType("setup-let") || checkType("setup-ref") || checkType("setup-maybe-ref") || checkType("props");
}
const dynamicKeys = [
	"indeterminate",
	"volume",
	"playbackRate",
	"defaultPlaybackRate",
	"currentTime",
	"valueAsNumber"
];
const inputValueDepKeys = [
	"type",
	"min",
	"max",
	"step"
];
const NEEDS_QUOTES_RE = /[\s"'`=<>]/;
const LEADING_NEWLINE_RE = /^\r?\n/;
const UNSAFE_ATTR_NAME_RE = /[\u0000-\u0020"'<=/>]/;
const selectStatePropRE = /^(?:multiple|size|selectedIndex|innerHTML|innerText|textContent|length)$/i;
function isSelectFallthroughRoot(context) {
	if (context.isSingleRoot || context.isSlotRoot) return true;
	const { effectiveParent } = context;
	if (!effectiveParent || effectiveParent.node.type !== 1 || !isTransitionNode(effectiveParent.node)) return false;
	for (let parent = context.parent; parent && parent !== effectiveParent; parent = parent.parent) if (parent.node.type !== 1 || findDir$7(parent.node, "for") || !hasSingleRootChild(parent.node.children)) return false;
	return true;
}
function resolveSelectSync(node, context, binding) {
	var _context$block$effect;
	if (isSelectFallthroughRoot(context)) return "owner";
	for (const prop of node.props) {
		if (prop.type !== 7) continue;
		const { name, arg } = prop;
		if (name === "bind") {
			if (!arg || !(0, _vue_compiler_dom.isStaticExp)(arg) || selectStatePropRE.test((0, _vue_shared.camelize)(arg.content)) || binding === "model" && arg.content === "value") return "owner";
		} else if (name === "html" || name === "text" || name === "model" && binding !== "model" || !(0, _vue_shared.isBuiltInDirective)(name)) return "owner";
	}
	if (!context.dynamic.hasDynamicChild) return;
	const first = (_context$block$effect = context.block.effect[context.effectIndex]) === null || _context$block$effect === void 0 ? void 0 : _context$block$effect.operations[0];
	if (first && (!("element" in first) || first.element !== context.dynamic.id)) return "owner";
	let list;
	for (const [i, child] of context.dynamic.children.entries()) {
		if (child.hasDynamicChild) return "owner";
		if (!child.operation && child.id === void 0) continue;
		const option = node.children[i];
		if (option.type !== 1 || option.tag !== "option" || option.props.some((p) => p.type === 7 && !(0, _vue_shared.isBuiltInDirective)(p.name))) return "owner";
		if (child.operation) {
			if (list || child.operation.type !== 16 || child.operation.component || option.children.some((c) => c.type === 1)) return "owner";
			list = child.operation;
		}
	}
	if (list) {
		list.render.select = context.reference();
		return "local";
	}
}
function isDataProp(prop) {
	const name = prop.key.content;
	return prop.key.isStatic && name.length > 5 && name.startsWith("data-");
}
function transformNativeElement(node, propsResult, staticKey, singleRoot, context, getEffectOrder, omitEndTag, getOperationIndex) {
	const isDom2 = !!context.options.platform;
	if (isDom2) omitEndTag = false;
	const { tag } = node;
	const { scopeId } = context.options;
	const isSVG = node.ns === 1;
	const isSelect = tag === "select";
	const childEffectEnd = context.block.effect.length;
	let hasSelectValue = isSelect && propsResult[0];
	const hasDynamicKeys = isSelect && node.props.some((prop) => prop.type === 7 && (prop.name === "bind" || prop.name === "on") && (!prop.arg || !(0, _vue_compiler_dom.isStaticExp)(prop.arg)));
	let template = "";
	template += `<${tag}`;
	if (scopeId) template += ` ${scopeId}`;
	if (isDom2) {
		if (context.effectiveParent === context.root) template += ` gen-vue-id=""`;
		if (singleRoot) {
			template += ` gen-flag-flatten=""`;
			const rootElementTagName = context.options.rootElementTagName;
			if (rootElementTagName) {
				template += ` custom-tag-name="${rootElementTagName}"`;
				if (context.options.rootElementFromUniModule) template += ` gen-root-custom-native="${rootElementTagName}"`;
			}
		}
	}
	const dynamicProps = [];
	if (propsResult[0]) {
		const [, dynamicArgs, expressions] = propsResult;
		context.registerEffect(expressions, {
			type: 4,
			node,
			element: context.reference(),
			props: dynamicArgs,
			tag,
			root: singleRoot && context.effectiveParent === context.root && context.options.componentType === "component",
			isSVG,
			once: isSelect && context.inVOnce
		}, getEffectOrder);
		if (isSelect && !context.inVOnce) context.registerEffect([], {
			type: 5,
			node,
			element: context.reference(),
			props: dynamicArgs
		}, void 0, true);
	} else {
		const changeProps = [];
		if (isDom2) {
			const resolveChangeProp = context.options.resolveChangeProp;
			if (resolveChangeProp) changeProps.push(...resolveChangeProp(propsResult[1], context));
			const checkStaticProp = context.options.checkStaticProp;
			if (checkStaticProp) {
				const props = propsResult[1];
				const indicesToRemove = [];
				for (let i = 0; i < props.length; i++) {
					const prop = props[i];
					const { key, values } = prop;
					if (isDataProp(prop) || key.content.startsWith("change:") || changeProps.includes(key.content)) continue;
					if (key.isStatic && values.length === 1 && !["class", "style"].includes(key.content)) {
						let endLoc = values[0].loc;
						if (endLoc === _vue_compiler_dom.locStub) endLoc = key.loc;
						if (!checkStaticProp(values.length === 1 && values[0].isStatic, key.content, values[0].content, {
							start: key.loc.start,
							end: endLoc.end
						}, node, context)) indicesToRemove.push(i);
					}
				}
				for (let i = indicesToRemove.length - 1; i >= 0; i--) props.splice(indicesToRemove[i], 1);
			}
			if (extractElementFlatten(node, propsResult, context, false)) template += ` flatten`;
		}
		let hasStaticStyle = false;
		let hasClass = false;
		const datasetProps = [];
		const appendTemplateProp = (key, value = "") => {
			template += ` ${key}`;
			if (key === "style" && !singleRoot) setVShowDisplay(node, value, context);
			if (value) {
				const escapedValue = escapeAttrValue(value);
				template += NEEDS_QUOTES_RE.test(value) ? `="${escapedValue}"` : `=${escapedValue}`;
			}
		};
		const needsOrderedProps = tag === "input" && propsResult[1].some(({ key, modifier }) => key.content === "valueAsNumber" && modifier !== "^");
		const nativeOnProps = [];
		let props = propsResult[1];
		const valueProp = props.find(({ key, modifier }) => key.isStatic && key.content === "value" && (!modifier || isSelect && modifier === "."));
		const selectSync = isSelect && valueProp && !context.inVOnce && (hasDynamicKeys || !valueProp.values.every((exp) => isConstantBinding$1(exp, context.options.bindingMetadata))) ? resolveSelectSync(node, context, "value") : void 0;
		if (valueProp) {
			hasSelectValue = isSelect;
			props = [...props.filter((p) => p !== valueProp), valueProp];
		}
		let hasEffect = false;
		let hasClassEffect = false;
		let hasValueDep = false;
		for (const prop of props) {
			const { key, values } = prop;
			const canStringifyAttrName = key.isStatic && !UNSAFE_ATTR_NAME_RE.test(key.content);
			let foldedValue;
			if (isDom2) {
				if (isDataProp(prop)) {
					datasetProps.push(prop);
					continue;
				}
				if (key.content.startsWith("change:")) {
					dynamicProps.push(key.content);
					values[0].isStatic = false;
					context.registerEffect(values, {
						type: 20,
						node,
						prop
					}, getEffectOrder);
					continue;
				}
				if (key.content === "class") hasClass = true;
			}
			if (!prop.modifier && (0, _vue_shared.isOn)(key.content)) {
				if (!(0, _vue_shared.isModelListener)(key.content)) {
					const operation = {
						type: 3,
						node,
						element: context.reference(),
						prop,
						tag,
						isSVG
					};
					operation.effect = context.registerEffect(values, operation, getEffectOrder, needsOrderedProps && hasEffect);
					hasEffect = operation.effect || hasEffect;
				}
			} else if (canStringifyAttrName && context.imports.some((imported) => values[0].content.includes(imported.exp.content))) template += ` ${key.content}="${IMPORT_EXP_START}${values[0].content}${IMPORT_EXP_END}"`;
			else if (canStringifyAttrName && (prop.modifier !== "." || isDom2 && (key.content === "class" || key.content === "hover-class" || key.content === "style")) && values.length === 1 && (values[0].isStatic || values[0].content === "''") && !dynamicKeys.includes(key.content) && !isRuntimeOnlyProp(node, key.content) && !(prop === valueProp && hasValueDep)) {
				if (isDom2 && key.content === "style") {
					hasStaticStyle = true;
					const checkStaticStyle = context.options.checkStaticStyle;
					if (checkStaticStyle) checkStaticStyle(values[0].content, {
						start: key.loc.start,
						end: values[0].loc.end
					}, node, context);
				}
				if (isDom2 && (key.content === "class" || key.content === "hover-class" || key.content === "style" && context.options.disableStaticStyle)) {
					dynamicProps.push(key.content);
					context.registerEffect(values, {
						type: 3,
						node,
						element: context.reference(),
						prop,
						tag,
						isSVG
					}, getEffectOrder, false, getOperationIndex);
					continue;
				}
				const value = values[0].content === "''" ? "" : values[0].content;
				appendTemplateProp(key.content, value);
			} else if (canStringifyAttrName && !prop.modifier && isFoldableBooleanAttr(key.content) && (foldedValue = foldBooleanAttrValue(key.content, values)) != null) {
				if (foldedValue) appendTemplateProp(key.content);
			} else if (canStringifyAttrName && !prop.modifier && !isDom2 && hasBoundValue(values) && (foldedValue = key.content === "class" ? foldClassValues(values) : key.content === "style" ? foldStyleValues(values) : void 0) != null) {
				if (foldedValue) appendTemplateProp(key.content, foldedValue);
			} else if (!prop.modifier && (0, _vue_shared.isNativeOn)(key.content)) nativeOnProps.push(prop);
			else {
				const isSelectValue = isSelect && prop === valueProp;
				const classToggle = key.content === "class" && !prop.modifier && !props.some((p) => p !== prop && /^(class|className)$/i.test(p.key.content));
				if (classToggle && canToggleToEmptyClass(values)) appendTemplateProp("class");
				const effect = context.registerEffect(values, {
					type: 3,
					node,
					isChangeProp: changeProps.includes(key.content),
					element: context.reference(),
					prop,
					tag,
					isSVG,
					classToggle,
					selectSync: isSelectValue ? selectSync : void 0
				}, isSelectValue ? void 0 : getEffectOrder, isSelectValue || hasClassEffect && key.content === "className" || (needsOrderedProps || tag === "input" && prop === valueProp) && hasEffect);
				hasEffect = effect || hasEffect;
				if (key.content === "class") hasClassEffect = effect;
				if (tag === "input" && inputValueDepKeys.includes(key.content)) hasValueDep = true;
			}
		}
		if (hasStaticStyle && hasClass) template += ` ext:style`;
		if (datasetProps.length) {
			const expressions = datasetProps.flatMap((prop) => prop.values);
			context.registerEffect(expressions, {
				type: 3,
				node,
				element: context.reference(),
				prop: {
					...datasetProps[0],
					datasetProps
				},
				tag,
				root: singleRoot && context.effectiveParent === context.root && context.options.componentType === "component",
				isSVG
			}, getEffectOrder);
		}
		if (nativeOnProps.length) context.registerEffect(nativeOnProps.flatMap(({ values }) => values), {
			type: 4,
			element: context.reference(),
			props: [nativeOnProps],
			node,
			tag,
			isSVG
		}, getEffectOrder);
		if (isSelect && !selectSync && !context.inVOnce && isSelectFallthroughRoot(context) && !findDir$7(node, "model") && (context.dynamic.hasDynamicChild || context.block.effect.length > context.effectIndex || node.props.some((prop) => prop.type === 7 && (prop.name === "show" || !(0, _vue_shared.isBuiltInDirective)(prop.name) || prop.name === "bind" && (0, _vue_compiler_dom.isStaticArgOf)(prop.arg, "ref"))))) context.registerOperation({
			type: 5,
			node,
			element: context.reference(),
			props: []
		});
	}
	if (hasSelectValue && context.inVFor) {
		const effects = context.block.effect;
		for (let i = context.effectIndex; i < effects.length; i++) {
			const effect = effects[i];
			if (i < childEffectEnd || effect.operations.some((op) => op.type === 4 || op.type === 3 && selectStatePropRE.test(op.prop.key.content))) effect.noLift = true;
		}
	}
	let children = context.childrenTemplate.join("");
	if (node.ns === 0 && _vue_compiler_dom.parserOptions.isIgnoreNewlineTag(tag) && LEADING_NEWLINE_RE.test(children)) children = `\n` + children;
	template += `>` + children;
	if (!(0, _vue_shared.isVoidTag)(tag) && !omitEndTag) template += `</${tag}>`;
	context.templateRoot = singleRoot;
	if (context.parent && context.parent.node.type === 1 && !(0, _vue_compiler_dom.isValidHTMLNesting)(context.parent.node.tag, tag) || !(context.templateScope & 128) && getTemplateParent(context) !== void 0) {
		context.reference();
		context.dynamic.template = context.pushTemplate(template);
		context.dynamic.flags |= 6;
	} else context.template += template;
	if (staticKey) context.registerOperation(createSetBlockKey(context.reference(), staticKey, node));
}
/**
* Templates are parsed as html again at runtime, so a value written into one
* has to survive that round trip unchanged. The parser has already decoded the
* character references in a static value, and `&` would start a second round
* of decoding, turning `&amp;lt;` into `<` instead of `&lt;`. This is the same
* reason the vdom static stringifier escapes values before putting them into
* an html string (`escapeHtml` in `stringifyStatic`).
*
* Character references are all this fixes. `<`, `>`, `'` and whitespace need no
* escaping because `NEEDS_QUOTES_RE` already puts every value containing them
* inside double quotes, where they stand for themselves. A CR or a NUL in the
* value does still come out differently than in vdom, but that is a class of
* its own: the parser normalizes both away while preprocessing its input, and
* it does so for comment data and for text in `<pre>` and `<textarea>` just the
* same, where a NUL cannot be written back at all.
*/
function escapeAttrValue(value) {
	return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}
function foldBooleanAttrValue(key, values) {
	if (values.length !== 1) return;
	const evaluated = evaluateConstantExpression(values[0]);
	if (!evaluated) return;
	const value = evaluated.value;
	if (key === "hidden" && typeof value === "number") return (0, _vue_shared.includeBooleanAttr)(value);
	if (value === true || value === false || value == null) return (0, _vue_shared.includeBooleanAttr)(value);
}
function foldStyleValues(values) {
	const evaluatedValues = [];
	for (const value of values) {
		const evaluated = evaluateConstantExpression(value);
		if (!evaluated || !isStaticStyleValue(evaluated.value)) return;
		evaluatedValues.push(evaluated.value);
	}
	const normalized = (0, _vue_shared.normalizeStyle)(evaluatedValues.length === 1 ? evaluatedValues[0] : evaluatedValues);
	return (0, _vue_shared.stringifyStyle)(normalized);
}
function setVShowDisplay(node, style, context) {
	const vShow = findDir$7(node, "show");
	const display = vShow && (0, _vue_shared.parseStringStyle)(style).display;
	if (display) {
		const oper = context.block.operation.find((oper) => oper.type === 14 && oper.dir === vShow);
		if (oper) oper.display = display;
	}
}
function isStaticStyleValue(value) {
	if (typeof value === "string") return true;
	if (!value || typeof value !== "object" || Array.isArray(value)) return false;
	for (const key in value) {
		const propValue = value[key];
		if (!isSafeStylePropertyName(key) || !isSafeStylePropertyValue(propValue)) return false;
	}
	return true;
}
function isSafeStylePropertyName(key) {
	return !!key && !/[;:]/.test(key);
}
function isSafeStylePropertyValue(value) {
	return typeof value === "number" || typeof value === "string" && !value.includes(";");
}
function hasBoundValue(values) {
	return values.some((value) => !value.isStatic && value.content !== "''");
}
function foldClassValues(values) {
	let templateValue = "";
	let changed = false;
	for (const value of values) {
		const evaluated = evaluateConstantExpression(value);
		if (evaluated) {
			const normalized = (0, _vue_shared.normalizeClass)(evaluated.value);
			if (normalized) templateValue = appendClass(templateValue, normalized);
			else changed = true;
			continue;
		}
		return;
	}
	return changed || templateValue ? templateValue : void 0;
}
function appendClass(base, value) {
	return base ? value ? `${base} ${value}` : base : value;
}
function getObjectPropertyName(prop) {
	const key = prop.key;
	if (key.type === "Identifier") return key.name;
	else if (key.type === "StringLiteral") return key.value;
	else if (key.type === "NumericLiteral") return String(key.value);
}
function evaluateConstantExpression(node) {
	if (node.isStatic) return { value: node.content };
	const ast = node.ast;
	if (ast === null) {
		if (node.content === "true") return { value: true };
		else if (node.content === "false") return { value: false };
		else if (node.content === "null") return { value: null };
		else if (node.content === "undefined") return { value: void 0 };
	}
	if (!ast) return;
	return evaluateConstantAst(ast);
}
function evaluateConstantAst(node) {
	switch (node.type) {
		case "StringLiteral": return { value: node.value };
		case "NumericLiteral": return { value: node.value };
		case "BooleanLiteral": return { value: node.value };
		case "NullLiteral": return { value: null };
		case "Identifier": return node.name === "undefined" ? { value: void 0 } : void 0;
		case "UnaryExpression":
			if (node.operator === "void") return { value: void 0 };
			else if (node.operator === "-") {
				const value = evaluateConstantAst(node.argument);
				return value && typeof value.value === "number" ? { value: -value.value } : void 0;
			}
			return;
		case "TemplateLiteral": return evaluateTemplateLiteral(node);
		case "ObjectExpression": return evaluateObjectExpression(node);
	}
}
function evaluateTemplateLiteral(node) {
	if (node.type !== "TemplateLiteral") return;
	let value = "";
	for (const [index, quasi] of node.quasis.entries()) {
		value += quasi.value.cooked || "";
		const expression = node.expressions[index];
		if (expression) {
			const evaluated = evaluateConstantAst(expression);
			if (!evaluated) return;
			value += evaluated.value;
		}
	}
	return { value };
}
function evaluateObjectExpression(node) {
	const value = {};
	for (const prop of node.properties) {
		if (prop.type !== "ObjectProperty" || prop.computed) return;
		const key = getObjectPropertyName(prop);
		if (key == null) return;
		const evaluated = evaluateConstantAst(prop.value);
		if (!evaluated) return;
		value[key] = evaluated.value;
	}
	return { value };
}
function resolveStaticKey(node, context, isComponent) {
	if (context.parent.node !== context.block.node) return;
	const keyProp = findProp$1(node, "key", false, true);
	if (!keyProp) return;
	if (keyProp.type === 6) return keyProp.value ? (0, _vue_compiler_dom.createSimpleExpression)(keyProp.value.content, true, keyProp.value.loc) : EMPTY_EXPRESSION;
	const value = keyProp.exp || normalizeBindShorthand(keyProp.arg, context);
	if (isStaticExpression(value, context.options.bindingMetadata)) return resolveExpression(value, isComponent);
}
function createSetBlockKey(element, value, node) {
	return {
		type: 2,
		node,
		element,
		value
	};
}
function buildProps(node, context, isComponent, isDynamicComponent, getEffectOrder) {
	const props = node.props;
	const isSlot = node.tagType === 2;
	if (props.length === 0) return [false, []];
	const dynamicArgs = [];
	const dynamicExpr = [];
	let results = [];
	const deferListeners = !isComponent && !!findDir$7(node, "model") && props.some((prop) => prop.type === 7 && prop.name === "on" && !prop.arg) && mergesListeners(node, context) && props.every((prop) => {
		if (prop.type !== 7 || prop.name !== "bind") return true;
		if (prop.arg) return prop.arg.type === 4 && prop.arg.isStatic;
		if (!prop.exp) return false;
		return !!resolveNativeObjectLiteralBindProps(prop.exp, context, props, prop);
	});
	let listenerResults = [];
	function pushMergeArg(listeners = false) {
		const props = listeners ? listenerResults : results;
		if (props.length) {
			dynamicArgs.push(dedupeProperties(props));
			if (listeners) listenerResults = [];
			else results = [];
		}
	}
	function pushStaticObjectLiteralProps(props) {
		if (dynamicArgs.length) {
			pushMergeArg();
			dynamicArgs.push(props);
		} else results.push(...props.map(toDirectiveResult));
	}
	for (const prop of props) {
		if (prop.type === 7 && !prop.arg) {
			if (prop.name === "bind") {
				if (prop.exp) {
					const objectLiteralProps = isSlot ? void 0 : isComponent ? resolveComponentObjectLiteralBindProps(prop.exp, context, props, prop) : resolveNativeObjectLiteralBindProps(prop.exp, context, props, prop);
					if (objectLiteralProps) {
						if (isComponent) pushStaticObjectLiteralProps(objectLiteralProps);
						else {
							dynamicExpr.push(prop.exp);
							for (const boundProp of objectLiteralProps) {
								const result = toDirectiveResult(boundProp);
								if (deferListeners && (0, _vue_shared.isNativeOn)(boundProp.key.content)) listenerResults.push(result);
								else results.push(result);
							}
						}
					} else {
						dynamicExpr.push(prop.exp);
						pushMergeArg();
						dynamicArgs.push({
							kind: 0,
							value: prop.exp
						});
					}
				} else context.options.onError((0, _vue_compiler_dom.createCompilerError)(34, prop.loc));
				continue;
			} else if (prop.name === "on") {
				if (prop.exp) {
					const objectLiteralProps = isComponent && !isSlot ? resolveComponentObjectLiteralOnProps(prop.exp, context, props, prop) : void 0;
					if (objectLiteralProps) pushStaticObjectLiteralProps(objectLiteralProps);
					else if (isComponent || mergesListeners(node, context)) {
						dynamicExpr.push(prop.exp);
						pushMergeArg(deferListeners);
						dynamicArgs.push({
							kind: 0,
							value: prop.exp,
							handler: true
						});
					} else context.registerEffect([prop.exp], {
						type: 8,
						node,
						element: context.reference(),
						event: prop.exp
					}, getEffectOrder);
				} else context.options.onError((0, _vue_compiler_dom.createCompilerError)(35, prop.loc));
				continue;
			}
		}
		if (prop.type === 6 ? prop.name === "is" && (isDynamicComponent || isVueIsValue(prop)) : isDynamicComponent && prop.name === "bind" && (0, _vue_compiler_dom.isStaticArgOf)(prop.arg, "is")) continue;
		const result = transformProp(prop, node, context);
		if (result) {
			if (deferListeners && !result.handler && (result.modifier || !(0, _vue_shared.isOn)(result.key.content) && !(0, _vue_shared.isNativeOn)(result.key.content))) {
				results.push(result);
				continue;
			}
			dynamicExpr.push(result.key);
			if (!result.handler) dynamicExpr.push(result.value);
			if (deferListeners) listenerResults.push(result);
			else if (isSlot && result.handler && !result.key.isStatic) {
				pushMergeArg();
				dynamicArgs.push([resolveDirectiveResult(result)]);
			} else if (isComponent && !isSlot && !result.key.isStatic) {
				pushMergeArg();
				dynamicArgs.push((0, _vue_shared.extend)(resolveDirectiveResult(result), { kind: 1 }));
			} else results.push(result);
		}
	}
	if (deferListeners) {
		pushMergeArg(true);
		context.registerEffect(dynamicExpr, {
			type: 4,
			element: context.reference(),
			props: dynamicArgs,
			isSVG: node.ns === 1,
			node,
			tag: node.tag,
			listeners: true
		}, getEffectOrder);
		return [false, dedupeProperties(results)];
	}
	if (dynamicArgs.length || results.some(({ key }) => !key.isStatic)) {
		pushMergeArg();
		return [
			true,
			dynamicArgs,
			dynamicExpr
		];
	}
	return [false, dedupeProperties(results)];
}
function resolveObjectLiteralKeys(exp, keyTransform, isValidKey) {
	const ast = exp.ast;
	if (!ast || ast.type !== "ObjectExpression") return;
	const keys = [];
	const knownKeys = /* @__PURE__ */ new Set();
	for (const property of ast.properties) {
		if (property.type !== "ObjectProperty" || property.computed) return;
		let key = getObjectPropertyName(property);
		if (key == null || key === "__proto__") return;
		if (isValidKey && !isValidKey(key)) return;
		if (keyTransform) key = keyTransform(key);
		if (knownKeys.has(key)) return;
		knownKeys.add(key);
		keys.push(key);
	}
	return keys;
}
function materializeObjectLiteralProps(exp, keys, context) {
	const properties = exp.ast.properties;
	return keys.map((key, i) => ({
		key: (0, _vue_compiler_dom.createSimpleExpression)(key, true),
		values: [resolveExpression(createObjectBindSubExpression(exp, properties[i].value, context), true)]
	}));
}
function resolveComponentObjectLiteralBindProps(exp, context, nodeProps, currentProp) {
	const keys = resolveObjectLiteralKeys(exp, void 0, isSafeObjectLiteralBindKey);
	if (!keys || hasComponentObjectLiteralBindConflict(nodeProps, currentProp, keys)) return;
	return materializeObjectLiteralProps(exp, keys, context);
}
const listenerMerge = /* @__PURE__ */ new WeakMap();
function mergesListeners(node, context) {
	if (context.options.platform) return false;
	let merges = listenerMerge.get(node);
	if (merges === void 0) listenerMerge.set(node, merges = resolveListenerMerge(node, context));
	return merges;
}
function resolveListenerMerge(node, context) {
	const props = node.props;
	let hasVOnObject = false;
	let hasStaticListener = false;
	for (const p of props) {
		if (p.type !== 7) continue;
		const arg = p.arg && resolveExpression(p.arg);
		if (p.name === "bind") {
			if (!arg) {
				if (p.exp) {
					const bindProps = resolveNativeObjectLiteralBindProps(p.exp, context, props, p);
					if (!bindProps) return true;
					if (bindProps.some(({ key }) => (0, _vue_shared.isNativeOn)(key.content))) hasStaticListener = true;
				}
			} else if (!arg.isStatic) return true;
			else if (((0, _vue_shared.isOn)(arg.content) || (0, _vue_shared.isNativeOn)(arg.content)) && !(0, _vue_shared.isModelListener)(arg.content) && !p.modifiers.some((m) => m.content === "prop" || m.content === "attr")) hasStaticListener = true;
		} else if (p.name === "on") {
			if (!arg) hasVOnObject = true;
			else if (arg.isStatic && !p.modifiers.some((m) => m.content === "delegate")) hasStaticListener = true;
		}
	}
	return hasVOnObject && hasStaticListener;
}
const nativeObjectLiteralBindProps = /* @__PURE__ */ new WeakMap();
function resolveNativeObjectLiteralBindProps(exp, context, nodeProps, currentProp) {
	let props = nativeObjectLiteralBindProps.get(currentProp);
	if (props === void 0) {
		const keys = resolveObjectLiteralKeys(exp, void 0, isSafeNativeObjectLiteralBindKey);
		props = keys && !hasNativeObjectLiteralBindConflict(nodeProps, currentProp, keys) ? materializeObjectLiteralProps(exp, keys, context) : null;
		nativeObjectLiteralBindProps.set(currentProp, props);
	}
	return props || void 0;
}
function resolveComponentObjectLiteralOnProps(exp, context, nodeProps, currentProp) {
	const keys = resolveObjectLiteralKeys(exp, _vue_shared.toHandlerKey);
	if (!keys || hasComponentObjectLiteralBindConflict(nodeProps, currentProp, keys)) return;
	return materializeObjectLiteralProps(exp, keys, context);
}
function isSafeNativeObjectLiteralBindKey(key) {
	return key !== "" && !UNSAFE_ATTR_NAME_RE.test(key) && isSafeObjectLiteralBindKey(key) && !(0, _vue_shared.isOn)(key) && key.charCodeAt(0) !== 46 && key.charCodeAt(0) !== 94;
}
function isSafeObjectLiteralBindKey(key) {
	return !isReservedProp(key);
}
function hasComponentObjectLiteralBindConflict(props, currentProp, objectLiteralKeys) {
	const keys = createComponentConflictKeySet(objectLiteralKeys);
	for (const prop of props) {
		if (prop === currentProp) continue;
		let key;
		if (prop.type === 6) key = prop.name;
		else if (prop.name === "bind") {
			if (!prop.arg) {
				const bindKeys = getObjectLiteralKeys(prop.exp);
				if (bindKeys && hasComponentKeyOverlap(keys, bindKeys)) return true;
				continue;
			}
			key = getStaticBindKey(prop);
		} else if (prop.name === "on") key = getStaticHandlerKey(prop);
		else if (prop.name === "model") {
			if (hasComponentModelKey(keys, prop)) return true;
		}
		if (key && hasComponentKey(keys, key)) return true;
	}
	return false;
}
function hasComponentModelKey(keys, prop) {
	const { arg } = prop;
	if (arg && (arg.type !== 4 || !arg.isStatic)) return true;
	const key = arg ? arg.content : "modelValue";
	return hasComponentKey(keys, key) || hasComponentKey(keys, `onUpdate:${(0, _vue_shared.camelize)(key)}`) || prop.modifiers.length > 0 && hasComponentKey(keys, (0, _vue_shared.getModifierPropName)(key));
}
function hasNativeObjectLiteralBindConflict(props, currentProp, objectLiteralKeys) {
	const keys = new Set(objectLiteralKeys);
	for (const prop of props) {
		if (prop === currentProp) continue;
		let key;
		if (prop.type === 6) key = prop.name;
		else if (prop.name === "bind") {
			if (!prop.arg) return true;
			key = getStaticBindKey(prop);
			if (!key) return true;
		}
		if (key && keys.has(key)) return true;
	}
	return false;
}
function getStaticBindKey(prop) {
	const { arg } = prop;
	if (!arg || arg.type !== 4 || !arg.isStatic) return;
	let key = arg.content;
	if (isReservedProp(key)) return;
	if (prop.modifiers.some((modifier) => modifier.content === "camel")) key = (0, _vue_shared.camelize)(key);
	return key;
}
function getStaticHandlerKey(prop) {
	const { arg } = prop;
	if (!arg || arg.type !== 4 || !arg.isStatic) return;
	let key = arg.content;
	if (key.startsWith("vue:")) key = `vnode-${key.slice(4)}`;
	const { nonKeyModifiers, eventOptionModifiers } = (0, _vue_compiler_dom.resolveModifiers)(`on${key}`, prop.modifiers, null, prop.loc);
	if (key.toLowerCase() === "click") {
		if (nonKeyModifiers.includes("middle")) key = "mouseup";
		if (nonKeyModifiers.includes("right")) key = "contextmenu";
	}
	key = (0, _vue_shared.toHandlerKey)((0, _vue_shared.camelize)(key));
	const optionPostfix = eventOptionModifiers.map(_vue_shared.capitalize).join("");
	if (optionPostfix) key += optionPostfix;
	return key;
}
function getObjectLiteralKeys(exp) {
	const ast = exp && exp.ast;
	if (!ast || ast.type !== "ObjectExpression") return;
	const keys = /* @__PURE__ */ new Set();
	for (const property of ast.properties) {
		if (property.type !== "ObjectProperty" || property.computed) return;
		const key = getObjectPropertyName(property);
		if (key == null) return;
		keys.add(key);
	}
	return keys;
}
function createComponentConflictKeySet(keys) {
	const normalized = /* @__PURE__ */ new Set();
	for (const key of keys) {
		normalized.add(key);
		normalized.add((0, _vue_shared.camelize)(key));
	}
	return normalized;
}
function hasComponentKey(keys, key) {
	return keys.has(key) || keys.has((0, _vue_shared.camelize)(key));
}
function hasComponentKeyOverlap(left, right) {
	for (const key of right) if (hasComponentKey(left, key)) return true;
	return false;
}
function createObjectBindSubExpression(source, node, context) {
	const start = node.start == null ? 0 : node.start - 1;
	const end = node.end == null ? source.content.length : node.end - 1;
	const content = source.content.slice(start, end);
	const expression = (0, _vue_compiler_dom.createSimpleExpression)(content, false, {
		start: (0, _vue_compiler_dom.advancePositionWithClone)(source.loc.start, source.content, start),
		end: (0, _vue_compiler_dom.advancePositionWithClone)(source.loc.start, source.content, end),
		source: content
	});
	expression.ast = (0, _vue_compiler_dom.isSimpleIdentifier)(content) ? null : (0, _babel_parser.parseExpression)(`(${content})`, getParserOptions(context.options.expressionPlugins));
	return expression;
}
function createStaticStyleExpression(value, context) {
	const content = JSON.stringify((0, _vue_shared.parseStringStyle)(value.content));
	const expression = (0, _vue_compiler_dom.createSimpleExpression)(content, false, value.loc);
	expression.ast = (0, _babel_parser.parseExpression)(`(${content})`, getParserOptions(context.options.expressionPlugins));
	return expression;
}
function transformProp(prop, node, context) {
	let { name } = prop;
	if (prop.type === 6) {
		if (isReservedProp(name) && !(name === "key" && node.tagType === 2)) return;
		return {
			key: (0, _vue_compiler_dom.createSimpleExpression)(prop.name, true, prop.nameLoc),
			value: prop.value ? name === "style" && node.tagType === 1 ? createStaticStyleExpression(prop.value, context) : (0, _vue_compiler_dom.createSimpleExpression)(prop.value.content, true, prop.value.loc) : EMPTY_EXPRESSION
		};
	}
	const directiveTransform = context.options.directiveTransforms[name];
	if (directiveTransform) return directiveTransform(prop, node, context);
	if (!(0, _vue_shared.isBuiltInDirective)(name)) {
		if (node.tagType === 2) {
			context.options.onError((0, _vue_compiler_dom.createCompilerError)(36, prop.loc));
			return;
		}
		const fromSetup = resolveSetupReference(`v-${name}`, context);
		if (fromSetup) name = fromSetup;
		else context.directive.add(name);
		context.registerOperation({
			type: 14,
			node,
			element: context.reference(),
			dir: prop,
			name,
			asset: !fromSetup,
			once: context.inVOnce
		});
	}
}
function dedupeProperties(results) {
	const knownProps = /* @__PURE__ */ new Map();
	const deduped = [];
	for (const result of results) {
		const prop = resolveDirectiveResult(result);
		if (!prop.key.isStatic) {
			deduped.push(prop);
			continue;
		}
		const name = prop.key.content;
		const existing = knownProps.get(name);
		if (existing && existing.handler === prop.handler) {
			if (prop.handler) deduped.push(prop);
			else if (name === "style" || name === "class" || name === "hover-class") mergePropValues(existing, prop);
		} else {
			knownProps.set(name, prop);
			deduped.push(prop);
		}
	}
	return deduped;
}
function resolveDirectiveResult(prop) {
	return (0, _vue_shared.extend)({}, prop, {
		value: void 0,
		values: [prop.value]
	});
}
function toDirectiveResult(prop) {
	return (0, _vue_shared.extend)({}, prop, {
		values: void 0,
		value: prop.values[0]
	});
}
function mergePropValues(existing, incoming) {
	const newValues = incoming.values;
	existing.values.push(...newValues);
}
function shouldUseCreateElement(node, context) {
	return context.options.isCustomElement(node.tag) || node.tagType === 0 && (node.tag === "template" || node.ns !== 0 && isForeignBreakoutTag(node.tag));
}
// packages/compiler-vapor/src/transforms/transformChildren.ts
const transformChildren = (node, context) => {
	const isFragment = node.type === 0 || node.type === 1 && (node.tagType === 3 || node.tagType === 1);
	if (!isFragment && node.type !== 1) return;
	const useCreateElement = node.type === 1 && shouldUseCreateElement(node, context);
	const hostsTemplate = node.type === 1 && node.tagType === 0 && !useCreateElement;
	const childTemplateCloseState = hostsTemplate ? getChildTemplateCloseState(context) : void 0;
	const childScope = hostsTemplate ? enterOpenScope(context.templateScope, node.tag, node.ns) : 0;
	for (const [i, child] of node.children.entries()) {
		const childContext = context.create(child, i);
		const isInSameTemplate = hostsTemplate && child.type === 1 && child.tagType === 0 && keepsInTemplate(child.tag, child.ns, node.tag, childScope);
		const closeState = isInSameTemplate ? childTemplateCloseState : void 0;
		childContext.templateScope = isInSameTemplate ? childScope | 128 : 0;
		childContext.templateCloseTags = closeState && closeState.tags;
		childContext.templateCloseBlocks = !!closeState && closeState.blocks;
		if (!isInSameTemplate) childContext.isOnRightmostPath = true;
		transformNode(childContext);
		const childDynamic = childContext.dynamic;
		const createsNode = isFragment || childContext.template !== "" || childDynamic.template != null || childDynamic.id !== void 0 || childDynamic.operation !== void 0 || childDynamic.hasDynamicChild === true;
		if (isFragment) {
			childContext.reference();
			childContext.registerTemplate();
			if (!(childDynamic.flags & 2) || childDynamic.flags & 4) context.block.returns.push(childContext.dynamic.id);
		} else if (useCreateElement) {
			if (createsNode) {
				childContext.reference();
				childContext.registerTemplate();
				childDynamic.flags |= 6;
			}
		} else context.childrenTemplate.push(childContext.template);
		if (childDynamic.hasDynamicChild || childDynamic.id !== void 0 || childDynamic.flags & 2 || childDynamic.flags & 4) context.dynamic.hasDynamicChild = true;
		childDynamic.type = child.type;
		if (child.type === 1) childDynamic.tag = child.tag;
		if (!createsNode) childDynamic.flags |= 2;
		if (!createsNode) childDynamic.flags |= 2;
		context.dynamic.children[i] = childDynamic;
	}
	if (!isFragment) processDynamicChildren(context, useCreateElement);
};
function processDynamicChildren(context, useCreateElement) {
	const children = context.dynamic.children;
	let lastTemplateIndex = -1;
	for (let i = children.length - 1; i >= 0; i--) if (!(children[i].flags & 2)) {
		lastTemplateIndex = i;
		break;
	}
	let unitIndex = 0;
	for (const [index, child] of children.entries()) if (child.flags & 4) {
		let anchor;
		if (index < lastTemplateIndex) {
			context.childrenTemplate[index] = `<!>`;
			child.flags = child.flags - 2 | 1;
			anchor = child.anchor = context.increaseId();
		}
		if (child.template != null) child.operation = {
			type: 11,
			node: context.node,
			elements: [child.id],
			parent: context.reference(),
			anchor,
			appendIndex: useCreateElement ? unitIndex : void 0
		};
		else if (child.operation && isBlockOperation(child.operation)) {
			child.operation.parent = context.reference();
			if (anchor !== void 0) child.operation.anchor = anchor;
			else child.operation.appendIndex = unitIndex;
		}
		unitIndex++;
	} else if (!(child.flags & 2)) unitIndex++;
	if (context.dynamic.hasDynamicChild) planAccess(children);
}
/**
* Decide how codegen reaches each child it has to hold on to, now that the
* children's flags, anchors and own plans are final. Static, absent and
* appended children need no lookup; a child created by its own operation is
* reached through its anchor at most. Adjacent lookups chain off the previous
* one with `next()`; a placeholder gets a variable only when a lookup chains
* off it, otherwise it is written inline into its single descendant lookup.
*/
function planAccess(children) {
	let index = 0;
	let prev;
	let pending;
	for (const child of children) {
		if (child.flags & 2) continue;
		const id = child.anchor !== void 0 ? child.anchor : child.id;
		let uses = 0;
		if (id === void 0 && child.hasDynamicChild) {
			for (const c of child.children) if (c.access && !c.access.adjacent) uses++;
		}
		if (id === void 0 && uses === 0) {
			pending = void 0;
			index++;
			continue;
		}
		if (pending) {
			pending.kind = 1;
			prev = pending;
			pending = void 0;
		}
		const reusable = prev !== void 0 && prev.kind !== 0;
		let kind;
		if (id !== void 0) kind = 0;
		else if (uses > 1) kind = reusable ? 2 : 1;
		else kind = reusable ? 4 : 3;
		const access = child.access = {
			kind,
			index,
			adjacent: prev !== void 0 && index === prev.index + 1,
			id
		};
		if (kind === 3) pending = access;
		else prev = access;
		index++;
	}
}
// packages/compiler-vapor/src/transforms/vOnce.ts
const transformVOnce = (node, context) => {
	if (node.type === 1 && (0, _vue_compiler_dom.findDir)(node, "once", true)) context.inVOnce = true;
};
// packages/compiler-vapor/src/transforms/vOn.ts
const delegatedEvents = /*#__PURE__*/ (0, _vue_shared.makeMap)("beforeinput,click,dblclick,contextmenu,focusin,focusout,input,keydown,keyup,mousedown,mousemove,mouseout,mouseover,mouseup,pointerdown,pointermove,pointerout,pointerover,pointerup,touchend,touchmove,touchstart");
const transformVOn = (dir, node, context) => {
	let { arg, exp, loc, modifiers } = dir;
	const isComponent = node.tagType === 1;
	const isSlotOutlet = node.tag === "slot";
	if (!exp && !modifiers.length) context.options.onError((0, _vue_compiler_dom.createCompilerError)(35, loc));
	let delegateModifier;
	let nonDelegateModifiers;
	for (let i = 0; i < modifiers.length; i++) {
		const modifier = modifiers[i];
		if (modifier.content === "delegate") {
			delegateModifier || (delegateModifier = modifier);
			nonDelegateModifiers || (nonDelegateModifiers = modifiers.slice(0, i));
		} else if (nonDelegateModifiers) nonDelegateModifiers.push(modifier);
	}
	if (nonDelegateModifiers) modifiers = nonDelegateModifiers;
	arg = isSlotOutlet ? arg : resolveExpression(arg);
	if (arg.isStatic && arg.content.startsWith("vue:")) {
		if (node.tagType === 0) {
			context.options.onWarn(createVaporCompilerError(103, loc));
			return;
		}
		arg = (0, _vue_shared.extend)({}, arg, { content: `vnode-${arg.content.slice(4)}` });
	}
	const { keyModifiers, nonKeyModifiers, eventOptionModifiers } = (0, _vue_compiler_dom.resolveModifiers)(arg.isStatic ? `on${arg.content}` : arg, modifiers, null, loc);
	let keyOverride;
	if (nonKeyModifiers.includes("right")) {
		if (!arg.isStatic) keyOverride = ["click", "contextmenu"];
	} else if (nonKeyModifiers.includes("middle")) {
		if (!arg.isStatic) keyOverride = ["click", "mouseup"];
	}
	arg = normalizeStaticEventArg(arg, nonKeyModifiers);
	if (keyModifiers.length && (0, _vue_compiler_dom.isStaticExp)(arg) && !(0, _vue_compiler_dom.isKeyboardEvent)(`on${arg.content.toLowerCase()}`)) keyModifiers.length = 0;
	if (isComponent || isSlotOutlet || !delegateModifier && arg.isStatic && mergesListeners(node, context)) {
		if (delegateModifier) warnDelegate(context, delegateModifier, ".delegate modifier is only supported on native DOM elements. The modifier will be ignored.");
		return {
			key: arg,
			value: exp || EMPTY_EXPRESSION,
			handler: true,
			handlerModifiers: {
				keys: keyModifiers,
				nonKeys: nonKeyModifiers,
				options: eventOptionModifiers
			}
		};
	}
	const isDelegatableEvent = !!delegateModifier && arg.isStatic && delegatedEvents(arg.content);
	const hasStopHandler = isDelegatableEvent && !eventOptionModifiers.length && hasStopHandlerForStaticEvent(node, arg.content);
	if (delegateModifier && !arg.isStatic) warnDelegate(context, delegateModifier, ".delegate modifier requires a static event name. The listener will be attached directly.");
	else if (delegateModifier && !isDelegatableEvent) warnDelegate(context, delegateModifier, `.delegate modifier is not supported on the "${arg.content}" event. The listener will be attached directly.`);
	const delegate = isDelegatableEvent && !eventOptionModifiers.length && !hasStopHandler;
	const operation = {
		type: 7,
		node,
		element: context.reference(),
		key: arg,
		value: exp,
		modifiers: {
			keys: keyModifiers,
			nonKeys: nonKeyModifiers,
			options: eventOptionModifiers
		},
		keyOverride,
		delegate,
		effect: false
	};
	operation.effect = context.registerEffect([arg], operation);
};
function normalizeStaticEventArg(arg, nonKeyModifiers) {
	if (!arg.isStatic) return arg;
	let normalized = arg;
	const isStaticClick = arg.content.toLowerCase() === "click";
	if (nonKeyModifiers.includes("right") && isStaticClick) normalized = (0, _vue_shared.extend)({}, normalized, { content: "contextmenu" });
	else if (nonKeyModifiers.includes("middle") && isStaticClick) normalized = (0, _vue_shared.extend)({}, normalized, { content: "mouseup" });
	return normalized;
}
function hasStopHandlerForStaticEvent(node, eventName) {
	return node.props.some((prop) => {
		if (prop.type !== 7 || prop.name !== "on" || !prop.arg || prop.arg.type !== 4) return false;
		const arg = resolveExpression(prop.arg);
		if (!arg.isStatic) return false;
		const { nonKeyModifiers } = (0, _vue_compiler_dom.resolveModifiers)(`on${arg.content}`, prop.modifiers, null, prop.loc);
		return nonKeyModifiers.includes("stop") && normalizeStaticEventArg(arg, nonKeyModifiers).content === eventName;
	});
}
function warnDelegate(context, modifier, message) {
	const error = new SyntaxError(message);
	error.loc = modifier.loc;
	context.options.onWarn(error);
}
// packages/compiler-vapor/src/transforms/vShow.ts
const transformVShow = (dir, node, context) => {
	const { exp, loc } = dir;
	if (!exp) {
		context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(62, loc));
		return;
	}
	if (node.tagType === 2) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(36, loc));
		return;
	}
	context.registerOperation({
		type: 14,
		node,
		element: context.reference(),
		dir,
		name: "show",
		builtin: true,
		once: context.inVOnce
	});
};
// packages/compiler-vapor/src/transforms/transformTemplateRef.ts
const transformTemplateRef = (node, context) => {
	if (node.type !== 1 || node.tagType === 3) return;
	const dir = findProp$1(node, "ref", false, true);
	if (!dir) return;
	context.ir.hasTemplateRef = true;
	let value;
	if (dir.type === 7) value = dir.exp || normalizeBindShorthand(dir.arg, context);
	else value = dir.value ? (0, _vue_compiler_dom.createSimpleExpression)(dir.value.content, true, dir.value.loc) : EMPTY_EXPRESSION;
	return () => {
		const { operation } = context.dynamic;
		if ((operation === null || operation === void 0 ? void 0 : operation.type) === 13) operation.hasRef = true;
		const id = context.reference();
		const effect = !isConstantExpression(value, context.options.bindingMetadata);
		context.registerEffect([value], {
			type: 10,
			node,
			element: id,
			value,
			refFor: !!context.inVFor,
			effect
		});
	};
};
// packages/compiler-vapor/src/transforms/vModel.ts
const transformVModel = (dir, node, context) => {
	const { exp, arg } = dir;
	if (!exp) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(41, dir.loc));
		return;
	}
	const rawExp = exp.loc.source;
	const bindingType = context.options.bindingMetadata[rawExp];
	if (bindingType === "props" || bindingType === "props-aliased") {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(44, exp.loc));
		return;
	}
	if (bindingType === "literal-const" || bindingType === "setup-const") {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(45, exp.loc));
		return;
	}
	const expString = exp.content;
	const maybeRef = context.options.inline && (bindingType === "setup-let" || bindingType === "setup-ref" || bindingType === "setup-maybe-ref");
	if (!expString.trim() || !(0, _vue_compiler_dom.isMemberExpression)(exp, context.options) && !maybeRef) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(42, exp.loc));
		return;
	}
	if (isScopeVariable(expString.trim(), context)) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(43, exp.loc));
		return;
	}
	if (node.tagType === 1) return {
		key: arg ? arg : (0, _vue_compiler_dom.createSimpleExpression)("modelValue", true),
		value: exp,
		model: true,
		modelModifiers: dir.modifiers.map((m) => m.content)
	};
	if (dir.arg) context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(59, dir.arg.loc));
	const { tag } = node;
	const isCustomElement = context.options.isCustomElement(tag);
	let modelType = "text";
	if (tag === "input" || tag === "textarea" || tag === "select" || isCustomElement) {
		if (tag === "input" || isCustomElement) {
			const type = (0, _vue_compiler_dom.findProp)(node, "type");
			if (type) {
				if (type.type === 7) modelType = "dynamic";
				else if (type.value) switch (type.value.content) {
					case "radio":
						modelType = "radio";
						break;
					case "checkbox":
						modelType = "checkbox";
						break;
					case "file":
						modelType = void 0;
						context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(60, dir.loc));
						break;
					default: checkDuplicatedValue();
				}
			} else if ((0, _vue_compiler_dom.hasDynamicKeyVBind)(node)) modelType = "dynamic";
			else checkDuplicatedValue();
		} else if (tag === "select") modelType = "select";
		else checkDuplicatedValue();
	} else context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(58, dir.loc));
	if (modelType) context.registerOperation({
		type: 14,
		node,
		element: context.reference(),
		dir,
		name: "model",
		modelType,
		builtin: true,
		once: context.inVOnce
	});
	function checkDuplicatedValue() {
		const value = (0, _vue_compiler_dom.findDir)(node, "bind");
		if (value && (0, _vue_compiler_dom.isStaticArgOf)(value.arg, "value")) context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(61, value.loc));
	}
};
// packages/compiler-vapor/src/transforms/vIf.ts
const transformVIf = createStructuralDirectiveTransform([
	"if",
	"else",
	"else-if"
], processIf);
function processIf(node, dir, context) {
	if (dir.name !== "else" && (!dir.exp || !dir.exp.content.trim())) {
		const loc = dir.exp ? dir.exp.loc : node.loc;
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(28, dir.loc));
		dir.exp = (0, _vue_compiler_dom.createSimpleExpression)(`true`, false, loc);
	}
	context.dynamic.flags |= 2;
	const allowNoScope = context.block === context.root.block;
	if (dir.name === "if") {
		const id = context.reference();
		context.dynamic.loc = dir.loc;
		context.dynamic.flags |= 4;
		const [branch, onExit] = createIfBranch(node, context);
		return () => {
			onExit();
			const operation = {
				type: 15,
				node,
				id,
				...context.effectBoundary(),
				blockShape: encodeIfBlockShape(branch, void 0, allowNoScope),
				condition: dir.exp,
				positive: branch,
				index: context.root.nextIfIndex(),
				once: context.inVOnce || isStaticExpression(dir.exp, context.options.bindingMetadata)
			};
			context.dynamic.operation = operation;
			context.root.ifHeads.set(operation, context.inVOnce);
			const parent = context.parent;
			parent.ifHead = parent.ifTail = operation;
		};
	} else {
		const siblingIf = getSiblingIf(context, true);
		const parent = context.parent;
		const head = parent && parent.ifHead;
		if (!siblingIf || !head) {
			context.options.onError((0, _vue_compiler_dom.createCompilerError)(30, node.loc));
			return;
		}
		const lastIfNode = parent.ifTail;
		context.inVOnce = parent.inVOnce && !isComponentNode(parent.node) || !!context.root.ifHeads.get(head);
		if (dir.name === "else-if" && lastIfNode.negative) context.options.onError((0, _vue_compiler_dom.createCompilerError)(30, node.loc));
		checkSameKey(node, context);
		if (!context.inVOnce) context.node = node = (0, _vue_shared.extend)({}, node, { props: node.props.filter((prop) => prop.type !== 7 || prop.name !== "once") });
		const comments = context.comment;
		if (comments.length) {
			if (!isInTransition(context)) {
				node = wrapTemplate(node, ["else-if", "else"]);
				context.node = node = (0, _vue_shared.extend)({}, node, { children: [...comments, ...node.children] });
			}
			comments.length = 0;
		}
		const [branch, onExit] = createIfBranch(node, context);
		let negative;
		if (dir.name === "else") negative = branch;
		else negative = parent.ifTail = {
			type: 15,
			node,
			id: -1,
			condition: dir.exp,
			elseIfLoc: dir.loc,
			positive: branch,
			index: context.root.nextIfIndex(),
			blockShape: 0,
			once: context.inVOnce || isStaticExpression(dir.exp, context.options.bindingMetadata)
		};
		lastIfNode.negative = negative;
		return () => {
			onExit();
			if (negative.type === 15) negative.blockShape = encodeIfBlockShape(negative.positive, void 0, allowNoScope);
			lastIfNode.blockShape = encodeIfBlockShape(lastIfNode.positive, negative, allowNoScope, context.options.platform ? 1 : 3);
		};
	}
}
function createIfBranch(node, context) {
	context.node = node = wrapTemplate(node, [
		"if",
		"else-if",
		"else"
	]);
	const branch = newBlock(node);
	const exitBlock = context.enterBlock(branch);
	context.reference();
	return [branch, exitBlock];
}
function encodeIfBlockShape(positive, negative, allowNoScope = true, elseIfShape = 3) {
	const positiveNoScope = allowNoScope && canSkipIfBranchScope(positive);
	const negativeNoScope = allowNoScope && negative && negative.type !== 15 && canSkipIfBranchScope(negative);
	return getBlockShape(positive) | getNegativeIfBranchShape(negative, elseIfShape) << 2 | (positiveNoScope ? 32 : 0) | (negativeNoScope ? 64 : 0);
}
function getNegativeIfBranchShape(negative, elseIfShape) {
	if (!negative) return 0;
	return negative.type === 15 ? elseIfShape : getBlockShape(negative);
}
function canSkipIfBranchScope(block) {
	if (block.effect.length || block.operation.length) return false;
	if (!isStaticBranch(block.node)) return false;
	if (block.returns.length === 0 || block.dynamic.children.length !== block.returns.length) return false;
	return block.returns.every((id) => {
		const returned = findReturnedDynamic(block, id);
		return !!(returned && returned.template != null && !returned.operation && !returned.hasDynamicChild && !(returned.flags & 6));
	});
}
function findReturnedDynamic(block, id) {
	return block.dynamic.children.find((child) => child.id === id);
}
function isStaticBranch(node) {
	if (node.type !== 1 || node.tagType !== 3 || node.children.length === 0) return false;
	return node.children.every((child) => isStaticTemplateNode(child));
}
function isStaticTemplateNode(node) {
	if (node.type === 2 || node.type === 3) return true;
	if (node.type !== 1 || node.tagType !== 0) return false;
	for (const prop of node.props) if (prop.type === 7 || prop.name === "ref") return false;
	return node.children.every((child) => isStaticTemplateNode(child));
}
function checkSameKey(node, context) {
	const key = findProp$1(node, "key");
	const parent = context.parent;
	if (!key || !parent) return;
	const siblings = parent.node.children;
	let i = siblings.indexOf(node);
	while (i > 0) {
		const sibling = siblings[--i];
		if ((0, _vue_compiler_dom.isCommentOrWhitespace)(sibling)) continue;
		if (sibling.type !== 1) return;
		const dir = sibling.props.find((prop) => prop.type === 7 && (prop.name === "if" || prop.name === "else-if"));
		if (!dir) return;
		if (isSameKey(findProp$1(sibling, "key"), key)) context.options.onError((0, _vue_compiler_dom.createCompilerError)(29, key.loc));
		if (dir.name === "if") return;
	}
}
function isSameKey(a, b) {
	if (!a || a.type !== b.type) return false;
	if (a.type === 6) {
		if (a.value.content !== b.value.content) return false;
	} else {
		const exp = a.exp;
		const branchExp = b.exp;
		if (exp.type !== branchExp.type) return false;
		if (exp.type !== 4 || exp.isStatic !== branchExp.isStatic || exp.content !== branchExp.content) return false;
	}
	return true;
}
// packages/compiler-vapor/src/transforms/vFor.ts
const transformVFor = createStructuralDirectiveTransform("for", processFor);
function processFor(node, dir, context) {
	if (!dir.exp) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(31, dir.loc));
		return;
	}
	const parseResult = dir.forParseResult;
	if (!parseResult) {
		context.options.onError((0, _vue_compiler_dom.createCompilerError)(32, dir.loc));
		return;
	}
	const { source, value, key, index } = parseResult;
	const typeProp = findProp$1(node, "type");
	const typeProperty = typeProp && propToExpression(typeProp);
	const idProp = findProp$1(node, "id");
	const idProperty = idProp && propToExpression(idProp);
	const keyProp = findProp$1(node, "key", false, true);
	const keyProperty = keyProp && (keyProp.type === 6 ? keyProp.value && propToExpression(keyProp) : keyProp.exp || normalizeBindShorthand(keyProp.arg, context));
	const isComponent = node.tagType === 1 || isTemplateWithSingleComponent(node);
	const wrappedRows = node.tagType === 3 && !isInTransition(context) && (node.children.length !== 1 || node.children[0].type !== 1 || !!findDir$7(node.children[0], ROW_FRAGMENT_DIR_RE));
	context.node = node = wrapTemplate(node, ["for", "key"]);
	context.dynamic.flags |= 6;
	context.dynamic.loc = dir.loc;
	const id = context.reference();
	const render = newBlock(node);
	const exitBlock = context.enterBlock(render, true);
	context.reference();
	return () => {
		exitBlock();
		const { parent } = context;
		const isOnlyChild = parent && parent.block.node !== parent.node && parent.node.children.length === 1;
		context.dynamic.operation = {
			type: 16,
			node,
			id,
			...context.effectBoundary(),
			source,
			value,
			key,
			index,
			keyProp: keyProperty,
			typeProp: typeProperty,
			idProp: idProperty,
			render,
			once: context.inVOnce || isStaticExpression(source, context.options.bindingMetadata),
			component: isComponent && node.children[0].type === 1 && node.children[0].tagType === 1,
			onlyChild: !!isOnlyChild,
			wrappedRows
		};
	};
}
const ROW_FRAGMENT_DIR_RE = /^(?:if|for)$/;
function isTemplateWithSingleComponent(node) {
	if (node.tag !== "template") return false;
	const nonCommentChildren = node.children.filter((c) => c.type !== 3);
	return nonCommentChildren.length === 1 && nonCommentChildren[0].type === 1 && nonCommentChildren[0].tagType === 1;
}
// packages/compiler-vapor/src/transforms/transformSlotOutlet.ts
const transformSlotOutlet = (node, context) => {
	if (node.type !== 1 || node.tag !== "slot") return;
	const id = context.reference();
	context.dynamic.flags |= 6;
	const [fallback, exitBlock] = createFallback(node, context);
	let slotName;
	const slotProps = [];
	for (const prop of node.props) if (prop.type === 6) {
		if (prop.value) {
			if (prop.name === "name") slotName = (0, _vue_compiler_dom.createSimpleExpression)(prop.value.content, true, prop.loc);
			else slotProps.push((0, _vue_shared.extend)({}, prop, { name: (0, _vue_shared.camelize)(prop.name) }));
		}
	} else if (prop.name === "bind" && (0, _vue_compiler_dom.isStaticArgOf)(prop.arg, "name")) {
		if (prop.exp) slotName = prop.exp;
		else {
			slotName = (0, _vue_compiler_dom.createSimpleExpression)((0, _vue_shared.camelize)(prop.arg.content), false, prop.arg.loc);
			slotName.ast = null;
		}
	} else {
		let slotProp = prop;
		if (slotProp.name === "bind" && slotProp.arg && (0, _vue_compiler_dom.isStaticExp)(slotProp.arg)) slotProp = (0, _vue_shared.extend)({}, prop, { arg: (0, _vue_shared.extend)({}, slotProp.arg, { content: (0, _vue_shared.camelize)(slotProp.arg.content) }) });
		slotProps.push(slotProp);
	}
	slotName || (slotName = (0, _vue_compiler_dom.createSimpleExpression)("default", true));
	let irProps = [];
	let flags = 0;
	if (slotProps.length) {
		const [isDynamic, props] = buildProps((0, _vue_shared.extend)({}, node, { props: slotProps }), context, true);
		irProps = isDynamic ? props : [props];
		if (isDynamic) flags |= 8;
		else for (const prop of props) {
			const name = prop.key.content;
			if (prop.key.isStatic && !prop.handler && !prop.modifier && (name === "class" || name === "style")) {
				const value = prop.values[0];
				if (prop.values.length === 1 && value.isStatic) {
					if (name === "class") value.content = value.content.trim();
				} else prop.normalize = name;
			}
		}
	}
	return () => {
		exitBlock && exitBlock();
		if (context.options.scopeId && context.options.slotted === false) flags |= 1;
		if (context.inVOnce) flags |= 2;
		context.dynamic.operation = {
			type: 13,
			node,
			id,
			...context.effectBoundary(),
			name: slotName,
			props: irProps,
			fallback,
			flags
		};
	};
};
function createFallback(node, context) {
	if (!node.children.length) return [];
	if (!context.options.platform) context.isSingleRoot = false;
	context.isSlotRoot = false;
	context.node = node = (0, _vue_shared.extend)({}, node, {
		type: 1,
		tag: "template",
		props: [],
		tagType: 3,
		children: node.children
	});
	const fallback = newBlock(node);
	const exitBlock = context.enterBlock(fallback);
	context.reference();
	return [fallback, exitBlock];
}
// packages/compiler-vapor/src/transforms/vSlot.ts
const transformVSlot = (node, context) => {
	if (node.type !== 1) return;
	const dir = findDir$7(node, "slot", true);
	const { tagType, children } = node;
	const { parent } = context;
	const isComponent = tagType === 1;
	const isSlotTemplate = (0, _vue_compiler_dom.isTemplateNode)(node) && parent && parent.node.type === 1 && parent.node.tagType === 1;
	if (isComponent && children.length) return transformComponentSlot(node, dir, context);
	else if (isSlotTemplate && dir) return transformTemplateSlot(node, dir, context);
	else if (!isComponent && dir) context.options.onError((0, _vue_compiler_dom.createCompilerError)(40, dir.loc));
};
function transformComponentSlot(node, dir, context) {
	const { children } = node;
	const arg = dir && dir.arg;
	const hasTemplateSlots = children.some(isSlotTemplate);
	const isTransitionHost = isTransitionHostNode(node);
	const emptyTextNodes = [];
	const nonSlotTemplateChildren = children.filter((n) => {
		if (isSlotTemplate(n)) return false;
		if (n.type === 3 && (hasTemplateSlots || isTransitionHost)) {
			context.nonTemplateNodes.add(n);
			return false;
		}
		if (isNonWhitespaceContent(n)) return true;
		else {
			emptyTextNodes.push(n);
			return false;
		}
	});
	if (!nonSlotTemplateChildren.length) emptyTextNodes.forEach((n) => {
		context.nonTemplateNodes.add(n);
	});
	const [block, onExit] = createSlotBlock(node, dir, context);
	const { slots } = context;
	return () => {
		onExit();
		const hasOtherSlots = !!slots.length;
		if (dir && hasOtherSlots) {
			context.options.onError((0, _vue_compiler_dom.createCompilerError)(37, dir.loc));
			return;
		}
		if (nonSlotTemplateChildren.length) {
			if (hasStaticSlot(slots, "default")) context.options.onError((0, _vue_compiler_dom.createCompilerError)(39, nonSlotTemplateChildren[0].loc));
			else {
				registerSlot(slots, arg, block);
				context.slots = slots;
			}
		} else if (hasOtherSlots) context.slots = slots;
	};
}
function transformTemplateSlot(node, dir, context) {
	context.dynamic.flags |= 2;
	const resolvedArg = dir.arg && resolveExpression(dir.arg);
	let arg = resolvedArg;
	if (!arg) arg = (0, _vue_compiler_dom.createSimpleExpression)("default", true);
	const vFor = findDir$7(node, "for");
	const vIf = findDir$7(node, "if");
	const vElse = findDir$7(node, /^else(-if)?$/, true);
	const { slots } = context;
	const [block, onExit] = createSlotBlock(node, dir, context);
	if (!vFor && !vIf && !vElse) {
		const slotName = resolvedArg ? resolvedArg.isStatic && resolvedArg.content : "default";
		if (slotName && hasStaticSlot(slots, slotName)) context.options.onError((0, _vue_compiler_dom.createCompilerError)(38, dir.loc));
		else registerSlot(slots, arg, block);
	} else if (vIf) slots.push({
		slotType: 3,
		condition: vIf.exp,
		positive: {
			slotType: 1,
			name: arg,
			fn: block
		}
	});
	else if (vElse) {
		const vIfSlot = slots[slots.length - 1];
		if (vIfSlot && vIfSlot.slotType === 3) {
			let ifNode = vIfSlot;
			while (ifNode.negative && ifNode.negative.slotType === 3) ifNode = ifNode.negative;
			const negative = vElse.exp ? {
				slotType: 3,
				condition: vElse.exp,
				positive: {
					slotType: 1,
					name: arg,
					fn: block
				}
			} : {
				slotType: 1,
				name: arg,
				fn: block
			};
			ifNode.negative = negative;
		} else context.options.onError((0, _vue_compiler_dom.createCompilerError)(30, vElse.loc));
	} else if (vFor) {
		if (vFor.forParseResult) {
			const keyProp = findProp$1(node, "key");
			slots.push({
				slotType: 2,
				name: arg,
				fn: block,
				loop: vFor.forParseResult,
				keyProp: keyProp && propToExpression(keyProp)
			});
		} else context.options.onError((0, _vue_compiler_dom.createCompilerError)(32, vFor.loc));
	}
	return onExit;
}
function ensureStaticSlots(slots) {
	let lastSlots = slots[slots.length - 1];
	if (!slots.length || lastSlots.slotType !== 0) slots.push(lastSlots = {
		slotType: 0,
		slots: {}
	});
	return lastSlots.slots;
}
function registerSlot(slots, name, block) {
	if (!name || name.isStatic) {
		const staticSlots = ensureStaticSlots(slots);
		staticSlots[name ? name.content : "default"] = block;
	} else slots.push({
		slotType: 1,
		name,
		fn: block
	});
}
function hasStaticSlot(slots, name) {
	return slots.some((slot) => {
		if (slot.slotType === 0) return !!slot.slots[name];
	});
}
function createSlotBlock(slotNode, dir, context) {
	const block = newBlock(slotNode);
	const props = block.props = dir && dir.exp;
	const name = props && !props.ast && props.content.trim();
	if (name) context.ir.reservedNames.names.add(name);
	const match = name && /^t(0|[1-9]\d*)$/.exec(name);
	if (match) {
		const id = Number(match[1]);
		if (Number.isSafeInteger(id)) {
			const { ids } = context.ir.reservedNames;
			let templates = ids.get("t");
			if (!templates) ids.set("t", templates = /* @__PURE__ */ new Set());
			templates.add(id);
		}
	}
	return [block, context.enterBlock(block)];
}
function isNonWhitespaceContent(node) {
	if (node.type !== 2) return true;
	return !(0, _vue_compiler_dom.isAllWhitespace)(node.content);
}
// packages/compiler-vapor/src/transforms/transformTransition.ts
const transformTransition = (node, context) => {
	if (node.type === 1 && node.tagType === 1) {
		if (isTransitionTag(node.tag)) return (0, _vue_compiler_dom.postTransformTransition)(node, context.options.onError, hasMultipleChildren);
	}
};
function hasMultipleChildren(node) {
	const children = node.children = node.children.filter((c) => c.type !== 3 && !(c.type === 2 && !c.content.trim()));
	const first = children[0];
	if (children.length === 1 && first.type === 1) {
		if (findDir$7(first, "for")) return true;
		if ((0, _vue_compiler_dom.isTemplateNode)(first)) return hasMultipleChildren(first);
	}
	const hasElse = (node) => findDir$7(node, "else-if") || findDir$7(node, "else", true);
	if (children.length > 0 && children.every((c, index) => c.type === 1 && (!(0, _vue_compiler_dom.isTemplateNode)(c) || !hasMultipleChildren(c)) && !findDir$7(c, "for") && (index === 0 ? findDir$7(c, "if") : hasElse(c)))) return false;
	return children.length !== 1;
}
// packages/compiler-vapor/src/transforms/vMemo.ts
const transformVMemo = (node, context) => {
	if (node.type !== 1) return;
	const memo = (0, _vue_compiler_dom.findDir)(node, "memo", true);
	if (memo) context.options.onWarn(createVaporCompilerError(102, memo.loc));
};
// packages/compiler-vapor/src/transforms/ignoreSideEffectTags.ts
const ignoreSideEffectTags = (node, context) => {
	if (node.type !== 0 && node.type !== 1) return;
	const { children } = node;
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (child.type === 1 && child.tagType === 0 && (child.tag === "script" || child.tag === "style") && !(0, _vue_compiler_dom.findDir)(child, /^(?:if|else-if|else|for)$/, true)) {
			context.options.onError((0, _vue_compiler_dom.createDOMCompilerError)(64, child.loc));
			children.splice(i, 1);
			const prev = children[i - 1];
			const next = children[i];
			if (prev && next && prev.type === 2 && next.type === 2) children.splice(i - 1, 2, (0, _vue_shared.extend)({}, prev, { content: prev.content + next.content }));
			i--;
		}
	}
};
// packages/compiler-vapor/src/compile.ts
function compile(source, options = {}) {
	const ast = (0, _vue_shared.isString)(source) ? (0, _vue_compiler_dom.parse)(source, options) : source;
	const [nodeTransforms, directiveTransforms] = getBaseTransformPreset();
	return generate(transform(ast, (0, _vue_shared.extend)({}, options, {
		nodeTransforms: [
			...nodeTransforms,
			transformTransition,
			...options.nodeTransforms || []
		],
		directiveTransforms: (0, _vue_shared.extend)({}, directiveTransforms, options.directiveTransforms || {})
	})), options);
}
function getBaseTransformPreset() {
	return [[
		transformVOnce,
		transformVIf,
		transformVFor,
		ignoreSideEffectTags,
		transformKey,
		transformVMemo,
		transformTemplateRef,
		transformSlotOutlet,
		transformElement,
		transformText,
		transformVSlot,
		transformComment,
		transformChildren
	], {
		bind: transformVBind,
		on: transformVOn,
		html: transformVHtml,
		text: transformVText,
		show: transformVShow,
		model: transformVModel
	}];
}
exports.CodegenContext = CodegenContext;
exports.DELIMITERS_ARRAY = DELIMITERS_ARRAY;
exports.DELIMITERS_ARRAY_NEWLINE = DELIMITERS_ARRAY_NEWLINE;
exports.DELIMITERS_OBJECT = DELIMITERS_OBJECT;
exports.DELIMITERS_OBJECT_NEWLINE = DELIMITERS_OBJECT_NEWLINE;
exports.DynamicAccess = DynamicAccess;
exports.DynamicFlag = DynamicFlag;
exports.IMPORT_EXPR_RE = IMPORT_EXPR_RE;
exports.IMPORT_EXP_END = IMPORT_EXP_END;
exports.IMPORT_EXP_START = IMPORT_EXP_START;
exports.INDENT_END = INDENT_END;
exports.INDENT_START = INDENT_START;
exports.IRDynamicPropsKind = IRDynamicPropsKind;
exports.IRNodeTypes = IRNodeTypes;
exports.IRSlotType = IRSlotType;
exports.LF = LF;
exports.NEWLINE = NEWLINE;
exports.TEXT_NODE_PLACEHOLDER = TEXT_NODE_PLACEHOLDER;
exports.TEXT_PLACEHOLDER = TEXT_PLACEHOLDER;
exports.TemplateRegistry = TemplateRegistry;
exports.VaporErrorCodes = VaporErrorCodes;
exports.VaporErrorMessages = VaporErrorMessages;
exports.analyzeExpressions = analyzeExpressions;
exports.buildCodeFragment = buildCodeFragment;
exports.buildDestructureIdMap = buildDestructureIdMap;
exports.buildNextIdMap = buildNextIdMap;
exports.codeFragmentToString = codeFragmentToString;
exports.collectSingleUseAssetComponents = collectSingleUseAssetComponents;
exports.compile = compile;
exports.createHandlerGroups = createHandlerGroups;
exports.createStructuralDirectiveTransform = createStructuralDirectiveTransform;
exports.createVaporCompilerError = createVaporCompilerError;
exports.evaluateExpression = evaluateExpression;
exports.genCall = genCall;
exports.genDeclaration = genDeclaration;
exports.genDirectiveModifiers = genDirectiveModifiers;
exports.genDynamicComponentFlags = genDynamicComponentFlags;
exports.genIfChainFlags = genIfChainFlags;
exports.genMulti = genMulti;
exports.genPointMapping = genPointMapping;
exports.genSlotFlags = genSlotFlags;
exports.generate = generate;
exports.getBaseTransformPreset = getBaseTransformPreset;
exports.getLiteralExpressionValue = getLiteralExpressionValue;
exports.getNextId = getNextId;
exports.getParserOptions = getParserOptions;
exports.getStaticPropKeyName = getStaticPropKeyName;
exports.hasStableSlotRoot = hasStableSlotRoot;
exports.isBlockOperation = isBlockOperation;
exports.isBuiltInComponent = isBuiltInComponent;
exports.isConstantExpression = isConstantExpression;
exports.isDirectStaticLiteralProp = isDirectStaticLiteralProp;
exports.isKeepAliveTag = isKeepAliveTag;
exports.isListenerProp = isListenerProp;
exports.isLongIfChain = isLongIfChain;
exports.isStaticExpression = isStaticExpression;
exports.isTeleportTag = isTeleportTag;
exports.isTransitionGroupTag = isTransitionGroupTag;
exports.isTransitionTag = isTransitionTag;
exports.isVModelListener = isVModelListener;
exports.isVModelOperation = isVModelOperation;
exports.mapCallEnd = mapCallEnd;
exports.markSlotRootOperations = markSlotRootOperations;
exports.matchKeyOnlyBindingPattern = matchKeyOnlyBindingPattern;
exports.matchSelectorPattern = matchSelectorPattern;
exports.needsVaporCtx = needsVaporCtx;
exports.parse = _vue_compiler_dom.parse;
exports.parseStaticAttrBooleanExpression = parseStaticAttrBooleanExpression;
exports.parseValueDestructure = parseValueDestructure;
exports.propToExpression = propToExpression;
exports.transform = transform;
exports.transformChildren = transformChildren;
exports.transformComment = transformComment;
exports.transformElement = transformElement;
exports.transformKey = transformKey;
exports.transformSlotOutlet = transformSlotOutlet;
exports.transformTemplateRef = transformTemplateRef;
exports.transformText = transformText;
exports.transformVBind = transformVBind;
exports.transformVFor = transformVFor;
exports.transformVHtml = transformVHtml;
exports.transformVIf = transformVIf;
exports.transformVModel = transformVModel;
exports.transformVOn = transformVOn;
exports.transformVOnce = transformVOnce;
exports.transformVShow = transformVShow;
exports.transformVSlot = transformVSlot;
exports.transformVText = transformVText;
exports.wrapTemplate = wrapTemplate;
