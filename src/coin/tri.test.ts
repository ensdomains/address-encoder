import { describe, expect, test } from 'bun:test'
import { hexToBytes } from '@noble/hashes/utils'
import { decodeTriAddress, encodeTriAddress } from './tri.js'

// Public fixture hash only; no wallet or funds are needed.
describe.each([
  {
    text: 'TWrw4PfBWQkanfBfEVrAhLkhjyJaMQLNE6',
    hex: '76a914e52ad667f06016fd1e318eb99fed679aacbe300f88ac',
  },
  {
    text: 'CdMcdNdXEjcAXd2TKyXNkhgbTJmfyo6xtP',
    hex: 'a914e52ad667f06016fd1e318eb99fed679aacbe300f87',
  },
])('tri address', ({ text, hex }) => {
  test(`encode: ${text}`, () => {
    expect(encodeTriAddress(hexToBytes(hex))).toEqual(text)
  })
  test(`decode: ${text}`, () => {
    expect(decodeTriAddress(text)).toEqual(hexToBytes(hex))
  })
})

test.each([
  'TWrw4PfBWQkanfBfEVrAhLkhjyJaMQLNE7', // invalid checksum
  '1Mtj4LHTMgdddV82eECTBC4ZqBZG65HPiu', // Bitcoin mainnet
  'n2QgMPNSAi4tQbbeMoAq17GthB9xzvsaic', // testnet P2PKH
  '2NE8x3chvX3TMvST1STUvDmQmC449RuyJjB', // testnet P2SH
  '71RTJ5gTrFu1rmSyhDRjXSKWd1yaohuHw', // 19-byte hash
  'tKTzFYUCTd4D4A1RCkV51tZm57SAzudi6bK', // 21-byte hash
  '',
])('reject invalid tri address %s', (address) => {
  expect(() => decodeTriAddress(address)).toThrow()
})

test.each([
  '',
  'e52ad667f06016fd1e318eb99fed679aacbe300f', // bare hash
  '76a913e52ad667f06016fd1e318eb99fed679aacbe300f88ac', // incorrect push
  '76a914e52ad667f06016fd1e318eb99fed679aacbe300f88ad', // incorrect opcode
  '76a914e52ad667f06016fd1e318eb99fed679aacbe300f0088ac', // extra byte
  'a913e52ad667f06016fd1e318eb99fed679aacbe300f87', // incorrect push
  'a914e52ad667f06016fd1e318eb99fed679aacbe300f88', // incorrect opcode
  'a914e52ad667f06016fd1e318eb99fed679aacbe3087', // short script
  '0014e52ad667f06016fd1e318eb99fed679aacbe300f', // unsupported witness
])('reject invalid tri script %s', (hex) => {
  expect(() => encodeTriAddress(hexToBytes(hex))).toThrow()
})
