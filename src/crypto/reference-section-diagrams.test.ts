import { describe, expect, it } from "vitest";

import type { FlowDiagramData } from "reference-kit/FlowDiagram";

import {
  abandonAccountKeyVector,
  abandonAddressTweakVector,
  abandonAddressVector,
  abandonDescriptorVector,
  abandonMnemonicChecksumVector,
  abandonMnemonicWordsVector,
  abandonSeedVector,
  allZeroEntropyVector,
} from "crypto/reference-content-vectors";
import {
  abandonReferenceDiagrams,
  diagramBoxValues,
} from "crypto/reference-section-diagrams";

function expectDiagramShowsVector(
  data: FlowDiagramData,
  fragment: string,
): void {
  const values = diagramBoxValues(data);
  expect(values.some((v) => v.includes(fragment))).toBe(true);
}

describe("abandon reference section diagrams", () => {
  it("match worked-example test vector values", () => {
    const { entropy, mnemonic, seed, accountKey, address, descriptor } =
      abandonReferenceDiagrams;

    expectDiagramShowsVector(
      entropy,
      allZeroEntropyVector.input.entropyHex,
    );
    expectDiagramShowsVector(
      mnemonic,
      abandonMnemonicChecksumVector.expected.checksumBits,
    );
    expectDiagramShowsVector(
      mnemonic,
      abandonMnemonicWordsVector.expected.mnemonic.split(" ")[0]!,
    );
    expectDiagramShowsVector(seed, abandonSeedVector.expected.seedHex);
    expectDiagramShowsVector(
      accountKey,
      abandonAccountKeyVector.expected.masterFingerprint,
    );
    expectDiagramShowsVector(
      accountKey,
      abandonAccountKeyVector.expected.accountXpub,
    );
    expectDiagramShowsVector(
      address,
      abandonAddressVector.expected.address,
    );
    expectDiagramShowsVector(
      address,
      abandonAddressVector.expected.outputKey,
    );
    expectDiagramShowsVector(
      descriptor,
      abandonDescriptorVector.expected.descriptor,
    );
  });

  it("includes subsection diagrams for checksum, tweak, and bech32m", () => {
    const { mnemonicChecksum, addressTweak, addressBech32m } =
      abandonReferenceDiagrams;
    expectDiagramShowsVector(
      mnemonicChecksum,
      abandonMnemonicChecksumVector.expected.checksumBits,
    );
    expectDiagramShowsVector(
      addressTweak,
      abandonAddressTweakVector.expected.tweak,
    );
    expectDiagramShowsVector(
      addressBech32m,
      abandonAddressVector.expected.address,
    );
  });
});