import type { Root } from 'postcss'

export const UNI_MP_WEIXIN_PAGE_SELECTOR = 'page, root-portal-content'

export function getBuiltinCSSVariables(): {
  default: Record<string, string>
  dark: Record<string, string>
} {
  return require('../../lib/uni-spec.json')
}

export function createUniCSSVariables(
  selector: ':root' | 'page' | typeof UNI_MP_WEIXIN_PAGE_SELECTOR,
  source?: Root
): Root {
  const variables = getBuiltinCSSVariables()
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
