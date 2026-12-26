import { HDKey } from "@scure/bip32";

/** BIP-86 account level for this lab (mainnet, account 0). */
export const ACCOUNT_DERIVATION_PATH = "m/86'/0'/0'" as const;

/** Fixed receive address index shown read-only in Controls. */
export const RECEIVE_ADDRESS_PATH = "m/86'/0'/0'/0/0" as const;

export type AccountKeyMaterial = {
  masterFingerprint: string;
  accountXpub: string;
  accountXprv: string;
  derivationPath: typeof ACCOUNT_DERIVATION_PATH;
};

export function formatMasterFingerprint(fingerprint: number): string {
  return fingerprint.toString(16).padStart(8, "0");
}

export function deriveAccountKeyFromSeed(seed: Uint8Array): AccountKeyMaterial {
  const master = HDKey.fromMasterSeed(seed);
  const account = master.derive(ACCOUNT_DERIVATION_PATH);
  const xprv = account.privateExtendedKey;
  if (!xprv) {
    throw new Error("Account derivation did not produce a private extended key");
  }
  return {
    masterFingerprint: formatMasterFingerprint(master.fingerprint),
    accountXpub: account.publicExtendedKey,
    accountXprv: xprv,
    derivationPath: ACCOUNT_DERIVATION_PATH,
  };
}