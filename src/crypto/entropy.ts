import { sha256 } from "@noble/hashes/sha2.js";

export type EntropyBitLength = 128 | 256;

export function generateRandomEntropy(bitLength: EntropyBitLength): Uint8Array {
  const bytes = new Uint8Array(bitLength / 8);
  crypto.getRandomValues(bytes);
  return bytes;
}

export function entropyToHex(entropy: Uint8Array): string {
  return Array.from(entropy, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export function entropyBitCount(entropy: Uint8Array): number {
  return entropy.length * 8;
}

export function entropyFromHex(hex: string): Uint8Array {
  const normalized = hex.replace(/\s/g, "");
  if (normalized.length % 2 !== 0) {
    throw new Error("Hex length must be even");
  }
  const out = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/** First ENT/32 bits of SHA-256(entropy), for BIP-39 checksum display. */
export function formatChecksumBits(entropy: Uint8Array): string {
  const checksumBitLength = (entropy.length * 8) / 32;
  const hash = sha256(entropy);
  let bits = "";
  for (let i = 0; i < checksumBitLength; i++) {
    const byteIndex = Math.floor(i / 8);
    const bitIndex = 7 - (i % 8);
    bits += ((hash[byteIndex]! >> bitIndex) & 1).toString();
  }
  return `${bits} (${checksumBitLength} bits)`;
}
