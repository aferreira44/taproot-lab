/** BIP-350 bech32m examples (encode must match). */
export const BIP350_BECH32M_VECTORS = [
  {
    hrp: "bc",
    witnessVersion: 1,
    programHex:
      "a60869f0dbcf1dc659c9cecbaf8050135ea9e8cdc487053f1dc6880949dc684c",
    address: "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
  },
] as const;

/** BIP-86 receive `0/0` TapTweak material for the abandon mnemonic (no passphrase). */
export const BIP86_ABANDON_RECEIVE_TAPROOT = {
  internalKeyHex:
    "cc8a4bc64d897bddc5fbc2f670f7a8ba0b386779106cf1223c6fc5d7cd6fc115",
  tweakHex: "2ca01ed85cf6b6526f73d39a1111cd80333bfdc00ce98992859848a90a6f0258",
  outputKeyHex:
    "a60869f0dbcf1dc659c9cecbaf8050135ea9e8cdc487053f1dc6880949dc684c",
} as const;
