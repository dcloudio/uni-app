#ifndef UNI_RECYCLE_LIFECYCLE_H
#define UNI_RECYCLE_LIFECYCLE_H

// list-view 和 waterflow 可单独分发。以 list-view 的此文件为源，同步到两个模块的 cppsdk。
#include <atomic>
#include <functional>
#include <memory>
#include <string>
#include <utility>
#include "dom/lifecycle_listener.h"
#include "dom/resize_observer.h"
#include "dom/scroll_element.h"
#include "dom/view_element.h"
#include "event/event_listener.h"
#include "event/scroll_event.h"
#include "interface/UniCSSProperty.h"
#include "runtime_instance.h"

namespace uniappx::recycle {
    using AliveToken = std::shared_ptr<std::atomic<bool>>;

    // 只在主线程修改绑定。跨队列按值复制，DOM 任务与元素析构串行。
    // 令牌属于一次元素生命周期，即使分配器复用地址，也能区分新旧节点。
    template<typename T>
    class BoundElement {
    public:
        T *get() const {
            return alive && alive->load(std::memory_order_acquire) && !element->IsDestroy() ? element : nullptr;
        }

        const AliveToken &token() const { return alive; }

        // 仅用于 ref 和释放回调，传入元素由调用方保证仍在生命周期内。
        bool matches(Element *target) const {
            return element == target && (!target || alive == target->GetAliveToken());
        }

        bool bind(Element *target) {
            if (matches(target)) return false;
            auto *view = dynamic_cast<T *>(target);
            if (target) {
                const auto page = view ? view->GetPage() : nullptr;
                if (!page || page->IsDestroyed() || view->IsDestroy()) return false;
            }
            element = view;
            alive = view ? view->GetAliveToken() : nullptr;
            return true;
        }

        void reset() {
            element = nullptr;
            alive.reset();
        }

    private:
        T *element = nullptr;
        AliveToken alive;
    };

    using ViewBinding = BoundElement<ViewElement>;

    inline void queuePlaceholderHeight(const ViewBinding &placeholder, float height) {
        if (!placeholder.token()) return;
        Instance::GetTaskExecutor().runOnDomQueue([placeholder, height]() {
            if (auto *element = placeholder.get()) {
                element->UpdateStyle(UniCSSPropertyID::Height, height);
            }
        });
    }

    class ElementResizeObserver : public UniResizeObserver, private js_bridge::ILifecycleObserver {
    public:
        ElementResizeObserver(Element *element, UniResizeObserverCallback callback,
                              std::function<void(Element *)> onTargetRelease = {})
            : UniResizeObserver(std::move(callback)), onTargetRelease(std::move(onTargetRelease)) {
            const auto page = element ? element->GetPage() : nullptr;
            if (!page || page->IsDestroyed() || element->IsDestroy()) {
                return;
            }
            this->target = element;
            element->AddObserver(this);
            this->observe(element);
        }

        bool isBound() const { return this->target != nullptr; }

        ~ElementResizeObserver() override {
            this->detachTarget();
        }

        void OnPageDestroy(PageIdType pageId) override {
            // Page 正在遍历监听器。由基类清除元素登记，保留 Page 的当前迭代器。
            auto *element = this->detachTarget();
            UniResizeObserver::OnPageDestroy(pageId);
            if (element && this->onTargetRelease) {
                this->onTargetRelease(element);
            }
        }

        void OnElementDestroy(Element *element) override {
            // 普通移除先清尺寸监听，再在同一主线程通知 OnRelease。
            // 只有 Element 析构兜底时才直接丢弃指针。
            if (!element->GetAliveToken()->load(std::memory_order_acquire)) {
                this->target = nullptr;
            }
            UniResizeObserver::OnElementDestroy(element);
        }

    private:
        void OnRelease(js_bridge::LifecycleTarget *) override {
            // 普通节点先在主线程释放，再交给 DOM 线程析构。在交接前摘掉尺寸监听。
            if (auto *element = this->detachTarget()) {
                this->unobserve(element);
                if (this->onTargetRelease) {
                    this->onTargetRelease(element);
                }
            }
        }

        Element *detachTarget() {
            auto *element = std::exchange(this->target, nullptr);
            if (element) {
                element->RemoveObserver(this);
            }
            return element;
        }

        Element *target = nullptr;
        std::function<void(Element *)> onTargetRelease;
    };

    struct ItemBinding : ViewBinding {
        template<typename Item, typename OnResize>
        bool attach(Item &item, Element *target, OnResize onResize) {
            if (!target || get()) return false;

            // 先订阅再读取尺寸。两步之间节点可能进入销毁流程，绑定失败时保留原状态。
            auto weak = item.weak_from_this();
            auto observer = std::make_unique<ElementResizeObserver>(target,
                    [weak, onResize](const std::vector<UniResizeObserverEntry> &entries) {
                        auto owner = weak.lock();
                        if (owner && !entries.empty() && owner->getBoundElement() == entries.back().target) {
                            onResize(*owner, entries.back());
                        }
                    }, [weak](Element *element) {
                        if (auto owner = weak.lock(); owner && owner->viewBinding.matches(element)) {
                            owner->clearViewElement();
                        }
                    });
            ItemBinding next;
            if (!observer->isBound() || !next.bind(target)) return false;
            if (token()) item.clearViewElement();
            delete item.resizeObserver;
            item.resizeObserver = observer.release();
            *this = std::move(next);
            item.setInstance(item.key);
            return true;
        }

