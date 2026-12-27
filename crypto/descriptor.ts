import { descriptorChecksumWithTrace } from "./descriptor-checksum";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

export type DescriptorAccountInput = {
  masterFingerprint: string;
  accountXpub: string;
};

export type TaprootReceiveDescriptor = {
  body: string;
  checksum: string;
  full: string;
};

function truncateMiddle(value: string, head = 16, tail = 16): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

// --- code tab: composing functions (collapsed in the app UI) ---

/** BIP-86 mainnet account 0 receive-chain output descriptor (`/0/*`, hardened `h` markers). */
export function bip86TaprootReceiveDescriptorWithTrace(
  account: DescriptorAccountInput,
): CryptoTraceResult<TaprootReceiveDescriptor> {
  const path = "86h/0h/0h";
  const keyOrigin = `[${account.masterFingerprint}/${path}]`;
  const body = `tr(${keyOrigin}${account.accountXpub}/0/*)`;
  const checksumTrace = descriptorChecksumWithTrace(body);
  const checksum = checksumTrace.result;
  const full = `${body}#${checksum}`;

  const result: TaprootReceiveDescriptor = { body, checksum, full };

  const trace: CryptoTraceRow[] = [
    {
      title: "From Card 4: account key",
      description:
        "Card 6 takes the account xpub and master fingerprint. It does not use the Address.",
      operation: "input",
      inputs: {},
      output: {
        masterFingerprint: account.masterFingerprint,
        accountXpub: truncateMiddle(account.accountXpub, 20, 20),
      },
      learnMoreHref: "/reference#descriptor",
    },
    {
      title: "Fingerprint and path",
      description:
        "The master fingerprint plus the hardened BIP-86 account path.",
      operation: "format",
      inputs: { path: "m/86'/0'/0'" },
      output: { fingerprint: account.masterFingerprint, path },
      learnMoreHref: "/reference#descriptor-key-origin",
    },
    {
      title: "Key origin",
      description: "Descriptors write origin as [fingerprint/86h/0h/0h].",
      operation: "format",
      inputs: { fingerprint: account.masterFingerprint, path },
      output: { keyOrigin },
      learnMoreHref: "/reference#descriptor-key-origin",
    },
    {
      title: "Account xpub",
      description:
        "The watch-only extended public key that wallets derive receive addresses from.",
      operation: "input",
      inputs: {},
      output: { accountXpub: account.accountXpub },
      learnMoreHref: "/reference#descriptor-script",
    },
    {
      title: "tr(KEY/0/*)",
      description:
        "Wrap the origin and xpub in the Taproot script template and append the receive-chain wildcard.",
      operation: "format",
      inputs: {
        keyOrigin,
        accountXpub: truncateMiddle(account.accountXpub, 20, 20),
      },
      output: { body },
      learnMoreHref: "/reference#descriptor-script",
    },
    ...checksumTrace.trace,
    {
      title: "Full descriptor",
      description:
        "Append # and the eight-character checksum to form the importable string.",
      operation: "format",
      inputs: { body, checksum },
      output: { descriptor: full },
      learnMoreHref: "/reference#descriptor-checksum",
    },
  ];

  return { result, trace };
}

export function bip86TaprootReceiveDescriptor(
  account: DescriptorAccountInput,
): TaprootReceiveDescriptor {
  return bip86TaprootReceiveDescriptorWithTrace(account).result;
}
