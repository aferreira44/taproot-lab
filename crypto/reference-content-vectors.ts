import { entropyToMnemonicWithTrace, mnemonicCoreFromEntropy } from "./bip39";
import { bytesToHex, hexToBytes } from "./bytes";
import { entropyDisplayWithTrace } from "./entropy-trace";

const ALL_ZERO_ENTROPY = hexToBytes("00000000000000000000000000000000");
const ABANDON_ENTROPY = ALL_ZERO_ENTROPY;

const abandonMnemonic = mnemonicCoreFromEntropy(ABANDON_ENTROPY);
const abandonDisplay = entropyDisplayWithTrace(ABANDON_ENTROPY);
const abandonMnemonicTrace = entropyToMnemonicWithTrace(ABANDON_ENTROPY);
const checksumRow = abandonMnemonicTrace.trace.find((row) => row.title === "Checksum bits");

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