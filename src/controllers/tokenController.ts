import { Request, Response, NextFunction } from "express";
import { blockchainService } from "../services/blockchainService";
import { tokenService } from "../services/tokenService";
import { dexService } from "../services/dexService";
import { TokenInfo, ApiResponse, Dex } from "../types";
import { createError } from "../middleware/errorHandler";
import { logger } from "../utils/logger";
import { formatToScientificNotation } from "../utils/numberFormatter";

export class TokenController {
  async getTokenInfo(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { address } = req.params;

      // Validate token address
      if (!address) {
        throw createError("Token address is required", 400);
      }

      const isValidAddress = await blockchainService.isValidAddress(address);
      if (!isValidAddress) {
        throw createError("Invalid token address format", 400);
      }

      // Get token information
      const tokenMetadata = await tokenService.getTokenInfo(address);

      const tokenInfo: TokenInfo = {
        address: address.toLowerCase(),
        symbol: tokenMetadata.symbol,
        name: tokenMetadata.name,
        decimals: tokenMetadata.decimals,
        totalSupply: tokenMetadata.totalSupply,
      };

      const response: ApiResponse<TokenInfo> = {
        success: true,
        data: tokenInfo,
        timestamp: new Date().toISOString(),
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  }

  async helloBot(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      res.json({ message: "Hello Bot" });
    } catch (error) {
      next(error);
    }
  }

  async getPoolAddress(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { dex, tokenA, tokenB, poolFee } = req.query;
      // Validate parameters
      if (!dex) {
        throw createError("Dex is required", 400);
      }
      if (!blockchainService.getSupportedDexes().includes(dex as Dex)) {
        throw createError(`Unsupported dex: ${dex}`, 400);
      }
      if (!tokenA) {
        throw createError("Token A is required", 400);
      }
      if (!tokenB) {
        throw createError("Token B is required", 400);
      }
      if (!poolFee) {
        throw createError("Pool fee is required", 400);
      }
      const poolAddress = await dexService.getPoolAddress(
        dex as Dex,
        tokenA as string,
        tokenB as string,
        poolFee as string
      );
      res.json({ poolAddress });
    } catch (error) {
      next(error);
    }
  }

  async getTokenPrice(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { dex, tokenA, tokenB, poolFee } = req.query;
      if (!dex) {
        throw createError("Dex is required", 400);
      }
      if (!blockchainService.getSupportedDexes().includes(dex as Dex)) {
        throw createError(`Unsupported dex: ${dex}`, 400);
      }
      if (!tokenA) {
        throw createError("Token A is required", 400);
      }
      if (!tokenB) {
        throw createError("Token B is required", 400);
      }
      if (!poolFee) {
        throw createError("Pool fee is required", 400);
      }
      const price: string = await dexService.getTokenPrice(
        dex as Dex,
        tokenA as string,
        tokenB as string,
        poolFee as string
      );

      res.json({ price: price });
    } catch (error) {
      next(error);
    }
  }

  async getTokenPriceByPath(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { dex, tokenPath, poolFees, amountIn } = req.query;
      if (!dex) {
        throw createError("Dex is required", 400);
      }
      if (!tokenPath) {
        throw createError("Token path is required", 400);
      }
      if (!poolFees) {
        throw createError("Pool fees is required", 400);
      }
      if (!amountIn) {
        throw createError("Amount in is required", 400);
      }
      const price = await dexService.getTokenPriceByPath(
        tokenPath as string,
        poolFees as string,
        amountIn as string
      );
      res.json({ price });
    } catch (error) {
      next(error);
    }
  }

  async quoteExactOutputSingle(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { dex, tokenIn, tokenOut, poolFee, amountOut } = req.query;
      if (!dex) {
        throw createError("Dex is required", 400);
      }
      if (!blockchainService.getSupportedDexes().includes(dex as Dex)) {
        throw createError(`Unsupported dex: ${dex}`, 400);
      }
      if (!tokenIn) {
        throw createError("tokenIn is required", 400);
      }
      if (!tokenOut) {
        throw createError("tokenOut is required", 400);
      }
      if (!poolFee) {
        throw createError("Pool fee is required", 400);
      }
      if (!amountOut) {
        throw createError("Amount out is required", 400);
      }
      const amountIn = await blockchainService.quoteExactOutputSingle(
        dex as Dex,
        tokenIn as string,
        tokenOut as string,
        poolFee as string,
        amountOut as string
      );
      res.json({ amountIn });
    } catch (error) {
      next(error);
    }
  }

  async quoteExactInputSingle(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { dex, tokenIn, tokenOut, poolFee, amountIn } = req.query;
      if (!dex) {
        throw createError("Dex is required", 400);
      }
      if (!blockchainService.getSupportedDexes().includes(dex as Dex)) {
        throw createError(`Unsupported dex: ${dex}`, 400);
      }
      if (!tokenIn) {
        throw createError("tokenIn is required", 400);
      }
      if (!tokenOut) {
        throw createError("tokenOut is required", 400);
      }
      if (!poolFee) {
        throw createError("Pool fee is required", 400);
      }
      if (!amountIn) {
        throw createError("amountIn is required", 400);
      }
      const amountOut = await blockchainService.quoteExactInputSingle(
        dex as Dex,
        tokenIn as string,
        tokenOut as string,
        poolFee as string,
        amountIn as string
      );
      res.json({ amountOut });
    } catch (error) {
      next(error);
    }
  }

  async getTokenBalance(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { address } = req.params;
      const { wallet } = req.query;

      // Validate parameters
      if (!address) {
        throw createError("Token address is required", 400);
      }

      if (!wallet) {
        throw createError("Wallet address is required", 400);
      }

      const isValidTokenAddress = await blockchainService.isValidAddress(
        address
      );
      if (!isValidTokenAddress) {
        throw createError("Invalid token address format", 400);
      }

      const isValidWalletAddress = await blockchainService.isValidAddress(
        wallet as string
      );
      if (!isValidWalletAddress) {
        throw createError("Invalid wallet address format", 400);
      }

      // Get token balance
      const balance = await tokenService.getTokenBalance(
        address,
        wallet as string
      );

      const response: ApiResponse<{
        balance: string;
        tokenAddress: string;
        walletAddress: string;
      }> = {
        success: true,
        data: {
          balance: formatToScientificNotation(balance, 4),
          tokenAddress: address.toLowerCase(),
          walletAddress: (wallet as string).toLowerCase(),
        },
        timestamp: new Date().toISOString(),
      };

      logger.info(`Token balance retrieved for ${wallet} on token ${address}`);
      res.json(response);
    } catch (error) {
      next(error);
    }
  }
}
