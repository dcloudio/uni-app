// #ifdef APP
let iconFontTask : Promise<boolean> | null = null
// #endif

export function loadUniRateIconFont() : Promise<boolean> {
  // #ifdef WEB
  if (document.fonts == null) return Promise.resolve(false)
  return document.fonts.load('24px UniIconsFontFamily', '\ue68f').then(
    (faces) => faces.length > 0 && faces[0].status == 'loaded',
    () => false
  )
  // #endif
  // #ifdef APP
  if (iconFontTask == null) {
    iconFontTask = new Promise<boolean>((resolve) => {
      uni.loadFontFace({
        global: true,
        family: 'UniIconsFontFamily',
        source: "url('/uni_modules/uni-icons-x/static/uniicons.ttf')",
        success: () => resolve(true),
        fail: () => resolve(false)
      })
    })
  }
  return iconFontTask
  // #endif
  // #ifdef MP
  return Promise.resolve(true)
  // #endif
}
