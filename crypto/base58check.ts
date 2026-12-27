import { sha256 } from "@noble/hashes/sha2.js";

const BASE58_ALPHABET =
  "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function sha256d(data: Uint8Array): Uint8Array {
  return sha256(sha256(data));
}

function base58Encode(bytes: Uint8Array): string {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++;

  const digits: number[] = [0];
  for (let i = zeros; i < bytes.length; i++) {
    let carry = bytes[i]!;
    for (let j = 0; j < digits.length; j++) {
      carry += digits[j]! << 8;
      digits[j] = carry % 58;
      carry = (carry / 58) | 0;
    }
    while (carry > 0) {
      digits.push(carry % 58);
      carry = (carry / 58) | 0;
    }
  }

  let out = "1".repeat(zeros);
  for (let i = digits.length - 1; i >= 0; i--) {
    out += BASE58_ALPHABET[digits[i]!]!;
  }
  return out;
}

export function base58CheckEncode(payload: Uint8Array): string {
  const checksum = sha256d(payload).subarray(0, 4);
  const body = new Uint8Array(payload.length + 4);
  body.set(payload);
  body.set(checksum, payload.length);
  return base58Encode(body);
}

function base58Decode(encoded: string): Uint8Array {
  let zeros = 0;
  while (zeros < encoded.length && encoded[zeros] === "1") zeros++;

  const bytes: number[] = [0];
  for (let i = zeros; i < encoded.length; i++) {
    const value = BASE58_ALPHABET.indexOf(encoded[i]!);
    if (value === -1) {
      throw new Error("Invalid Base58 character");
    }
    let carry = value;
    for (let j = 0; j < bytes.length; j++) {
      carry += bytes[j]! * 58;
      bytes[j] = carry & 0xff;
      carry >>= 8;
    }
    while (carry > 0) {
      bytes.push(carry & 0xff);
      carry >>= 8;
    }
  }

  const out = new Uint8Array(zeros + bytes.length);
  for (let i = 0; i < bytes.length; i++) {
    out[out.length - 1 - i] = bytes[i]!;
  }
  return out;
}

/** Decode a Base58Check string and verify the 4-byte checksum. */
export function base58CheckDecode(encoded: string): Uint8Array {
  const data = base58Decode(encoded);
  if (data.length < 4) {
    throw new Error("Invalid Base58Check payload");
  }
  const payload = data.subarray(0, data.length - 4);
  const checksum = data.subarray(data.length - 4);
  const expected = sha256d(payload).subarray(0, 4);
  for (let i = 0; i < 4; i++) {
    if (checksum[i] !== expected[i]) {
      throw new Error("Invalid Base58Check checksum");
    }
  }
  return payload;
}
