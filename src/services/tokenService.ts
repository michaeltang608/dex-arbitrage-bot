import { ethers } from "ethers";
import { logger } from "../utils/logger";
import { provider } from "./provider";
import { ABI } from "./abi";

class TokenService {
  constructor() {}

  async getTokenInfo(tokenAddress: string): Promise<{
    symbol: string;
    name: string;
    decimals: number;
    totalSupply: string;
    address: string;
  }> {
    const contract = new ethers.Contract(tokenAddress, ABI.ERC20_ABI, provider);

    try {
      const [symbol, name, decimals, totalSupply] = await Promise.all([
        contract.symbol(),
        contract.name(),
        contract.decimals(),
        contract.totalSupply(),
      ]);

      return {
        symbol,
        name,
        decimals: Number(decimals),
        totalSupply: totalSupply.toString(),
        address: tokenAddress,
      };
    } catch (error) {
      logger.error(`Failed to get token info for ${tokenAddress}:`, error);
      throw new Error(
        `Failed to fetch token information: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async getTokenBalance(
    tokenAddress: string,
    walletAddress: string
  ): Promise<string> {
    const contract = new ethers.Contract(tokenAddress, ABI.ERC20_ABI, provider);
    //todo get token price
    try {
      const balance = await contract.balanceOf(walletAddress);
      return BigInt(balance).toString();
    } catch (error) {
      logger.error(
        `Failed to get balance for ${walletAddress} on token ${tokenAddress}:`,
        error
      );
      throw new Error(
        `Failed to fetch token balance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }
}

export const tokenService = new TokenService();
