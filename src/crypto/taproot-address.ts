import { HDKey } from "@scure/bip32";

import { encodeTaprootAddress } from "@/crypto/bech32m";
import { tweakKeyPathPrivateKey } from "@/crypto/taproot-tweak";

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export type TaprootAddressMaterial = {
  address: string;
  outputKeyHex: string;
  internalKeyHex: string;
  tweakHex: string;
  derivationPath: "m/86'/0'/0'/0/0";
};

/** Derive the BIP-86 receive address at chain 0 / index 0 from the account xprv. */
export function deriveTaprootReceiveAddress(accountXprv: string): TaprootAddressMaterial {
  const account = HDKey.fromExtendedKey(accountXprv);
  const child = account.deriveChild(0).deriveChild(0);
  const privateKey = child.privateKey;
  if (!privateKey) {
    throw new Error("Missing private key for m/86'/0'/0'/0/0");
  }

  const tweaked = tweakKeyPathPrivateKey(privateKey);
  return {
    address: encodeTaprootAddress(tweaked.outputXOnly),
    outputKeyHex: bytesToHex(tweaked.outputXOnly),
    internalKeyHex: bytesToHex(tweaked.internalXOnly),
    tweakHex: bytesToHex(tweaked.tweak),
    derivationPath: "m/86'/0'/0'/0/0",
  };
}