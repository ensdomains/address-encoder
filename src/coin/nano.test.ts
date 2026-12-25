import { describe, expect, test } from 'bun:test'
import { hexToBytes } from '@noble/hashes/utils'
import { decodeNanoAddress, encodeNanoAddress } from './nano.js'

describe.each([
  {
    text: 'nano_15dng9kx49xfumkm4q6qpaxneie6oynebiwpums3ktdd6t3f3dhp69nxgb38',
    hex: '0d7471e5d11faddce5315c97b23b464184afa8c4c396dcf219696b2682d0adf6',
  },
  {
    text: 'nano_1anrzcuwe64rwxzcco8dkhpyxpi8kd7zsjc1oeimpc3ppca4mrjtwnqposrs',
    hex: '2298fab7c61058e77ea554cb93edeeda0692cbfcc540ab213b2836b29029e23a',
  },
])('nano address', ({ text, hex }) => {
  test(`encode: ${text}`, () => {
    expect(encodeNanoAddress(hexToBytes(hex))).toEqual(text)
  })
  test(`decode: ${text}`, () => {
    expect(decodeNanoAddress(text)).toEqual(hexToBytes(hex))
  })
})

describe('nano address validation', () => {
  const text =
    'nano_1anrzcuwe64rwxzcco8dkhpyxpi8kd7zsjc1oeimpc3ppca4mrjtwnqposrs'
  const hex = '2298fab7c61058e77ea554cb93edeeda0692cbfcc540ab213b2836b29029e23a'
  test('decode: legacy xrb_ prefix', () => {
    expect(decodeNanoAddress(`xrb_${text.slice(5)}`)).toEqual(hexToBytes(hex))
  })
  test.each([
    ['changed key character', `${text.slice(0, 20)}7${text.slice(21)}`],
    ['changed checksum character', `${text.slice(0, -1)}1`],
    ['padding bits set', `nano_4${text.slice(6)}`],
    [
      'character outside the alphabet',
      `${text.slice(0, 20)}l${text.slice(21)}`,
    ],
    ['all ones', `nano_${'1'.repeat(60)}`],
    ['wrong prefix', `ban_${text.slice(5)}`],
    ['too short', text.slice(0, -1)],
  ])('decode rejects %s', (_, input) => {
    expect(() => decodeNanoAddress(input)).toThrow()
  })
})
