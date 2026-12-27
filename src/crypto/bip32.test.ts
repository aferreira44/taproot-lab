import { HDKey } from "@scure/bip32";
import { describe, expect, it } from "vitest";

import { formatMasterFingerprint } from "@/crypto/account";
import { mnemonicToSeedBytes } from "@/crypto/seed";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

/** Exercises @scure/bip32 against published BIP-86 / BIP-32 path material (vector 1 family). */
describe("BIP-32 official vectors", () => {
  it("derives the published master fingerprint and account xpub for the abandon seed", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const master = HDKey.fromMasterSeed(seed);
    expect(formatMasterFingerprint(master.fingerprint)).toBe("73c5da0a");

    const account = master.derive("m/86'/0'/0'");
    expect(account.publicExtendedKey).toBe(
      "xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ",
    );

    const receive = account.derive("m/0/0");
    expect(receive.publicKey?.length).toBe(33);
  });
});