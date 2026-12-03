import { computed } from 'vue'
import { resolveFormTokens, useFormThemeIsDark } from './theme.ts'

// Native editors need their resolved CSS or theme text color forwarded explicitly.
export function resolveEditorColor(color: unknown, isDark: boolean, disabled = false): string {
  if (typeof color === 'string' && color.length > 0) {
    return color
  }
  const tokens = resolveFormTokens(isDark)
  return disabled ? tokens.inputDisabledText : tokens.inputText
}

export function resolveEditorCaretColor(color: unknown, cursorColor: string): string {
  return cursorColor || (typeof color === 'string' ? color : '')
}

export function useEditorColor(style: Map<string, any | null>, isDisabled?: () => boolean) {
  const dark = useFormThemeIsDark()
  return computed(() => resolveEditorColor(style.get('color'), dark.value, isDisabled?.() ?? false))
}
