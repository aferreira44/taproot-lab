export { bytesToHex, hexToBytes } from "./bytes";
export { double } from "./demo";
export {
  convertBits,
  encodeSegwitAddress,
  encodeTaprootAddress,
} from "./bech32m";
export {
  taggedHash,
  tapTweakHash,
  tweakKeyPathPublicKey,
  tweakKeyPathPublicKeyWithTrace,
  xOnlyFromCompressedPublicKey,
  type TaprootTweakResult,
} from "./taproot-tweak";
export {
  deriveTaprootReceiveAddressWithTrace,
  type TaprootAddressMaterial,
} from "./taproot-address";
export {
  encodeTaprootAddressWithTrace,
  taprootScriptPubKey,
  type TaprootAddressEncoding,
} from "./bech32m";
export {
  appendDescriptorChecksum,
  descriptorChecksum,
  descriptorChecksumValid,
  descriptorChecksumWithTrace,
} from "./descriptor-checksum";
export {
  bip86TaprootReceiveDescriptor,
  bip86TaprootReceiveDescriptorWithTrace,
  type TaprootReceiveDescriptor,
} from "./descriptor";
export {
  BIP350_BECH32M_VECTORS,
  BIP86_ABANDON_RECEIVE_TAPROOT,
} from "./bip350-vectors";
export {
  BIP380_CHECKSUM_VECTORS,
  BIP380_VALID_DESCRIPTORS,
} from "./bip380-vectors";
export { BIP341_TAGGED_HASH_VECTORS } from "./bip341-vectors";
export {
  bech32mBuildCodeSource,
  bip32BuildCodeSource,
  descriptorChecksumBuildCodeSource,
  taprootTweakBuildCodeSource,
} from "./build-guide-sources";
export { BIP32_OFFICIAL_VECTORS } from "./bip32-vectors";
export { deriveBip86AccountKeyWithTrace, derivePathXpub } from "./bip32";
export { referenceAnchorVector } from "./reference-anchor-vector";
export { bytesToBitString, checksumBitCount } from "./bits";
export {
  entropyToMnemonicWithTrace,
  mnemonicCoreFromEntropy,
  mnemonicToEntropyBytes,
  mnemonicWordGroups,
} from "./bip39";
export { entropyDisplayWithTrace } from "./entropy-trace";
export { mnemonicToSeedWithTrace } from "./seed";
export type { CryptoTraceRow, CryptoTraceResult } from "./trace";
