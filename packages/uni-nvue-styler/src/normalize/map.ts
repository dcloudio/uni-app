import { type NormalizeOptions, supportedEnumReason } from '../utils'
import { camelize } from '@vue/shared'
import {
  type CssJSON,
  type Normalize,
  type Property,
  Restriction,
} from '../utils'
import { normalizeColor } from './color'
import { createEnumNormalize, createEnumNormalizeWithPlatform } from './enum'
import { normalizeFlexWrap } from './flexWrap'
import { normalizeInteger } from './integer'
import {
  normalizeLength,
  normalizeLengthWithOptions,
  normalizePercent,
} from './length'
import { normalizeNumber } from './number'
import { normalizeFontFamily } from './fontFamily'
import { normalizeShorthandLength } from './shorthandLength'
import { normalizeTransform } from './transform'
import { normalizeInterval, normalizeTransitionDelay } from './interval'
import { normalizeTimingFunction } from './timingFunction'
import { createCombinedNormalize } from './combined'
import { normalizeGradient, normalizeUrl } from './image'
import { normalizePlatform } from './platform'
import { normalizeShorthandProperty } from './shorthandProperty'
import { normalizeFontFace, normalizeSrc } from './fontFace'
import { normalizeFlexFlow } from './flexFlow'
import { animationNormalizeFactoryMap } from './animation'
import { normalizeBackdropFilter } from './backdropFilter'
import { createNormalizeDom2Calc } from './calc'
import { normalizeGap } from './gap'
import {
  normalizeGridAutoTracks,
  normalizeGridFlow,
  normalizeGridLine,
  normalizeGridOrder,
  normalizeGridPlacement,
  normalizeGridTracks,
} from './grid'
import { createNormalizeCornerRadius } from './borderRadius'

// transition-property 不读 css.json
// 从 property.ts 中移动到 map 里，避免循环依赖
const normalizeProperty: Normalize = (v, options) => {
  v = (v || '').toString()
  v = v
    .split(/\s*,\s*/)
    .map(camelize)
    .join(',')

  // [all, none] 是特殊值
  if (options.type === 'uvue') {
    if (v === 'all' || v === 'none') {
      return { value: v }
    }
  }

  if (
    v.split(/\s*,\s*/).every((p: any) => {
      return !!getNormalizeMap(options)[p]
    })
  ) {
    return { value: v }
  }

  return {
    value: null,
    reason: function reason(k, v, result) {
      return supportedEnumReason(k, v, ['css property'])
    },
  }
}

export const normalizeDefault: Normalize = (v) => {
  return { value: v }
}

