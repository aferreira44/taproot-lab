import { mnemonicToSeedWithTrace } from "crypto/seed";

export { mnemonicToSeedWithTrace } from "crypto/seed";

export function mnemonicToSeedBytes(
  mnemonic: string,
  passphrase: string,
): Uint8Array {
  return mnemonicToSeedWithTrace(mnemonic, passphrase).result;
}

export function seedToHex(seed: Uint8Array): string {
  return Array.from(seed, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

export function seedUsesPassphrase(passphrase: string): boolean {
  return passphrase.length > 0;
}
