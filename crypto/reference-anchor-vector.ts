import { BIP350_BECH32M_VECTORS } from "./bip350-vectors";
import { encodeTaprootAddress } from "./bech32m";
import { hexToBytes } from "./bytes";

const [bip350Taproot] = BIP350_BECH32M_VECTORS;

export const referenceAnchorVector = {
  name: "BIP-350 Taproot address (from crypto/)",
  input: {
    witnessVersion: String(bip350Taproot.witnessVersion),
    programHex: bip350Taproot.programHex,
  },
  expected: {
    address: encodeTaprootAddress(hexToBytes(bip350Taproot.programHex)),
  },
} as const;
