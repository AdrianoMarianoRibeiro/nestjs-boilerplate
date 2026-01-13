import { randomBytes } from 'node:crypto';

/**
 * Generates a UUID v7 string.
 * UUID v7 are time-ordered and suitable for database keys.
 */
export function generateUuidV7(): string {
  const timestamp = Date.now();
  const timestampHex = timestamp.toString(16).padStart(12, '0');

  const randomValues = randomBytes(10);
  const randomHex = randomValues.toString('hex');

  // Format: tttttttt-tttt-7xxx-yxxx-rrrrrrrrrrrr
  // t = timestamp (48 bits)
  // 7 = version 7 (4 bits)
  // x = random (12 bits)
  // y = variant (2 bits) + random (2 bits)
  // r = random (62 bits)

  const part1 = timestampHex.slice(0, 8);
  const part2 = timestampHex.slice(8, 12);
  const part3 = '7' + randomHex.slice(0, 3);

  const variantDigit = (
    (parseInt(randomHex.slice(3, 4), 16) & 0x3) |
    0x8
  ).toString(16);
  const part4 = variantDigit + randomHex.slice(4, 7);
  const part5 = randomHex.slice(7, 19);

  return `${part1}-${part2}-${part3}-${part4}-${part5}`;
}
