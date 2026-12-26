import { useCallback, useMemo, useState } from "react";

import type { EntropySource } from "@/components/controls/EntropyControls";
import {
  DICE_MIN_ROLLS,
  entropyFromDiceRolls,
  generateRandomDiceRolls,
  sanitizeDiceRolls,
} from "@/crypto/dice-entropy";
import {
  entropyToHex,
  generateRandomEntropy,
  type EntropyBitLength,
} from "@/crypto/entropy";
import {
  flipEntropyBit,
  formatBitFlipMessage,
  randomBitIndex,
} from "@/crypto/flip-bit";
import {
  normalizeHexEntropyInput,
  parseHexEntropyInput,
} from "@/crypto/hex-entropy";

export function useEntropyPipeline(initialBits: EntropyBitLength = 128) {
  const [source, setSource] = useState<EntropySource>("random");
  const [bitLength, setBitLength] = useState<EntropyBitLength>(initialBits);
  const [randomEntropy, setRandomEntropy] = useState(() =>
    generateRandomEntropy(initialBits),
  );
  const [hexInput, setHexInput] = useState("");
  const [diceInput, setDiceInput] = useState("");
  const [flipReport, setFlipReport] = useState<string | null>(null);

  const hexParsed = useMemo(() => parseHexEntropyInput(hexInput), [hexInput]);
  const diceRolls = useMemo(() => sanitizeDiceRolls(diceInput), [diceInput]);

  const displayBitLength = useMemo((): EntropyBitLength => {
    if (source === "hex" && hexParsed.ok) {
      return hexParsed.bitLength;
    }
    return bitLength;
  }, [source, hexParsed, bitLength]);

  const entropy = useMemo((): Uint8Array | null => {
    if (source === "random") {
      return randomEntropy;
    }
    if (source === "hex") {
      return hexParsed.ok ? hexParsed.entropy : null;
    }
    return entropyFromDiceRolls(diceRolls, bitLength);
  }, [source, randomEntropy, hexParsed, diceRolls, bitLength]);

  const setLength = useCallback(
    (length: EntropyBitLength) => {
      setBitLength(length);
      if (source === "random") {
        setRandomEntropy(generateRandomEntropy(length));
      }
    },
    [source],
  );

  const regenerate = useCallback(() => {
    if (source === "dice") {
      setDiceInput(generateRandomDiceRolls(bitLength));
      return;
    }
    const next = generateRandomEntropy(displayBitLength);
    setRandomEntropy(next);
    if (source === "hex") {
      setHexInput(entropyToHex(next));
    }
  }, [source, displayBitLength, bitLength]);

  const changeSource = useCallback(
    (next: EntropySource) => {
      setSource(next);
      if (next === "random") {
        setRandomEntropy(generateRandomEntropy(bitLength));
      }
    },
    [bitLength],
  );

  const normalizedHex = useMemo(
    () => normalizeHexEntropyInput(hexInput),
    [hexInput],
  );
  const hexShowError = source === "hex" && !hexParsed.ok;
  const hexStatusLabel = useMemo(() => {
    if (hexParsed.ok) {
      return `${hexParsed.bitLength} bits detected`;
    }
    return `${normalizedHex.length} chars`;
  }, [hexParsed, normalizedHex.length]);

  const handleDiceInputChange = useCallback((value: string) => {
    const cleaned = sanitizeDiceRolls(value);
    setDiceInput(cleaned !== value ? cleaned : value);
  }, []);

  const flipAtBit = useCallback(
    (bitIndex: number) => {
      if (!entropy) {
        return;
      }
      const flipped = flipEntropyBit(entropy, bitIndex);
      setSource("hex");
      setHexInput(entropyToHex(flipped.entropy));
      setFlipReport(formatBitFlipMessage(flipped.bitIndex));
    },
    [entropy],
  );

  const flipRandomBit = useCallback(() => {
    if (!entropy) {
      return;
    }
    flipAtBit(randomBitIndex(entropy));
  }, [entropy, flipAtBit]);

  return {
    source,
    changeSource,
    bitLength: displayBitLength,
    setLength,
    regenerate,
    entropy,
    hexInput,
    setHexInput,
    hexShowError,
    hexStatusLabel,
    diceInput,
    handleDiceInputChange,
    diceRollCount: diceRolls.length,
    diceMinRolls: DICE_MIN_ROLLS[bitLength],
    flipReport,
    flipAtBit,
    flipRandomBit,
  };
}