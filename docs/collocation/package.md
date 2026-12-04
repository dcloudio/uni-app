# package.json

## uni-app 属性

- 在开发 Web 时，有时需要一套代码编译发布到不同的站点，比如主站和微信内访问的站点。各站点分别部署。
- 在开发小程序时，经常有扩展小程序平台，比如基于支付宝小程序的钉钉小程序、淘宝小程序。

uni-app x 通过在项目根目录的 `package.json` 文件中增加 `uni-app` 扩展节点，可实现自定义条件编译平台。

配置自定义平台后，可以进行以下操作。

1. 可以在代码里编写自定义的条件编译，为这个新平台编写专用代码
2. 运行时可以执行面向新平台的编译运行
3. 发行时可以执行面向新平台的编译发行

自定义平台以 Web、微信小程序或支付宝小程序为基准平台，编译产物沿用所选基准平台的格式。

### 用法

在 `package.json` 中添加以下扩展配置。示例中的注释需要在复制后删除。

```jsonc
{
  /**
   * package.json其它原有配置
   * 拷贝代码后请去掉注释！
   */
  "uni-app": {
    // 扩展配置
    "scripts": {
      "custom-platform": {
        // 自定义编译平台配置，可通过 uni 命令调用
        "title": "自定义扩展名称", // 显示在 HBuilderX 的运行和发行菜单中
        "browser": "chrome", // Web 方案在 HBuilderX 中运行时使用的浏览器
        "env": {
          // 环境变量
          "UNI_PLATFORM": "h5", // 基准平台
          "MY_TEST": "" // ... 其他自定义环境变量
        },
        "define": {
          // 自定义条件编译
          "CUSTOM-CONST": true // 自定义条件编译常量，建议为大写
        }
      }
    }
  }
}
```

配置说明

- `env.UNI_PLATFORM` 指定编译基准平台，取值为 `h5`、`mp-weixin`、`mp-alipay`。HBuilderX 5.41+ 支持填写 `web`，旧版本的 Web 方案使用 `h5`。支付宝小程序从 HBuilderX 5.31 起支持。
- `browser` 用于在 HBuilderX 中运行以 `h5` 为基准平台的方案，可选值为 `chrome`、`firefox`、`ie`、`edge`、`safari`、`hbuilderx`。
- `package.json` 文件需符合标准 JSON 格式，扩展配置中的注释需删除。
- Web 和小程序的构建代码可以通过 `process.env.变量名` 读取 `env` 中配置的自定义变量。例如，示例中的 `MY_TEST` 对应 `process.env.MY_TEST`。

### 钉钉小程序示例

以下 `package.json` 配置基于支付宝小程序，定义了钉钉小程序方案。

```json
{
  "uni-app": {
    "scripts": {
      "mp-dingtalk": {
        "title": "钉钉小程序",
        "env": {
          "UNI_PLATFORM": "mp-alipay"
        },
        "define": {
          "MP-DINGTALK": true
        }
      }
    }
  }
}
```

**在代码中使用自定义平台**

上面的 `define` 新增了 `MP-DINGTALK` 宏。用 `#ifdef MP-DINGTALK` 标记钉钉小程序专用代码。 [条件编译](../compiler/README.md#条件编译)

```ts
// #ifdef MP
// 小程序平台通用代码（含钉钉）
// #endif
// #ifdef MP-ALIPAY
// 支付宝平台通用代码（含钉钉）
// #endif
// #ifdef MP-DINGTALK
// 钉钉平台特有代码
// #endif
```

**运行及发布项目**

在提供 `uni` 命令的编译环境中，可通过 `-p` 指定钉钉小程序方案。

```bash
uni -p mp-dingtalk
uni build -p mp-dingtalk
```

在 HBuilderX 的「运行」或「发行」菜单中选择「钉钉小程序」，即可按该方案编译。下图展示自定义菜单的位置。

![HBuilderX 运行菜单中的钉钉小程序方案](https://img.cdn.aliyun.dcloud.net.cn/guide/uniapp/package-dingding.png)

钉钉小程序的编译目录仍为 `mp-alipay`。在支付宝开发者工具中选择「钉钉小程序」，然后打开该目录进行预览和发布。

### 微信服务号示例

以下配置定义了微信服务号的 Web 方案。示例使用 `h5` 作为基准平台，HBuilderX 5.41+ 的 Web 方案也可将 `env.UNI_PLATFORM` 配置为 `web`。

```json
{
  "uni-app": {
    "scripts": {
      "h5-weixin": {
        "title": "微信服务号",
        "browser": "chrome",
        "env": {
          "UNI_PLATFORM": "h5"
        },
        "define": {
          "H5-WEIXIN": true
        }
      }
    }
  }
}
```

开发者可在条件编译中使用 `H5-WEIXIN` 宏。

```ts
// #ifdef WEB
// Web 平台通用代码（含微信服务号）
// #endif
// #ifdef H5-WEIXIN
// 微信服务号特有代码
// #endif
```

在提供 `uni` 命令的编译环境中，可通过 `-p` 指定微信服务号方案。

```bash
uni -p h5-weixin
uni build -p h5-weixin
```

在 HBuilderX 的「运行」或「发行」菜单中选择「微信服务号」，即可按该方案编译。下图展示自定义菜单的位置。

![HBuilderX 运行菜单中的微信服务号方案](https://img.cdn.aliyun.dcloud.net.cn/guide/uniapp/package-h5-weixin.png)
