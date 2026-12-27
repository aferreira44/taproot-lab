import type { FlowDiagramData } from "./FlowDiagram";

/** Six Cards: Address and Descriptor both branch from Account Key. */
export const pipelineOverviewDiagram: FlowDiagramData = {
  boxes: [
    {
      id: "entropy",
      kind: "source",
      label: "Entropy",
      value: "source bytes → hex entropy",
    },
    {
      id: "mnemonic",
      kind: "value",
      label: "Mnemonic",
      value: "entropy → word list",
    },
    {
      id: "seed",
      kind: "value",
      label: "Seed",
      value: "words + passphrase → 64-byte seed",
    },
    {
      id: "account-key",
      kind: "value",
      label: "Account Key",
      value: "seed → xpub + fingerprint",
    },
    {
      id: "address",
      kind: "value",
      label: "Address",
      value: "account xpub → bc1p… address",
    },
    {
      id: "descriptor",
      kind: "value",
      label: "Descriptor",
      value: "xpub + fingerprint → tr(…) descriptor",
    },
  ],
  arrows: [
    { from: "entropy", to: "mnemonic" },
    { from: "mnemonic", to: "seed" },
    { from: "seed", to: "account-key" },
    { from: "account-key", to: "address" },
    { from: "account-key", to: "descriptor" },
  ],
};
