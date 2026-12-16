import { expect, test } from 'bun:test'
import { getCoderByCoinNameAsync, getCoderByCoinTypeAsync } from '../async.js'
import { getCoderByCoinName, getCoderByCoinType } from '../index.js'

test('MazaCoin resolves by registered name and coin type', async () => {
  const address = 'MLhJ8cs5sG8YY6YcMs5rmqCV6hZjqF7LEE'
  const coders = [
    getCoderByCoinName('mzc'),
    getCoderByCoinType(13),
    await getCoderByCoinNameAsync('mzc'),
    await getCoderByCoinTypeAsync(13),
  ]
  for (const coder of coders) {
    expect(coder.name).toBe('mzc')
    expect(coder.coinType).toBe(13)
    expect(coder.encode(coder.decode(address))).toBe(address)
  }
})
