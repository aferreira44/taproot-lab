import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DICE_MIN_ROLLS } from "@/crypto/dice-entropy";
import { useEntropyPipeline } from "@/hooks/use-entropy-pipeline";

describe("useEntropyPipeline regenerate", () => {
  it("replaces dice rolls when source is dice", () => {
    const { result } = renderHook(() => useEntropyPipeline(128));

    act(() => {
      result.current.changeSource("dice");
      result.current.handleDiceInputChange("1".repeat(DICE_MIN_ROLLS[128]));
    });

    const before = result.current.diceInput;

    act(() => {
      result.current.regenerate();
    });

    expect(result.current.diceInput).toHaveLength(DICE_MIN_ROLLS[128]);
    expect(result.current.diceInput).toMatch(/^[1-6]+$/);
    expect(result.current.diceInput).not.toBe(before);
  });
});
