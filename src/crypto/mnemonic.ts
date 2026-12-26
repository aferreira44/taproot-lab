import { entropyToMnemonic, mnemonicToEntropy } from "@scure/bip39";
import { wordlist as englishWordlist } from "@scure/bip39/wordlists/english.js";
import { sha256 } from "@noble/hashes/sha2.js";

export function entropyToMnemonicPhrase(entropy: Uint8Array): string {
  return entropyToMnemonic(entropy, englishWordlist);
}

export function mnemonicWordCount(entropy: Uint8Array): number {
  return entropyToMnemonicPhrase(entropy).split(" ").length;
}

function entropyAndChecksumBits(entropy: Uint8Array): string {
  const checksumBitLength = (entropy.length * 8) / 32;
  const hash = sha256(entropy);
  let entBits = "";
  for (const byte of entropy) {
    for (let i = 7; i >= 0; i--) {
      entBits += ((byte >> i) & 1).toString();
    }
  }
  let csBits = "";
  for (let i = 0; i < checksumBitLength; i++) {
    const byteIndex = Math.floor(i / 8);
    const bitIndex = 7 - (i % 8);
    csBits += ((hash[byteIndex]! >> bitIndex) & 1).toString();
  }
  return entBits + csBits;
}

export type MnemonicWordGroup = {
  bits: string;
  index: number;
  word: string;
};

export function mnemonicElevenBitGroups(entropy: Uint8Array): MnemonicWordGroup[] {
  const bits = entropyAndChecksumBits(entropy);
  const words = entropyToMnemonicPhrase(entropy).split(" ");
  return words.map((word, i) => {
    const chunk = bits.slice(i * 11, (i + 1) * 11);
    const index = englishWordlist.indexOf(word);
    return { bits: chunk, index, word };
  });
}

export function formatElevenBitGroups(groups: MnemonicWordGroup[]): string {
  return groups
    .map((g) => `${g.bits} (${g.index}: ${g.word})`)
    .join(" · ");
}

/** Round-trip check used in tests. */
export function mnemonicToEntropyBytes(mnemonic: string): Uint8Array {
  return mnemonicToEntropy(mnemonic, englishWordlist);
}