const NVUE_PROP_NAME_GROUPS: Record<string, Record<string, Normalize>> = {
  boxModel: {
    display: createEnumNormalize(['flex']),
    width: normalizeLength,
    height: normalizeLength,
    overflow: createEnumNormalize(['hidden']),
    padding: normalizeShorthandLength,
    paddingLeft: normalizeLength,
    paddingRight: normalizeLength,
    paddingTop: normalizeLength,
    paddingBottom: normalizeLength,
    margin: normalizeShorthandLength,
    marginLeft: normalizeLength,
    marginRight: normalizeLength,
    marginTop: normalizeLength,
    marginBottom: normalizeLength,
    borderWidth: normalizeLength,
    borderLeftWidth: normalizeLength,
    borderTopWidth: normalizeLength,
    borderRightWidth: normalizeLength,
    borderBottomWidth: normalizeLength,
    borderColor: normalizeColor,
    borderLeftColor: normalizeColor,
    borderTopColor: normalizeColor,
    borderRightColor: normalizeColor,
    borderBottomColor: normalizeColor,
    borderStyle: createEnumNormalize(['dotted', 'dashed', 'solid']),
    borderTopStyle: createEnumNormalize(['dotted', 'dashed', 'solid']),
    borderRightStyle: createEnumNormalize(['dotted', 'dashed', 'solid']),
    borderBottomStyle: createEnumNormalize(['dotted', 'dashed', 'solid']),
    borderLeftStyle: createEnumNormalize(['dotted', 'dashed', 'solid']),
    borderRadius: normalizeLength,
    borderBottomLeftRadius: normalizeLength,
    borderBottomRightRadius: normalizeLength,
    borderTopLeftRadius: normalizeLength,
    borderTopRightRadius: normalizeLength,
  },
  flexbox: {
    flex: normalizeNumber,
    flexWrap: normalizeFlexWrap,
    flexDirection: createEnumNormalize([
      'column',
      'row',
      'column-reverse',
      'row-reverse',
    ]),
    justifyContent: createEnumNormalize([
      'flex-start',
      'flex-end',
      'center',
      'space-between',
      'space-around',
    ]),
    alignItems: createEnumNormalize([
      'stretch',
      'flex-start',
      'flex-end',
      'center',
    ]),
  },
  position: {
    position: createEnumNormalize(['relative', 'absolute', 'sticky', 'fixed']),
    top: normalizeLength,
    bottom: normalizeLength,
    left: normalizeLength,
    right: normalizeLength,
    zIndex: normalizeInteger,
  },
  common: {
    opacity: normalizeNumber,
    boxShadow: normalizeDefault,
    backgroundColor: normalizeColor,
    backgroundImage: normalizeDefault,
  },
  text: {
    lines: normalizeInteger,
    color: normalizeColor,
    fontSize: normalizeLength,
    fontStyle: createEnumNormalize(['normal', 'italic']),
    fontFamily: normalizeDefault,
    fontWeight: createEnumNormalize([
      'normal',
      'bold',
      '100',
      '200',
      '300',
      '400',
      '500',
      '600',
      '700',
      '800',
      '900',
    ]),
    textDecoration: createEnumNormalize(['none', 'underline', 'line-through']),
    textAlign: createEnumNormalize(['left', 'center', 'right']),
    textOverflow: createEnumNormalize(['clip', 'ellipsis', 'unset', 'fade']),
    lineHeight: normalizeLength,
  },
  transition: {
    transitionProperty: normalizeProperty,
    transitionDuration: normalizeInterval,
    transitionDelay: normalizeInterval,
    transitionTimingFunction: normalizeTimingFunction,
  },
  transform: {
    transform: normalizeTransform,
    transformOrigin: normalizeTransform, // fixed by xxxxxx
  },
  customized: {
    itemSize: normalizeLength,
    itemColor: normalizeColor,
    itemSelectedColor: normalizeColor,
    textColor: normalizeColor,
    timeColor: normalizeColor,
    textHighlightColor: normalizeColor,
  },
}

// 特定属性
const uvueNormalizeMap: Record<string, Normalize> = {
  backdropFilter: normalizeBackdropFilter,
  transform: normalizeTransform,
  fontFamily: normalizeFontFamily,
  textDecoration: normalizeDefault,
  boxShadow: normalizeDefault,
  textShadow: normalizeDefault,
  // transition-property 支持逗号多值分割
  transitionProperty: normalizeProperty,
  transitionDelay: normalizeTransitionDelay,
  transitionTimingFunction: normalizeTimingFunction,
}

const dom2NormalizeMap: Record<string, Normalize> = {
  rowGap: normalizeGap,
  columnGap: normalizeGap,
}

if (__NODE_JS__) {
  Object.assign(dom2NormalizeMap, {
    gridTemplateColumns: normalizeGridTracks,
    gridTemplateRows: normalizeGridTracks,
    gridAutoColumns: normalizeGridAutoTracks,
    gridAutoRows: normalizeGridAutoTracks,
    gridColumnStart: normalizeGridLine,
    gridColumnEnd: normalizeGridLine,
    gridRowStart: normalizeGridLine,
    gridRowEnd: normalizeGridLine,
    gridColumn: normalizeGridPlacement,
    gridRow: normalizeGridPlacement,
    gridAutoFlow: normalizeGridFlow,
    order: normalizeGridOrder,
  })
}

const cornerRadiusProperties = new Set([
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
])

const restrictionMap: Partial<Record<Restriction, Normalize>> = {
  [Restriction.PERCENTAGE]: normalizePercent,
  [Restriction.NUMBER]: normalizeNumber,
  [Restriction.NUMBER_0_1]: normalizeNumber,
  [Restriction.INTEGER]: normalizeInteger,
  [Restriction.COLOR]: normalizeColor,
  [Restriction.TIME]: normalizeInterval,
  [Restriction.PROPERTY]: normalizeProperty,
  [Restriction.TIMING_FUNCTION]: normalizeTimingFunction,
  [Restriction.GRADIENT]: normalizeGradient,
  [Restriction.URL]: normalizeUrl,
}
type NormalizeFactory = (
  property: Property,
  options: NormalizeOptions
) => Normalize

