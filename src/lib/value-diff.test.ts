import { describe, expect, it } from "vitest";

import { diffCharacterValues, diffWordValues } from "@/lib/value-diff";

describe("diffCharacterValues", () => {
  it("marks a single character change", () => {
    const chunks = diffCharacterValues(
      "00000000000000000000000000000000",
      "00000000000000000000000000000001",
    );
    expect(chunks.some((c) => c.changed && c.text.includes("1"))).toBe(true);
    expect(chunks.map((c) => c.text).join("")).toContain("1");
  });
});

describe("diffWordValues", () => {
  it("marks changed words only", () => {
    const chunks = diffWordValues(
      "legal winner thank year wave sausage worth useful legal winner thank yellow",
      "legal winner thank year wave sausage worth useful legal winner thank yarn",
    );
    expect(chunks.filter((c) => c.changed).length).toBe(1);
  });

  it("marks the full phrase when word count changes", () => {
    const chunks = diffWordValues(
      "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about",
      "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about extra",
    );
    expect(chunks).toEqual([
      {
        text: "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about extra",
        changed: true,
      },
    ]);
  });
});
