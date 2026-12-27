import { deriveBip86AccountKeyWithTrace } from "./bip32";
import { entropyToMnemonicWithTrace, mnemonicCoreFromEntropy } from "./bip39";
import { bytesToHex, hexToBytes } from "./bytes";
import { entropyDisplayWithTrace } from "./entropy-trace";
import { mnemonicToSeedWithTrace } from "./seed";
import { deriveTaprootReceiveAddressWithTrace } from "./taproot-address";
import { bip86TaprootReceiveDescriptorWithTrace } from "./descriptor";

const ALL_ZERO_ENTROPY = hexToBytes("00000000000000000000000000000000");
const ABANDON_ENTROPY = ALL_ZERO_ENTROPY;

const abandonMnemonic = mnemonicCoreFromEntropy(ABANDON_ENTROPY);
const abandonDisplay = entropyDisplayWithTrace(ABANDON_ENTROPY);
const abandonMnemonicTrace = entropyToMnemonicWithTrace(ABANDON_ENTROPY);
const checksumRow = abandonMnemonicTrace.trace.find(
  (row) => row.title === "Checksum bits",
);

export const allZeroEntropyVector = {
  name: "All-zero 128-bit entropy (predictable)",
  input: { entropyHex: bytesToHex(ALL_ZERO_ENTROPY) },
  expected: {
    mnemonic: abandonMnemonic,
    binaryBitLength: String(abandonDisplay.result.bitCount),
  },
};

export const abandonMnemonicChecksumVector = {
  name: "BIP-39 checksum for abandon…about",
  input: { entropyHex: bytesToHex(ABANDON_ENTROPY) },
  expected: {
    checksumBits: checksumRow?.output.checksumBits ?? "",
    wordCount: String(abandonMnemonicTrace.result.wordCount),
  },
};

export const abandonMnemonicWordsVector = {
  name: "BIP-39 words for abandon…about",
  input: { entropyHex: bytesToHex(ABANDON_ENTROPY) },
  expected: {
    mnemonic: abandonMnemonic,
  },
};

const abandonSeedEmpty = mnemonicToSeedWithTrace(abandonMnemonic, "");
const abandonSeedTrezor = mnemonicToSeedWithTrace(abandonMnemonic, "TREZOR");

export const abandonSeedVector = {
  name: "BIP-39 seed for abandon…about (no passphrase)",
  input: { mnemonic: abandonMnemonic, passphrase: "(empty)" },
  expected: {
    seedHex: bytesToHex(abandonSeedEmpty.result),
  },
};

export const abandonSeedTrezorVector = {
  name: "BIP-39 seed with passphrase TREZOR",
  input: { mnemonic: abandonMnemonic, passphrase: "TREZOR" },
  expected: {
    seedHex: bytesToHex(abandonSeedTrezor.result),
  },
};

const abandonAccount = deriveBip86AccountKeyWithTrace(abandonSeedEmpty.result);

export const abandonAccountKeyVector = {
  name: "BIP-86 account key for abandon…about",
  input: { path: "m/86'/0'/0'" },
  expected: {
    masterFingerprint: abandonAccount.result.masterFingerprint,
    accountXpub: abandonAccount.result.accountXpub,
  },
};

const abandonAddress = deriveTaprootReceiveAddressWithTrace(
  abandonAccount.result.accountXpub,
);

export const abandonAddressVector = {
  name: "BIP-86 receive address for abandon…about",
  input: {
    path: "m/86'/0'/0'/0/0",
    accountXpub: abandonAccount.result.accountXpub,
  },
  expected: {
    internalKey: abandonAddress.result.internalKeyHex,
    outputKey: abandonAddress.result.outputKeyHex,
    address: abandonAddress.result.address,
  },
};

export const abandonAddressTweakVector = {
  name: "BIP-86 TapTweak for abandon…about receive key",
  input: { internalKey: abandonAddress.result.internalKeyHex },
  expected: {
    tweak: abandonAddress.result.tweakHex,
    outputKey: abandonAddress.result.outputKeyHex,
  },
};

const abandonDescriptor = bip86TaprootReceiveDescriptorWithTrace(
  abandonAccount.result,
);

export const abandonDescriptorVector = {
  name: "BIP-86 receive descriptor for abandon…about",
  input: {
    masterFingerprint: abandonAccount.result.masterFingerprint,
    accountXpub: abandonAccount.result.accountXpub,
  },
  expected: {
    body: abandonDescriptor.result.body,
    checksum: abandonDescriptor.result.checksum,
    descriptor: abandonDescriptor.result.full,
  },
};
