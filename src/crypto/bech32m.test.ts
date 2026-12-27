import { describe, expect, it } from "vitest";

import { BIP350_BECH32M_VECTORS } from "@/crypto/bip350-vectors";
import { encodeSegwitAddress } from "@/crypto/bech32m";

function hexToBytes(hex: string): Uint8Array {
  const normalized = hex.length % 2 === 0 ? hex : `0${hex}`;
  const out = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

describe("bech32m (BIP-350)", () => {
  it("rejects witness version 0 (classic bech32)", () => {
    const program = new Uint8Array(20).fill(0);
    expect(() => encodeSegwitAddress("bc", 0, program)).toThrow(/bech32m/);
  });
  it.each(BIP350_BECH32M_VECTORS)(
    "encodes official example $address",
    ({ hrp, witnessVersion, programHex, address }) => {
      const program = hexToBytes(programHex);
      expect(encodeSegwitAddress(hrp, witnessVersion, program)).toBe(address);
    },
  );
});
