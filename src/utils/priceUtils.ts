import Big from "big.js";
import { formatPrice } from "./numberFormatter";

export function getPriceFromSqrtPriceX96(
  sqrtPriceX96: string,
  token0Decimal: number,
  token1Decimal: number
): string {
  let price = Big(sqrtPriceX96)
    .div(Big(2 ** 96))
    .pow(2);

  price = price.mul(Big(10 ** (token0Decimal - token1Decimal)));
  return formatPrice(price.toNumber());
}
