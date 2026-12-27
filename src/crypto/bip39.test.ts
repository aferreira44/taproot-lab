import { describe, expect, it } from "vitest";

import { BIP39_ENTROPY_MNEMONIC_VECTORS } from "@/crypto/bip39-vectors";
import { entropyFromHex } from "@/crypto/entropy";
import {
  entropyToMnemonicPhrase,
  mnemonicToEntropyBytes,
} from "@/crypto/mnemonic";

describe("BIP-39 official entropy ↔ mnemonic vectors", () => {
  it.each(BIP39_ENTROPY_MNEMONIC_VECTORS)(
    "maps entropy $entropy to the standard mnemonic",
    ({ entropy, mnemonic }) => {
      const bytes = entropyFromHex(entropy);
      expect(entropyToMnemonicPhrase(bytes)).toBe(mnemonic);
      expect(mnemonicToEntropyBytes(mnemonic)).toEqual(bytes);
    },
  );
});
