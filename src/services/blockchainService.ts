import { ethers } from "ethers";
import { Dex } from "../types";
import { provider } from "./provider";
import { DEX_CONFIGS } from "./dexService";
import Big from "big.js";
import { dexService } from "./dexService";
import { tokenService } from "./tokenService";
import { getTokenAddrBySymbol } from "../utils/tokenUtil";

class BlockchainService {
  constructor() {}

  getSupportedDexes(): Dex[] {
    return Object.keys(DEX_CONFIGS) as Dex[];
  }

  async quoteExactOutputSingle(
    dex: Dex,
    tokenIn_: string,
    tokenOut_: string,
    poolFee: string,
    amountOut: string
  ): Promise<string> {
    if (!tokenIn_.startsWith("0x")) {
      tokenIn_ = getTokenAddrBySymbol(tokenIn_);
      tokenOut_ = getTokenAddrBySymbol(tokenOut_);
    }
    const quoterContract = dexService.getDex(dex).quoter;
    const [tokenInfoIn, tokenInfoOut] = await Promise.all([
      tokenService.getTokenInfo(tokenIn_),
      tokenService.getTokenInfo(tokenOut_),
    ]);
    const quoteExactOutputSingleParams = {
      tokenIn: tokenIn_,
      tokenOut: tokenOut_,
      fee: poolFee,
      amount: BigInt(
        Big(amountOut)
          .mul(10 ** tokenInfoOut.decimals)
          .round()
          .toFixed(0)
      ),
      sqrtPriceLimitX96: 0,
    };
    const [amountIn] = await quoterContract.quoteExactOutputSingle.staticCall(
      quoteExactOutputSingleParams
    );
    return Big(amountIn)
      .div(Big(10 ** tokenInfoIn.decimals))
      .toString();
  }

  async quoteExactInputSingle(
    dex: Dex,
    tokenIn_: string,
    tokenOut_: string,
    poolFee: string,
    amountIn: string
  ): Promise<string> {
    if (!tokenIn_.startsWith("0x")) {
      tokenIn_ = getTokenAddrBySymbol(tokenIn_);
      tokenOut_ = getTokenAddrBySymbol(tokenOut_);
    }
    const quoterContract = dexService.getDex(dex).quoter;
    const [tokenInfoIn, tokenInfoOut] = await Promise.all([
      tokenService.getTokenInfo(tokenIn_),
      tokenService.getTokenInfo(tokenOut_),
    ]);
    const quoteExactInputSingleParams = {
      tokenIn: tokenIn_,
      tokenOut: tokenOut_,
      fee: poolFee,
      amountIn: BigInt(
        Big(amountIn)
          .mul(10 ** tokenInfoIn.decimals)
          .round()
          .toFixed(0)
      ),
      sqrtPriceLimitX96: 0,
    };
    const [amountOut] = await quoterContract.quoteExactInputSingle.staticCall(
      quoteExactInputSingleParams
    );
    return Big(amountOut)
      .div(Big(10 ** tokenInfoOut.decimals))
      .toString();
  }

  async isValidAddress(address: string): Promise<boolean> {
    return ethers.isAddress(address);
  }

  async getCurrentBlockNumber(): Promise<number> {
    return await provider.getBlockNumber();
  }
}

// Singleton instance
export const blockchainService = new BlockchainService();
