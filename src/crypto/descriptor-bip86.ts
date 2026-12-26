import type { AccountKeyMaterial } from "@/crypto/account";
import { descriptorChecksum } from "crypto/descriptor-checksum";

export type TaprootReceiveDescriptor = {
  body: string;
  checksum: string;
  full: string;
};

/** BIP-86 mainnet account 0 receive-chain output descriptor (`/0/*`, hardened `h` markers). */
export function bip86TaprootReceiveDescriptor(
  account: AccountKeyMaterial,
): TaprootReceiveDescriptor {
  const body = `tr([${account.masterFingerprint}/86h/0h/0h]${account.accountXpub}/0/*)`;
  const checksum = descriptorChecksum(body);
  return { body, checksum, full: `${body}#${checksum}` };
}