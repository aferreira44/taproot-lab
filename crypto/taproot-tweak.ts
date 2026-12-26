import { secp256k1 } from "@noble/curves/secp256k1.js";
import { sha256 } from "@noble/hashes/sha2.js";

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
export function tapTweakHash(internalXOnly: Uint8Array, merkleRoot?: Uint8Array): Uint8Array {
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

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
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

function negatePrivateKey(priv: Uint8Array): Uint8Array {
  const n = bytesToNumberBE(priv);
  return numberToBytesBE(CURVE_ORDER - n, 32);
}

/** BIP-340 x-only internal key from secp256k1 secret key (even Y). */
export function internalKeyFromPrivateKey(privateKey: Uint8Array): {
  privateKey: Uint8Array;
  xOnly: Uint8Array;
} {
  let priv = privateKey;
  let pub = secp256k1.getPublicKey(priv, true);
  if (pub[0] === 0x03) {
    priv = negatePrivateKey(priv);
    pub = secp256k1.getPublicKey(priv, true);
  }
  return { privateKey: priv, xOnly: pub.slice(1) };
}

export type TaprootTweakResult = {
  internalXOnly: Uint8Array;
  tweak: Uint8Array;
  outputXOnly: Uint8Array;
};

/** Key-path Taproot tweak (BIP-341 / BIP-86 empty script tree). */
export function tweakKeyPathPrivateKey(
  privateKey: Uint8Array,
  merkleRoot?: Uint8Array,
): TaprootTweakResult {
  const { xOnly: internalXOnly } = internalKeyFromPrivateKey(privateKey);
  const tweak = tapTweakHash(internalXOnly, merkleRoot);
  const tweakScalar = bytesToNumberBE(tweak);
  if (tweakScalar >= CURVE_ORDER) {
    throw new Error("Tap tweak must be less than curve order");
  }
  const internalPoint = secp256k1.Point.fromHex(
    `02${bytesToHex(internalXOnly)}`,
  );
  const outputPoint = internalPoint.add(secp256k1.Point.BASE.multiply(tweakScalar));
  const outputXOnly = numberToBytesBE(outputPoint.x, 32);

  return {
    internalXOnly,
    tweak,
    outputXOnly,
  };
}