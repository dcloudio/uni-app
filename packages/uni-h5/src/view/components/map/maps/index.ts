import {
  MapType,
  getBMapGlobalName,
  getIsAMap,
  getIsBMap,
  getMapInfo,
} from '../../../../helpers/location'
export * from './types'
import type { QQMaps } from './qq/types'
import type { GoogleMaps } from './google/types'

import { createCallout } from './Callout'
export { CalloutOptions } from './Callout'

export type Callout = ReturnType<typeof createCallout>

interface MapsWithCallout {
  Callout: Callout
}

interface GoogleMapsWithCallout extends GoogleMaps, MapsWithCallout {}

interface QQMapsWithCallout extends QQMaps, MapsWithCallout {}

interface AMapMapsWithCallout extends AMap.NameSpace, MapsWithCallout {}

export type Maps =
  | GoogleMapsWithCallout
  | QQMapsWithCallout
  | AMapMapsWithCallout

let maps: Maps
const callbacksMap: Partial<Record<MapType, Array<(maps: Maps) => void>>> = {}
const GOOGLE_MAP_CALLBACKNAME = '__map_callback__'
interface WindowExt extends Window {
  [key: string]: any
}

export function loadMaps(libraries: string[], callback: (maps: Maps) => void) {
  const mapInfo = getMapInfo()
  if (!mapInfo.key) {
    console.error('Map key not configured.')
    return
  }
  const callbacks = (callbacksMap[mapInfo.type] =
    callbacksMap[mapInfo.type] || [])
  // 百度的全局命名空间随版本不同，见 getBMapGlobalName
  const globalName = getIsBMap() ? getBMapGlobalName() : mapInfo.type
  if (maps) {
    callback(maps)
  } else if (
    (window as WindowExt)[globalName] &&
    // 百度地图没有 maps 命名空间，页面已自行引入 JSAPI 时直接复用
    (getIsBMap()
      ? (window as WindowExt)[globalName].Map
      : (window as WindowExt)[globalName].maps)
  ) {
    maps =
      getIsAMap() || getIsBMap()
        ? (window as WindowExt)[globalName]
        : (window as WindowExt)[globalName].maps
    maps.Callout = maps.Callout || createCallout(maps)
    callback(maps)
  } else if (callbacks.length) {
    callbacks.push(callback)
  } else {
    callbacks.push(callback)
    const globalExt = window as WindowExt
    const callbackName = GOOGLE_MAP_CALLBACKNAME + mapInfo.type
    globalExt[callbackName] = function () {
      delete globalExt[callbackName]
      maps =
        getIsAMap() || getIsBMap()
          ? (window as WindowExt)[globalName]
          : (window as WindowExt)[globalName].maps
      maps.Callout = createCallout(maps)
      callbacks.forEach((callback) => callback(maps))
      callbacks.length = 0
    }

    if (getIsAMap()) {
      handleAMapSecurityPolicy(mapInfo)
    }

    const script = document.createElement('script')
    let src =
      mapInfo.type === MapType.BMAP
        ? getBMapScriptBaseUrl(mapInfo.version)
        : getScriptBaseUrl(mapInfo.type)

    if (mapInfo.type === MapType.QQ) {
      libraries.push('geometry')
    }
    // libraries 是腾讯、Google 的概念，百度 JSAPI 不需要
    if (libraries.length && mapInfo.type !== MapType.BMAP) {
      src += `libraries=${libraries.join('%2C')}&`
    }
    if (mapInfo.type === MapType.BMAP) {
      script.src = `${src}ak=${mapInfo.key}&callback=${callbackName}`
    } else {
      script.src = `${src}key=${mapInfo.key}&callback=${callbackName}`
    }
    script.onerror = function () {
      console.error('Map load failed.')
    }
    document.body.appendChild(script)
  }
}

const getScriptBaseUrl = (mapType: string): string => {
  const urlMap: any = {
    qq: 'https://map.qq.com/api/js?v=2.exp&',
    google: 'https://maps.googleapis.com/maps/api/js?',
    AMap: 'https://webapi.amap.com/maps?v=2.0&',
    BMap: 'https://api.map.baidu.com/api?v=4.0&',
  }
  return urlMap[mapType]
}

// version 对应 manifest 的 h5.sdkConfigs.maps.bmap.version，已在 getMapInfo 中校验
const getBMapScriptBaseUrl = (version?: string): string => {
  if (version === 'gl') {
    return 'https://api.map.baidu.com/api?type=webgl&v=1.0&'
  }
  if (version === '3.0') {
    return 'https://api.map.baidu.com/api?v=3.0&'
  }
  return getScriptBaseUrl(MapType.BMAP)
}

function handleAMapSecurityPolicy(mapInfo: AnyObject) {
  ;(window as any)._AMapSecurityConfig = {
    securityJsCode: mapInfo.securityJsCode || '',
    serviceHost: mapInfo.serviceHost || '',
  }
}
