import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { normalizePath } from '@dcloudio/uni-cli-shared'

const PT_LOAD = 1
const PT_DYNAMIC = 2

const DT = {
  NULL: 0,
  NEEDED: 1,
  PLTRELSZ: 2,
  PLTGOT: 3,
  HASH: 4,
  STRTAB: 5,
  SYMTAB: 6,
  RELA: 7,
  RELASZ: 8,
  RELAENT: 9,
  STRSZ: 10,
  SYMENT: 11,
  INIT: 12,
  FINI: 13,
  SONAME: 14,
  RPATH: 15,
  SYMBOLIC: 16,
  REL: 17,
  RELSZ: 18,
  RELENT: 19,
  PLTREL: 20,
  DEBUG: 21,
  TEXTREL: 22,
  JMPREL: 23,
  RUNPATH: 29,
  FLAGS: 30,
  FLAGS_1: 0x6ffffffb,
} as const

type DynamicTag = (typeof DT)[keyof typeof DT]

interface DynamicEntry {
  tag: bigint
  value: bigint
  name: string
}

interface ProgramSegment {
  type: number
  offset: bigint
  vaddr: bigint
  filesz: bigint
}

interface ElfInfo {
  bits: 32 | 64
  endian: 'LE' | 'BE'
  needed: string[]
  soname: string | null
  rpath: string | null
  runpath: string | null
  entries: { tag: string; value: string }[]
}

const DT_NAME: Record<number, string> = Object.fromEntries(
  Object.entries(DT).map(([name, value]) => [value, name])
)

function checkRange(buf: Buffer, offset: number, size: number): void {
  if (
    !Number.isSafeInteger(offset) ||
    !Number.isSafeInteger(size) ||
    offset < 0 ||
    size < 0 ||
    offset > buf.length ||
    size > buf.length - offset
  ) {
    throw new Error('ELF: out of bounds')
  }
}

function toNumber(value: bigint): number {
  const n = Number(value)
  if (!Number.isSafeInteger(n) || n < 0) {
    throw new Error('ELF: unsafe offset')
  }
  return n
}

class ElfDynamicParser {
  private readonly buf: Buffer
  private readonly entries: DynamicEntry[] = []
  private readonly segments: ProgramSegment[] = []
  private bits: 32 | 64 | null = null
  private littleEndian = true
  private strtab: number | null = null
  private strsz = 0

  constructor(input: string | Buffer) {
    this.buf = Buffer.isBuffer(input) ? input : readFileSync(input)
  }

  private u16(offset: number): number {
    return this.littleEndian
      ? this.buf.readUInt16LE(offset)
      : this.buf.readUInt16BE(offset)
  }

  private u32(offset: number): number {
    return this.littleEndian
      ? this.buf.readUInt32LE(offset)
      : this.buf.readUInt32BE(offset)
  }

  private u64(offset: number): bigint {
    return this.littleEndian
      ? this.buf.readBigUInt64LE(offset)
      : this.buf.readBigUInt64BE(offset)
  }

