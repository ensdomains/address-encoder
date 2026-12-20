import { describe, expect, test } from 'bun:test'
import { hexToBytes } from '@noble/hashes/utils'
import { decodeBvtAddress, encodeBvtAddress } from './bvt.js'

describe.each([
  {
    text: 'MPWioHtsPGp3qFm2FxBUfY9NS3xRGD84Gu',
    hex: '76a914ab43a1714d84908a29a60925ee4770b596b7203d88ac',
  },
  {
    text: 'mdPEtvjLCw24oJpM7dS6YmsfW7UuDgkke3',
    hex: 'a914e89a475db1e7f7eea3be1b16a47bec0d53d0b2fa87',
  },
  {
    text: 'bv1q4dp6zu2dsjgg52dxpyj7u3mskkttwgpaexv8pd',
    hex: '0014ab43a1714d84908a29a60925ee4770b596b7203d',
  },
  {
    text: 'bv1qazdywhd3ulm7aga7rvt2g7lvp4fapvh6xp2hes',
    hex: '0014e89a475db1e7f7eea3be1b16a47bec0d53d0b2fa',
  },
])('bvt address', ({ text, hex }) => {
  test(`encode: ${text}`, () => {
    expect(encodeBvtAddress(hexToBytes(hex))).toEqual(text)
  })
  test(`decode: ${text}`, () => {
    expect(decodeBvtAddress(text)).toEqual(hexToBytes(hex))
  })
})
