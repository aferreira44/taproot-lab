import { describe, expect, it } from "vitest";

import { deriveAccountKeyFromSeed } from "@/crypto/account";
import { mnemonicToSeedBytes } from "@/crypto/seed";
import { bip86TaprootReceiveDescriptorWithTrace } from "crypto/descriptor";
import { descriptorChecksumWithTrace } from "crypto/descriptor-checksum";

const ABANDON_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

describe("BIP-86 descriptor trace", () => {
  it("builds the abandon descriptor from the account xpub and fingerprint", () => {
    const seed = mnemonicToSeedBytes(ABANDON_MNEMONIC, "");
    const account = deriveAccountKeyFromSeed(seed);
    const { result, trace } = bip86TaprootReceiveDescriptorWithTrace(account);

    expect(result.body).toBe(
      "tr([73c5da0a/86h/0h/0h]xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ/0/*)",
    );
    expect(result.checksum).toBe("se42yddx");
    expect(result.full).toBe(`${result.body}#se42yddx`);

    const titles = trace.map((row) => row.title);
    expect(titles[0]).toMatch(/from card 4/i);
    expect(titles.some((title) => /fingerprint/i.test(title))).toBe(true);
    expect(titles.some((title) => /key origin/i.test(title))).toBe(true);
    expect(titles.some((title) => /xpub/i.test(title))).toBe(true);
    expect(titles.some((title) => /tr\(/i.test(title))).toBe(true);
    expect(titles.some((title) => /checksum/i.test(title))).toBe(true);
    expect(trace.at(-1)?.output.descriptor ?? trace.at(-1)?.output.full).toBe(
      result.full,
    );
  });

  it("returns a checksum trace for the BIP-380 Taproot vector", () => {
    const script =
      "tr([73c5da0a/86h/0h/0h]xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ/0/*)";
    const { result, trace } = descriptorChecksumWithTrace(script);
    expect(result).toBe("se42yddx");
    expect(trace.length).toBeGreaterThan(0);
    expect(trace.at(-1)?.output.checksum).toBe("se42yddx");
  });
});
