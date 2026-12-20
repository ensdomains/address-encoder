import * as formats from './coins.js'
import {
  coinNameToTypeMap,
  evmCoinNameToTypeMap,
  nonEvmCoinNameToTypeMap,
} from './consts/coinNameToTypeMap.js'
import {
  coinTypeToNameMap,
  evmCoinTypeToNameMap,
  nonEvmCoinTypeToNameMap,
} from './consts/coinTypeToNameMap.js'
import type {
  Coin,
  CoinName,
  CoinType,
  DecoderFunction,
  EncoderFunction,
  EvmCoinName,
  EvmCoinType,
  GetCoderByCoinName,
  GetCoderByCoinType,
} from './types.js'
import { coinTypeToEvmChainId, SLIP44_MSB } from './utils/evm.js'

export type {
  Coin,
  CoinName,
  CoinType,
  DecoderFunction,
  EncoderFunction,
  EvmCoinName,
  EvmCoinType,
}

export {
  coinNameToTypeMap,
  coinTypeToNameMap,
  evmCoinNameToTypeMap,
  evmCoinTypeToNameMap,
  nonEvmCoinNameToTypeMap,
  nonEvmCoinTypeToNameMap,
}

export const getCoderByCoinName = <
  TCoinName extends CoinName | string = CoinName | string,
>(
  name: TCoinName,
): GetCoderByCoinName<TCoinName> => {
  // biome-ignore lint/performance/noDynamicNamespaceImportAccess: coins are looked up by name at runtime
  const format = formats[name as keyof typeof formats]
  if (!format) {
    // EVM coin
    if (!Object.hasOwn(coinNameToTypeMap, name))
      throw new Error(`Unsupported coin: ${name}`)
    const coinType = coinNameToTypeMap[name as EvmCoinName]

    const evmChainId = coinTypeToEvmChainId(coinType)
    const ethFormat = formats.eth
    return {
      name: name as EvmCoinName,
      coinType,
      evmChainId,
      encode: ethFormat.encode,
      decode: ethFormat.decode,
    } as GetCoderByCoinName<TCoinName>
  }
  return format as GetCoderByCoinName<TCoinName>
}

export const getCoderByCoinType = <
  TCoinType extends CoinType | number = CoinType | number,
>(
  coinType: TCoinType,
): GetCoderByCoinType<TCoinType> => {
  const coinTypeKey = String(coinType)
  const names = Object.hasOwn(coinTypeToNameMap, coinTypeKey)
    ? coinTypeToNameMap[coinTypeKey as keyof typeof coinTypeToNameMap]
    : undefined
  // https://docs.ens.domains/ens-improvement-proposals/ensip-11-evmchain-address-resolution

  if (coinType >= SLIP44_MSB) {
    // EVM coin
    const evmChainId = coinTypeToEvmChainId(coinType)
    const isUnknownChain = !names
    const name = isUnknownChain ? `Unknown Chain (${evmChainId})` : names[0] // name is derivable
    const ethFormat = formats.eth
    return {
      name,
      coinType: coinType as EvmCoinType,
      evmChainId,
      isUnknownChain,
      encode: ethFormat.encode,
      decode: ethFormat.decode,
    } as GetCoderByCoinType<TCoinType>
  }

  if (!names) {
    throw new Error(`Unsupported coin type: ${coinType}`)
  }
  const [name] = names
  // biome-ignore lint/performance/noDynamicNamespaceImportAccess: coins are looked up by name at runtime
  const format = formats[name as keyof typeof formats]
  return format as GetCoderByCoinType<TCoinType>
}
