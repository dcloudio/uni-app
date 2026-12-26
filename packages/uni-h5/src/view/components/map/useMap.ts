import { extend, isArray } from '@vue/shared'
import {
  type PropType,
  type Ref,
  type SetupContext,
  onMounted,
  provide,
  reactive,
  ref,
  watch,
} from 'vue'
import {
  type CustomEventTrigger,
  useContextInfo,
  useCustomEvent,
  useSubscribe,
} from '@dcloudio/uni-components'
import type {} from '@amap/amap-jsapi-types'
import { callOptions } from '@dcloudio/uni-shared'
import {
  type Point,
  getBMapLocation,
  getBMapPoint,
  getIsAMap,
  getIsBMap,
} from '../../../helpers/location'
import {
  type GoogleMap,
  type LatLng,
  type Map,
  type Maps,
  type QQMap,
  loadMaps,
} from './maps'
import type { QQMaps } from './maps/qq/types'
import type { GoogleMaps } from './maps/google/types'
import type {
  Context as MapMarkerContext,
  Props as MapMarkerProps,
} from './MapMarker'
import type { Props as MapPolylineProps } from './MapPolyline'
import type { Props as MapCircleProps } from './MapCircle'
import type { Props as MapControlProps } from './MapControl'
import {
  CONTEXT_ID as MAP_LOCATION_CONTEXT_ID,
  type Context as MapLocationContext,
} from './MapLocation'
import type { Polygon } from './map-polygon/interface'

export const mapProps = {
  id: {
    type: String,
    default: '',
  },
  latitude: {
    type: [String, Number],
    default: 0,
  },
  longitude: {
    type: [String, Number],
    default: 0,
  },
  scale: {
    type: [String, Number],
    default: 16,
  },
  markers: {
    type: Array as PropType<MapMarkerProps[]>,
    default() {
      return []
    },
  },
  includePoints: {
    type: Array as PropType<Point[]>,
    default() {
      return []
    },
  },
  polyline: {
    type: Array as PropType<MapPolylineProps[]>,
    default() {
      return []
    },
  },
  circles: {
    type: Array as PropType<MapCircleProps[]>,
    default() {
      return []
    },
  },
  controls: {
    type: Array as PropType<MapControlProps[]>,
    default() {
      return []
    },
  },
  showLocation: {
    type: [Boolean, String],
    default: false,
  },
  libraries: {
    type: Array as PropType<string[]>,
    default() {
      return []
    },
  },
  polygons: {
    type: Array as PropType<Polygon[]>,
    default: () => [],
  },
}

type Props = Record<keyof typeof mapProps, any>
interface MapState {
  latitude: number
  longitude: number
  includePoints: Point[]
}

function getPoints(points: Point[]): Point[] {
  const newPoints: Point[] = []
  if (isArray(points)) {
    points.forEach((point) => {
      if (point && point.latitude && point.longitude) {
        newPoints.push({
          latitude: point.latitude,
          longitude: point.longitude,
        })
      }
    })
  }
  return newPoints
}

function getAMapPosition(
  maps: AMap.NameSpace,
  latitude: number,
  longitude: number
) {
  return new maps.LngLat(longitude, latitude)
}
function getGoogleOrQQMapPosition(
  maps: QQMaps | GoogleMaps,
  latitude: number,
  longitude: number
) {
  return new maps.LatLng(latitude, longitude)
}

function getMapPosition(maps: Maps, latitude: number, longitude: number) {
  if (getIsBMap()) {
    return getBMapPoint(maps, latitude, longitude)
  } else if (getIsAMap()) {
    return getAMapPosition(maps as AMap.NameSpace, latitude, longitude)
  } else {
    return getGoogleOrQQMapPosition(
      maps as QQMaps | GoogleMaps,
      latitude,
      longitude
    )
  }
  // return getIsAMap() || getIsBMap()
  //   ? getAMapPosition(maps as AMap.NameSpace, latitude, longitude)
  //   : getGoogleOrQQMapPosition(maps as QQMaps | GoogleMaps, latitude, longitude)
}

function getLat(latLng: LatLng) {
  if ('getLat' in latLng) {
    return latLng.getLat()
  } else {
    if (getIsBMap()) {
      return getBMapLocation(latLng as any).latitude
    }
    return latLng.lat()
  }
}