function createLengthNormalizeFactory(
  extraUnits: readonly string[] = []
): NormalizeFactory {
  return (property, options) =>
    normalizeLengthWithOptions({
      // 同时支持数值和长度时保留单位，以区分倍数与绝对长度
      removePx:
        !options.keepUnitPx &&
        !property.restrictions?.includes(Restriction.NUMBER),
      property: property.name,
      extraUnits,
    })
}

const restrictionNormalizeFactoryMap: Partial<
  Record<Restriction, NormalizeFactory>
> = {
  [Restriction.LENGTH]: createLengthNormalizeFactory(),
  [Restriction.LINE_HEIGHT_LENGTH]: createLengthNormalizeFactory(['em']),
}

// @font-face下不支持的属性
const invalidFontFaceProperties = ['fontWeight', 'fontStyle', 'fontVariant']

function getUVueNormalizeMap(options: NormalizeOptions) {
  const dom2 = !!options.dom2
  const result: Record<string, Normalize> = {
    src: normalizeSrc,
  }

  let cssJson: CssJSON
  try {
    // eslint-disable-next-line no-restricted-globals
    cssJson = require('../lib/css.json') as CssJSON
  } catch (e) {
    // 单元测试环境，源码目录
    // eslint-disable-next-line no-restricted-globals
    cssJson = require('../../lib/css.json') as CssJSON
  }

  const { properties } = cssJson

  for (let i = 0; i < properties.length; i++) {
    const property = properties[i]
    const prop = camelize(property.name)
    let normalize: Normalize
    const dom2NormalizeFactory = dom2 && animationNormalizeFactoryMap[prop]
    const customNormalize =
      (dom2 && dom2NormalizeMap[prop]) || uvueNormalizeMap[prop]
    if (dom2NormalizeFactory) {
      normalize = dom2NormalizeFactory(property)
    } else if (customNormalize) {
      normalize = customNormalize
    } else {
      const normalizes = getNormalizes(property, options)
      if (normalizes.length > 1) {
        normalize = createCombinedNormalize(normalizes)
      } else if (normalizes.length === 1) {
        normalize = normalizes[0]
      } else {
        normalize = normalizeDefault
      }
      // 简写属性
      if (property.shorthand) {
        normalize = normalizeShorthandProperty(normalize)
      }
      // 处理@font-face下不支持的属性
      if (invalidFontFaceProperties.includes(prop)) {
        normalize = normalizeFontFace(normalize)
      }
      // 校验flexFlow属性值的个数，先临时写死，后续考虑根据css.json动态判断
      if (prop === 'flexFlow') {
        normalize = createCombinedNormalize([normalizeFlexFlow, normalize])
      }
    }
    if (dom2) {
      normalize = createNormalizeDom2Calc(normalize, prop)
    }
    if (cornerRadiusProperties.has(prop)) {
      normalize = createNormalizeCornerRadius(normalize)
    }
    result[prop] = normalizePlatform(normalize, property.uniPlatform)
  }
  return result
}

// 读取 css.json 的 restrictions
function getNormalizes(property: Property, options: NormalizeOptions) {
  const normalizes: Normalize[] = []
  const restrictions = property.restrictions || []
  restrictions.forEach((restriction) => {
    const factory = restrictionNormalizeFactoryMap[restriction]
    const normalize = factory
      ? factory(property, options)
      : restrictionMap[restriction]
    if (normalize) {
      normalizes.push(normalize)
    }
  })
  // enum
  if (property?.values?.length) {
    normalizes.push(
      createEnumNormalizeWithPlatform(
        property.values,
        options.dom2 && restrictions.includes(Restriction.COLOR)
      )
    )
  }
  return normalizes
}

const normalizeMaps: Record<string, Record<string, Normalize>> = {}

export function getNormalizeMap(options: NormalizeOptions) {
  const uvue = options.type === 'uvue'
  const cacheKey = uvue
    ? `uvue:${!!options.dom2}:${!!options.keepUnitPx}`
    : 'nvue'
  if (normalizeMaps[cacheKey]) {
    return normalizeMaps[cacheKey]
  }
  let normalizeMap: Record<string, Normalize>
  if (uvue) {
    normalizeMap = getUVueNormalizeMap(options)
  } else {
    normalizeMap = Object.keys(NVUE_PROP_NAME_GROUPS).reduce<
      Record<string, Normalize>
    >((res, name) => {
      const group = NVUE_PROP_NAME_GROUPS[name]
      Object.keys(group).forEach((prop) => {
        res[prop] = group[prop]
      })
      return res
    }, {})
  }

  normalizeMaps[cacheKey] = normalizeMap
  return normalizeMap
}
