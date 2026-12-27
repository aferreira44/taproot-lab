import { secp256k1 } from "@noble/curves/secp256k1.js";
import { hmac } from "@noble/hashes/hmac.js";
import { ripemd160 } from "@noble/hashes/legacy.js";
import { sha256, sha512 } from "@noble/hashes/sha2.js";

import { base58CheckDecode, base58CheckEncode } from "./base58check";
import { bytesToHex, hexToBytes } from "./bytes";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

const CURVE_ORDER =
  0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
const HARDENED = 0x80000000;

const XPUB_VERSION = 0x0488b21e;
const XPRV_VERSION = 0x0488ade4;

export type HDKeyMaterial = {
  privateKey: Uint8Array;
  chainCode: Uint8Array;
  depth: number;
  parentFingerprint: number;
  childIndex: number;
};

export type SerializedAccountKey = {
  masterFingerprint: string;
  accountXpub: string;
  accountXprv: string;
  derivationPath: "m/86'/0'/0'";
};

function bytesToNumberBE(bytes: Uint8Array): bigint {
  let value = 0n;
  for (const byte of bytes) {
    value = (value << 8n) | BigInt(byte);
  }
  return value;
}

function numberTo32BytesBE(value: bigint): Uint8Array {
  const out = new Uint8Array(32);
  let v = value;
  for (let i = 31; i >= 0; i--) {
    out[i] = Number(v & 0xffn);
    v >>= 8n;
  }
  return out;
}

function ser32(index: number): Uint8Array {
  const out = new Uint8Array(4);
  const view = new DataView(out.buffer);
  view.setUint32(0, index >>> 0, false);
  return out;
}

function hmacSha512(key: Uint8Array, data: Uint8Array): Uint8Array {
  return hmac(sha512, key, data);
}

function compressedPublicKey(privateKey: Uint8Array): Uint8Array {
  return secp256k1.getPublicKey(privateKey, true);
}

export function keyFingerprint(compressedPubKey: Uint8Array): number {
  const hash = ripemd160(sha256(compressedPubKey));
  return (
    ((hash[0]! << 24) | (hash[1]! << 16) | (hash[2]! << 8) | hash[3]!) >>> 0
  );
}

function parsePath(path: string): number[] {
  const trimmed = path.trim();
  const parts = trimmed.split("/").filter(Boolean);
  if (parts[0] !== "m") {
    throw new Error(`Invalid derivation path: ${path}`);
  }
  return parts.slice(1).map((segment) => {
    const hardened = segment.endsWith("'") || segment.endsWith("h");
    const raw = hardened ? segment.slice(0, -1) : segment;
    const index = Number.parseInt(raw, 10);
    if (!Number.isFinite(index) || index < 0 || index > HARDENED - 1) {
      throw new Error(`Invalid path segment: ${segment}`);
    }
    return hardened ? (index | HARDENED) >>> 0 : index;
  });
}

function pathSegmentLabel(index: number): string {
  if ((index & HARDENED) !== 0) {
    return `${index & ~HARDENED}'`;
  }
  return String(index);
}

export function masterKeyFromSeed(seed: Uint8Array): HDKeyMaterial {
  const hash = hmacSha512(new TextEncoder().encode("Bitcoin seed"), seed);
  const privateKey = hash.subarray(0, 32);
  const chainCode = hash.subarray(32);
  const il = bytesToNumberBE(privateKey);
  if (il === 0n || il >= CURVE_ORDER) {
    throw new Error("Invalid master key from seed");
  }
  return {
    privateKey,
    chainCode,
    depth: 0,
    parentFingerprint: 0,
    childIndex: 0,
  };
}

export function deriveChildPrivate(
  parent: HDKeyMaterial,
  index: number,
): HDKeyMaterial {
  const hardened = (index & HARDENED) !== 0;
  const parentPub = compressedPublicKey(parent.privateKey);

  let data: Uint8Array;
  if (hardened) {
    data = new Uint8Array(1 + 32 + 4);
    data[0] = 0;
    data.set(parent.privateKey, 1);
    data.set(ser32(index), 33);
  } else {
    data = new Uint8Array(37);
    data.set(parentPub, 0);
    data.set(ser32(index), 33);
  }

  const hash = hmacSha512(parent.chainCode, data);
  const childKeyNum =
    (bytesToNumberBE(hash.subarray(0, 32)) +
      bytesToNumberBE(parent.privateKey)) %
    CURVE_ORDER;
  if (childKeyNum === 0n) {
    throw new Error("Invalid child key");
  }

  return {
    privateKey: numberTo32BytesBE(childKeyNum),
    chainCode: hash.subarray(32),
    depth: parent.depth + 1,
    parentFingerprint: keyFingerprint(parentPub),
    childIndex: index,
  };
}

