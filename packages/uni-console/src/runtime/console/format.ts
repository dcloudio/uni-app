import {
  formatConsoleArgs,
  formatHarmonyConsoleArgs,
} from '@dcloudio/uni-shared'
import type { MessageType } from './utils'

const formatArgs = __HARMONY__ ? formatHarmonyConsoleArgs : formatConsoleArgs

export interface Message {
  type: Exclude<MessageType, 'warn'> | 'warning'
  args: Array<any>
}

export function formatMessage(
  type: MessageType,
  args: Array<any | null>
): Message {
  const messageType = type === 'warn' ? 'warning' : type
  try {
    return {
      type: messageType,
      args: formatArgs(args),
    }
  } catch (e) {
    // originalConsole.error(e)
  }
  return {
    type: messageType,
    args: [],
  }
}
