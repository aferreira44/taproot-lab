import { entropyFromHex, type EntropyBitLength } from "@/crypto/entropy";

export type HexEntropyParseResult =
  | { ok: true; entropy: Uint8Array; bitLength: EntropyBitLength }
  | { ok: false; reason: "length" | "characters" };

/** Strip `0x` / `0X` prefix and whitespace for hex entropy input. */
export function normalizeHexEntropyInput(input: string): string {
  return input.trim().replace(/^0x/i, "").replace(/\s+/g, "");
}

export function parseHexEntropyInput(input: string): HexEntropyParseResult {
  const normalized = normalizeHexEntropyInput(input);
  if (normalized.length === 0) {
    return { ok: false, reason: "length" };
  }
  if (!/^[0-9a-fA-F]+$/.test(normalized)) {
    return { ok: false, reason: "characters" };
  }
  if (normalized.length !== 32 && normalized.length !== 64) {
    return { ok: false, reason: "length" };
  }
  const bitLength = (normalized.length === 32 ? 128 : 256) as EntropyBitLength;
  return { ok: true, entropy: entropyFromHex(normalized), bitLength };
}
