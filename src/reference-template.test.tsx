import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { referenceMdxRoutes } from "@/reference-mdx-routes";
import {
  abandonAccountKeyVector,
  abandonAddressVector,
  abandonDescriptorVector,
  abandonMnemonicWordsVector,
  abandonSeedVector,
  allZeroEntropyVector,
} from "crypto/reference-content-vectors";
import { deriveBip86AccountKeyWithTrace } from "crypto/bip32";
import {
  entropyToMnemonicWithTrace,
  mnemonicCoreFromEntropy,
} from "crypto/bip39";
import { hexToBytes } from "crypto/bytes";
import { bip86TaprootReceiveDescriptorWithTrace } from "crypto/descriptor";
import { mnemonicToSeedWithTrace } from "crypto/seed";
import { deriveTaprootReceiveAddressWithTrace } from "crypto/taproot-address";

const SECTION_IDS = [
  "entropy",
  "mnemonic",
  "seed",
  "account-key",
  "address",
  "descriptor",
] as const;

describe("reference template and vectors", () => {
  it("follows the section template and keeps TestVector values tied to crypto/", () => {
    const ReferencePage = referenceMdxRoutes.reference;
    render(
      <MemoryRouter initialEntries={["/reference"]}>
        <Routes>
          <Route path="reference" element={<ReferencePage />} />
        </Routes>
      </MemoryRouter>,
    );

    for (const id of SECTION_IDS) {
      const section = screen.getByTestId(`reference-section-${id}`);
      expect(section).toHaveTextContent(/what it is/i);
      expect(section).toHaveTextContent(/goes in/i);
      expect(section).toHaveTextContent(/transformation/i);
      expect(section).toHaveTextContent(/comes out/i);
    }

    const entropy = hexToBytes("00000000000000000000000000000000");
    expect(allZeroEntropyVector.expected.mnemonic).toBe(
      mnemonicCoreFromEntropy(entropy),
    );
    expect(abandonMnemonicWordsVector.expected.mnemonic).toBe(
      entropyToMnemonicWithTrace(entropy).result.mnemonic,
    );
    const seed = mnemonicToSeedWithTrace(
      abandonMnemonicWordsVector.expected.mnemonic,
      "",
    );
    expect(abandonSeedVector.expected.seedHex).toBe(
      Array.from(seed.result, (b) => b.toString(16).padStart(2, "0")).join(""),
    );
    const account = deriveBip86AccountKeyWithTrace(seed.result);
    expect(abandonAccountKeyVector.expected.accountXpub).toBe(
      account.result.accountXpub,
    );
    const address = deriveTaprootReceiveAddressWithTrace(
      account.result.accountXpub,
    );
    expect(abandonAddressVector.expected.address).toBe(address.result.address);
    const descriptor = bip86TaprootReceiveDescriptorWithTrace(account.result);
    expect(abandonDescriptorVector.expected.descriptor).toBe(
      descriptor.result.full,
    );
  });
});
