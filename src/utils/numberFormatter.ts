/**
 * Convert large number string to scientific notation format
 * @param value Number string
 * @param decimalPlaces Decimal places to keep, default is 4
 * @returns Scientific notation formatted string
 */
export function formatToScientificNotation(
  value: string,
  decimalPlaces: number = 4
): string {
  try {
    // Convert string to number
    const num = parseFloat(value);

    // Check if it's a valid number
    if (isNaN(num) || !isFinite(num)) {
      return value; // If conversion fails, return original string
    }

    // If number is very small, return scientific notation directly
    if (num === 0) {
      return "0.0000e+0";
    }

    // Use toExponential method to convert to scientific notation
    return num.toExponential(decimalPlaces);
  } catch {
    // If conversion fails, return original string
    return value;
  }
}

/**
 * Convert scientific notation string back to normal number string (for verification)
 * @param scientificNotation Scientific notation string
 * @returns Normal number string
 */
export function parseScientificNotation(scientificNotation: string): string {
  try {
    const num = parseFloat(scientificNotation);
    return num.toString();
  } catch {
    return scientificNotation;
  }
}

/**
 * Format price with intelligent precision adjustment
 * - If integer part has 6 or more significant digits, remove decimal part
 * - Otherwise, keep 6 significant digits total (integer + decimal parts)
 * @param price Price string
 * @returns Formatted price string
 */
export function formatPrice(price: string | number): string {
  try {
    const num = typeof price === "number" ? price : parseFloat(price);

    // Check if it's a valid number
    if (isNaN(num) || !isFinite(num)) {
      return price.toString();
    }

    // Get the integer part digits
    const integerPart = Math.floor(Math.abs(num));
    const integerDigits = integerPart.toString().length;

    // If integer part has 6 or more significant digits, remove decimal point
    if (integerDigits >= 6) {
      return integerPart.toString();
    }

    // Otherwise, keep 6 significant digits
    // Use toPrecision method to keep significant digits
    const formatted = num.toPrecision(6);

    // Remove unnecessary trailing zeros
    return parseFloat(formatted).toString();
  } catch {
    return price.toString();
  }
}
