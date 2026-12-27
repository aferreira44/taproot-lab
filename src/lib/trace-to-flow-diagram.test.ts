import { describe, expect, it } from "vitest";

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

    const { boxes } = traceRowsToFlowDiagram(rows, { diagramTitle: "Test" });
    const hashBoxes = boxes.filter((b) => b.value === "cafebabe");
    expect(hashBoxes).toHaveLength(1);
  });
});