export function deriveChildPublic(
  parentPublicKey: Uint8Array,
  parentChainCode: Uint8Array,
  index: number,
): { publicKey: Uint8Array; chainCode: Uint8Array } {
  if ((index & HARDENED) !== 0) {
    throw new Error("Cannot derive hardened child from public parent");
  }
  const data = new Uint8Array(37);
  data.set(parentPublicKey, 0);
  data.set(ser32(index), 33);
  const hash = hmacSha512(parentChainCode, data);
  const tweak = bytesToNumberBE(hash.subarray(0, 32));
  if (tweak >= CURVE_ORDER) {
    throw new Error("Invalid public tweak");
  }
  const point = secp256k1.Point.fromHex(bytesToHex(parentPublicKey)).add(
    secp256k1.Point.BASE.multiply(tweak),
  );
  const compressed = point.toBytes(true);
  return { publicKey: compressed, chainCode: hash.subarray(32) };
}

function serializeExtendedKey(
  version: number,
  key: HDKeyMaterial,
  keyPayload: Uint8Array,
): string {
  const payload = new Uint8Array(78);
  const view = new DataView(payload.buffer);
  view.setUint32(0, version, false);
  payload[4] = key.depth;
  view.setUint32(5, key.parentFingerprint >>> 0, false);
  view.setUint32(9, key.childIndex >>> 0, false);
  payload.set(key.chainCode, 13);
  payload.set(keyPayload, 45);
  return base58CheckEncode(payload);
}

export function serializeXprv(key: HDKeyMaterial): string {
  const keyData = new Uint8Array(33);
  keyData[0] = 0;
  keyData.set(key.privateKey, 1);
  return serializeExtendedKey(XPRV_VERSION, key, keyData);
}

export function serializeXpub(key: HDKeyMaterial): string {
  const pub = compressedPublicKey(key.privateKey);
  const keyData = new Uint8Array(33);
  keyData.set(pub, 0);
  return serializeExtendedKey(XPUB_VERSION, key, keyData);
}

export type ExtendedPublicKey = {
  depth: number;
  parentFingerprint: number;
  childIndex: number;
  chainCode: Uint8Array;
  publicKey: Uint8Array;
};

/** Parse a mainnet xpub (Base58Check) into public key material. */
export function parseExtendedPublicKey(xpub: string): ExtendedPublicKey {
  const payload = base58CheckDecode(xpub);
  if (payload.length !== 78) {
    throw new Error("Extended public key must be 78 bytes");
  }
  const view = new DataView(
    payload.buffer,
    payload.byteOffset,
    payload.byteLength,
  );
  const version = view.getUint32(0, false);
  if (version !== XPUB_VERSION) {
    throw new Error("Expected a mainnet xpub");
  }
  const publicKey = payload.subarray(45, 78);
  if (publicKey[0] !== 0x02 && publicKey[0] !== 0x03) {
    throw new Error("xpub payload must contain a compressed public key");
  }
  return {
    depth: payload[4]!,
    parentFingerprint: view.getUint32(5, false),
    childIndex: view.getUint32(9, false),
    chainCode: payload.subarray(13, 45),
    publicKey,
  };
}

function truncateMiddle(value: string, head = 16, tail = 16): string {
  if (value.length <= head + tail + 1) return value;
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}

