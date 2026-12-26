import type { AccountKeyMaterial } from "@/crypto/account";

/** Allowed descriptor script characters (BIP-380 input charset). */
const INPUT_CHARSET =
  "0123456789()[],'/*abcdefgh@:$%{}IJKLMNOPQRSTUVWXYZ&+-.;<=>?!^_|~ijklmnopqrstuvwxyzABCDEFGH`#\"\\ ";

const CHECKSUM_CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

const GENERATOR = [
  0xf5dee51989, 0xa9fdca3312, 0x1bab10e32d, 0x3706b1677a, 0x644d626ffd,
] as const;

function descsumPolymod(symbols: readonly number[]): bigint {
  let chk = 1n;
  for (const value of symbols) {
    const top = chk >> 35n;
    chk = ((chk & 0x7ffffffffn) << 5n) ^ BigInt(value);
    for (let i = 0; i < 5; i++) {
      if ((top >> BigInt(i)) & 1n) {
        chk ^= BigInt(GENERATOR[i]!);
      }
    }
  }
  return chk;
}

function descsumExpand(descriptorScript: string): number[] | null {
  const groups: number[] = [];
  const symbols: number[] = [];

  for (const char of descriptorScript) {
    const index = INPUT_CHARSET.indexOf(char);
    if (index === -1) {
      return null;
    }
    symbols.push(index & 31);
    groups.push(index >> 5);
    if (groups.length === 3) {
      symbols.push(groups[0]! * 9 + groups[1]! * 3 + groups[2]!);
      groups.length = 0;
    }
  }

  if (groups.length === 1) {
    symbols.push(groups[0]!);
  } else if (groups.length === 2) {
    symbols.push(groups[0]! * 3 + groups[1]!);
  }

  return symbols;
}

/** Eight-character BIP-380 checksum for a descriptor script (no `#` suffix). */
export function descriptorChecksum(descriptorScript: string): string {
  const expanded = descsumExpand(descriptorScript);
  if (expanded === null) {
    throw new Error(
      "Descriptor contains characters outside the BIP-380 input charset",
    );
  }

  const checksum = descsumPolymod([...expanded, 0, 0, 0, 0, 0, 0, 0, 0]) ^ 1n;
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += CHECKSUM_CHARSET[Number((checksum >> BigInt(5 * (7 - i))) & 31n)];
  }
  return result;
}

/** Append the BIP-380 checksum to a descriptor script expression. */
export function appendDescriptorChecksum(descriptorScript: string): string {
  return `${descriptorScript}#${descriptorChecksum(descriptorScript)}`;
}

/** Return true when `descriptor` is `SCRIPT#CHECKSUM` with a valid checksum. */
export function descriptorChecksumValid(descriptor: string): boolean {
  if (descriptor.length < 10) {
    return false;
  }
  if (descriptor.at(-9) !== "#") {
    return false;
  }
  const checksumPart = descriptor.slice(-8);
  if (![...checksumPart].every((char) => CHECKSUM_CHARSET.includes(char))) {
    return false;
  }

  const script = descriptor.slice(0, -9);
  const expanded = descsumExpand(script);
  if (expanded === null) {
    return false;
  }

  const checksumSymbols = [...checksumPart].map((char) =>
    CHECKSUM_CHARSET.indexOf(char),
  );
  return descsumPolymod([...expanded, ...checksumSymbols]) === 1n;
}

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
