import { describe, expect, it } from "vitest";

import { deriveAccountKeyFromSeed } from "@/crypto/account";
import { mnemonicToSeedBytes } from "@/crypto/seed";
import { BIP86_ABANDON_RECEIVE_TAPROOT } from "crypto/bip350-vectors";
import { deriveTaprootReceiveAddressWithTrace } from "crypto/taproot-address";
import { tweakKeyPathPublicKey } from "crypto/taproot-tweak";
import { bytesToHex, hexToBytes } from "crypto/bytes";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

const BIP86_ADDRESS =
  "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr";

describe("public Taproot receive address", () => {
  it("derives 0/0 from the account xpub and matches the BIP-86 abandon address", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);
    const { result, trace } = deriveTaprootReceiveAddressWithTrace(
      account.accountXpub,
    );

    expect(result.address).toBe(BIP86_ADDRESS);
    expect(result.internalKeyHex).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.internalKeyHex,
    );
    expect(result.tweakHex).toBe(BIP86_ABANDON_RECEIVE_TAPROOT.tweakHex);
    expect(result.outputKeyHex).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.outputKeyHex,
    );
    expect(result.derivationPath).toBe("m/86'/0'/0'/0/0");
    expect(
      result.compressedPubKeyHex.startsWith("02") ||
        result.compressedPubKeyHex.startsWith("03"),
    ).toBe(true);
    expect(result.compressedPubKeyHex.slice(2)).toBe(result.internalKeyHex);
    expect(result.compressedPubKeyHex).toBe(
      "03cc8a4bc64d897bddc5fbc2f670f7a8ba0b386779106cf1223c6fc5d7cd6fc115",
    );

    const titles = trace.map((row) => row.title);
    expect(titles[0]).toMatch(/from card 4/i);
    expect(titles.some((title) => /receive chain/i.test(title))).toBe(true);
    expect(titles.some((title) => /address index/i.test(title))).toBe(true);
    expect(titles.some((title) => /internal key/i.test(title))).toBe(true);
    expect(titles.some((title) => /taptweak/i.test(title))).toBe(true);
    expect(titles.some((title) => /output key/i.test(title))).toBe(true);
    expect(titles.some((title) => /scriptpubkey/i.test(title))).toBe(true);
    expect(titles.some((title) => /bech32m/i.test(title))).toBe(true);
    expect(trace.at(-1)?.output.address ?? trace.at(-1)?.output.value).toBe(
      BIP86_ADDRESS,
    );
  });

  it("tweaks a compressed public key with even-Y lift to the BIP-86 output key", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);
    const { result } = deriveTaprootReceiveAddressWithTrace(
      account.accountXpub,
    );
    const tweaked = tweakKeyPathPublicKey(
      hexToBytes(result.compressedPubKeyHex),
    );

    expect(bytesToHex(tweaked.internalXOnly)).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.internalKeyHex,
    );
    expect(bytesToHex(tweaked.outputXOnly)).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.outputKeyHex,
    );
  });
});