function deriveAlongPath(
  seed: Uint8Array,
  path: string,
  learnPrefix: string,
): CryptoTraceResult<SerializedAccountKey> {
  const indices = parsePath(path);
  const trace: CryptoTraceRow[] = [];

  const master = masterKeyFromSeed(seed);
  const masterPub = compressedPublicKey(master.privateKey);
  const masterFp = keyFingerprint(masterPub);

  trace.push({
    title: "From Card 3: seed",
    description: "Card 4 derives a master key from the 64-byte BIP-39 seed.",
    operation: "input",
    inputs: {},
    output: { seedHex: truncateMiddle(bytesToHex(seed), 24, 24) },
    learnMoreHref: "/reference#account-key",
  });
  trace.push({
    title: "HMAC-SHA512 master",
    description:
      'HMAC-SHA512 with key "Bitcoin seed" splits into private key and chain code.',
    operation: "HMAC-SHA512",
    inputs: { tag: "Bitcoin seed" },
    output: {
      privateKey: truncateMiddle(bytesToHex(master.privateKey)),
      chainCode: truncateMiddle(bytesToHex(master.chainCode)),
    },
    learnMoreHref: `${learnPrefix}#account-key-master`,
  });
  trace.push({
    title: "Master public key and fingerprint",
    description:
      "The fingerprint is the first four bytes of HASH160 of the compressed public key.",
    operation: "secp256k1 + HASH160",
    inputs: {},
    output: {
      masterFingerprint: masterFp.toString(16).padStart(8, "0"),
      masterPubKey: truncateMiddle(bytesToHex(masterPub)),
    },
    learnMoreHref: `${learnPrefix}#account-key-fingerprint`,
  });

  let current = master;
  let depthAlongPath = 0;
  for (const index of indices) {
    depthAlongPath += 1;
    const parentPub = compressedPublicKey(current.privateKey);
    current = deriveChildPrivate(current, index);
    const label = pathSegmentLabel(index);
    trace.push({
      title: `Hardened derive ${label}`,
      description: hardenedStepDescription(index, depthAlongPath),
      operation: "CKDpriv",
      inputs: {
        index: label,
        parentChainCode: truncateMiddle(bytesToHex(parentPub)),
      },
      output: {
        childPrivateKey: truncateMiddle(bytesToHex(current.privateKey)),
        childChainCode: truncateMiddle(bytesToHex(current.chainCode)),
      },
      learnMoreHref: `${learnPrefix}#account-key-path`,
    });
  }

  const accountXprv = serializeXprv(current);
  const accountXpub = serializeXpub(current);

  trace.push({
    title: "Serialized account xprv",
    description: "Base58Check extended private key (reveal in Steps).",
    operation: "Base58Check",
    inputs: { version: "xprv" },
    output: { accountXprv },
    learnMoreHref: `${learnPrefix}#account-key-xprv-xpub`,
    revealSensitive: true,
  });
  trace.push({
    title: "Serialized account xpub",
    description: "Base58Check extended public key shown on the Card.",
    operation: "Base58Check",
    inputs: { version: "xpub" },
    output: { accountXpub },
    learnMoreHref: `${learnPrefix}#account-key-xprv-xpub`,
  });

  return {
    result: {
      masterFingerprint: masterFp.toString(16).padStart(8, "0"),
      accountXpub,
      accountXprv,
      derivationPath: path as SerializedAccountKey["derivationPath"],
    },
    trace,
  };
}

function hardenedStepDescription(
  index: number,
  depthAlongPath: number,
): string {
  const label = pathSegmentLabel(index);
  if (label === "86'") {
    return "Purpose 86' selects BIP-86 Taproot key-path wallets.";
  }
  if (label === "0'" && depthAlongPath === 2) {
    return "Coin type 0' is Bitcoin mainnet; hardened so public derivation cannot cross accounts.";
  }
  if (label === "0'" && depthAlongPath === 3) {
    return "Account 0' is the first account; hardened for the same isolation.";
  }
  return `Hardened child at ${label} mixes the parent key with HMAC-SHA512.`;
}

export const BIP86_ACCOUNT_PATH = "m/86'/0'/0'" as const;

export function deriveBip86AccountKeyWithTrace(
  seed: Uint8Array,
): CryptoTraceResult<SerializedAccountKey> {
  return deriveAlongPath(seed, BIP86_ACCOUNT_PATH, "/reference");
}

export function derivePathXpub(seed: Uint8Array, path: string): string {
  const indices = parsePath(path);
  let current = masterKeyFromSeed(seed);
  for (const index of indices) {
    current = deriveChildPrivate(current, index);
  }
  return serializeXpub(current);
}

export function derivePathXprv(seed: Uint8Array, path: string): string {
  const indices = parsePath(path);
  let current = masterKeyFromSeed(seed);
  for (const index of indices) {
    current = deriveChildPrivate(current, index);
  }
  return serializeXprv(current);
}

export function derivePathWithPrivateKey(
  seed: Uint8Array,
  path: string,
): HDKeyMaterial {
  const indices = parsePath(path);
  let current = masterKeyFromSeed(seed);
  for (const index of indices) {
    current = deriveChildPrivate(current, index);
  }
  return current;
}

export { hexToBytes };
