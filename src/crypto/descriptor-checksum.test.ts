import { describe, expect, it } from "vitest";

import { mnemonicToSeedBytes } from "@/crypto/seed";
import { deriveAccountKeyFromSeed } from "@/crypto/account";
import {
  BIP380_CHECKSUM_VECTORS,
  BIP380_INVALID_DESCRIPTORS,
  BIP380_VALID_DESCRIPTORS,
} from "@/crypto/bip380-vectors";
import {
  appendDescriptorChecksum,
  bip86TaprootReceiveDescriptor,
  descriptorChecksum,
  descriptorChecksumValid,
} from "@/crypto/descriptor-checksum";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

describe("BIP-380 descriptor checksum", () => {
  it.each(BIP380_CHECKSUM_VECTORS)(
    "checksum for $script",
    ({ script, checksum }) => {
      expect(descriptorChecksum(script)).toBe(checksum);
      expect(appendDescriptorChecksum(script)).toBe(`${script}#${checksum}`);
    },
  );

  it.each(BIP380_VALID_DESCRIPTORS)(
    "accepts valid descriptor %s",
    (descriptor) => {
      expect(descriptorChecksumValid(descriptor)).toBe(true);
    },
  );

  it.each(BIP380_INVALID_DESCRIPTORS)(
    "rejects invalid descriptor %s",
    (descriptor) => {
      expect(descriptorChecksumValid(descriptor)).toBe(false);
    },
  );
});

describe("BIP-86 Taproot receive descriptor", () => {
  it("matches the abandon-account guide vector", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);
    const descriptor = bip86TaprootReceiveDescriptor(account);

    expect(descriptor.body).toBe(
      "tr([73c5da0a/86h/0h/0h]xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ/0/*)",
    );
    expect(descriptor.checksum).toBe("se42yddx");
    expect(descriptor.full).toBe(`${descriptor.body}#se42yddx`);
    expect(descriptorChecksumValid(descriptor.full)).toBe(true);
  });
});
