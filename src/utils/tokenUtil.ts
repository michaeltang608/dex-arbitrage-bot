import { config } from "../config/config";
import { TokenInfo } from "../types";

const tokenInfosByAddr: Map<string, TokenInfo> = new Map();
const tokenInfosBySymbol: Map<string, TokenInfo> = new Map();

Object.values(config.TOKENS).forEach((token) => {
  const addr = token.ADDRESS.toString().toLowerCase();
  const symbol = token.SYMBOL.toUpperCase();
  const tokenInfo: TokenInfo = {
    address: addr,
    symbol: symbol,
    name: token.NAME,
    decimals: token.DECIMALS,
  };
  tokenInfosByAddr.set(addr, tokenInfo);
  tokenInfosBySymbol.set(symbol, tokenInfo);
});

export function toTokenAddr(token: string): string {
  if (token.startsWith("0x")) {
    return token;
  }
  const tokenInfo = tokenInfosBySymbol.get(token.toUpperCase());
  if (!tokenInfo) {
    throw new Error(`Token ${token} is not found`);
  }
  return tokenInfo.address;
}

export function getTokenDecimals(token: string): number {
  if (token.startsWith("0x")) {
    const tokenInfo = tokenInfosByAddr.get(token.toLowerCase());
    if (!tokenInfo) {
      throw new Error(`Token ${token} is not found`);
    }
    return tokenInfo.decimals;
  } else {
    const tokenInfo = tokenInfosBySymbol.get(token.toUpperCase());
    if (!tokenInfo) {
      throw new Error(`Token ${token} is not found`);
    }
    return tokenInfo.decimals;
  }
}

export function getTokenAddrBySymbol(token: string): string {
  if (token.startsWith("0x")) {
    return token;
  }
  token = token.toUpperCase();
  const token_addr = config.TOKENS[token as keyof typeof config.TOKENS].ADDRESS;
  if (!token_addr) {
    throw new Error(`Address for Token ${token} is not found`);
  }
  return token_addr;
}
