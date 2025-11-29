import { ethers } from "ethers";

export interface TokenInfo {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
}

export interface ChainConfig {
  name: string;
  chainId: number;
  rpcUrl: string;
  blockExplorer?: string;
}
export interface DexContracts {
  factory: ethers.Contract;
  quoter: ethers.Contract;
  router: ethers.Contract;
}
export interface TokenMetadata {
  symbol: string;
  name: string;
  decimals: number;
  totalSupply: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export type Dex = "uniswap" | "pancakeswap";
