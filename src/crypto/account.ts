import {
  deriveBip86AccountKeyWithTrace,
  type SerializedAccountKey,
} from "crypto/bip32";

export {
  BIP86_ACCOUNT_PATH as ACCOUNT_DERIVATION_PATH,
  deriveBip86AccountKeyWithTrace,
} from "crypto/bip32";

/** Fixed receive address index shown read-only in Controls. */
export const RECEIVE_ADDRESS_PATH = "m/86'/0'/0'/0/0" as const;

export type AccountKeyMaterial = SerializedAccountKey;

export function formatMasterFingerprint(fingerprint: number): string {
  return fingerprint.toString(16).padStart(8, "0");
}

export function deriveAccountKeyFromSeed(seed: Uint8Array): AccountKeyMaterial {
  return deriveBip86AccountKeyWithTrace(seed).result;
}

export function deriveAccountKeyFromSeedWithTrace(seed: Uint8Array) {
  return deriveBip86AccountKeyWithTrace(seed);
}
