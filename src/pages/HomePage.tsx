import { useCallback, useMemo, useState } from "react";

import { DerivationPathReadonly } from "@/components/controls/DerivationPathReadonly";
import {
  EntropyControls,
  type EntropySource,
} from "@/components/controls/EntropyControls";
import { PassphraseControl } from "@/components/controls/PassphraseControl";
import { AccountKeySteps } from "@/components/pipeline/AccountKeySteps";
import {
  AddressSteps,
  addressBuildLinks,
} from "@/components/pipeline/AddressSteps";
import {
  DescriptorSteps,
  descriptorBuildLinks,
} from "@/components/pipeline/DescriptorSteps";
import { PipelineCard } from "@/components/pipeline/PipelineCard";
import { PipelineConnector } from "@/components/pipeline/PipelineConnector";
import { deriveAccountKeyFromSeed } from "@/crypto/account";
import { deriveTaprootReceiveAddress } from "@/crypto/taproot-address";
import {
  accountCodeSource,
  descriptorChecksumCodeSource,
  taprootAddressCodeSource,
  entropyCodeSource,
  mnemonicCodeSource,
  seedCodeSource,
} from "@/crypto/code-sources";
import { bip86TaprootReceiveDescriptor } from "@/crypto/descriptor-checksum";
import {
  mnemonicToSeedBytes,
  seedToHex,
  seedUsesPassphrase,
} from "@/crypto/seed";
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
import {
  flipEntropyBit,
  formatBitFlipMessage,
  randomBitIndex,
} from "@/crypto/flip-bit";
import {
  normalizeHexEntropyInput,
  parseHexEntropyInput,
} from "@/crypto/hex-entropy";
import {
  entropyToMnemonicPhrase,
  formatElevenBitGroups,
  mnemonicElevenBitGroups,
  mnemonicWordCount,
} from "@/crypto/mnemonic";
import {
  usePipelineAvalanche,
  type AvalancheCardConfig,
} from "@/hooks/use-pipeline-avalanche";
import { routes } from "@/routes";

function useEntropyPipeline(initialBits: EntropyBitLength = 128) {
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
    const next = generateRandomEntropy(displayBitLength);
    setRandomEntropy(next);
    if (source === "hex") {
      setHexInput(entropyToHex(next));
    }
  }, [source, displayBitLength]);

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

function PipelineEmptyState() {
  return (
    <div
      aria-label="Taproot derivation pipeline"
      className="border-border bg-muted/30 text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-16 text-center text-sm"
      data-testid="pipeline-empty"
    >
      <p className="font-medium">Pipeline waiting for entropy</p>
      <p className="text-xs">
        Fix hex input or add enough dice rolls to derive mnemonic and downstream
        cards.
      </p>
    </div>
  );
}

