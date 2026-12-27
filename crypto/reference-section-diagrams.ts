import type { FlowDiagramData } from "reference-kit/FlowDiagram";

import { deriveBip86AccountKeyWithTrace } from "./bip32";
import { hexToBytes } from "./bytes";
import { encodeTaprootAddressWithTrace } from "./bech32m";
import { entropyDisplayWithTrace } from "./entropy-trace";
import {
  abandonAccountKeyVector,
  abandonAddressTweakVector,
  abandonAddressVector,
  abandonDescriptorVector,
  abandonMnemonicChecksumVector,
  abandonMnemonicWordsVector,
  abandonSeedVector,
  allZeroEntropyVector,
} from "./reference-content-vectors";

export function diagramBoxValues(data: FlowDiagramData): string[] {
  return data.boxes
    .map((box) => box.value)
    .filter((value): value is string => value !== undefined);
}

const entropyHex = allZeroEntropyVector.input.entropyHex;
const entropyBytes = hexToBytes(entropyHex);
const entropyDisplay = entropyDisplayWithTrace(entropyBytes);
const mnemonicWords = abandonMnemonicWordsVector.expected.mnemonic;
const checksumBits = abandonMnemonicChecksumVector.expected.checksumBits;
const seedHex = abandonSeedVector.expected.seedHex;
const masterFingerprint = abandonAccountKeyVector.expected.masterFingerprint;
const accountXpub = abandonAccountKeyVector.expected.accountXpub;
const accountKeyTrace = deriveBip86AccountKeyWithTrace(
  hexToBytes(seedHex),
);
const accountXprv = accountKeyTrace.result.accountXprv;
const addressResult = abandonAddressVector.expected;
const tweakResult = abandonAddressTweakVector.expected;
const descriptorResult = abandonDescriptorVector.expected;
const bech32Encoding = encodeTaprootAddressWithTrace(
  hexToBytes(addressResult.outputKey),
);

const entropyTransformationDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "source",
      kind: "source",
      label: "Entropy source",
      value: "Random · Hex · Dice",
    },
    {
      id: "bytes",
      kind: "value",
      label: "Entropy bytes",
      value: `${entropyBytes.length} bytes`,
    },
    {
      id: "hex",
      kind: "value",
      label: "Hex",
      value: entropyHex,
    },
    {
      id: "binary",
      kind: "value",
      label: "Binary",
      value: entropyDisplay.result.binary,
    },
  ],
  arrows: [
    { from: "source", to: "bytes" },
    { from: "bytes", to: "hex" },
    { from: "bytes", to: "binary" },
  ],
};

const mnemonicTransformationDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "entropy",
      kind: "value",
      label: "Entropy",
      value: entropyHex,
    },
    {
      id: "sha256",
      kind: "operation",
      label: "SHA-256",
      href: "/reference#mnemonic-checksum",
    },
    {
      id: "checksum",
      kind: "value",
      label: "Checksum bits",
      value: checksumBits,
    },
    {
      id: "combined",
      kind: "operation",
      label: "Entropy + checksum",
      href: "/reference#mnemonic-groups",
    },
    {
      id: "groups",
      kind: "operation",
      label: "11-bit groups",
      href: "/reference#mnemonic-groups",
    },
    {
      id: "indices",
      kind: "operation",
      label: "Wordlist index",
      href: "/reference#mnemonic-wordlist",
    },
    {
      id: "words",
      kind: "value",
      label: "Mnemonic",
      value: mnemonicWords,
    },
  ],
  arrows: [
    { from: "entropy", to: "sha256" },
    { from: "sha256", to: "checksum" },
    { from: "entropy", to: "combined" },
    { from: "checksum", to: "combined" },
    { from: "combined", to: "groups" },
    { from: "groups", to: "indices" },
    { from: "indices", to: "words" },
  ],
  groups: [
    { inputIds: ["entropy", "checksum"], operationId: "combined" },
  ],
};

const mnemonicChecksumDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "entropy",
      kind: "value",
      label: "Entropy",
      value: entropyHex,
    },
    {
      id: "sha256",
      kind: "operation",
      label: "SHA-256",
      href: "/reference#mnemonic-checksum",
    },
    {
      id: "checksum",
      kind: "value",
      label: "Checksum bits",
      value: checksumBits,
    },
  ],
  arrows: [
    { from: "entropy", to: "sha256" },
    { from: "sha256", to: "checksum" },
  ],
};

const seedTransformationDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "words",
      kind: "value",
      label: "Mnemonic",
      value: mnemonicWords,
    },
    {
      id: "passphrase",
      kind: "value",
      label: "Passphrase",
      value: "(empty)",
    },
    {
      id: "nfkd",
      kind: "operation",
      label: "NFKD + salt",
      href: "/reference#seed",
    },
    {
      id: "pbkdf2",
      kind: "operation",
      label: "PBKDF2-HMAC-SHA512",
      value: "2048 rounds",
      href: "/reference#seed",
    },
    {
      id: "seed",
      kind: "value",
      label: "Seed",
      value: seedHex,
    },
  ],
  arrows: [
    { from: "words", to: "nfkd" },
    { from: "passphrase", to: "nfkd" },
    { from: "nfkd", to: "pbkdf2" },
    { from: "pbkdf2", to: "seed" },
  ],
  groups: [{ inputIds: ["words", "passphrase"], operationId: "nfkd" }],
};

const accountKeyTransformationDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "seed",
      kind: "value",
      label: "Seed",
      value: seedHex,
    },
    {
      id: "master",
      kind: "operation",
      label: "HMAC-SHA512",
      value: '"Bitcoin seed"',
      href: "/reference#account-key-master",
    },
    {
      id: "86",
      kind: "operation",
      label: "CKDpriv",
      value: "86'",
      href: "/reference#account-key-path",
    },
    {
      id: "coin",
      kind: "operation",
      label: "CKDpriv",
      value: "0'",
      href: "/reference#account-key-path",
    },
    {
      id: "account",
      kind: "operation",
      label: "CKDpriv",
      value: "0'",
      href: "/reference#account-key-path",
    },
    {
      id: "xpub",
      kind: "value",
      label: "Account xpub",
      value: accountXpub,
    },
    {
      id: "xprv",
      kind: "value",
      label: "Account xprv",
      value: accountXprv,
      sensitive: true,
    },
    {
      id: "fingerprint",
      kind: "value",
      label: "Master fingerprint",
      value: masterFingerprint,
    },
  ],
  arrows: [
    { from: "seed", to: "master" },
    { from: "master", to: "86" },
    { from: "86", to: "coin" },
    { from: "coin", to: "account" },
    { from: "account", to: "xpub" },
    { from: "account", to: "xprv" },
    { from: "master", to: "fingerprint" },
  ],
};

const addressTransformationDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "xpub",
      kind: "value",
      label: "Account xpub",
      value: accountXpub,
    },
    {
      id: "child0",
      kind: "operation",
      label: "CKDpub",
      value: "receive chain 0",
      href: "/reference#address-child-key",
    },
    {
      id: "child00",
      kind: "operation",
      label: "CKDpub",
      value: "index 0",
      href: "/reference#address-child-key",
    },
    {
      id: "internal",
      kind: "value",
      label: "Internal key P",
      value: addressResult.internalKey,
    },
    {
      id: "tweak-op",
      kind: "operation",
      label: "TapTweak",
      href: "/reference#address-tweak",
    },
    {
      id: "output",
      kind: "value",
      label: "Output key Q",
      value: addressResult.outputKey,
    },
    {
      id: "script",
      kind: "operation",
      label: "OP_1 <Q>",
      href: "/reference#address-bech32m",
    },
    {
      id: "bech32m",
      kind: "operation",
      label: "bech32m",
      href: "/reference#address-bech32m",
    },
    {
      id: "address",
      kind: "value",
      label: "Address",
      value: addressResult.address,
    },
  ],
  arrows: [
    { from: "xpub", to: "child0" },
    { from: "child0", to: "child00" },
    { from: "child00", to: "internal" },
    { from: "internal", to: "tweak-op" },
    { from: "tweak-op", to: "output" },
    { from: "output", to: "script" },
    { from: "script", to: "bech32m" },
    { from: "bech32m", to: "address" },
  ],
};

const addressTweakDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "internal",
      kind: "value",
      label: "Internal key P",
      value: addressResult.internalKey,
    },
    {
      id: "tweak-op",
      kind: "operation",
      label: "TapTweak",
      href: "/reference#address-tweak",
    },
    {
      id: "tweak",
      kind: "value",
      label: "Tweak t",
      value: tweakResult.tweak,
    },
    {
      id: "combine",
      kind: "operation",
      label: "Q = P + t·G",
      href: "/reference#address-tweak",
    },
    {
      id: "output",
      kind: "value",
      label: "Output key Q",
      value: tweakResult.outputKey,
    },
  ],
  arrows: [
    { from: "internal", to: "tweak-op" },
    { from: "tweak-op", to: "tweak" },
    { from: "internal", to: "combine" },
    { from: "tweak", to: "combine" },
    { from: "combine", to: "output" },
  ],
  groups: [{ inputIds: ["internal", "tweak"], operationId: "combine" }],
};

const addressBech32mDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "output",
      kind: "value",
      label: "Output key Q",
      value: addressResult.outputKey,
    },
    {
      id: "witness",
      kind: "operation",
      label: "Witness v1",
      href: "/reference#address-bech32m",
    },
    {
      id: "five-bit",
      kind: "operation",
      label: "5-bit groups",
      href: "/reference#address-bech32m",
    },
    {
      id: "checksum-op",
      kind: "operation",
      label: "bech32m checksum",
      value: bech32Encoding.result.checksum,
      href: "/reference#address-bech32m",
    },
    {
      id: "address",
      kind: "value",
      label: "Address",
      value: addressResult.address,
    },
  ],
  arrows: [
    { from: "output", to: "witness" },
    { from: "witness", to: "five-bit" },
    { from: "five-bit", to: "checksum-op" },
    { from: "checksum-op", to: "address" },
  ],
};

const descriptorTransformationDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "fingerprint",
      kind: "value",
      label: "Master fingerprint",
      value: masterFingerprint,
    },
    {
      id: "origin",
      kind: "value",
      label: "Key origin",
      value: `[${masterFingerprint}/86h/0h/0h]`,
    },
    {
      id: "xpub",
      kind: "value",
      label: "Account xpub",
      value: accountXpub,
    },
    {
      id: "template",
      kind: "operation",
      label: "tr(…/0/*)",
      href: "/reference#descriptor-script",
    },
    {
      id: "body",
      kind: "value",
      label: "Descriptor body",
      value: descriptorResult.body,
    },
    {
      id: "checksum-op",
      kind: "operation",
      label: "BIP-380 checksum",
      value: descriptorResult.checksum,
      href: "/reference#descriptor-checksum",
    },
    {
      id: "descriptor",
      kind: "value",
      label: "Descriptor",
      value: descriptorResult.descriptor,
    },
  ],
  arrows: [
    { from: "fingerprint", to: "origin" },
    { from: "origin", to: "template" },
    { from: "xpub", to: "template" },
    { from: "template", to: "body" },
    { from: "body", to: "checksum-op" },
    { from: "checksum-op", to: "descriptor" },
  ],
  groups: [{ inputIds: ["origin", "xpub"], operationId: "template" }],
};

/** Flow diagrams for Reference sections (abandon…about worked example). */
export const abandonReferenceDiagrams = {
  entropy: entropyTransformationDiagram,
  mnemonic: mnemonicTransformationDiagram,
  mnemonicChecksum: mnemonicChecksumDiagram,
  seed: seedTransformationDiagram,
  accountKey: accountKeyTransformationDiagram,
  address: addressTransformationDiagram,
  addressTweak: addressTweakDiagram,
  addressBech32m: addressBech32mDiagram,
  descriptor: descriptorTransformationDiagram,
};