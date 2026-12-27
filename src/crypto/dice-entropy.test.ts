import { describe, expect, it } from "vitest";

import { entropyToHex } from "@/crypto/entropy";
import {
  DICE_MIN_ROLLS,
  diceRollsFromInput,
  entropyFromDiceRolls,
  sanitizeDiceRolls,
} from "@/crypto/dice-entropy";

describe("sanitizeDiceRolls", () => {
  it("keeps only digits 1–6", () => {
    expect(sanitizeDiceRolls("a4b261c5!3")).toBe("426153");
  });
});

describe("dice entropy", () => {
  const sample = "426153";

  it("defines minimum rolls for each length", () => {
    expect(DICE_MIN_ROLLS[128]).toBe(50);
    expect(DICE_MIN_ROLLS[256]).toBe(99);
  });

  it("returns null below the minimum roll count", () => {
    expect(entropyFromDiceRolls(sample.repeat(8), 128)).toBeNull();
    expect(entropyFromDiceRolls(sample.repeat(16), 256)).toBeNull();
  });

  it("maps rolls to SHA-256 for 256 bits", () => {
    const rolls = sample.repeat(17).slice(0, 99);
    const entropy = entropyFromDiceRolls(rolls, 256);
    expect(entropy).not.toBeNull();
    if (!entropy) return;
    expect(entropy.length).toBe(32);
    expect(entropyToHex(entropy)).toBe(
      "bed85c24d0a907c03eace4cef9cc41c5ac5262889c77f12d6c3ac7799ccffc40",
    );
  });

  it("uses the first 16 bytes of SHA-256(rolls) for 128 bits", () => {
    const rolls = sample.repeat(9);
    expect(rolls.length).toBeGreaterThanOrEqual(DICE_MIN_ROLLS[128]);
    const full = entropyFromDiceRolls(rolls, 256);
    const truncated = entropyFromDiceRolls(rolls, 128);
    expect(truncated).not.toBeNull();
    if (!truncated || !full) return;
    expect(entropyToHex(truncated)).toBe(entropyToHex(full!.slice(0, 16)));
  });
});

describe("diceRollsFromInput", () => {
  it("sanitizes on read", () => {
    expect(diceRollsFromInput("1x2y3")).toBe("123");
  });
});
