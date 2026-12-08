import type { Root } from 'postcss'

export function createUniCSSVariables(
  selector: ':root' | 'page',
  source?: Root
): Root {
  // 后续由统一数据源生成此 JSON；仅在需要输出默认变量时加载。
  const variables: {
    default: Record<string, string>
    dark: Record<string, string>
  } = require('../../lib/uni-spec.json')
  const defaults = { ...variables.default }
  const dark =
    process.env.VUE_APP_DARK_MODE === 'true' ? { ...variables.dark } : {}

  source?.walkRules((rule) => {
    if (rule.selector.trim().toLowerCase() !== ':root') return
    const parent = rule.parent
    const unconditional = parent?.type === 'root'
    const darkOnly =
      parent?.type === 'atrule' &&
      parent.name.toLowerCase() === 'media' &&
      parent.parent?.type === 'root' &&
      /^\(\s*prefers-color-scheme\s*:\s*dark\s*\)$/i.test(parent.params)
    if (!unconditional && !darkOnly) return

    // 只裁剪内置声明；开发者的值、顺序及 !important 均保持不变。
    rule.each((node) => {
      if (node.type !== 'decl') return
      if (unconditional) delete defaults[node.prop]
      delete dark[node.prop]
    })
  })

  const postcss: typeof import('postcss') = require('postcss')
  const root = postcss.root()
  const createRule = (values: Record<string, string>) =>
    postcss
      .rule({ selector })
      .append(
        Object.keys(values).map((prop) =>
          postcss.decl({ prop, value: values[prop] })
        )
      )
  if (Object.keys(defaults).length) root.append(createRule(defaults))
  if (Object.keys(dark).length) {
    root.append(
      postcss
        .atRule({ name: 'media', params: '(prefers-color-scheme: dark)' })
        .append(createRule(dark))
    )
  }
  return root
}
