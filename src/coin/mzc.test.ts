import { describe, expect, test } from 'bun:test'
import { hexToBytes } from '@noble/hashes/utils'
import { base58CheckEncode } from '../utils/base58.js'
import { decodeMzcAddress, encodeMzcAddress } from './mzc.js'

describe.each([
  {
    text: 'MLhJ8cs5sG8YY6YcMs5rmqCV6hZjqF7LEE',
    hex: '76a9148c5b3cf2988930e2e11f626172a7b6669da8739d88ac',
  },
  {
    text: 'MMQGjSG4nkQkTNUXLXdVXrnDKud6Cj1kJ4',
    hex: '76a914941b1fc4c3c542998050e7cf0b442183dd474c0a88ac',
  },
  {
    text: '4d3T51GDiyDMgsKLHTiHxZ6VmE41H6tz7M',
    hex: 'a914000102030405060708090a0b0c0d0e0f1011121387',
  },
  {
    text: 'maza1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnmv74zq',
    hex: '0014000102030405060708090a0b0c0d0e0f10111213',
  },
  {
    text: 'maza1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnzs23v9ccrydpk8qarc0skwfpv4',
    hex: '0020000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f',
  },
])('mzc address', ({ text, hex }) => {
  test(`encode: ${text}`, () => {
    expect(encodeMzcAddress(hexToBytes(hex))).toEqual(text)
  })
  test(`decode: ${text}`, () => {
    expect(decodeMzcAddress(text)).toEqual(hexToBytes(hex))
  })
})

test('accepts uppercase witness-v0 addresses', () => {
  const address = 'maza1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnmv74zq'
  expect(decodeMzcAddress(address.toUpperCase())).toEqual(
    decodeMzcAddress(address),
  )
})

test.each([
  '1BoatSLRHtKNngkdXEeobR76b53LETtpyT',
  'MLhJ8cs5sG8YY6YcMs5rmqCV6hZjqF7LEF',
  'tmaza1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnrhv2g6',
  'maza1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnwswe8z',
  'maza1pqqqsyqcyq5rqwzqfpg9scrgwpugpzysnzs23v9ccrydpk8qarc0suefg5f',
  'MAZA1qqqqsyqcyq5rqwzqfpg9scrgwpugpzysnmv74zq',
])('rejects invalid or unsupported address %s', (address) => {
  expect(() => decodeMzcAddress(address)).toThrow()
})

test('rejects wrong Base58Check versions and payload sizes', () => {
  for (const version of [0, 5, 88, 188]) {
    const payload = new Uint8Array(21)
    payload[0] = version
    expect(() => decodeMzcAddress(base58CheckEncode(payload))).toThrow()
  }
  for (const size of [20, 22]) {
    for (const version of [0x32, 0x09]) {
      const payload = new Uint8Array(size)
      payload[0] = version
      expect(() => decodeMzcAddress(base58CheckEncode(payload))).toThrow()
    }
  }
})

test.each([
  '76a913' + '00'.repeat(20) + '88ac',
  'a913' + '00'.repeat(20) + '87',
  '0014' + '00'.repeat(19),
  '0013' + '00'.repeat(19),
  '5120' + '00'.repeat(32),
])('rejects malformed or unsupported script %s', (script) => {
  expect(() => encodeMzcAddress(hexToBytes(script))).toThrow()
})
