import { sha256 } from "@noble/hashes/sha2.js";
import { wordlist as englishWordlist } from "@scure/bip39/wordlists/english.js";

import { bytesToBitString, checksumBitCount } from "./bits";
import { bytesToHex } from "./bytes";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

export type MnemonicDerivation = {
  mnemonic: string;
  wordCount: number;
};

export type MnemonicWordGroup = {
  bits: string;
  index: number;
  word: string;
};

export function mnemonicWordGroups(entropy: Uint8Array): MnemonicWordGroup[] {
  const combined = entropyWithChecksumBits(entropy);
  const groups = elevenBitGroups(combined);
  const indices = bitsToIndices(groups);
  const words = indicesToWords(indices);
  return groups.map((bits, i) => ({
    bits,
    index: indices[i]!,
    word: words[i]!,
  }));
}

function sha256Hex(data: Uint8Array): string {
  return bytesToHex(sha256(data));
}

function checksumBits(entropy: Uint8Array): string {
  const csLen = checksumBitCount(entropy.length);
  return bytesToBitString(sha256(entropy)).slice(0, csLen);
}

function entropyWithChecksumBits(entropy: Uint8Array): string {
  return bytesToBitString(entropy) + checksumBits(entropy);
}

function elevenBitGroups(bits: string): string[] {
  const groups: string[] = [];
  for (let i = 0; i < bits.length; i += 11) {
    groups.push(bits.slice(i, i + 11));
  }
  return groups;
}

function bitsToIndices(groups: string[]): number[] {
  return groups.map((g) => Number.parseInt(g, 2));
}

function indicesToWords(indices: number[]): string[] {
  return indices.map((i) => englishWordlist[i]!);
}

export function mnemonicCoreFromEntropy(entropy: Uint8Array): string {
  const bits = entropyWithChecksumBits(entropy);
  const groups = elevenBitGroups(bits);
  return indicesToWords(bitsToIndices(groups)).join(" ");
}

function truncateMiddle(value: string, head = 16, tail = 16): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

function formatGroupSummary(groups: string[]): string {
  return groups.map((g, i) => `${i + 1}: ${g}`).join(" · ");
}

function formatIndexSummary(indices: number[]): string {
  return indices.map((n, i) => `${i + 1}: ${n}`).join(" · ");
}

// --- code tab: composing functions (collapsed in the app UI) ---

export function entropyToMnemonicWithTrace(
  entropy: Uint8Array,
): CryptoTraceResult<MnemonicDerivation> {
  const entropyHex = bytesToHex(entropy);
  const hashHex = sha256Hex(entropy);
  const cs = checksumBits(entropy);
  const csLen = cs.length;
  const combined = entropyWithChecksumBits(entropy);
  const groups = elevenBitGroups(combined);
  const indices = bitsToIndices(groups);
  const words = indicesToWords(indices);
  const mnemonic = words.join(" ");

  const trace: CryptoTraceRow[] = [
    {
      title: "From Card 1: entropy",
      description: "The Mnemonic Card consumes the same entropy bytes as hex.",
      operation: "input",
      inputs: {},
      output: { entropyHex },
      learnMoreHref: "/reference#entropy",
    },
    {
      title: "SHA-256 of entropy",
      description: "BIP-39 hashes the entropy to derive checksum bits.",
      operation: "SHA-256",
      inputs: { entropyHex },
      output: { hash: hashHex },
      learnMoreHref: "/reference#mnemonic-checksum",
    },
    {
      title: "Checksum bits",
      description: `The first ENT/32 bits of the hash (${csLen} bits for this length).`,
      operation: "truncate",
      inputs: { hash: hashHex },
      output: { checksumBits: cs },
      learnMoreHref: "/reference#mnemonic-checksum",
    },
    {
      title: "Entropy plus checksum",
      description: "Entropy bits followed by checksum bits (132 or 264 total).",
      operation: "concat",
      inputs: {
        entropyBits: String(entropy.length * 8),
        checksumBits: String(csLen),
      },
      output: {
        combinedBits: truncateMiddle(combined, 24, 24),
        combinedBitLength: String(combined.length),
      },
      learnMoreHref: "/reference#mnemonic-groups",
    },
    {
      title: "11-bit groups",
      description: "Split the combined bitstring into groups of 11 bits.",
      operation: "partition",
      inputs: { combinedBitLength: String(combined.length) },
      output: { groups: formatGroupSummary(groups) },
      learnMoreHref: "/reference#mnemonic-groups",
    },
    {
      title: "Wordlist index per group",
      description: "Each 11-bit group is an integer index 0–2047.",
      operation: "parseInt(base 2)",
      inputs: { groupCount: String(groups.length) },
      output: { indices: formatIndexSummary(indices) },
      learnMoreHref: "/reference#mnemonic-wordlist",
    },
    {
      title: "Mnemonic words",
      description: "Look up each index in the English BIP-39 wordlist.",
      operation: "wordlist",
      inputs: { indices: formatIndexSummary(indices) },
      output: { mnemonic },
      learnMoreHref: "/reference#mnemonic-wordlist",
    },
  ];

  return {
    result: { mnemonic, wordCount: words.length },
    trace,
  };
}

export function mnemonicToEntropyBytes(mnemonic: string): Uint8Array {
  const words = mnemonic.trim().split(/\s+/);
  const indices = words.map((word) => {
    const index = englishWordlist.indexOf(word);
    if (index < 0) throw new Error(`Unknown mnemonic word: ${word}`);
    return index;
  });

  let bits = "";
  for (const index of indices) {
    bits += index.toString(2).padStart(11, "0");
  }

  const totalBits = words.length * 11;
  const entBitLen = (totalBits * 32) / 33;
  if (!Number.isInteger(entBitLen) || entBitLen % 8 !== 0) {
    throw new Error("Invalid mnemonic length");
  }
  const entBits = bits.slice(0, entBitLen);
  const csBits = bits.slice(entBitLen, entBitLen + (totalBits - entBitLen));

  const expectedCs = checksumBits(entropyBytesFromBits(entBits));
  if (csBits !== expectedCs) {
    throw new Error("Mnemonic checksum mismatch");
  }

  return entropyBytesFromBits(entBits);
}

function entropyBytesFromBits(entBits: string): Uint8Array {
  if (entBits.length % 8 !== 0) throw new Error("Invalid entropy bit length");
  const out = new Uint8Array(entBits.length / 8);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(entBits.slice(i * 8, i * 8 + 8), 2);
  }
  return out;
}
