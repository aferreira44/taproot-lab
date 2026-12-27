import { sha256 } from "@noble/hashes/sha2.js";

import type { EntropyBitLength } from "@/crypto/entropy";

export const DICE_MIN_ROLLS: Record<EntropyBitLength, number> = {
  128: 50,
  256: 99,
};

export function sanitizeDiceRolls(input: string): string {
  return input.replace(/[^1-6]/g, "");
}

/** Fills the minimum roll count with uniform 1–6 digits (Regenerate in Dice mode). */
export function generateRandomDiceRolls(bitLength: EntropyBitLength): string {
  const count = DICE_MIN_ROLLS[bitLength];
  const bytes = new Uint8Array(count);
  crypto.getRandomValues(bytes);
  let rolls = "";
  for (let i = 0; i < count; i++) {
    rolls += String(1 + (bytes[i]! % 6));
  }
  return rolls;
}

export function diceRollsFromInput(input: string): string {
  return sanitizeDiceRolls(input);
}

function sha256Utf8(text: string): Uint8Array {
  return sha256(new TextEncoder().encode(text));
}

export function entropyFromDiceRolls(
  rolls: string,
  bitLength: EntropyBitLength,
): Uint8Array | null {
  if (rolls.length < DICE_MIN_ROLLS[bitLength]) {
    return null;
  }
  const hash = sha256Utf8(rolls);
  if (bitLength === 256) {
    return hash;
  }
  return hash.slice(0, 16);
}
