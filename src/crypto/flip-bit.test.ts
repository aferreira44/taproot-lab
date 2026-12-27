import { describe, expect, it } from "vitest";

import { entropyFromDiceRolls } from "@/crypto/dice-entropy";
import { entropyToHex, generateRandomEntropy } from "@/crypto/entropy";
import {
  entropyToBitGrid,
  flipEntropyBit,
  formatBitFlipMessage,
  randomBitIndex,
} from "@/crypto/flip-bit";

describe("flipEntropyBit", () => {
  const entropy128 = new Uint8Array(16);

  it("flips a single bit and toggling twice restores entropy", () => {
    const first = flipEntropyBit(entropy128, 37);
    expect(first.bitIndex).toBe(37);
    expect(first.entropy).not.toEqual(entropy128);

    const second = flipEntropyBit(first.entropy, 37);
    expect(second.entropy).toEqual(entropy128);
  });

  it("changes exactly one bit in the grid representation", () => {
    const before = entropyToBitGrid(entropy128);
    const { entropy: flipped } = flipEntropyBit(entropy128, 5);
    const after = entropyToBitGrid(flipped);

    const diffs = before.filter((bit, index) => bit !== after[index]);
    expect(diffs).toHaveLength(1);
  });

  it("works on dice-derived entropy", () => {
    const diceEntropy = entropyFromDiceRolls("123456".repeat(9), 128);
    expect(diceEntropy).not.toBeNull();
    const { entropy, bitIndex } = flipEntropyBit(diceEntropy!, 0);
    expect(entropy.length).toBe(16);
    expect(formatBitFlipMessage(bitIndex)).toBe("Bit 0 flipped");
  });

  it("works on random entropy", () => {
    const random = generateRandomEntropy(256);
    const index = randomBitIndex(random);
    expect(index).toBeGreaterThanOrEqual(0);
    expect(index).toBeLessThan(256);
    const { entropy } = flipEntropyBit(random, index);
    expect(entropyToHex(entropy).length).toBe(64);
  });

  it("rejects out-of-range indices", () => {
    expect(() => flipEntropyBit(entropy128, 128)).toThrow(RangeError);
  });
});
