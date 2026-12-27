import { describe, expect, it } from "vitest";

import { entropyToHex } from "@/crypto/entropy";
import { parseHexEntropyInput } from "@/crypto/hex-entropy";

describe("parseHexEntropyInput", () => {
  it("accepts 32 hex chars as 128-bit entropy", () => {
    const raw = "00000000000000000000000000000000";
    const result = parseHexEntropyInput(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bitLength).toBe(128);
    expect(entropyToHex(result.entropy)).toBe(raw);
  });

  it("accepts 64 hex chars as 256-bit entropy", () => {
    const raw =
      "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff";
    const result = parseHexEntropyInput(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bitLength).toBe(256);
    expect(entropyToHex(result.entropy)).toBe(raw);
  });

  it("strips whitespace and a 0x prefix", () => {
    const result = parseHexEntropyInput(
      "0x00 00 00 00 00 00 00 00 00 00 00 00 00 00 00 00",
    );
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.bitLength).toBe(128);
    expect(entropyToHex(result.entropy)).toBe(
      "00000000000000000000000000000000",
    );
  });

  it("rejects invalid lengths", () => {
    expect(parseHexEntropyInput("abc")).toEqual({
      ok: false,
      reason: "length",
    });
    expect(parseHexEntropyInput("")).toEqual({ ok: false, reason: "length" });
  });

  it("rejects non-hex characters at valid length", () => {
    expect(parseHexEntropyInput("g".repeat(32))).toEqual({
      ok: false,
      reason: "characters",
    });
  });
});
