import {
  deriveTaprootReceiveAddressWithTrace,
  type TaprootAddressMaterial,
} from "crypto/taproot-address";

export type { TaprootAddressMaterial };
export { deriveTaprootReceiveAddressWithTrace };

/** Derive the BIP-86 receive address at chain 0 / index 0 from the account xpub. */
export function deriveTaprootReceiveAddress(
  accountXpub: string,
): TaprootAddressMaterial {
  return deriveTaprootReceiveAddressWithTrace(accountXpub).result;
}
