import { entropyToMnemonic, mnemonicToEntropy } from "@scure/bip39";
import { wordlist as englishWordlist } from "@scure/bip39/wordlists/english.js";
import { describe, expect, it } from "vitest";

import {
  entropyToMnemonicWithTrace,
  mnemonicCoreFromEntropy,
  mnemonicToEntropyBytes,
} from "crypto/bip39";

import { BIP39_ENTROPY_MNEMONIC_VECTORS } from "@/crypto/bip39-vectors";
import { entropyFromHex, generateRandomEntropy } from "@/crypto/entropy";

describe("hand-written BIP-39 in crypto/", () => {
  it.each(BIP39_ENTROPY_MNEMONIC_VECTORS)(
    "matches official entropy ↔ mnemonic vector",
    ({ entropy, mnemonic }) => {
      const bytes = entropyFromHex(entropy);
      expect(mnemonicCoreFromEntropy(bytes)).toBe(mnemonic);
      expect(entropyToMnemonicWithTrace(bytes).result.mnemonic).toBe(mnemonic);
      expect(mnemonicToEntropyBytes(mnemonic)).toEqual(bytes);
    },
  );

  it("matches @scure/bip39 on random 128- and 256-bit entropy", () => {
    for (const bitLength of [128, 256] as const) {
      for (let i = 0; i < 24; i++) {
        const entropy = generateRandomEntropy(bitLength);
        const ours = mnemonicCoreFromEntropy(entropy);
        const scure = entropyToMnemonic(entropy, englishWordlist);
        expect(ours).toBe(scure);
        expect(mnemonicToEntropyBytes(ours)).toEqual(entropy);
        expect(mnemonicToEntropy(scure, englishWordlist)).toEqual(entropy);
      }
    }
  });
});
