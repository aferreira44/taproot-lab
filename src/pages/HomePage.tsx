import { useCallback, useMemo, useState } from "react";

import { EntropyControls, type EntropySource } from "@/components/controls/EntropyControls";
import { PipelineCard } from "@/components/pipeline/PipelineCard";
import { PipelineConnector } from "@/components/pipeline/PipelineConnector";
import { entropyCodeSource, mnemonicCodeSource } from "@/crypto/code-sources";
import {
  DICE_MIN_ROLLS,
  entropyFromDiceRolls,
  sanitizeDiceRolls,
} from "@/crypto/dice-entropy";
import {
  entropyBitCount,
  entropyToHex,
  formatChecksumBits,
  generateRandomEntropy,
  type EntropyBitLength,
} from "@/crypto/entropy";
import { normalizeHexEntropyInput, parseHexEntropyInput } from "@/crypto/hex-entropy";
import {
  entropyToMnemonicPhrase,
  formatElevenBitGroups,
  mnemonicElevenBitGroups,
  mnemonicWordCount,
} from "@/crypto/mnemonic";
import { routes } from "@/routes";

function useEntropyPipeline(initialBits: EntropyBitLength = 128) {
  const [source, setSource] = useState<EntropySource>("random");
  const [bitLength, setBitLength] = useState<EntropyBitLength>(initialBits);
  const [randomEntropy, setRandomEntropy] = useState(() => generateRandomEntropy(initialBits));
  const [hexInput, setHexInput] = useState("");
  const [diceInput, setDiceInput] = useState("");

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
    const next = generateRandomEntropy(displayBitLength);
    setRandomEntropy(next);
    if (source === "hex") {
      setHexInput(entropyToHex(next));
    }
  }, [source, displayBitLength]);

  const changeSource = useCallback((next: EntropySource) => {
    setSource(next);
  }, []);

  const normalizedHex = useMemo(() => normalizeHexEntropyInput(hexInput), [hexInput]);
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
  };
}

function PipelineEmptyState() {
  return (
    <div
      aria-label="Taproot derivation pipeline"
      className="border-border bg-muted/30 text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center text-sm"
      data-testid="pipeline-empty"
    >
      <p className="font-medium">Pipeline waiting for entropy</p>
      <p className="text-xs">
        Fix hex input or add enough dice rolls to derive mnemonic and downstream cards.
      </p>
    </div>
  );
}

export function HomePage() {
  const {
    source,
    changeSource,
    bitLength,
    setLength,
    regenerate,
    entropy,
    hexInput,
    setHexInput,
    hexShowError,
    hexStatusLabel,
    diceInput,
    handleDiceInputChange,
    diceRollCount,
    diceMinRolls,
  } = useEntropyPipeline(128);

  const hex = entropy ? entropyToHex(entropy) : "";
  const bits = entropy ? entropyBitCount(entropy) : bitLength;
  const mnemonic = entropy ? entropyToMnemonicPhrase(entropy) : "";
  const words = entropy ? mnemonicWordCount(entropy) : bitLength === 128 ? 12 : 24;
  const checksumLabel = entropy ? formatChecksumBits(entropy) : "";
  const elevenBitLabel = entropy
    ? formatElevenBitGroups(mnemonicElevenBitGroups(entropy))
    : "";

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Taproot &amp; descriptors lab</h1>
        <p className="text-muted-foreground text-sm">
          How raw entropy becomes a Taproot address and watch-only descriptor.
        </p>
      </header>

      <EntropyControls
        source={source}
        onSourceChange={changeSource}
        bitLength={bitLength}
        onBitLengthChange={setLength}
        lengthControlDisabled={source === "hex"}
        hexInput={hexInput}
        onHexInputChange={setHexInput}
        hexShowError={hexShowError}
        hexStatusLabel={hexStatusLabel}
        diceInput={diceInput}
        onDiceInputChange={handleDiceInputChange}
        diceRollCount={diceRollCount}
        diceMinRolls={diceMinRolls}
        onRegenerate={regenerate}
      />

      {entropy ? (
        <div aria-label="Taproot derivation pipeline" className="flex flex-col gap-2">
          <PipelineCard
            cardId="entropy"
            title="1. Entropy"
            badge={`${bits} bits`}
            whyHref={routes.guideTaproot}
            primaryValues={[
              { label: "Hex", value: hex, copyValue: hex },
              { label: "Bit count", value: String(bits), copyValue: String(bits) },
            ]}
            stepsContent={
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs font-medium">
                  SHA-256 checksum bits (first ENT/32 bits)
                </span>
                <code className="font-mono text-xs tabular-nums">{checksumLabel}</code>
              </div>
            }
            codeSource={entropyCodeSource}
          />

          <PipelineConnector />

          <PipelineCard
            cardId="mnemonic"
            title="2. Mnemonic"
            badge={`${words} words`}
            whyHref={routes.guideTaproot}
            primaryValues={[
              { label: "Words", value: mnemonic, copyValue: mnemonic },
              { label: "Word count", value: String(words), copyValue: String(words) },
            ]}
            stepsContent={
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs font-medium">
                  11-bit BIP-39 wordlist indices
                </span>
                <code className="font-mono text-xs leading-relaxed">{elevenBitLabel}</code>
              </div>
            }
            codeSource={mnemonicCodeSource}
          />
        </div>
      ) : (
        <PipelineEmptyState />
      )}
    </div>
  );
}