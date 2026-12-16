import type { CheckedCoin } from '../types.js'
import { createBitcoinDecoder, createBitcoinEncoder } from '../utils/bitcoin.js'

// SLIP-44 registers MazaCoin's original ticker, MZC, under coin type 13.
const name = 'mzc'
const coinType = 13

const params = {
  hrp: 'maza',
  p2pkhVersions: [new Uint8Array([0x32])],
  p2shVersions: [new Uint8Array([0x09])],
}
const encode = createBitcoinEncoder(params)
const decode = createBitcoinDecoder(params)

// Only standard legacy scripts and witness-v0 destinations are supported.
// The underlying helpers accept additional witness versions and script sizes.
const checkScript = (script: Uint8Array) => {
  if (
    (script.length === 25 &&
      script[0] === 0x76 &&
      script[1] === 0xa9 &&
      script[2] === 20 &&
      script[23] === 0x88 &&
      script[24] === 0xac) ||
    (script.length === 23 &&
      script[0] === 0xa9 &&
      script[1] === 20 &&
      script[22] === 0x87) ||
    (script[0] === 0 &&
      (script[1] === 20 || script[1] === 32) &&
      script.length === script[1] + 2)
  ) {
    return script
  }
  throw new Error('Unrecognised address format')
}

export const encodeMzcAddress = (script: Uint8Array) =>
  encode(checkScript(script))

export const decodeMzcAddress = (text: string) => {
  // Limit inputs to legal address lengths before decoding.
  if (text.length > 90 || text.length < 26)
    throw new Error('Unrecognised address format')
  const script = checkScript(decode(text))
  const expected = script[0] === 0 ? text.toLowerCase() : text
  // Reject noncanonical inputs, including bech32m for witness version 0.
  if (encode(script) !== expected)
    throw new Error('Unrecognised address format')
  return script
}

export const mzc = {
  name,
  coinType,
  encode: encodeMzcAddress,
  decode: decodeMzcAddress,
} as const satisfies CheckedCoin
