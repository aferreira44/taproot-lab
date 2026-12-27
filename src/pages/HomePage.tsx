import { useMemo } from "react";

import { DerivationPathReadonly } from "@/components/controls/DerivationPathReadonly";
import { EntropyControls } from "@/components/controls/EntropyControls";
import { PassphraseControl } from "@/components/controls/PassphraseControl";
import { addressBuildLinks } from "@/components/pipeline/AddressSteps";
import {
  accountBuildLinks,
  descriptorBuildLinks,
} from "@/components/pipeline/DescriptorSteps";
import { PipelineCard } from "@/components/pipeline/PipelineCard";
import { TraceSteps } from "@/components/pipeline/TraceSteps";
import { PipelineConnector } from "@/components/pipeline/PipelineConnector";
import { deriveAccountKeyFromSeedWithTrace } from "@/crypto/account";
import { deriveTaprootReceiveAddressWithTrace } from "@/crypto/taproot-address";
import {
  accountCodeSource,
  descriptorChecksumCodeSource,
  taprootAddressCodeSource,
  entropyCodeSource,
  mnemonicCodeSource,
  seedCodeSource,
} from "@/crypto/code-sources";
import { bip86TaprootReceiveDescriptorWithTrace } from "@/crypto/descriptor-checksum";
import {
  mnemonicToSeedWithTrace,
  seedToHex,
  seedUsesPassphrase,
} from "@/crypto/seed";
import { entropyBitCount, entropyToHex } from "@/crypto/entropy";
import {
  entropyToMnemonicPhrase,
  entropyToMnemonicWithTrace,
  mnemonicWordCount,
} from "@/crypto/mnemonic";
import { entropyDisplayWithTrace } from "crypto/entropy-trace";
import {
  usePipelineAvalanche,
  type AvalancheCardConfig,
} from "@/hooks/use-pipeline-avalanche";
import { useLabSession } from "@/contexts/lab-session";
import { routes } from "@/routes";

function entropySourceLabel(source: "random" | "hex" | "dice"): string {
  if (source === "random") return "Random";
  if (source === "dice") return "Dice";
  return "Hex";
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
  const {
    passphrase,
    setPassphrase,
    source,
    changeSource,
    bitLength,
    setLength,
    regenerate,
    entropy,
    hexInput,
    setHexInput,
    hexShowError,
    hexErrorMessage,
    hexStatusLabel,
    diceInput,
    handleDiceInputChange,
    diceRollCount,
    diceMinRolls,
    flipReport,
    flipAtBit,
    flipRandomBit,
  } = useLabSession();

  const hex = entropy ? entropyToHex(entropy) : "";
  const bits = entropy ? entropyBitCount(entropy) : bitLength;
  const mnemonic = entropy ? entropyToMnemonicPhrase(entropy) : "";
  const words = entropy
    ? mnemonicWordCount(entropy)
    : bitLength === 128
      ? 12
      : 24;
  const entropyTrace = useMemo(
    () => (entropy ? entropyDisplayWithTrace(entropy) : null),
    [entropy],
  );
  const mnemonicTrace = useMemo(
    () => (entropy ? entropyToMnemonicWithTrace(entropy) : null),
    [entropy],
  );

  const seedTrace = useMemo(() => {
    if (!entropy || !mnemonic) return null;
    return mnemonicToSeedWithTrace(mnemonic, passphrase);
  }, [entropy, mnemonic, passphrase]);

  const seed = seedTrace?.result ?? null;

  const seedHex = seed ? seedToHex(seed) : "";
  const passphraseActive = seedUsesPassphrase(passphrase);

  const accountTrace = useMemo(() => {
    if (!seed) return null;
    return deriveAccountKeyFromSeedWithTrace(seed);
  }, [seed]);

  const account = accountTrace?.result ?? null;

  const addressTrace = useMemo(() => {
    if (!account) return null;
    return deriveTaprootReceiveAddressWithTrace(account.accountXpub);
  }, [account]);

  const receiveAddress = addressTrace?.result ?? null;

  const descriptorTrace = useMemo(() => {
    if (!account) return null;
    return bip86TaprootReceiveDescriptorWithTrace(account);
  }, [account]);

  const descriptor = descriptorTrace?.result ?? null;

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

  const { cardStates, announcement, announcementRevision } =
    usePipelineAvalanche({
      cards: avalancheCards,
      passphrase,
      entropyFingerprint: hex,
      mnemonicFingerprint: mnemonic,
    });

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">
          Taproot &amp; descriptors lab
        </h1>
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
        hexErrorMessage={hexErrorMessage}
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

      <p
        key={announcementRevision}
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      >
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
            whyHref={`${routes.reference}#entropy`}
            primaryValues={[
              { label: "Hex", value: hex, copyValue: hex },
              {
                label: "Bit count",
                value: String(bits),
                copyValue: String(bits),
              },
            ]}
            stepsContent={
              entropyTrace ? (
                <TraceSteps
                  rows={entropyTrace.trace}
                  diagramId="entropy-steps"
                  diagramTitle="Entropy"
                  diagramContext={{
                    entropySourceLabel: entropySourceLabel(source),
                  }}
                />
              ) : null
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
            whyHref={`${routes.reference}#mnemonic`}
            primaryValues={[
              { label: "Words", value: mnemonic, copyValue: mnemonic },
              {
                label: "Word count",
                value: String(words),
                copyValue: String(words),
              },
            ]}
            stepsContent={
              mnemonicTrace ? (
                <TraceSteps
                  rows={mnemonicTrace.trace}
                  diagramId="mnemonic-steps"
                  diagramTitle="Mnemonic"
                />
              ) : null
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
            whyHref={`${routes.reference}#seed`}
            primaryValues={[
              { label: "Seed (hex)", value: seedHex, copyValue: seedHex },
              {
                label: "Passphrase",
                value: passphraseActive ? "enabled" : "none",
                copyValue: passphraseActive ? "enabled" : "none",
              },
            ]}
            stepsContent={
              seedTrace ? (
                <TraceSteps
                  rows={seedTrace.trace}
                  diagramId="seed-steps"
                  diagramTitle="Seed"
                />
              ) : null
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
                whyHref={`${routes.reference}#account-key`}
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
                stepsContent={
                  accountTrace ? (
                    <TraceSteps
                      rows={accountTrace.trace}
                      diagramId="account-key-steps"
                      diagramTitle="Account key"
                    />
                  ) : null
                }
                codeSource={accountCodeSource}
                valueHighlights={cardStates["account-key"]?.highlights}
                skipped={cardStates["account-key"]?.skipped}
                buildLinks={accountBuildLinks}
              />

              {receiveAddress ? (
                <>
                  <PipelineConnector />

                  <PipelineCard
                    cardId="address"
                    title="5. Address"
                    badge="Bech32m · P2TR"
                    whyHref={`${routes.reference}#address`}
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
                    stepsContent={
                      addressTrace ? (
                        <TraceSteps
                          rows={addressTrace.trace}
                          diagramId="address-steps"
                          diagramTitle="Address"
                        />
                      ) : null
                    }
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
                        whyHref={`${routes.reference}#descriptor`}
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
                          descriptorTrace ? (
                            <TraceSteps
                              rows={descriptorTrace.trace}
                              diagramId="descriptor-steps"
                              diagramTitle="Descriptor"
                            />
                          ) : null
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