export function HomePage() {
  const [passphrase, setPassphrase] = useState("");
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
    flipReport,
    flipAtBit,
    flipRandomBit,
  } = useEntropyPipeline(128);

  const hex = entropy ? entropyToHex(entropy) : "";
  const bits = entropy ? entropyBitCount(entropy) : bitLength;
  const mnemonic = entropy ? entropyToMnemonicPhrase(entropy) : "";
  const words = entropy
    ? mnemonicWordCount(entropy)
    : bitLength === 128
      ? 12
      : 24;
  const checksumLabel = entropy ? formatChecksumBits(entropy) : "";
  const elevenBitLabel = entropy
    ? formatElevenBitGroups(mnemonicElevenBitGroups(entropy))
    : "";

  const seed = useMemo(() => {
    if (!entropy || !mnemonic) return null;
    return mnemonicToSeedBytes(mnemonic, passphrase);
  }, [entropy, mnemonic, passphrase]);

  const seedHex = seed ? seedToHex(seed) : "";
  const passphraseActive = seedUsesPassphrase(passphrase);

  const account = useMemo(() => {
    if (!seed) return null;
    return deriveAccountKeyFromSeed(seed);
  }, [seed]);

  const receiveAddress = useMemo(() => {
    if (!account) return null;
    return deriveTaprootReceiveAddress(account.accountXprv);
  }, [account]);

  const descriptor = useMemo(() => {
    if (!account) return null;
    return bip86TaprootReceiveDescriptor(account);
  }, [account]);

  const avalancheCards = useMemo((): AvalancheCardConfig[] => {
    if (!entropy) {
      return [];
    }
    const cards: AvalancheCardConfig[] = [
      {
        id: "entropy",
        values: [hex, String(bits)],
        modes: ["char", "char"],
      },
      {
        id: "mnemonic",
        values: [mnemonic, String(words)],
        modes: ["words", "char"],
      },
      {
        id: "seed",
        values: [seedHex, passphraseActive ? "enabled" : "none"],
        modes: ["char", "char"],
      },
    ];
    if (account) {
      cards.push({
        id: "account-key",
        values: [account.accountXpub, account.masterFingerprint],
        modes: ["char", "char"],
      });
    }
    if (receiveAddress) {
      cards.push({
        id: "address",
        values: [receiveAddress.address, receiveAddress.outputKeyHex],
        modes: ["char", "char"],
      });
    }
    if (descriptor) {
      cards.push({
        id: "descriptor",
        values: [descriptor.full, descriptor.checksum],
        modes: ["char", "char"],
      });
    }
    return cards;
  }, [
    entropy,
    hex,
    bits,
    mnemonic,
    words,
    seedHex,
    passphraseActive,
    account,
    receiveAddress,
    descriptor,
  ]);

  const { cardStates, announcement } = usePipelineAvalanche({
    cards: avalancheCards,
    passphrase,
    entropyFingerprint: hex,
    mnemonicFingerprint: mnemonic,
  });

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Taproot &amp; descriptors lab
        </h1>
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
        pipelineEntropy={entropy}
        flipReport={flipReport}
        onFlipBit={flipAtBit}
        onFlipRandomBit={flipRandomBit}
      />

      <PassphraseControl value={passphrase} onChange={setPassphrase} />
      <DerivationPathReadonly />

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      {entropy ? (
        <div
          aria-label="Taproot derivation pipeline"
          className="flex flex-col gap-2"
        >
          <PipelineCard
            cardId="entropy"
            title="1. Entropy"
            badge={`${bits} bits`}
            whyHref={routes.guideTaproot}
            primaryValues={[
              { label: "Hex", value: hex, copyValue: hex },
              {
                label: "Bit count",
                value: String(bits),
                copyValue: String(bits),
              },
            ]}
            stepsContent={
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs font-medium">
                  SHA-256 checksum bits (first ENT/32 bits)
                </span>
                <code className="font-mono text-xs tabular-nums">
                  {checksumLabel}
                </code>
              </div>
            }
            codeSource={entropyCodeSource}
            valueHighlights={cardStates.entropy?.highlights}
            skipped={cardStates.entropy?.skipped}
          />

          <PipelineConnector />

          <PipelineCard
            cardId="mnemonic"
            title="2. Mnemonic"
            badge={`${words} words`}
            whyHref={routes.guideTaproot}
            primaryValues={[
              { label: "Words", value: mnemonic, copyValue: mnemonic },
              {
                label: "Word count",
                value: String(words),
                copyValue: String(words),
              },
            ]}
            stepsContent={
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground text-xs font-medium">
                  11-bit BIP-39 wordlist indices
                </span>
                <code className="font-mono text-xs leading-relaxed">
                  {elevenBitLabel}
                </code>
              </div>
            }
            codeSource={mnemonicCodeSource}
            valueHighlights={cardStates.mnemonic?.highlights}
            skipped={cardStates.mnemonic?.skipped}
          />

          <PipelineConnector />

          <PipelineCard
            cardId="seed"
            title="3. Seed"
            badge={passphraseActive ? "passphrase" : "no passphrase"}
            whyHref={routes.guideTaproot}
            primaryValues={[
              { label: "Seed (hex)", value: seedHex, copyValue: seedHex },
              {
                label: "Passphrase",
                value: passphraseActive ? "enabled" : "none",
                copyValue: passphraseActive ? "enabled" : "none",
              },
            ]}
            stepsContent={
              <div className="flex flex-col gap-2 text-xs">
                <p>
                  <span className="text-muted-foreground font-medium">
                    PBKDF2-HMAC-SHA512
                  </span>{" "}
                  with salt{" "}
                  <code className="font-mono">
                    &quot;mnemonic&quot; concatenated with the passphrase
                  </code>{" "}
                  (UTF-8 NFKD), 2048 rounds.
                </p>
                <p>
                  <span className="text-muted-foreground font-medium">
                    Mnemonic:
                  </span>{" "}
                  <span className="font-mono">{mnemonic}</span>
                </p>
                <p>
                  <span className="text-muted-foreground font-medium">
                    Passphrase:
                  </span>{" "}
                  {passphraseActive ? (
                    <span className="font-mono">{passphrase}</span>
                  ) : (
                    <span className="text-muted-foreground">(empty)</span>
                  )}
                </p>
              </div>
            }
            codeSource={seedCodeSource}
            valueHighlights={cardStates.seed?.highlights}
            skipped={cardStates.seed?.skipped}
          />

          <PipelineConnector />

          {account ? (
            <>
              <PipelineCard
                cardId="account-key"
                title="4. Account key"
                badge="BIP-86"
                whyHref={routes.guideDescriptors}
                primaryValues={[
                  {
                    label: "Account xpub",
                    value: account.accountXpub,
                    copyValue: account.accountXpub,
                  },
                  {
                    label: "Master fingerprint",
                    value: account.masterFingerprint,
                    copyValue: account.masterFingerprint,
                  },
                ]}
                stepsContent={<AccountKeySteps account={account} />}
                codeSource={accountCodeSource}
                valueHighlights={cardStates["account-key"]?.highlights}
                skipped={cardStates["account-key"]?.skipped}
              />

              {receiveAddress ? (
                <>
                  <PipelineConnector />

                  <PipelineCard
                    cardId="address"
                    title="5. Address"
                    badge="Bech32m · P2TR"
                    whyHref={routes.guideTaproot}
                    primaryValues={[
                      {
                        label: "Taproot address",
                        value: receiveAddress.address,
                        copyValue: receiveAddress.address,
                      },
                      {
                        label: "Output key",
                        value: receiveAddress.outputKeyHex,
                        copyValue: receiveAddress.outputKeyHex,
                      },
                    ]}
                    stepsContent={<AddressSteps address={receiveAddress} />}
                    codeSource={taprootAddressCodeSource}
                    valueHighlights={cardStates.address?.highlights}
                    skipped={cardStates.address?.skipped}
                    buildLinks={addressBuildLinks}
                  />

                  {descriptor ? (
                    <>
                      <PipelineConnector />

                      <PipelineCard
                        cardId="descriptor"
                        title="6. Descriptor"
                        badge="BIP-380 · Watch-only"
                        whyHref={routes.guideDescriptors}
                        primaryValues={[
                          {
                            label: "Descriptor",
                            value: descriptor.full,
                            copyValue: descriptor.full,
                          },
                          {
                            label: "Checksum",
                            value: descriptor.checksum,
                            copyValue: descriptor.checksum,
                          },
                        ]}
                        stepsContent={
                          <DescriptorSteps
                            descriptor={descriptor}
                            masterFingerprint={account.masterFingerprint}
                          />
                        }
                        codeSource={descriptorChecksumCodeSource}
                        valueHighlights={cardStates.descriptor?.highlights}
                        skipped={cardStates.descriptor?.skipped}
                        buildLinks={descriptorBuildLinks}
                      />
                    </>
                  ) : null}
                </>
              ) : null}
            </>
          ) : null}
        </div>
      ) : (
        <PipelineEmptyState />
      )}
    </div>
  );
}
