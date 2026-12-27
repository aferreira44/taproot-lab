import { deriveChildPublic, parseExtendedPublicKey } from "./bip32";
import { bytesToHex } from "./bytes";
import { encodeTaprootAddressWithTrace } from "./bech32m";
import { tweakKeyPathPublicKeyWithTrace } from "./taproot-tweak";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

export type TaprootAddressMaterial = {
  address: string;
  outputKeyHex: string;
  internalKeyHex: string;
  tweakHex: string;
  compressedPubKeyHex: string;
  derivationPath: "m/86'/0'/0'/0/0";
};

function truncateMiddle(value: string, head = 16, tail = 16): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

// --- code tab: composing functions (collapsed in the app UI) ---

/** Derive the BIP-86 receive address at 0/0 publicly from the account xpub. */
export function deriveTaprootReceiveAddressWithTrace(
  accountXpub: string,
): CryptoTraceResult<TaprootAddressMaterial> {
  const account = parseExtendedPublicKey(accountXpub);
  const receiveChain = deriveChildPublic(
    account.publicKey,
    account.chainCode,
    0,
  );
  const addressIndex = deriveChildPublic(
    receiveChain.publicKey,
    receiveChain.chainCode,
    0,
  );
  const compressedPubKeyHex = bytesToHex(addressIndex.publicKey);

  const tweakTrace = tweakKeyPathPublicKeyWithTrace(addressIndex.publicKey);
  const encodingTrace = encodeTaprootAddressWithTrace(
    tweakTrace.result.outputXOnly,
  );

  const result: TaprootAddressMaterial = {
    address: encodingTrace.result.address,
    outputKeyHex: bytesToHex(tweakTrace.result.outputXOnly),
    internalKeyHex: bytesToHex(tweakTrace.result.internalXOnly),
    tweakHex: bytesToHex(tweakTrace.result.tweak),
    compressedPubKeyHex,
    derivationPath: "m/86'/0'/0'/0/0",
  };

  const trace: CryptoTraceRow[] = [
    {
      title: "From Card 4: account key",
      description:
        "Card 5 derives the receive address from the account xpub. No private key is needed.",
      operation: "input",
      inputs: {},
      output: { accountXpub: truncateMiddle(accountXpub, 20, 20) },
      learnMoreHref: "/reference#address",
    },
    {
      title: "Child 0 (receive chain)",
      description:
        "Public derivation of chain 0 from the account xpub (CKDpub).",
      operation: "CKDpub",
      inputs: {
        index: "0",
        parentPubKey: truncateMiddle(bytesToHex(account.publicKey)),
      },
      output: {
        publicKey: truncateMiddle(bytesToHex(receiveChain.publicKey)),
        chainCode: truncateMiddle(bytesToHex(receiveChain.chainCode)),
      },
      learnMoreHref: "/reference#address-child-key",
    },
    {
      title: "Child 0 (address index)",
      description: "Public derivation of address index 0 on the receive chain.",
      operation: "CKDpub",
      inputs: {
        index: "0",
        parentPubKey: truncateMiddle(bytesToHex(receiveChain.publicKey)),
      },
      output: {
        publicKey: truncateMiddle(compressedPubKeyHex),
        chainCode: truncateMiddle(bytesToHex(addressIndex.chainCode)),
      },
      learnMoreHref: "/reference#address-child-key",
    },
    {
      title: "Compressed public key",
      description:
        "The 0/0 child public key in 33-byte compressed form (0x02 or 0x03 plus x).",
      operation: "serialize",
      inputs: { path: "m/86'/0'/0'/0/0" },
      output: { compressedPubKey: compressedPubKeyHex },
      learnMoreHref: "/reference#address-child-key",
    },
    ...tweakTrace.trace,
    ...encodingTrace.trace,
    {
      title: "Taproot address",
      description: "The bech32m string shown on Card 5.",
      operation: "format",
      inputs: { outputKey: result.outputKeyHex },
      output: { address: result.address },
      learnMoreHref: "/reference#address-bech32m",
    },
  ];

  return { result, trace };
}
