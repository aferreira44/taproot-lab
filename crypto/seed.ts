import { pbkdf2 } from "@noble/hashes/pbkdf2.js";
import { sha512 } from "@noble/hashes/sha2.js";

import { bytesToHex } from "./bytes";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

const MNEMONIC_SALT_PREFIX = "mnemonic";
const PBKDF2_ROUNDS = 2048;
const SEED_LENGTH = 64;

function nfkd(value: string): string {
  return value.normalize("NFKD");
}

function utf8Bytes(value: string): Uint8Array {
  return new TextEncoder().encode(value);
}

function truncateMiddle(value: string, head = 16, tail = 16): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

function buildSalt(passphrase: string): string {
  return MNEMONIC_SALT_PREFIX + nfkd(passphrase);
}

export function mnemonicToSeedWithTrace(
  mnemonic: string,
  passphrase: string,
): CryptoTraceResult<Uint8Array> {
  const normalizedMnemonic = nfkd(mnemonic.trim());
  const saltString = buildSalt(passphrase);
  const passwordBytes = utf8Bytes(normalizedMnemonic);
  const saltBytes = utf8Bytes(saltString);

  const seed = pbkdf2(sha512, passwordBytes, saltBytes, {
    c: PBKDF2_ROUNDS,
    dkLen: SEED_LENGTH,
  });

  const passphraseLabel = passphrase.length > 0 ? passphrase : "(empty)";

  const trace: CryptoTraceRow[] = [
    {
      title: "From Card 2: mnemonic",
      description:
        "The Seed Card takes the mnemonic words plus the optional passphrase.",
      operation: "input",
      inputs: {},
      output: {
        mnemonic: truncateMiddle(normalizedMnemonic, 32, 32),
        passphrase: truncateMiddle(passphraseLabel, 24, 24),
      },
      learnMoreHref: "/reference#seed-passphrase",
    },
    {
      title: "Password and salt (NFKD)",
      description:
        'BIP-39 normalizes the mnemonic to NFKD UTF-8 bytes as the PBKDF2 password. The salt is the ASCII prefix "mnemonic" plus the normalized passphrase.',
      operation: "NFKD + salt",
      inputs: {
        mnemonicNormalized: "yes",
        saltPrefix: MNEMONIC_SALT_PREFIX,
      },
      output: {
        salt: truncateMiddle(saltString, 20, 20),
      },
      learnMoreHref: "/reference#seed",
    },
    {
      title: "PBKDF2-HMAC-SHA512",
      description:
        "Stretch the password with HMAC-SHA512 for 2048 rounds to 64 bytes.",
      operation: "PBKDF2-HMAC-SHA512",
      inputs: {
        iterations: String(PBKDF2_ROUNDS),
        dkLen: `${SEED_LENGTH} bytes`,
      },
      output: { seedHex: bytesToHex(seed) },
      learnMoreHref: "/reference#seed",
    },
  ];

  return { result: seed, trace };
}
