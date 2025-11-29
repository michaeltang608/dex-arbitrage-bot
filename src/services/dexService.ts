import { Dex, DexContracts } from "@/types";
import { config } from "../config/config";
import { ethers } from "ethers";
import { provider } from "./provider";
import { ABI } from "./abi";
import { isZeroAddress } from "../utils/addressUtils";
import { getPriceFromSqrtPriceX96 } from "../utils/priceUtils";
import { logger } from "../utils/logger";
import { toTokenAddr, getTokenDecimals } from "../utils/tokenUtil";
import Big from "big.js";

export const DEX_CONFIGS: Record<Dex, DexContracts> = {
  uniswap: {
    factory: new ethers.Contract(
      config.UNISWAP.FACTORY_V3,
      ABI.IUniswapV3Factory,
      provider
    ),
    quoter: new ethers.Contract(
      config.UNISWAP.QUOTER_V3,
      ABI.IQuoter,
      provider
    ),
    router: new ethers.Contract(
      config.UNISWAP.ROUTER_V3,
      ABI.ISwapRouter,
      provider
    ),
  },
  pancakeswap: {
    factory: new ethers.Contract(
      config.PANCAKESWAP.FACTORY_V3,
      ABI.IUniswapV3Factory,
      provider
    ),
    quoter: new ethers.Contract(
      config.PANCAKESWAP.QUOTER_V3,
      ABI.IQuoter,
      provider
    ),
    router: new ethers.Contract(
      config.PANCAKESWAP.ROUTER_V3,
      ABI.ISwapRouter,
      provider
    ),
  },
};
interface PoolTokenInfo {
  poolAddress: string;
  token0: string;
  token1: string;
  decimals0: number;
  decimals1: number;
}
class DexService {
  private Dexes: Map<Dex, DexContracts> = new Map();
  private PoolTokenInfos: Map<string, PoolTokenInfo> = new Map();
  constructor() {
    for (const [dex, config] of Object.entries(DEX_CONFIGS)) {
      this.Dexes.set(dex as Dex, config);
    }
  }
  getDex(dex_: Dex): DexContracts {
    const dex = this.Dexes.get(dex_);
    if (!dex) {
      throw new Error("Dex not found");
    }
    return dex;
  }
  async getPoolAddress(
    dex: Dex,
    tokenA: string,
    tokenB: string,
    poolFee: string
  ): Promise<string> {
    const dexContracts = this.getDex(dex);
    return await dexContracts.factory.getPool(
      toTokenAddr(tokenA),
      toTokenAddr(tokenB),
      poolFee
    );
  }

  async getPoolContract(
    dex: Dex,
    tokenA: string,
    tokenB: string,
    poolFee: string
  ): Promise<ethers.Contract> {
    const poolAddress = await this.getPoolAddress(dex, tokenA, tokenB, poolFee);
    if (isZeroAddress(poolAddress)) {
      throw new Error("Pool not exist");
    }
    const poolContract = new ethers.Contract(
      poolAddress,
      ABI.IUniswapV3Pool,
      provider
    );
    return poolContract;
  }

  /**
   * Encode a swap path for Uniswap V3
   * Format: token0 (20 bytes) + fee (3 bytes) + token1 (20 bytes) + fee (3 bytes) + token2 (20 bytes)
   * @param tokenPath Array of token addresses
   * @param poolFees Array of pool fees (in bps, e.g., "500" for 0.05%)
   * @returns Encoded path as hex string
   */
  encodePath(tokenPath: string[], poolFees: string[]): string {
    if (tokenPath.length !== poolFees.length + 1) {
      throw new Error("Token path and pool fees length mismatch");
    }

    const types: string[] = [];
    const values: (string | number)[] = [];

    for (let i = 0; i < tokenPath.length; i++) {
      // Add token address (address = 20 bytes)
      types.push("address");
      values.push(tokenPath[i]);

      // Add fee (uint24 = 3 bytes) if not the last token
      if (i < poolFees.length) {
        types.push("uint24");
        values.push(poolFees[i]);
      }
    }

    return ethers.solidityPacked(types, values);
  }

