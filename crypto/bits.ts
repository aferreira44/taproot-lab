/** MSB-first bit string for an entropy byte array. */
export function bytesToBitString(bytes: Uint8Array): string {
  let bits = "";
  for (const byte of bytes) {
    for (let i = 7; i >= 0; i--) {
      bits += ((byte >> i) & 1).toString();
    }
  }
  return bits;
}

export function checksumBitCount(entropyByteLength: number): number {
  return (entropyByteLength * 8) / 32;
}
