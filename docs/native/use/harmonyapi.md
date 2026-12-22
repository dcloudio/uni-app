## 初始化 SDK

打开鸿蒙项目文件 entry/src/main/ets/entryability/EntryAbility.ets，增加 uni-app sdk 初始化逻辑。

::: preview
> 蒸汽模式-JSVM
```typescript
import { window } from "@kit.ArkUI";
import { UniEntryAbility } from "@dcloudio/uni-app-x-vapor-runtime-jsvm";
import BuildProfile from "BuildProfile";

export default class EntryAbility extends UniEntryAbility {
  onImport(path: string): Promise<void | Object> {
    return import(path);
  }

  constructor() {
    super("你的APPID", {
      debug: BuildProfile.DEBUG,
    });
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    super.onWindowStageCreate(windowStage, false);

    windowStage.loadContent("pages/Index", (err) => {
      if (err.code) {
        return;
      }
    });
  }
}
```
> 蒸汽模式-ArkTS
```typescript
import { window } from "@kit.ArkUI";
import { UniEntryAbility } from "@dcloudio/uni-app-x-vapor-runtime";
import BuildProfile from "BuildProfile";

export default class EntryAbility extends UniEntryAbility {
  onImport(path: string): Promise<void | Object> {
    return import(path);
  }

  constructor() {
    super("你的APPID", {
      debug: BuildProfile.DEBUG,
    });
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    super.onWindowStageCreate(windowStage, false);

    windowStage.loadContent("pages/Index", (err) => {
      if (err.code) {
        return;
      }
    });
  }
}
```
> VDOM模式
```typescript
import { window } from "@kit.ArkUI";
import { UniEntryAbility } from "@dcloudio/uni-app-x-runtime";
import BuildProfile from "BuildProfile";

export default class EntryAbility extends UniEntryAbility {
  onImport(path: string): Promise<void | Object> {
    return import(path);
  }

  constructor() {
    super("你的APPID", {
      debug: BuildProfile.DEBUG,
    });
  }

  onWindowStageCreate(windowStage: window.WindowStage): void {
    super.onWindowStageCreate(windowStage, false);

    windowStage.loadContent("pages/Index", (err) => {
      if (err.code) {
        return;
      }
    });
  }
}
```
:::

## 启动

::: preview
> 蒸汽模式
```typescript
export type AnimationType =
  | "slide-in-right"
  | "slide-in-left"
  | "slide-in-top"
  | "slide-in-bottom"
  | "fade-in"
  | "none";
interface IOpenUniAppConfig {
  animationType?: AnimationType;
  animationDuration?: number;
}
export type ShowAnimationType =
  'slide-in-right' |
  'slide-in-left' |
  'slide-in-top' |
  'slide-in-bottom' |
  'fade-in' |
  'none'
export type HideAnimationType =
  'slide-out-right' |
  'slide-out-left' |
  'slide-out-top' |
  'slide-out-bottom' |
  'fade-out' |
  'none'
export interface IUniAppShowOptions {
  animationType?: ShowAnimationType
  animationDuration?: number
}
export interface IUniAppHideOptions {
  animationType?: HideAnimationType
  animationDuration?: number
}
export interface IUniAppSDK {
  appId: string
  hide(options?: IUniAppHideOptions): void
  show(options?: IUniAppShowOptions): void
  close(): void
  on(event: 'close' | 'show' | 'hide', callback: () => void): void
  off(name: string, callback: Function): void
}
export declare function openUniApp(
  appID: string,
  config?: IOpenUniAppConfig
): IUniAppSDK;
```
> VDOM模式
```typescript
export type AnimationType =
  | "slide-in-right"
  | "slide-in-left"
  | "slide-in-top"
  | "slide-in-bottom"
  | "fade-in"
  | "none";
interface IOpenUniAppConfig {
  animationType?: AnimationType;
  animationDuration?: number;
}
export declare function openUniApp(
  appID: string,
  config?: IOpenUniAppConfig
): void;
```
:::

### 示例代码

::: preview
> 蒸汽模式-JSVM
```ts
import { openUniApp } from '@dcloudio/uni-app-x-vapor-runtime-jsvm'

@Entry
@Component
struct Index {
  build() {
    RelativeContainer() {
      Button('Open')
        .onClick(() => {
          const app = openUniApp('你的APPID', {
            animationType: 'fade-in',
          })
        })
    }
    .height('100%')
    .width('100%')
  }
}
```
> 蒸汽模式-ArkTS
```ts
import { openUniApp } from '@dcloudio/uni-app-x-vapor-runtime'

@Entry
@Component
struct Index {
  build() {
    RelativeContainer() {
      Button('Open')
        .onClick(() => {
          const app = openUniApp('你的APPID', {
            animationType: 'fade-in',
          })
        })
    }
    .height('100%')
    .width('100%')
  }
}
```
> VDOM模式
```ts
import { openUniApp } from '@dcloudio/uni-app-x-runtime'

@Entry
@Component
struct Index {
  build() {
    RelativeContainer() {
      Button('Open')
        .onClick(() => {
          openUniApp('你的APPID', {
            animationType: 'fade-in',
          })
        })
    }
    .height('100%')
    .width('100%')
  }
}
```
:::

## 退出

退出应用可以在 uni-app x 中调用 uni.exit()，整体退出 uni-app x。

蒸汽模式还可以通过应用实例的 close 方法进行关闭。

```ts
const app = openUniApp('你的APPID', {
  animationType: 'fade-in',
})
setTimeout(() => {
  app.close()
}, 3000)
```

## 显示与隐藏

蒸汽模式可以通过应用实例的 `show()` 和 `hide()` 方法，显示或隐藏已打开的 uni-app x 应用。

```ts
const app = openUniApp('你的APPID', {
  animationType: 'fade-in',
})

app.hide({
  animationType: 'slide-out-right',
  animationDuration: 300,
})

app.show({
  animationType: 'slide-in-right',
  animationDuration: 300,
})
```

## 监听实例事件

蒸汽模式可以使用 `on()` 监听应用的显示、隐藏和关闭事件，使用 `off()` 移除监听。

```ts
const app = openUniApp('你的APPID')

const onShow = () => {
  console.log('uni-app x 应用已显示')
}

app.on('show', onShow)

// 不再需要监听时，传入同一个回调函数移除监听
app.off('show', onShow)
```

## 通信

非 蒸汽模式-JSVM 可以使用 [Emitter 模块](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/js-apis-emitter?ha_source=Dcloud&ha_sourceId=89000448)进行消息通信。

### 原生 APP 监听消息以及向 uni-app x 发送消息

```ts
// Index.ets
import emitter from '@ohos.events.emitter'

emitter.on('launch', (data) => {
  console.log('launch:', data.data)

  emitter.emit('message', {
    data: 'hello'
  })
})
```

### uni-app x 监听消息以及向原生 APP 发送消息

```vue
<script setup lang="uts">
  import emitter from '@ohos.events.emitter'

  emitter.on('message', (data) => {
    console.log('message:', data.data)
  })

  onLaunch(() => {
    emitter.emit('launch', {
      data: 'launch'
    })
  })
</script>
```
