import type { CryptoTraceRow } from "crypto/trace";
import type {
  FlowArrow,
  FlowBox,
  FlowDiagramData,
  FlowInputGroup,
} from "reference-kit";

function slug(key: string): string {
  return key.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
}

function outputFieldLabel(key: string): string {
  if (key === "mnemonic") return "Mnemonic";
  return key;
}

export function traceRowsToFlowDiagram(
  rows: readonly CryptoTraceRow[],
): FlowDiagramData {
  const boxes: FlowBox[] = [];
  const arrows: FlowArrow[] = [];
  const groups: FlowInputGroup[] = [];

  const valueToBoxId = new Map<string, string>();
  const outputBoxByRowKey = new Map<string, string>();

  const addArrow = (from: string, to: string) => {
    if (!arrows.some((a) => a.from === from && a.to === to)) {
      arrows.push({ from, to });
    }
  };

  const ensureValueBox = (
    id: string,
    kind: FlowBox["kind"],
    label: string,
    value: string,
    extra?: Partial<FlowBox>,
  ): string => {
    const existing = valueToBoxId.get(value);
    if (existing) return existing;
    boxes.push({ id, kind, label, value, ...extra });
    valueToBoxId.set(value, id);
    return id;
  };

  let previousOutputValues = new Set<string>();

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;

    if (row.operation === "input") {
      for (const [key, value] of Object.entries(row.output)) {
        const id = `r${i}-${slug(key)}`;
        const boxId = ensureValueBox(id, "source", row.title, value, {
          href: row.learnMoreHref,
        });
        outputBoxByRowKey.set(`${i}:${key}`, boxId);
      }
      previousOutputValues = new Set(Object.values(row.output));
      continue;
    }

    const opId = `r${i}-op`;
    const isConcat = row.operation === "concat";
    boxes.push({
      id: opId,
      kind: "operation",
      label: row.operation,
      href: row.learnMoreHref,
    });

    if (!isConcat) {
      for (const [key, inputVal] of Object.entries(row.inputs)) {
        let boxId = valueToBoxId.get(inputVal);
        if (!boxId && previousOutputValues.has(inputVal)) {
          boxId = valueToBoxId.get(inputVal);
        }
        if (!boxId) {
          boxId = ensureValueBox(`r${i}-in-${slug(key)}`, "value", key, inputVal);
        }
        addArrow(boxId, opId);
      }
    }

    for (const [key, outVal] of Object.entries(row.output)) {
      const outId = `r${i}-out-${slug(key)}`;
      const outBoxId = valueToBoxId.has(outVal)
        ? valueToBoxId.get(outVal)!
        : ensureValueBox(
            outId,
            "value",
            outputFieldLabel(key),
            outVal,
          );
      outputBoxByRowKey.set(`${i}:${key}`, outBoxId);
      addArrow(opId, outBoxId);
    }

    if (isConcat) {
      const source = boxes.find((b) => b.kind === "source");
      const checksumRowIdx = rows.findIndex((r) => r.title === "Checksum bits");
      const checksumBoxId =
        checksumRowIdx >= 0
          ? outputBoxByRowKey.get(`${checksumRowIdx}:checksumBits`)
          : undefined;
      if (source && checksumBoxId) {
        groups.push({
          inputIds: [source.id, checksumBoxId],
          operationId: opId,
        });
        addArrow(source.id, opId);
        addArrow(checksumBoxId, opId);
      }
    }

    previousOutputValues = new Set(Object.values(row.output));
  }

  return {
    boxes,
    arrows,
    groups: groups.length > 0 ? groups : undefined,
  };
}