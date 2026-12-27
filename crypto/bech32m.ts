import { bytesToHex } from "./bytes";
import type { CryptoTraceResult, CryptoTraceRow } from "./trace";

const CHARSET = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";

const GENERATOR = [
  0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3,
] as const;

/** BIP-350 checksum constant (bech32 uses 1). */
const BECH32M_CONST = 0x2bc830a3;

function polymod(values: readonly number[]): number {
  let chk = 1;
  for (const value of values) {
    const top = chk >>> 25;
    chk = ((chk & 0x1ffffff) << 5) ^ value;
    for (let i = 0; i < 5; i++) {
      if ((top >>> i) & 1) {
        chk ^= GENERATOR[i]!;
      }
    }
  }
  return chk;
}

function hrpExpand(hrp: string): number[] {
  const ret: number[] = [];
  for (const ch of hrp) {
    ret.push(ch.charCodeAt(0) >>> 5);
  }
  ret.push(0);
  for (const ch of hrp) {
    ret.push(ch.charCodeAt(0) & 31);
  }
  return ret;
}

/** Convert between bit groups (BIP-173). */
export function convertBits(
  data: Uint8Array,
  fromBits: number,
  toBits: number,
  pad: boolean,
): number[] | null {
  let acc = 0;
  let bits = 0;
  const ret: number[] = [];
  const maxv = (1 << toBits) - 1;

  for (const value of data) {
    if (value < 0 || value >> fromBits !== 0) {
      return null;
    }
    acc = (acc << fromBits) | value;
    bits += fromBits;
    while (bits >= toBits) {
      bits -= toBits;
      ret.push((acc >> bits) & maxv);
    }
  }

  if (pad) {
    if (bits > 0) {
      ret.push((acc << (toBits - bits)) & maxv);
    }
  } else if (bits >= fromBits || (acc << (toBits - bits)) & maxv) {
    return null;
  }

  return ret;
}

function createChecksum(hrp: string, data: readonly number[]): string {
  const values = hrpExpand(hrp).concat(data).concat([0, 0, 0, 0, 0, 0]);
  const mod = polymod(values) ^ BECH32M_CONST;
  const ret: string[] = [];
  for (let i = 0; i < 6; i++) {
    ret.push(CHARSET[(mod >>> (5 * (5 - i))) & 31]!);
  }
  return ret.join("");
}

/** Encode a segwit address (BIP-350 bech32m for version &gt; 0). */
export function encodeSegwitAddress(
  hrp: string,
  witnessVersion: number,
  program: Uint8Array,
): string {
  if (witnessVersion < 0 || witnessVersion > 16) {
    throw new RangeError("Invalid witness version");
  }
  if (witnessVersion === 0) {
    throw new RangeError(
      "Witness version 0 uses classic bech32, not bech32m (BIP-350)",
    );
  }
  if (program.length < 2 || program.length > 40) {
    throw new RangeError("Invalid witness program length");
  }

  const data = convertBits(program, 8, 5, true);
  if (!data) {
    throw new Error("Failed to convert witness program to 5-bit groups");
  }

  const combined = [witnessVersion].concat(data);
  const checksum = createChecksum(hrp, combined);
  const payload = combined.map((d) => CHARSET[d]!).join("");

  return `${hrp}1${payload}${checksum}`;
}

/** Encode mainnet P2TR (witness v1, 32-byte x-only pubkey). */
export function encodeTaprootAddress(outputXOnly: Uint8Array): string {
  if (outputXOnly.length !== 32) {
    throw new Error("Taproot output key must be 32 bytes");
  }
  return encodeSegwitAddress("bc", 1, outputXOnly);
}

export type TaprootAddressEncoding = {
  address: string;
  hrp: string;
  witnessVersion: number;
  fiveBitGroups: number[];
  checksum: string;
  scriptPubKeyHex: string;
};

/** P2TR scriptPubKey: OP_1 (0x51) PUSH32 (0x20) followed by the 32-byte output key. */
export function taprootScriptPubKey(outputXOnly: Uint8Array): Uint8Array {
  if (outputXOnly.length !== 32) {
    throw new Error("Taproot output key must be 32 bytes");
  }
  const script = new Uint8Array(34);
  script[0] = 0x51;
  script[1] = 0x20;
  script.set(outputXOnly, 2);
  return script;
}

// --- code tab: composing functions (collapsed in the app UI) ---

/** Encode a Taproot address and return the bech32m intermediates used by Card 5. */
export function encodeTaprootAddressWithTrace(
  outputXOnly: Uint8Array,
): CryptoTraceResult<TaprootAddressEncoding> {
  if (outputXOnly.length !== 32) {
    throw new Error("Taproot output key must be 32 bytes");
  }
  const hrp = "bc";
  const witnessVersion = 1;
  const fiveBitGroups = convertBits(outputXOnly, 8, 5, true);
  if (!fiveBitGroups) {
    throw new Error("Failed to convert witness program to 5-bit groups");
  }
  const combined = [witnessVersion].concat(fiveBitGroups);
  const checksum = createChecksum(hrp, combined);
  const address = encodeTaprootAddress(outputXOnly);
  const scriptPubKeyHex = bytesToHex(taprootScriptPubKey(outputXOnly));

  const result: TaprootAddressEncoding = {
    address,
    hrp,
    witnessVersion,
    fiveBitGroups,
    checksum,
    scriptPubKeyHex,
  };

  const trace: CryptoTraceRow[] = [
    {
      title: "scriptPubKey OP_1 <Q>",
      description:
        "A Taproot output locks coins to witness version 1 and the 32-byte output key.",
      operation: "scriptPubKey",
      inputs: { outputKey: bytesToHex(outputXOnly) },
      output: { scriptPubKey: scriptPubKeyHex },
      learnMoreHref: "/reference#address-bech32m",
    },
    {
      title: "bech32m encoding",
      description:
        "Mainnet hrp bc, witness version 1, 5-bit groups of Q, and a six-character bech32m checksum.",
      operation: "bech32m",
      inputs: {
        hrp,
        witnessVersion: String(witnessVersion),
        fiveBitGroups: fiveBitGroups.join(" "),
        checksum,
      },
      output: { address },
      learnMoreHref: "/reference#address-bech32m",
    },
  ];

  return { result, trace };
}
