export const API_HIDE_TOAST = 'hideToast'

export interface HideToastOptions {
  success?: (result: any) => void
  fail?: (result: any) => void
  complete?: (result: any) => void
}

export type API_TYPE_HIDE_TOAST = (options?: HideToastOptions) => void
