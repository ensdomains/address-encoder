import type { CheckedCoin } from '../types.js'
import { createBitcoinDecoder, createBitcoinEncoder } from '../utils/bitcoin.js'

const name = 'bvt'
const coinType = 2702

const hrp = 'bv'
const p2pkhVersions = [new Uint8Array([0x32])]
const p2shVersions = [new Uint8Array([0x6e])]

export const encodeBvtAddress = createBitcoinEncoder({
  hrp,
  p2pkhVersions,
  p2shVersions,
})
export const decodeBvtAddress = createBitcoinDecoder({
  hrp,
  p2pkhVersions,
  p2shVersions,
})

export const bvt = {
  name,
  coinType,
  encode: encodeBvtAddress,
  decode: decodeBvtAddress,
} as const satisfies CheckedCoin
