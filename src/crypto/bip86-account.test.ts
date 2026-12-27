import { mnemonicToSeedSync } from "@scure/bip39";
import { describe, expect, it } from "vitest";

import {
  deriveAccountKeyFromSeed,
  formatMasterFingerprint,
} from "@/crypto/account";
import { mnemonicToSeedBytes, seedToHex } from "@/crypto/seed";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

describe("BIP-39 seed with passphrase", () => {
  it("matches the official empty-passphrase seed for the abandon mnemonic", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    expect(seedToHex(seed)).toBe(
      "5eb00bbddcf069084889a8ab9155568165f5c453ccb85e70811aaed6f6da5fc19a5ac40b389cd370d086206dec8aa6c43daea6690f20ad3d8d48b2d2ce9e38e4",
    );
    expect(mnemonicToSeedSync(ABANDON_MNEMONIC, "TREZOR")).toEqual(
      mnemonicToSeedBytes(ABANDON_MNEMONIC, "TREZOR"),
    );
  });
});

describe("BIP-86 account key", () => {
  it("derives the published account xpub and master fingerprint", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);

    expect(account.masterFingerprint).toBe("73c5da0a");
    expect(account.accountXpub).toBe(
      "xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ",
    );
    expect(account.accountXprv).toMatch(/^xprv/);
    expect(formatMasterFingerprint(0x73c5da0a)).toBe("73c5da0a");
  });
});