  async getTokenPriceByPath(
    tokenPath: string,
    poolFees: string,
    amountIn: string,
    dex?: Dex
  ): Promise<string> {
    if (!dex) {
      dex = "uniswap";
    }
    const tokenPathArr = tokenPath
      .split(",")
      .map((token) => toTokenAddr(token));
    const poolFeesArr = poolFees.split(",").map((fee) => fee);
    if (tokenPathArr.length !== poolFeesArr.length + 1) {
      throw new Error("Token path and pool fees length mismatch");
    }
    const decimalsIn = getTokenDecimals(tokenPathArr[0]);
    const decimalsOut = getTokenDecimals(tokenPathArr[tokenPathArr.length - 1]);
    // Encode the path
    const _path = this.encodePath(tokenPathArr, poolFeesArr);
    const amountInBigInt = BigInt(
      Big(amountIn)
        .mul(10 ** decimalsIn)
        .round()
        .toFixed(0)
    );

    // quoteExactInput accepts two separate parameters: (bytes path, uint256 amountIn)
    const quoterContract = this.getDex(dex).quoter;
    const [amountOut] = await quoterContract.quoteExactInput.staticCall(
      _path,
      amountInBigInt
    );
    return Big(amountOut)
      .div(Big(10 ** decimalsOut))
      .toString();
  }

  async getTokenPrice(
    dex: Dex,
    tokenA: string,
    tokenB: string,
    poolFee: string
  ): Promise<string> {
    // first get pool
    tokenA = toTokenAddr(tokenA);
    tokenB = toTokenAddr(tokenB);
    const poolContract = await this.getPoolContract(
      dex,
      tokenA,
      tokenB,
      poolFee
    );
    const [sqrtPriceX96] = await poolContract.slot0();
    const poolAddress = await poolContract.getAddress();

    // cache pool token info
    if (!this.PoolTokenInfos.has(poolAddress)) {
      logger.info(`found no cache pool token info for ${poolAddress}`);
      const [token0, token1] = await Promise.all([
        poolContract.token0(),
        poolContract.token1(),
      ]);

      // get decimals of two tokens
      const decimals0 = getTokenDecimals(token0);
      const decimals1 = getTokenDecimals(token1);
      this.PoolTokenInfos.set(poolAddress, {
        poolAddress: poolAddress,
        token0: token0,
        token1: token1,
        decimals0: decimals0,
        decimals1: decimals1,
      });
      logger.info(`successfulley cached ${this.PoolTokenInfos.size} pools`);
    }
    const poolInfo = this.PoolTokenInfos.get(poolAddress)!;
    return getPriceFromSqrtPriceX96(
      sqrtPriceX96,
      poolInfo.decimals0,
      poolInfo.decimals1
    );
  }

  async quoteExactInputSingle(
    dex: Dex,
    tokenIn_: string,
    tokenOut_: string,
    poolFee: string,
    amountIn: string
  ): Promise<string> {
    const quoterContract = this.getDex(dex).quoter;
    const decimalsIn = getTokenDecimals(tokenIn_);
    const decimalsOut = getTokenDecimals(tokenOut_);
    const quoteExactInputSingleParams = {
      tokenIn: tokenIn_,
      tokenOut: tokenOut_,
      fee: poolFee,
      amountIn: BigInt(
        Big(amountIn)
          .mul(10 ** decimalsIn)
          .round()
          .toFixed(0)
      ),
      sqrtPriceLimitX96: 0,
    };
    const [amountOut] = await quoterContract.quoteExactInputSingle.staticCall(
      quoteExactInputSingleParams
    );
    return Big(amountOut)
      .div(Big(10 ** decimalsOut))
      .toString();
  }
}
export const dexService = new DexService();
