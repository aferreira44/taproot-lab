import { useCallback, useMemo, useState } from "react";

import { EntropyControls } from "@/components/controls/EntropyControls";
import { PipelineCard } from "@/components/pipeline/PipelineCard";
import { PipelineConnector } from "@/components/pipeline/PipelineConnector";
import { entropyCodeSource, mnemonicCodeSource } from "@/crypto/code-sources";
import {
  entropyBitCount,
  entropyToHex,
  formatChecksumBits,
  generateRandomEntropy,
  type EntropyBitLength,
} from "@/crypto/entropy";
import {
  entropyToMnemonicPhrase,
  formatElevenBitGroups,
  mnemonicElevenBitGroups,
  mnemonicWordCount,
} from "@/crypto/mnemonic";
import { routes } from "@/routes";

function useEntropyPipeline(initialBits: EntropyBitLength = 128) {
  const [bitLength, setBitLength] = useState<EntropyBitLength>(initialBits);
  const [entropy, setEntropy] = useState(() => generateRandomEntropy(initialBits));

  const regenerate = useCallback(() => {
    setEntropy(generateRandomEntropy(bitLength));
  }, [bitLength]);

  const setLength = useCallback((length: EntropyBitLength) => {
    setBitLength(length);
    setEntropy(generateRandomEntropy(length));
  }, []);

  return { bitLength, entropy, regenerate, setLength };
}

export function HomePage() {
  const { bitLength, entropy, regenerate, setLength } = useEntropyPipeline(128);

  const hex = useMemo(() => entropyToHex(entropy), [entropy]);
  const bits = useMemo(() => entropyBitCount(entropy), [entropy]);
  const mnemonic = useMemo(() => entropyToMnemonicPhrase(entropy), [entropy]);
  const words = useMemo(() => mnemonicWordCount(entropy), [entropy]);
  const checksumLabel = useMemo(() => formatChecksumBits(entropy), [entropy]);
  const elevenBitLabel = useMemo(
    () => formatElevenBitGroups(mnemonicElevenBitGroups(entropy)),
    [entropy],
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Taproot &amp; descriptors lab</h1>
        <p className="text-muted-foreground text-sm">
          How raw entropy becomes a Taproot address and watch-only descriptor.
        </p>
      </header>

      <EntropyControls
        bitLength={bitLength}
        onBitLengthChange={setLength}
        onRegenerate={regenerate}
      />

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
    </div>
  );
}