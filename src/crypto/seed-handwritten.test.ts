import { mnemonicToSeedSync } from "@scure/bip39";
import { describe, expect, it } from "vitest";

import { mnemonicToSeedWithTrace } from "crypto/seed";
import { bytesToHex } from "crypto/bytes";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

const OFFICIAL_EMPTY_SEED =
  "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4";

describe("hand-written BIP-39 seed in crypto/", () => {
  it("matches the official abandon vector without passphrase", () => {
    const { result } = mnemonicToSeedWithTrace(ABANDON_MNEMONIC, "");
    expect(bytesToHex(result)).toBe(OFFICIAL_EMPTY_SEED);
  });

  it("matches @scure/bip39 on varied passphrases including non-ASCII", () => {
    const passphrases = ["", "TREZOR", "méta", "🔑", "a".repeat(64)];
    for (const passphrase of passphrases) {
      const ours = mnemonicToSeedWithTrace(ABANDON_MNEMONIC, passphrase).result;
      const scure = mnemonicToSeedSync(ABANDON_MNEMONIC, passphrase);
      expect(ours).toEqual(scure);
    }
  });
});
