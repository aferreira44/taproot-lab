import { secp256k1 } from "@noble/curves/secp256k1.js";
import { sha256 } from "@noble/hashes/sha2.js";

import { bytesToHex } from "./bytes";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

const CURVE_ORDER =
  0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;

export function taggedHash(tag: string, message: Uint8Array): Uint8Array {
  const tagBytes = new TextEncoder().encode(tag);
  const tagHash = sha256(tagBytes);
  const buf = new Uint8Array(tagHash.length * 2 + message.length);
  buf.set(tagHash, 0);
  buf.set(tagHash, tagHash.length);
  buf.set(message, tagHash.length * 2);
  return sha256(buf);
}

/** BIP-341 TapTweak for key-path-only outputs (empty script tree). */
export function tapTweakHash(
  internalXOnly: Uint8Array,
  merkleRoot?: Uint8Array,
): Uint8Array {
  if (internalXOnly.length !== 32) {
    throw new Error("Internal key must be 32-byte x-only");
  }
  if (merkleRoot && merkleRoot.length > 0) {
    const combined = new Uint8Array(64);
    combined.set(internalXOnly, 0);
    combined.set(merkleRoot, 32);
    return taggedHash("TapTweak", combined);
  }
  return taggedHash("TapTweak", internalXOnly);
}

function bytesToNumberBE(bytes: Uint8Array): bigint {
  let value = 0n;
  for (const byte of bytes) {
    value = (value << 8n) | BigInt(byte);
  }
  return value;
}

function numberToBytesBE(num: bigint, length: number): Uint8Array {
  let n = num;
  const out = new Uint8Array(length);
  for (let i = length - 1; i >= 0; i--) {
    out[i] = Number(n & 0xffn);
    n >>= 8n;
  }
  return out;
}

/** x-only key from a 33-byte compressed secp256k1 public key. */
export function xOnlyFromCompressedPublicKey(
  compressed: Uint8Array,
): Uint8Array {
  if (
    compressed.length !== 33 ||
    (compressed[0] !== 0x02 && compressed[0] !== 0x03)
  ) {
    throw new Error("Expected compressed secp256k1 public key");
  }
  return compressed.slice(1);
}

export type TaprootTweakResult = {
  internalXOnly: Uint8Array;
  tweak: Uint8Array;
  outputXOnly: Uint8Array;
};

function tweakFromInternalXOnly(
  internalXOnly: Uint8Array,
  merkleRoot?: Uint8Array,
): TaprootTweakResult {
  const tweak = tapTweakHash(internalXOnly, merkleRoot);
  const tweakScalar = bytesToNumberBE(tweak);
  if (tweakScalar >= CURVE_ORDER) {
    throw new Error("Tap tweak must be less than curve order");
  }
  const internalPoint = secp256k1.Point.fromHex(
    `02${bytesToHex(internalXOnly)}`,
  );
  const outputPoint = internalPoint.add(
    secp256k1.Point.BASE.multiply(tweakScalar),
  );
  const outputXOnly = numberToBytesBE(outputPoint.x, 32);

  return {
    internalXOnly,
    tweak,
    outputXOnly,
  };
}

/**
 * Key-path Taproot tweak from a compressed public key (BIP-341 / BIP-86).
 * Lifts the x-only key to even Y, then Q = P + t·G.
 */
export function tweakKeyPathPublicKey(
  compressedPublicKey: Uint8Array,
  merkleRoot?: Uint8Array,
): TaprootTweakResult {
  return tweakFromInternalXOnly(
    xOnlyFromCompressedPublicKey(compressedPublicKey),
    merkleRoot,
  );
}

export function tweakKeyPathPublicKeyWithTrace(
  compressedPublicKey: Uint8Array,
  merkleRoot?: Uint8Array,
): CryptoTraceResult<TaprootTweakResult> {
  const result = tweakKeyPathPublicKey(compressedPublicKey, merkleRoot);
  const yParity = compressedPublicKey[0] === 0x03 ? "odd" : "even";
  const trace: CryptoTraceRow[] = [
    {
      title: "Internal key (x-only)",
      description:
        "Drop the 0x02/0x03 prefix. BIP-340 treats the key as the even-Y lift of this x coordinate.",
      operation: "x-only",
      inputs: {
        compressedPubKey: bytesToHex(compressedPublicKey),
        yParity,
      },
      output: { internalKey: bytesToHex(result.internalXOnly) },
      learnMoreHref: "/reference#address-internal-key",
    },
    {
      title: "TapTweak tagged hash",
      description:
        "BIP-86 hashes only the internal key because the script tree is empty.",
      operation: "TapTweak",
      inputs: { internalKey: bytesToHex(result.internalXOnly) },
      output: { tweak: bytesToHex(result.tweak) },
      learnMoreHref: "/reference#address-tweak",
    },
    {
      title: "Output key Q = P + t·G",
      description:
        "Add the tweak point to the even-Y internal key and keep the x coordinate.",
      operation: "secp256k1 add",
      inputs: {
        internalKey: bytesToHex(result.internalXOnly),
        tweak: bytesToHex(result.tweak),
      },
      output: { outputKey: bytesToHex(result.outputXOnly) },
      learnMoreHref: "/reference#address-tweak",
    },
  ];
  return { result, trace };
}
