import type { CheckedCoin } from '../types.js'
import {
  createBase58VersionedDecoder,
  createBase58VersionedEncoder,
} from '../utils/base58.js'

const name = 'tri'
const coinType = 2223

const p2pkhVersions = [new Uint8Array([0x41])]
const p2shVersions = [new Uint8Array([0x1c])]

const encodeBase58 = createBase58VersionedEncoder(
  p2pkhVersions[0],
  p2shVersions[0],
)
const decodeBase58 = createBase58VersionedDecoder(p2pkhVersions, p2shVersions)

// ENSIP-9 stores the complete, canonical scriptPubKey, not the address payload.
const isCanonicalScript = (source: Uint8Array) =>
  (source.length === 25 &&
    source[0] === 0x76 &&
    source[1] === 0xa9 &&
    source[2] === 0x14 &&
    source[23] === 0x88 &&
    source[24] === 0xac) ||
  (source.length === 23 &&
    source[0] === 0xa9 &&
    source[1] === 0x14 &&
    source[22] === 0x87)

export const encodeTriAddress = (source: Uint8Array): string => {
  if (!isCanonicalScript(source)) throw new Error('Unrecognised address format')
  return encodeBase58(source)
}

export const decodeTriAddress = (source: string): Uint8Array => {
  const script = decodeBase58(source)
  if (!isCanonicalScript(script) || encodeBase58(script) !== source)
    throw new Error('Unrecognised address format')
  return script
}

export const tri = {
  name,
  coinType,
  encode: encodeTriAddress,
  decode: decodeTriAddress,
} as const satisfies CheckedCoin
