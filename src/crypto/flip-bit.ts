import { entropyFromHex, entropyToHex } from "@/crypto/entropy";

export type FlipBitResult = {
  entropy: Uint8Array;
  bitIndex: number;
};

/** Bit index 0 is the MSB of the first hex nibble (matches the lab bit grid). */
export function flipEntropyBit(
  entropy: Uint8Array,
  bitIndex: number,
): FlipBitResult {
  const bitCount = entropy.length * 8;
  if (bitIndex < 0 || bitIndex >= bitCount) {
    throw new RangeError(`Bit index must be between 0 and ${bitCount - 1}`);
  }

  const hex = entropyToHex(entropy);
  const nibbleIndex = Math.floor(bitIndex / 4);
  const bitInNibble = 3 - (bitIndex % 4);
  const nibble = Number.parseInt(hex[nibbleIndex]!, 16);
  const flippedNibble = (nibble ^ (1 << bitInNibble)) & 0xf;
  const nextHex =
    hex.slice(0, nibbleIndex) +
    flippedNibble.toString(16) +
    hex.slice(nibbleIndex + 1);

  return {
    entropy: entropyFromHex(nextHex),
    bitIndex,
  };
}

export function randomBitIndex(entropy: Uint8Array): number {
  const bitCount = entropy.length * 8;
  if (bitCount === 0) {
    throw new RangeError("Entropy must not be empty");
  }
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const value =
    ((bytes[0]! << 24) | (bytes[1]! << 16) | (bytes[2]! << 8) | bytes[3]!) >>>
    0;
  return value % bitCount;
}

export function formatBitFlipMessage(bitIndex: number): string {
  return `Bit ${bitIndex} flipped`;
}

/** Extract bit values for the grid (MSB-first within each hex nibble). */
export function entropyToBitGrid(entropy: Uint8Array): number[] {
  const hex = entropyToHex(entropy);
  const bits: number[] = [];
  for (let i = 0; i < entropy.length * 8; i++) {
    const nibbleIndex = Math.floor(i / 4);
    const bitInNibble = 3 - (i % 4);
    const nibble = Number.parseInt(hex[nibbleIndex]!, 16);
    bits.push((nibble >> bitInNibble) & 1);
  }
  return bits;
}
