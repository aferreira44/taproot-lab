import { describe, expect, it } from "vitest";

import { deriveAccountKeyFromSeed } from "@/crypto/account";
import { deriveTaprootReceiveAddress } from "@/crypto/taproot-address";
import { mnemonicToSeedBytes } from "@/crypto/seed";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

const BIP86_ADDRESS =
  "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr";

describe("BIP-86 end-to-end pipeline slice", () => {
  it("derives the official abandon-mnemonic Taproot receive address", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);
    const addressMaterial = deriveTaprootReceiveAddress(account.accountXpub);

    expect(addressMaterial.address).toBe(BIP86_ADDRESS);
    expect(addressMaterial.outputKeyHex).toHaveLength(64);
    expect(addressMaterial.internalKeyHex).toHaveLength(64);
    expect(addressMaterial.tweakHex).toHaveLength(64);
  });
});
