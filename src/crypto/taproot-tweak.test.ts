import { describe, expect, it } from "vitest";

import { deriveAccountKeyFromSeed } from "@/crypto/account";
import { BIP341_TAGGED_HASH_VECTORS } from "crypto/bip341-vectors";
import { BIP86_ABANDON_RECEIVE_TAPROOT } from "@/crypto/bip350-vectors";
import { mnemonicToSeedBytes } from "@/crypto/seed";
import { deriveTaprootReceiveAddress } from "@/crypto/taproot-address";
import {
  taggedHash,
  tapTweakHash,
  tweakKeyPathPublicKey,
} from "@/crypto/taproot-tweak";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

describe("taproot tweak (BIP-341)", () => {
  it.each(BIP341_TAGGED_HASH_VECTORS)(
    "matches tagged-hash vector for $tag",
    ({ tag, messageHex, hashHex }) => {
      const message = hexToBytes(messageHex);
      expect(bytesToHex(taggedHash(tag, message))).toBe(hashHex);
    },
  );

  it("computes TapTweak for the abandon receive internal key", () => {
    const internal = hexToBytes(BIP86_ABANDON_RECEIVE_TAPROOT.internalKeyHex);
    expect(bytesToHex(tapTweakHash(internal))).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.tweakHex,
    );
  });

  it("derives the abandon receive output key from the public 0/0 child", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);
    const address = deriveTaprootReceiveAddress(account.accountXpub);
    const result = tweakKeyPathPublicKey(
      hexToBytes(address.compressedPubKeyHex),
    );
    expect(bytesToHex(result.internalXOnly)).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.internalKeyHex,
    );
    expect(bytesToHex(result.outputXOnly)).toBe(
      BIP86_ABANDON_RECEIVE_TAPROOT.outputKeyHex,
    );
  });
});
