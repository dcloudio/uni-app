interface TitleStyle {
  navigationBarTitleText?: unknown
  defaultTitle?: unknown
  navigationBar?: { titleText?: unknown }
}

/** Vue2 虚拟模块与 Vue3 编译插件共用的标题优先级：页面配置优先，再回退全局配置。 */
export function resolvePagesTitle(
  style?: TitleStyle,
  globalStyle?: TitleStyle
): string {
  for (const item of [style, globalStyle]) {
    const title =
      item?.navigationBarTitleText ||
      item?.defaultTitle ||
      item?.navigationBar?.titleText
    if (typeof title === 'string' && title) return title
  }
  return ''
}