function getLng(latLng: LatLng) {
  if ('getLng' in latLng) {
    return latLng.getLng()
  } else {
    if (getIsBMap()) {
      return getBMapLocation(latLng as any).longitude
    }
    return latLng.lng()
  }
}

export function useMap(
  props: Props,
  rootRef: Ref<HTMLElement | null>,
  emit: SetupContext['emit']
) {
  const trigger = useCustomEvent(rootRef, emit)
  const mapRef: Ref<HTMLDivElement | null> = ref(null)
  let maps: Maps
  let map: Map
  const state: MapState = reactive({
    latitude: Number(props.latitude),
    longitude: Number(props.longitude),
    includePoints: getPoints(props.includePoints),
  })
  type OnMapReadyCallback = (
    map: Map,
    maps: Maps,
    trigger: CustomEventTrigger
  ) => void
  const onMapReadyCallbacks: OnMapReadyCallback[] = []
  let isMapReady: boolean
  function onMapReady(callback: OnMapReadyCallback) {
    if (isMapReady) {
      callback(map, maps, trigger)
    } else {
      // TODO 覆盖物组件若在 SDK 加载完成前卸载，排队的回调仍会执行，
      // 可能在地图上创建已删除的覆盖物。应在组件卸载时取消其待执行的回调。
      onMapReadyCallbacks.push(callback)
    }
  }
  function emitMapReady() {
    isMapReady = true
    onMapReadyCallbacks.forEach((callback) => callback(map, maps, trigger))
    onMapReadyCallbacks.length = 0
  }
  let isBoundsReady: boolean
  type OnBoundsReadyCallback = () => void
  const onBoundsReadyCallbacks: OnBoundsReadyCallback[] = []
  function onBoundsReady(callback: OnBoundsReadyCallback) {
    if (isBoundsReady) {
      callback()
    } else {
      onMapReadyCallbacks.push(callback)
    }
  }
  const contexts: Record<string, MapMarkerContext | MapLocationContext> = {}
  function addMapChidlContext(context: MapMarkerContext | MapLocationContext) {
    contexts[context.id] = context
  }
  function removeMapChidlContext(
    context: MapMarkerContext | MapLocationContext
  ) {
    delete contexts[context.id]
  }
  watch(
    [() => props.latitude, () => props.longitude],
    ([latitudeVlaue, longitudeVlaue]) => {
      const latitude = Number(latitudeVlaue)
      const longitude = Number(longitudeVlaue)
      if (latitude !== state.latitude || longitude !== state.longitude) {
        state.latitude = latitude
        state.longitude = longitude
        if (map) {
          const centerPosition = getMapPosition(
            maps,
            state.latitude,
            state.longitude
          )
          map.setCenter(centerPosition as any)
        }
      }
    }
  )
  watch(
    () => props.includePoints,
    (points) => {
      state.includePoints = getPoints(points)
      if (isBoundsReady) {
        updateBounds()
      }
    },
    {
      deep: true,
    }
  )
  function emitBoundsReady() {
    isBoundsReady = true
    onBoundsReadyCallbacks.forEach((callback) => callback())
    onBoundsReadyCallbacks.length = 0
  }
  function getMapInfo() {
    const center = map.getCenter()!
    return {
      scale: map.getZoom(),
      centerLocation: {
        latitude: getLat(center as LatLng),
        longitude: getLng(center as LatLng),
      },
    }
  }
  function updateCenter() {
    const centerPosition = getMapPosition(maps, state.latitude, state.longitude)
    map.setCenter(centerPosition as any)
  }
  let includePadding: number[] | undefined
  function updateBounds() {
    if (getIsAMap()) {
      const points: [number, number][] = []
      state.includePoints.forEach((point) => {
        points.push([point.longitude, point.latitude])
      })
      const bounds = new (maps as AMap.NameSpace).Bounds(...points)
      ;(map as AMap.Map).setBounds(bounds)
    } else if (getIsBMap()) {
      const points = state.includePoints.map(({ latitude, longitude }) =>
        getBMapPoint(maps, latitude, longitude)
      )
      const padding = includePadding || []
      // @ts-expect-error
      map.setViewport(points, {
        enableAnimation: false,
        // uni 的 padding 与百度 margins 顺序一致：上、右、下、左
        margins: [0, 1, 2, 3].map((i) => Number(padding[i]) || 0),
      })
    } else {
      const bounds = new (maps as QQMaps | GoogleMaps).LatLngBounds()
      state.includePoints.forEach(({ latitude, longitude }) => {
        const latLng = new (maps as QQMaps | GoogleMaps).LatLng(
          latitude,
          longitude
        )
        bounds.extend(latLng as any)
      })
      ;(map as QQMap | GoogleMap).fitBounds(bounds as any)
    }
  }
  function initMap() {
    const mapEl = mapRef.value as HTMLDivElement
    const center = getMapPosition(maps, state.latitude, state.longitude)
    const event =
      (maps as QQMaps | GoogleMaps).event || (maps as AMap.NameSpace).Event
    // console.log('event:', event)
    const map = new maps.Map(mapEl, {
      center: center as any,
      zoom: Number(props.scale),
      // scrollwheel: false,
      disableDoubleClickZoom: true,
      mapTypeControl: false,
      zoomControl: false,
      scaleControl: false,
      panControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      keyboardShortcuts: false,
      minZoom: 5,
      maxZoom: 18,
      draggable: true,
    })
    if (getIsBMap()) {
      // gl 版本地图内部有 z-index: 9 的遮罩层，容器建立层叠上下文，
      // 避免盖住 slot、chooseLocation/openLocation 的导航按钮
      mapEl.style.zIndex = '0'
      // @ts-expect-error
      map.centerAndZoom(center, Number(props.scale))
      // @ts-expect-error
      map.enableScrollWheelZoom()
      // @ts-expect-error
      map._printLog && map._printLog('uniapp')
    }
    watch(
      () => props.scale,
      (scale) => {
        map.setZoom(Number(scale) || 16)
      }
    )
    onBoundsReady(() => {
      if (state.includePoints.length) {
        updateBounds()
        // 首次重设中心点
        updateCenter()
      }
    })
    // 需在 bounds_changed 后触发 BoundsReady
    if (getIsBMap()) {
      // @ts-expect-error
      map.addEventListener('click', (e: any) => {
        // 点击 marker 只触发 markertap，与其他地图保持一致
        if (e.overlay instanceof maps.Marker) {
          return
        }
        trigger('tap', {} as Event, {})
        trigger('click', {} as Event, {})
      })
      // @ts-expect-error
      map.addEventListener('dragstart', () => {
        trigger('regionchange', {} as Event, {
          type: 'begin',
          causedBy: 'gesture',
        })
      })
      // @ts-expect-error
      map.addEventListener('dragend', () => {
        trigger(
          'regionchange',
          {} as Event,
          extend(
            {
              type: 'end',
              causedBy: 'drag',
            },
            getMapInfo()
          )
        )
      })
      let lastZoom = map.getZoom()
      // @ts-expect-error
      map.addEventListener('zoomend', () => {
        // setCenter 等平移操作也会派发 zoomend，级别没变时不算缩放
        const zoom = map.getZoom()
        if (zoom === lastZoom) {
          return
        }
        lastZoom = zoom
        emit('update:scale', zoom)
        trigger(
          'regionchange',
          {} as Event,
          extend(
            {
              type: 'end',
              causedBy: 'scale',
            },
            getMapInfo()
          )
        )
      })
      // @ts-expect-error
      map.addEventListener('moveend', () => {
        const center = map.getCenter()!
        const latitude = getLat(center as LatLng)
        const longitude = getLng(center as LatLng)
        // 先同步 state，避免 v-model 回写后再次 setCenter，坐标转换的误差会让地图来回抖动
        state.latitude = latitude
        state.longitude = longitude
        emit('update:latitude', latitude)
        emit('update:longitude', longitude)
      })
      // centerAndZoom 后即可取到 bounds，百度没有 bounds_changed 事件
      emitBoundsReady()
    } else {
      const boundsChangedEvent = event.addListener(
        map,
        'bounds_changed',
        () => {
          boundsChangedEvent.remove()
          emitBoundsReady()
        }
      )
      event.addListener(map, 'complete', () => {
        emitBoundsReady()
      })
      event.addListener(map, 'click', () => {
        // TODO 编译器将 tap 转换为 click
        trigger('tap', {} as Event, {})
        trigger('click', {} as Event, {})
      })
      event.addListener(map, 'dragstart', () => {
        trigger('regionchange', {} as Event, {
          type: 'begin',
          causedBy: 'gesture',
        })
      })
      event.addListener(map, 'dragend', () => {
        trigger(
          'regionchange',
          {} as Event,
          extend(
            {
              type: 'end',
              causedBy: 'drag',
            },
            getMapInfo()
          )
        )
      })

      const zoomChangedCallback = () => {
        emit('update:scale', map.getZoom())
        trigger(
          'regionchange',
          {} as Event,
          extend(
            {
              type: 'end',
              causedBy: 'scale',
            },
            getMapInfo()
          )
        )
      }
      // QQ or Google
      event.addListener(map, 'zoom_changed', zoomChangedCallback)
      // AMAP
      event.addListener(map, 'zoomend', zoomChangedCallback)

      event.addListener(map, 'center_changed', () => {
        const center = map.getCenter()!
        const latitude = getLat(center as LatLng)
        const longitude = getLng(center as LatLng)
        emit('update:latitude', latitude)
        emit('update:longitude', longitude)
      })
    }
    return map
  }

  try {
    // TODO 支持在页面外使用
    const id = useContextInfo()
    useSubscribe(
      (type, data: any = {}) => {
        switch (type) {
          case 'getCenterLocation':
            onMapReady(() => {
              const center = map.getCenter()!
              callOptions(data, {
                latitude: getLat(center as LatLng),
                longitude: getLng(center as LatLng),
                errMsg: `${type}:ok`,
              })
            })
            break
          case 'moveToLocation':
            {
              let latitude = Number(data.latitude)
              let longitude = Number(data.longitude)
              if (!latitude || !longitude) {
                const context: MapLocationContext = contexts[
                  MAP_LOCATION_CONTEXT_ID
                ] as MapLocationContext
                if (context) {
                  latitude = context.state.latitude
                  longitude = context.state.longitude
                }
              }
              if (latitude && longitude) {
                state.latitude = latitude
                state.longitude = longitude
                if (map) {
                  const centerPosition = getMapPosition(
                    maps,
                    latitude,
                    longitude
                  )
                  map.setCenter(centerPosition as any)
                }
                onMapReady(() => {
                  callOptions(data, `${type}:ok`)
                })
              } else {
                callOptions(data, `${type}:fail`)
              }
            }
            break
          case 'translateMarker':
            onMapReady(() => {
              const context: MapMarkerContext = contexts[
                data.markerId
              ] as MapMarkerContext
              if (context) {
                try {
                  context.translate(data)
                  callOptions(data, `${type}:ok`)
                } catch (error: any) {
                  callOptions(data, `${type}:fail ${error.message}`)
                }
              } else {
                callOptions(data, `${type}:fail not found`)
              }
            })
            break
          case 'includePoints':
            // 文档参数名为 points，保留 includePoints 兼容旧写法
            state.includePoints = getPoints(
              (data.points || data.includePoints) as Point[]
            )
            includePadding = data.padding
            if (isBoundsReady || getIsAMap()) {
              updateBounds()
            }
            onBoundsReady(() => {
              callOptions(data, `${type}:ok`)
            })
            break
          case 'getRegion':
            onBoundsReady(() => {
              const latLngBounds = map.getBounds()!
              const southwest = latLngBounds.getSouthWest()
              const northeast = latLngBounds.getNorthEast()
              callOptions(data, {
                southwest: {
                  latitude: getLat(southwest as LatLng),
                  longitude: getLng(southwest as LatLng),
                },
                northeast: {
                  latitude: getLat(northeast as LatLng),
                  longitude: getLng(northeast as LatLng),
                },
                errMsg: `${type}:ok`,
              })
            })
            break
          case 'getScale':
            onMapReady(() => {
              callOptions(data, {
                scale: map.getZoom(),
                errMsg: `${type}:ok`,
              })
            })
            break
        }
      },
      id,
      true
    )
  } catch (error) {}
  onMounted(() => {
    loadMaps(props.libraries, (result) => {
      maps = result
      map = initMap() as Map // 初始化地图
      emitMapReady() // 等待的事件
      trigger('updated', {} as Event, {})
    })
  })
  provide('onMapReady', onMapReady)
  provide('addMapChidlContext', addMapChidlContext)
  provide('removeMapChidlContext', removeMapChidlContext)
  return {
    state,
    mapRef,
    trigger,
  }
}

export const mapEmits = [
  'markertap',
  'labeltap',
  'callouttap',
  'controltap',
  'regionchange',
  'tap',
  'click',
  'updated',
  'update:scale',
  'update:latitude',
  'update:longitude',
]
