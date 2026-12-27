import { useEffect, useRef, useState } from "react";

import type { PrimaryHighlights } from "@/components/pipeline/PipelineCard";
import {
  diffCharacterValues,
  diffWordValues,
  type DiffChunk,
} from "@/lib/value-diff";

export type CardValueModes = "char" | "words";

export type AvalancheCardConfig = {
  id: string;
  values: readonly [string, string];
  modes: readonly [CardValueModes, CardValueModes];
};

type UsePipelineAvalancheOptions = {
  cards: readonly AvalancheCardConfig[];
  passphrase: string;
  entropyFingerprint: string;
  mnemonicFingerprint: string;
};

export type AvalancheCardState = {
  highlights: PrimaryHighlights;
  skipped?: boolean;
};

function diffByMode(
  mode: CardValueModes,
  previous: string,
  next: string,
): DiffChunk[] | null {
  if (previous === next) {
    return null;
  }
  return mode === "words"
    ? diffWordValues(previous, next)
    : diffCharacterValues(previous, next);
}

export function usePipelineAvalanche({
  cards,
  passphrase,
  entropyFingerprint,
  mnemonicFingerprint,
}: UsePipelineAvalancheOptions) {
  const previousValuesRef = useRef<Map<
    string,
    readonly [string, string]
  > | null>(null);
  const previousPassphraseRef = useRef(passphrase);
  const previousEntropyRef = useRef(entropyFingerprint);
  const previousMnemonicRef = useRef(mnemonicFingerprint);
  const [cardStates, setCardStates] = useState<
    Record<string, AvalancheCardState>
  >({});
  const [announcement, setAnnouncement] = useState("");
  const [announcementRevision, setAnnouncementRevision] = useState(0);

  useEffect(() => {
    if (cards.length === 0) {
      return;
    }

    const current = new Map(
      cards.map((card) => [card.id, card.values] as const),
    );
    const previous = previousValuesRef.current;
    if (!previous) {
      previousValuesRef.current = current;
      previousPassphraseRef.current = passphrase;
      previousEntropyRef.current = entropyFingerprint;
      previousMnemonicRef.current = mnemonicFingerprint;
      return;
    }

    const entropyUnchanged = previousEntropyRef.current === entropyFingerprint;
    const mnemonicUnchanged =
      previousMnemonicRef.current === mnemonicFingerprint;
    const passphraseOnly =
      entropyUnchanged &&
      mnemonicUnchanged &&
      previousPassphraseRef.current !== passphrase;

    const nextStates: Record<string, AvalancheCardState> = {};
    let changedCards = 0;

    for (const card of cards) {
      const prevValues = previous.get(card.id);
      const nextValues = card.values;
      if (!prevValues) {
        continue;
      }

      const skipCard =
        passphraseOnly && (card.id === "entropy" || card.id === "mnemonic");

      if (skipCard) {
        nextStates[card.id] = {
          highlights: [null, null],
          skipped: true,
        };
        continue;
      }

      const highlights: PrimaryHighlights = [
        diffByMode(card.modes[0], prevValues[0], nextValues[0]),
        diffByMode(card.modes[1], prevValues[1], nextValues[1]),
      ];

      if (highlights[0] || highlights[1]) {
        changedCards += 1;
      }

      nextStates[card.id] = { highlights };
    }

    setCardStates(nextStates);
    let nextAnnouncement = "";
    if (passphraseOnly) {
      nextAnnouncement =
        "Passphrase updated. Cards 1 and 2 unchanged; seed and downstream cards updated.";
    } else if (changedCards > 0) {
      nextAnnouncement = `Pipeline updated. ${changedCards} card${changedCards === 1 ? "" : "s"} show highlighted changes.`;
    }
    if (nextAnnouncement) {
      setAnnouncement(nextAnnouncement);
      setAnnouncementRevision((n) => n + 1);
    }

    previousValuesRef.current = current;
    previousPassphraseRef.current = passphrase;
    previousEntropyRef.current = entropyFingerprint;
    previousMnemonicRef.current = mnemonicFingerprint;
  }, [cards, passphrase, entropyFingerprint, mnemonicFingerprint]);

  return { cardStates, announcement, announcementRevision };
}
