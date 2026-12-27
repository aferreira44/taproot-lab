import { HDKey } from "@scure/bip32";
import { describe, expect, it } from "vitest";

import { generateRandomEntropy } from "@/crypto/entropy";
import { mnemonicToSeedBytes } from "@/crypto/seed";
import {
  deriveBip86AccountKeyWithTrace,
  derivePathXprv,
  derivePathXpub,
} from "crypto/bip32";
import { BIP32_OFFICIAL_VECTORS } from "crypto/bip32-vectors";
import { hexToBytes } from "crypto/bytes";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

describe("hand-written BIP-32 in crypto/", () => {
  it.each(BIP32_OFFICIAL_VECTORS)(
    "matches official vector set $set path $path",
    ({ seedHex, path, xprv, xpub }) => {
      const seed = hexToBytes(seedHex);
      expect(derivePathXprv(seed, path)).toBe(xprv);
      expect(derivePathXpub(seed, path)).toBe(xpub);
    },
  );

  it("derives the BIP-86 abandon account xpub and fingerprint", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const { result } = deriveBip86AccountKeyWithTrace(seed);
    expect(result.masterFingerprint).toBe("73c5da0a");
    expect(result.accountXpub).toBe(
      "xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ",
    );
    expect(result.accountXprv).toMatch(/^xprv/);
  });

  it("matches @scure/bip32 on random seeds and varied paths", () => {
    const paths = [
      "m/84'/0'/0'",
      "m/86'/0'/0'",
      "m/44'/0'/0'/0/0",
      "m/0'/1/2'",
    ];
    for (let i = 0; i < 12; i++) {
      const seed =
        i % 2 === 0
          ? generateRandomEntropy(128)
          : mnemonicToSeedBytes(ABANDON_MNEMONIC, `passphrase-${i}`);
      const scureMaster = HDKey.fromMasterSeed(seed);
      for (const path of paths) {
        expect(derivePathXpub(seed, path)).toBe(
          scureMaster.derive(path).publicExtendedKey,
        );
        expect(derivePathXprv(seed, path)).toBe(
          scureMaster.derive(path).privateExtendedKey,
        );
      }
    }
  });
});
