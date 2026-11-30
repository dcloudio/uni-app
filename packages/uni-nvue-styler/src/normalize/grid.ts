import { type Normalize, splitValues, supportedEnumReason } from '../utils'

const maxTracks = 10000
const decimal = '[+-]?(?:\\d*\\.\\d+|\\d+)(?:e[+-]?\\d+)?'
const lengthPercentage = new RegExp('^(' + decimal + ')(px|rpx|%)?$')
const fraction = new RegExp('^(' + decimal + '|\\+?0x[\\da-f]+)fr$')

function splitArguments(value: string): string[] {
  const args: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '(') depth++
    if (value[i] === ')' && --depth < 0) return []
    if (depth === 0 && value[i] === ',') {
      args.push(value.slice(start, i).trim())
      start = i + 1
    }
  }
  if (depth !== 0) return []
  args.push(value.slice(start).trim())
  return args
}

function cssFunction(value: string, name: string): string | undefined {
  if (value.startsWith(name + '(') && value.endsWith(')')) {
    return value.slice(name.length + 1, -1).trim()
  }
}

function isLengthPercentage(value: string): boolean {
  const calc = cssFunction(value, 'calc')
  if (calc !== undefined) {
    return calc !== '' && splitArguments(calc).length === 1
  }
  const match = lengthPercentage.exec(value)
  if (!match) return false
  const number = Number(match[1])
  return (
    Number.isFinite(Math.fround(number)) &&
    number >= 0 &&
    (!!match[2] || number === 0)
  )
}

function isBreadth(value: string, allowFraction: boolean): boolean {
  if (value === 'auto' || value === 'max-content') return true
  const match = allowFraction && fraction.exec(value)
  if (match) {
    const number = Number(match[1].replace(/^\+/, ''))
    return Number.isFinite(Math.fround(number)) && number >= 0
  }
  return isLengthPercentage(value)
}

function isTrack(value: string): boolean {
  const minmax = cssFunction(value, 'minmax')
  if (minmax !== undefined) {
    const args = splitArguments(minmax)
    return (
      args.length === 2 && isBreadth(args[0], false) && isBreadth(args[1], true)
    )
  }
  const fitContent = cssFunction(value, 'fit-content')
  return fitContent !== undefined
    ? isLengthPercentage(fitContent)
    : isBreadth(value, true)
}

export const normalizeGridTracks: Normalize = (value) =>
  normalizeTracks(value, true)
export const normalizeGridAutoTracks: Normalize = (value) =>
  normalizeTracks(value, false)

function normalizeTracks(
  value: string | number,
  allowRepeat: boolean
): ReturnType<Normalize> {
  const text = String(value).trim()
  if (text === 'initial' || text === 'unset') return { value: text }

  // 变量替换后才能确定完整轨道值。
  if (/\bvar\(/i.test(text)) return { value: text }

  let count = 0
  const tracks = splitValues(text.toLowerCase())
  const valid = tracks.every((track) => {
    const repeat = cssFunction(track, 'repeat')
    if (repeat === undefined) {
      return ++count <= maxTracks && isTrack(track)
    }
    if (!allowRepeat) return false
    const args = splitArguments(repeat)
    if (args.length !== 2 || !/^\+?\d+$/.test(args[0])) return false
    const repetitions = Number(args[0])
    const fragment = splitValues(args[1])
    if (
      repetitions <= 0 ||
      repetitions > (maxTracks - count) / fragment.length ||
      !fragment.every(isTrack)
    )
      return false
    count += repetitions * fragment.length
    return true
  })

  return valid
    ? { value: text }
    : {
        value: null,
        reason: (property, value) =>
          supportedEnumReason(property, value, [
            'grid track list',
            'fit-content(<length-percentage>)',
          ]),
      }
}

const line = /^[+-]?\d+$/
const span = /^span\s+\+?\d+$/

function isPlacement(value: string): boolean {
  if (value === 'auto' || value === 'initial' || value === 'unset') return true
  if (span.test(value)) {
    const size = Number(value.slice(4))
    return size >= 1 && size <= maxTracks
  }
  if (!line.test(value)) return false
  const index = Number(value)
  return index !== 0 && Math.abs(index) <= maxTracks
}

function invalid(valueHint: string): ReturnType<Normalize> {
  return {
    value: null,
    reason: (name, value) => supportedEnumReason(name, value, [valueHint]),
  }
}

export const normalizeGridLine: Normalize = (value) => {
  const text = String(value).trim().toLowerCase()
  return isPlacement(text)
    ? { value: text }
    : invalid('auto, grid line or span')
}

export const normalizeGridPlacement: Normalize = (value) => {
  const text = String(value).trim().toLowerCase()
  const lines = text.split('/').map((line) => line.trim())
  return lines.length <= 2 && lines.every(isPlacement)
    ? { value: text }
    : invalid('grid start / grid end')
}

export const normalizeGridFlow: Normalize = (value) => {
  const text = String(value).trim().toLowerCase().replace(/\s+/g, ' ')
  const flow =
    text === 'dense row'
      ? 'row dense'
      : text === 'dense column'
      ? 'column dense'
      : text
  return /^(?:row|column)(?: dense)?$|^(?:dense|initial|unset)$/.test(flow)
    ? { value: flow }
    : invalid('row, column or dense')
}

const orderNumber = new RegExp('^(?:' + decimal + '|[+-]?0x[\\da-f]+)$')

const maxOrder = 3.4028234663852886e38

export const normalizeGridOrder: Normalize = (value) => {
  const text = String(value).trim().toLowerCase()
  if (text === 'initial' || text === 'unset') return { value: 0 }
  const unsigned = text.replace(/^[+-]/, '')
  const order = (text.startsWith('-') ? -1 : 1) * Number(unsigned)
  return orderNumber.test(text) && Math.abs(order) <= maxOrder
    ? { value: order }
    : invalid('finite number')
}
