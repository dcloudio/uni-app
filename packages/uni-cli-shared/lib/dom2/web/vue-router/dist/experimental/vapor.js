/*!
* vue-router v5.7.6
* (c) 2026 Eduardo San Martin Morote
* @license MIT
*/
import { computed, createComponent, createDynamicComponent, createDynamicSlotProps, createKeyedFragment, createSlot, createTemplateRefSetter, defineVaporComponent, getCurrentInstance, inject, isVaporComponent, nextTick, onActivated, onMounted, onUnmounted, queuePostFlushCb, reactive, renderEffect, setDynamicProps, setInsertionState, template, toValue, watch, watchEffect } from "vue";
import { L as assign, M as diagnostics, U as noop, W as isBrowser, d as routerKey, f as routerViewLocationKey, i as useRouterViewState, m as isRouteLocation, n as callEnterCallbacks, o as includesParams, r as routerViewProps, s as shouldHandleLinkClick, y as isSameRouteLocationParams } from "../shared.js";
// src/experimental/RouterLink.ts
const experimental_routerViewLocationKey = routerViewLocationKey;
const orig = (r) => r && (r.aliasOf || r);
const indexOfRecord = (matched, record) => matched.findIndex((r) => orig(r) === orig(record));
/**
* The link is active if its last route record is in the current matched
* records and the current params include its params. It is exact active if
* that record is the last one and the params are the same. A link to an index
* child is active through its parent.
*
* @internal Exposed for integrations (e.g. Nuxt). Not covered by semver.
*/
const getLinkActiveState = (target, current) => {
	var _orig;
	const { matched } = target;
	const currentMatched = current.matched;
	const record = matched[matched.length - 1];
	if (!record) return 0;
	let i = indexOfRecord(currentMatched, record);
	const parent = matched[matched.length - 2];
	if (i < 0 && parent && orig(record).path === orig(parent).path && ((_orig = orig(currentMatched[currentMatched.length - 1])) === null || _orig === void 0 ? void 0 : _orig.path) !== orig(parent).path) i = indexOfRecord(currentMatched, parent);
	return i < 0 || !includesParams(current.params, target.params) ? 0 : i === currentMatched.length - 1 && isSameRouteLocationParams(current.params, target.params) ? 2 : 1;
};
/**
* Creates a {@link LinkClass} that adds `active` to active links and `exact`
* to exact active links.
*
* @internal
*/
const createLinkClass = (active = "router-link-active", exact = "router-link-exact-active") => (state) => ({
	[active]: state > 0,
	[exact]: state > 1
});
/**
* Returns the behavior of a {@link RouterLink} without the rendering part.
* Active states compare against the route of the closest `RouterView`.
*/
function useLink(options) {
	const router = inject(routerKey);
	const currentRoute = inject(experimental_routerViewLocationKey);
	const route = computed(() => {
		const to = toValue(options.to);
		if (process.env.NODE_ENV !== "production" && !isRouteLocation(to)) diagnostics.VUE_ROUTER_R0050({ to });
		return router.resolve(to);
	});
	const state = computed(() => getLinkActiveState(route.value, currentRoute.value));
	const isActive = computed(() => state.value > 0);
	const isExactActive = computed(() => state.value > 1);
	function navigate(e = {}) {
		if (shouldHandleLinkClick(e)) {
			var _e$preventDefault;
			(_e$preventDefault = e.preventDefault) === null || _e$preventDefault === void 0 || _e$preventDefault.call(e);
			const p = router[toValue(options.replace) ? "replace" : "push"](toValue(options.to)).catch(noop);
			if (toValue(options.viewTransition) && typeof document !== "undefined" && "startViewTransition" in document) document.startViewTransition(() => p);
			return p;
		}
		return Promise.resolve();
	}
	if ((process.env.NODE_ENV !== "production" || __VUE_PROD_DEVTOOLS__) && isBrowser) {
		const instance = getCurrentInstance();
		if (instance) {
			const ctx = {};
			(instance.__vrl_devtools || (instance.__vrl_devtools = [])).push(ctx);
			watchEffect(() => {
				ctx.route = route.value;
				ctx.isActive = isActive.value;
				ctx.isExactActive = isExactActive.value;
				ctx.error = isRouteLocation(toValue(options.to)) ? null : "Invalid \"to\" value";
			}, { flush: "post" });
		}
	}
	return {
		route,
		href: computed(() => route.value.href),
		isActive,
		isExactActive,
		navigate
	};
}
// src/experimental/vapor/RouterLink.ts
const t0 = /*#__PURE__*/ template("<a>", 1);
/**
* Vapor version of the experimental `RouterLink`. Renders a link that
* triggers a navigation on click.
*/
const RouterLink = /* @__PURE__ */ defineVaporComponent({
	name: "RouterLink",
	inheritAttrs: false,
	props: {
		to: {
			type: [String, Object],
			required: true
		},
		replace: Boolean,
		linkClass: Function,
		ariaCurrentValue: {
			type: String,
			default: "page"
		},
		viewTransition: Boolean
	},
	useLink,
	setup(props, { attrs }) {
		if (process.env.NODE_ENV !== "production" && "custom" in attrs) diagnostics.VUE_ROUTER_R0051();
		const link = reactive(useLink(props));
		const { options } = inject(routerKey);
		const currentRoute = inject(routerViewLocationKey);
		const routerLinkClass = options.linkClass || createLinkClass(options.linkActiveClass, options.linkExactActiveClass);
		const a = t0();
		renderEffect(() => setDynamicProps(a, [{
			"aria-current": link.isExactActive ? props.ariaCurrentValue : null,
			href: link.href,
			onClick: link.navigate,
			class: (props.linkClass || routerLinkClass)(+link.isActive + +link.isExactActive, link.route, currentRoute.value)
		}, attrs]));
		setInsertionState(a);
		createSlot("default", createDynamicSlotProps(() => link));
		return a;
	}
});
// src/experimental/vapor/RouterView.ts
const HydrationOutlet = /*#__PURE__*/ defineVaporComponent({ setup: () => createSlot() });
/**
* Vapor version of `RouterView`. Displays the component of the current route.
*/
const RouterView = /* @__PURE__ */ defineVaporComponent({
	name: "RouterView",
	inheritAttrs: false,
	props: routerViewProps,
	setup(props, ctx) {
		const { attrs, slots } = ctx;
		const [routeToDisplay, matchedRouteRef, viewRef, settle, depth] = useRouterViewState(props, __VUE_OPTIONS_API__ ? callEnterCallbacks : void 0);
		if (__VUE_OPTIONS_API__) watch(() => [
			viewRef.value,
			matchedRouteRef.value,
			props.name
		], ([instance, record, name]) => {
			if (record && record.instances && instance && instance.$ && record.instances[name] !== instance) {
				record.instances[name] = instance;
				onUnmounted(() => {
					if (record.instances[name] === instance) record.instances[name] = null;
				}, instance.$);
			}
		}, { flush: "post" });
		const ViewComponent = computed(() => {
			const matchedRoute = matchedRouteRef.value;
			return matchedRoute && matchedRoute.components[props.name];
		});
		const setRef = createTemplateRefSetter();
		let view;
		let isFresh = false;
		const tracked = /* @__PURE__ */ new WeakSet();
		const settleView = () => {
			const route = routeToDisplay.value;
			nextTick(() => {
				if (view && (!isVaporComponent(view) || view.isMounted && !view.isDeactivated)) settle(route);
			});
		};
		watch(routeToDisplay, settleView, { flush: "post" });
		const slotProps = {
			get Component() {
				const Component = ViewComponent.value;
				if (!Component) return view = void 0;
				if (!view || !isVaporComponent(view) || view.type !== Component || view.isMounted && !isFresh) {
					isFresh = true;
					queuePostFlushCb(() => isFresh = false);
					view = createComponent(Component, { $: [() => {
						const route = routeToDisplay.value;
						const routePropsOption = matchedRouteRef.value.props[props.name];
						return assign({}, routePropsOption ? routePropsOption === true ? route.params : typeof routePropsOption === "function" ? routePropsOption(route) : routePropsOption : null, attrs);
					}] }, null, true);
					setRef(view, viewRef);
					if (!isVaporComponent(view)) settleView();
					else if (!tracked.has(view)) {
						tracked.add(view);
						const instance = view;
						const onViewMounted = () => {
							if ((process.env.NODE_ENV !== "production" || __VUE_PROD_DEVTOOLS__) && isBrowser) {
								const record = matchedRouteRef.value;
								instance.__vrv_devtools = {
									depth: depth.value,
									name: record.name,
									path: record.path,
									meta: record.meta
								};
							}
							settleView();
						};
						if (instance.isMounted) nextTick(onViewMounted);
						else onMounted(onViewMounted, instance);
						onActivated(() => settleView(), instance);
					}
				}
				return view;
			},
			get route() {
				return routeToDisplay.value;
			}
		};
		const instance = ctx;
		function renderView() {
			const render = slots.default;
			if (!render) return createDynamicComponent(() => slotProps.Component);
			return instance.hydrationStart !== void 0 ? createComponent(HydrationOutlet, null, () => render(slotProps), true) : render(slotProps);
		}
		return instance.rawSlots && instance.rawSlots.$ ? createKeyedFragment(() => slots.default, renderView) : renderView();
	}
});
export { RouterLink, RouterView };