        template<typename Item>
        void clear(Item &item) {
            item.removeInstance(item.key);
            reset();
            item.size = -1.0f;
        }


        // key 和 ref 可以先后到达。解绑期间仅保留最新 key，等成功重绑后再登记和测量。
        template<typename Item>
        bool updateKey(Item &item, const std::string &key) const {
            if (!item.key.empty() && item.key != key) item.removeInstance(item.key);
            item.key = key;
            if (!get()) return false;
            item.setInstance(key);
            return true;
        }
    };

    struct ScrollBinding : BoundElement<ScrollViewElement> {
        std::weak_ptr<Page> page;

        ScrollViewElement *get() const {
            const auto owner = page.lock();
            return owner && !owner->IsDestroyed() ? BoundElement::get() : nullptr;
        }

        template<typename Owner, typename OnResize>
        bool attach(Owner &owner, ScrollViewElement *target, OnResize onResize) {
            if (owner.destroyed || !target || get() == target) return false;
            auto weak = owner.weak_from_this();
            auto observer = std::make_unique<ElementResizeObserver>(target,
                    [weak, onResize](const std::vector<UniResizeObserverEntry> &entries) {
                        auto self = weak.lock();
                        if (self && !entries.empty() && self->getScrollElement() == entries.back().target) {
                            onResize(*self, entries.back());
                        }
                    }, [weak](Element *released) {
                        if (auto self = weak.lock(); self && self->scrollBinding.matches(released)) {
                            self->clearScrollElement();
                        }
                    });
            ScrollBinding next;
            if (!observer->isBound() || !next.bind(target)) return false;
            next.page = target->GetPage();
            owner.clearScrollElement();
            delete owner.resizeObserver;
            owner.resizeObserver = observer.release();
            *this = std::move(next);
            return true;
        }

        template<typename Owner>
        void listen(const std::weak_ptr<Owner> &weakOwner) {
            auto *element = get();
            if (!element) return;
            scroll = element->addEventListener("scroll",
                    [weakOwner, alive = token()](const std::shared_ptr<Event> &event) {
                        if (auto owner = weakOwner.lock(); owner && owner->scrollBinding.token() == alive) {
                            owner->onScroll(static_cast<const UniScrollEvent &>(*event));
                        }
                    });
            scrollEnd = element->addEventListener("scrollend",
                    [weakOwner, alive = token()](const std::shared_ptr<Event> &) {
                        if (auto owner = weakOwner.lock(); owner && owner->scrollBinding.token() == alive) {
                            owner->onScrollEnd();
                        }
                    });
        }

        template<typename Owner>
        void clear(Owner &owner) {
            if (auto *element = get()) {
                if (scroll) element->removeEventListener(scroll->getId());
                if (scrollEnd) element->removeEventListener(scrollEnd->getId());
            }
            scroll.reset();
            scrollEnd.reset();
            if (owner.scrolling) {
                if (auto p = page.lock(); p && !p->IsDestroyed()) p->setRecycling(false);
            }
            page.reset();
            reset();
            owner.scrolling = false;
            owner.leaveFastScrollMode();
            // scroll-into-view 与快速滚动会临时更改预渲染范围，解绑后可能不再收到 scrollend。
            owner.cachedSizeStart = owner.cachedSizeEnd = owner.originalCachedSize;
            owner.resetCachedSizeOnNextScroll = owner.resetCachedSizeOnNextRender = false;
            owner.scrollingToItem = owner.scrollingToItemIgnoreNextEnd = false;
            owner.scrollingToItemKey.clear();
        }

    private:
        std::shared_ptr<EventListener> scroll;
        std::shared_ptr<EventListener> scrollEnd;
    };

    template <typename A, typename B>
    bool hasSameOwner(const std::weak_ptr<A> &a, const std::weak_ptr<B> &b) {
        // Ownership identity remains valid after destruction and address reuse.
        // 对象销毁及地址复用后，仍可通过控制块识别原实例。
        return !a.owner_before(b) && !b.owner_before(a);
    }

    inline void queueInstanceCleanup(std::function<void()> cleanup) {
        // Finish DOM teardown and defer erasure past any main-thread iteration.
        // 先完成 DOM 清理，再异步注销，避免使主线程遍历的迭代器失效。
        Instance::GetTaskExecutor().runOnDomQueueAsync([cleanup = std::move(cleanup)]() mutable {
            Instance::GetTaskExecutor().runOnMainQueueAsync(std::move(cleanup));
        });
    }
} // namespace uniappx::recycle

#endif
