import { describe, expect, it } from "vitest";

import { entropyToMnemonicWithTrace } from "crypto/bip39";
import { hexToBytes } from "crypto/bytes";
import type { CryptoTraceRow } from "crypto/trace";

import { traceRowsToFlowDiagram } from "./trace-to-flow-diagram";

describe("traceRowsToFlowDiagram", () => {
  it("shows a value that is one row's output and the next row's input only once", () => {
    const shared = "deadbeef";
    const rows: CryptoTraceRow[] = [
      {
        title: "Hash entropy",
        description: "",
        operation: "SHA-256",
        inputs: { entropy: shared },
        output: { hash: "cafebabe" },
      },
      {
        title: "Use hash",
        description: "",
        operation: "slice",
        inputs: { hash: "cafebabe" },
        output: { bits: "1100" },
      },
    ];

    const { boxes } = traceRowsToFlowDiagram(rows);
    const hashBoxes = boxes.filter((b) => b.value === "cafebabe");
    expect(hashBoxes).toHaveLength(1);
  });

  it("chains mnemonic rows so SHA-256 comes before the mnemonic output", () => {
    const entropy = hexToBytes("00000000000000000000000000000000");
    const { trace } = entropyToMnemonicWithTrace(entropy);
    const { boxes, arrows } = traceRowsToFlowDiagram(trace);

    const index = (id: string) => boxes.findIndex((b) => b.id === id);

    const shaOp = boxes.find((b) => b.label === "SHA-256 of entropy");
    const mnemonic = boxes.find((b) => b.label === "Mnemonic");
    expect(shaOp).toBeDefined();
    expect(mnemonic).toBeDefined();

    const walk = (from: string, to: string): boolean => {
      const seen = new Set<string>();
      const queue = [from];
      while (queue.length > 0) {
        const id = queue.shift()!;
        if (id === to) return true;
        if (seen.has(id)) continue;
        seen.add(id);
        for (const a of arrows) {
          if (a.from === id) queue.push(a.to);
        }
      }
      return false;
    };

    expect(walk(shaOp!.id, mnemonic!.id)).toBe(true);
    expect(index(shaOp!.id)).toBeLessThan(index(mnemonic!.id));

    const groupsId = boxes.find((b) => b.label === "groups")?.id;
    const wordlistOp = boxes.find(
      (b) => b.label === "Wordlist index per group",
    )?.id;
    if (groupsId && wordlistOp) {
      expect(
        arrows.some((a) => a.from === groupsId && a.to === wordlistOp),
      ).toBe(true);
    }
  });
});
