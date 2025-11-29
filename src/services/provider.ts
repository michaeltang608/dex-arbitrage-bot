import { ethers } from "ethers";
import { config } from "../config/config";
export const provider = new ethers.JsonRpcProvider(config.CHAINS.MAINNET.RPC);
