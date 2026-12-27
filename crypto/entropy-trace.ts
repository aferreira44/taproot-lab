import { bytesToHex } from "./bytes";
import { bytesToBitString } from "./bits";
import type { CryptoTraceResult } from "./trace";

export type EntropyDisplay = {
  hex: string;
  binary: string;
  bitCount: number;
};

// --- code tab: composing functions (collapsed in the app UI) ---

/** Steps for Card 1: hex and binary views of the same entropy bytes. */
export function entropyDisplayWithTrace(
  entropy: Uint8Array,
): CryptoTraceResult<EntropyDisplay> {
  const hex = bytesToHex(entropy);
  const binary = bytesToBitString(entropy);
  const bitCount = entropy.length * 8;

  return {
    result: { hex, binary, bitCount },
    trace: [
      {
        title: "Entropy bytes as hex",
        description:
          "The unpredictable bytes from your source, shown as hexadecimal pairs.",
        operation: "format",
        inputs: { bytes: String(entropy.length) },
        output: { hex },
        learnMoreHref: "/reference#entropy",
      },
      {
        title: "Same bits in binary",
        description: `All ${bitCount} bits written MSB-first within each byte.`,
        operation: "format",
        inputs: { hex },
        output: { binary },
        learnMoreHref: "/reference#entropy",
      },
    ],
  };
}
