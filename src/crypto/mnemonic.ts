import {
  entropyToMnemonicWithTrace,
  mnemonicCoreFromEntropy,
  mnemonicToEntropyBytes,
  mnemonicWordGroups,
  type MnemonicWordGroup,
} from "crypto/bip39";

export type { MnemonicWordGroup };

export function entropyToMnemonicPhrase(entropy: Uint8Array): string {
  return mnemonicCoreFromEntropy(entropy);
}

export function mnemonicWordCount(entropy: Uint8Array): number {
  return entropyToMnemonicWithTrace(entropy).result.wordCount;
}

export function mnemonicElevenBitGroups(entropy: Uint8Array): MnemonicWordGroup[] {
  return mnemonicWordGroups(entropy);
}

export function formatElevenBitGroups(groups: MnemonicWordGroup[]): string {
  return groups
    .map((g) => `${g.bits} (${g.index}: ${g.word})`)
    .join(" · ");
}

export { entropyToMnemonicWithTrace, mnemonicToEntropyBytes };