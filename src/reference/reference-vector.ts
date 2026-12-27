import { BIP350_BECH32M_VECTORS } from "crypto/bip350-vectors";
import { encodeTaprootAddress } from "crypto/bech32m";
import { hexToBytes } from "crypto/bytes";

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