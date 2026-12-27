import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  usePipelineAvalanche,
  type AvalancheCardConfig,
} from "@/hooks/use-pipeline-avalanche";

describe("usePipelineAvalanche", () => {
  it("keeps the prior snapshot when cards empty (invalid hex)", () => {
    const cardsA: AvalancheCardConfig[] = [
      {
        id: "entropy",
        values: ["aaaa", "128"],
        modes: ["char", "char"],
      },
    ];
    const cardsB: AvalancheCardConfig[] = [
      {
        id: "entropy",
        values: ["bbbb", "128"],
        modes: ["char", "char"],
      },
    ];

    const { result, rerender } = renderHook(
      ({ cards }: { cards: AvalancheCardConfig[] }) =>
        usePipelineAvalanche({
          cards,
          passphrase: "",
          entropyFingerprint: cards[0]?.values[0] ?? "",
          mnemonicFingerprint: "",
        }),
      { initialProps: { cards: cardsA } },
    );

    rerender({ cards: cardsB });
    expect(result.current.cardStates.entropy?.highlights[0]).not.toBeNull();

    rerender({ cards: [] });

    const cardsC: AvalancheCardConfig[] = [
      {
        id: "entropy",
        values: ["cccc", "128"],
        modes: ["char", "char"],
      },
    ];
    rerender({ cards: cardsC });
    expect(result.current.cardStates.entropy?.highlights[0]).not.toBeNull();
  });

  it("bumps announcementRevision when the same pipeline message fires again", () => {
    const cardsA: AvalancheCardConfig[] = [
      {
        id: "entropy",
        values: ["aaaa", "128"],
        modes: ["char", "char"],
      },
    ];
    const cardsB: AvalancheCardConfig[] = [
      {
        id: "entropy",
        values: ["bbbb", "128"],
        modes: ["char", "char"],
      },
    ];

    const { result, rerender } = renderHook(
      ({ cards }: { cards: AvalancheCardConfig[] }) =>
        usePipelineAvalanche({
          cards,
          passphrase: "",
          entropyFingerprint: cards[0]?.values[0] ?? "",
          mnemonicFingerprint: "",
        }),
      { initialProps: { cards: cardsA } },
    );

    rerender({ cards: cardsB });
    const revisionAfterFirst = result.current.announcementRevision;
    expect(revisionAfterFirst).toBeGreaterThan(0);

    rerender({ cards: cardsA });
    rerender({ cards: cardsB });
    expect(result.current.announcementRevision).toBeGreaterThan(
      revisionAfterFirst,
    );
  });
});
