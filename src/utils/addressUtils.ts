/**
 * Check whether an EVM address is the zero address.
 * @param address The address to check.
 * @returns true if it is the zero address; otherwise false.
 */
export function isZeroAddress(address: string): boolean {
  if (!address) {
    return true;
  }

  // Remove the 0x prefix and lowercase for comparison
  const cleanAddress = address.toLowerCase().replace("0x", "");

  // Check if all zeros
  return cleanAddress === "0000000000000000000000000000000000000000";
}

/**
 * Check whether an address is valid (proper format and non-zero).
 * @param address The address to check.
 * @returns true if the address is valid; otherwise false.
 */
export function isValidNonZeroAddress(address: string): boolean {
  if (!address) {
    return false;
  }

  // Validate address format (42 chars, starts with 0x)
  const addressRegex = /^0x[a-fA-F0-9]{40}$/;
  if (!addressRegex.test(address)) {
    return false;
  }

  // Ensure it is not the zero address
  return !isZeroAddress(address);
}