  parse(): this {
    const b = this.buf

    checkRange(b, 0, 16)

    if (b[0] !== 0x7f || b.toString('ascii', 1, 4) !== 'ELF') {
      throw new Error('Invalid ELF magic')
    }

    if (b[4] !== 1 && b[4] !== 2) throw new Error('Unsupported ELF class')

    if (b[5] !== 1 && b[5] !== 2) throw new Error('Unsupported ELF endian')

    this.bits = b[4] === 2 ? 64 : 32
    this.littleEndian = b[5] === 1

    const is64 = this.bits === 64

    const phoff = toNumber(is64 ? this.u64(32) : BigInt(this.u32(28)))

    const phentsize = this.u16(is64 ? 54 : 42)
    const phnum = this.u16(is64 ? 56 : 44)

    const expectedPhSize = is64 ? 56 : 32

    if (phentsize < expectedPhSize)
      throw new Error('Invalid program header size')

    checkRange(b, phoff, phnum * phentsize)

    let dynamic: ProgramSegment | null = null

    // Parse Program Header Table
    for (let i = 0; i < phnum; i++) {
      const p = phoff + i * phentsize

      const type = this.u32(p)

      let offset: bigint, vaddr: bigint, filesz: bigint

      if (is64) {
        offset = this.u64(p + 8)
        vaddr = this.u64(p + 16)
        filesz = this.u64(p + 32)
      } else {
        offset = BigInt(this.u32(p + 4))
        vaddr = BigInt(this.u32(p + 8))
        filesz = BigInt(this.u32(p + 16))
      }

      const segment = {
        type,
        offset,
        vaddr,
        filesz,
      }

      if (type === PT_LOAD) this.segments.push(segment)

      if (type === PT_DYNAMIC) {
        if (dynamic) throw new Error('Multiple PT_DYNAMIC segments')

        dynamic = segment
      }
    }

    if (!dynamic) throw new Error('PT_DYNAMIC not found')

    const dynOffset = toNumber(dynamic.offset)
    const dynSize = toNumber(dynamic.filesz)
    const dynSizePerEntry = is64 ? 16 : 8

    checkRange(b, dynOffset, dynSize)

    if (dynSize % dynSizePerEntry !== 0)
      throw new Error('Invalid dynamic segment size')

    // Parse Dynamic Entries
    let terminated = false

    for (let p = dynOffset; p < dynOffset + dynSize; p += dynSizePerEntry) {
      const tag = is64
        ? this.littleEndian
          ? b.readBigInt64LE(p)
          : b.readBigInt64BE(p)
        : BigInt(this.littleEndian ? b.readInt32LE(p) : b.readInt32BE(p))

      const value = is64 ? this.u64(p + 8) : BigInt(this.u32(p + 4))

      if (tag === BigInt(DT.NULL)) {
        terminated = true
        break
      }

      this.entries.push({
        tag,
        value,
        name: DT_NAME[Number(tag)] ?? `UNKNOWN_${tag}`,
      })
    }

    if (!terminated) throw new Error('DT_NULL not found')

    // Dynamic String Table
    const strtab = this.find(DT.STRTAB)
    const strsz = this.find(DT.STRSZ)

    this.strtab = null
    this.strsz = strsz ? toNumber(strsz) : 0

    if (strtab && strsz) {
      const va = strtab
      const size = this.strsz

      for (const segment of this.segments) {
        if (va < segment.vaddr) continue

        const delta = va - segment.vaddr

        if (delta + BigInt(size) > segment.filesz) {
          continue
        }

        const fileOffset = toNumber(segment.offset + delta)

        checkRange(b, fileOffset, size)

        this.strtab = fileOffset
        break
      }

      if (this.strtab === null) throw new Error('DT_STRTAB cannot be mapped')
    }

    return this
  }

  private find(tag: DynamicTag): bigint | undefined {
    const entry = this.entries.find((e) => e.tag === BigInt(tag))
    return entry?.value
  }

  private getString(offset: bigint): string {
    if (this.strtab === null) throw new Error('String table unavailable')

    const pos = toNumber(offset)

    if (pos >= this.strsz) throw new Error('String offset out of range')

    const start = this.strtab + pos
    const end = this.buf.indexOf(0, start)

    if (end < 0 || end >= this.strtab + this.strsz)
      throw new Error('Unterminated ELF string')

    return this.buf.toString('utf8', start, end)
  }

  private getStrings(tag: DynamicTag): string[] {
    return this.entries
      .filter((e) => e.tag === BigInt(tag))
      .map((e) => this.getString(e.value))
  }

  getInfo(): ElfInfo {
    if (this.bits === null) throw new Error('ELF has not been parsed')

    return {
      bits: this.bits,
      endian: this.littleEndian ? 'LE' : 'BE',
      needed: this.getStrings(DT.NEEDED),
      soname: this.getStrings(DT.SONAME)[0] ?? null,
      rpath: this.getStrings(DT.RPATH)[0] ?? null,
      runpath: this.getStrings(DT.RUNPATH)[0] ?? null,
      entries: this.entries.map((e) => ({
        tag: e.name,
        value: `0x${e.value.toString(16)}`,
      })),
    }
  }
}

export function checkIsOldELF(soFilePath: string): boolean {
  try {
    const parser = new ElfDynamicParser(soFilePath)
    parser.parse()
    const info = parser.getInfo()
    return !info.needed.includes('libuniappx.so')
  } catch (error) {
    console.log(
      'check old uasm so',
      error instanceof Error ? error.message : error
    )
    return false
  }
}

// 可在此打印警告，或抛出错误以中止复制和编译。
export function checkAndroidUasmCopy(
  pluginId: string,
  soFilePath: string,
  isProd: boolean
): void {
  if (!checkIsOldELF(soFilePath)) {
    return
  }

  const relativePath = normalizePath(
    relative(process.env.UNI_INPUT_DIR, soFilePath)
  )
  const message = `UASM 插件「${pluginId}」中的动态库（${relativePath}）版本过旧`
  if (isProd) {
    throw new Error(`${message}，请更新插件后重试。`)
  } else {
    console.error(`${message}，请更新插件后重新运行。`)
  }
}
