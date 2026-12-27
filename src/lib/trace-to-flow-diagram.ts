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
  if (key === "seedHex") return "seedHex";
  if (key === "accountXpub") return "accountXpub";
  if (key === "accountXprv") return "accountXprv";
  if (key === "address") return "address";
  if (key === "descriptor") return "descriptor";
  return key;
}

function inputFieldLabel(key: string): string {
  if (key === "entropyHex") return "Entropy";
  if (key === "mnemonic") return "Mnemonic";
  if (key === "passphrase") return "passphrase";
  if (key === "accountXpub") return "accountXpub";
  return key;
}

export type TraceDiagramContext = {
  /** Controls source label for Card 1 (Random, Hex, or Dice). */
  entropySourceLabel?: string;
};

export function traceRowsToFlowDiagram(
  rows: readonly CryptoTraceRow[],
  context?: TraceDiagramContext,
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
  let firstInputRow = true;
  let bytesBoxId: string | undefined;

  if (context?.entropySourceLabel) {
    const sourceId = "entropy-source";
    boxes.push({
      id: sourceId,
      kind: "source",
      label: "Entropy source",
      value: context.entropySourceLabel,
      href: "/reference#entropy",
    });
    const firstRow = rows[0];
    const byteCount = firstRow?.inputs.bytes;
    if (byteCount) {
      bytesBoxId = ensureValueBox(
        "entropy-bytes",
        "value",
        "Entropy bytes",
        `${byteCount} bytes`,
      );
      addArrow(sourceId, bytesBoxId);
    }
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;

    if (row.operation === "input") {
      const outputEntries = Object.entries(row.output);
      const isPipelineSource = firstInputRow;
      firstInputRow = false;

      for (
        let fieldIndex = 0;
        fieldIndex < outputEntries.length;
        fieldIndex++
      ) {
        const [key, value] = outputEntries[fieldIndex]!;
        const id = `r${i}-${slug(key)}`;
        const kind: FlowBox["kind"] = isPipelineSource ? "source" : "value";
        const label =
          isPipelineSource && fieldIndex === 0
            ? row.title
            : inputFieldLabel(key);
        const boxId = ensureValueBox(id, kind, label, value, {
          href: isPipelineSource ? row.learnMoreHref : undefined,
        });
        outputBoxByRowKey.set(`${i}:${key}`, boxId);
      }
      previousOutputValues = new Set(Object.values(row.output));
      continue;
    }

    const opId = `r${i}-op`;
    const isConcat = row.operation === "concat";
    const isTemplateRow = row.title === "tr(KEY/0/*)";
    boxes.push({
      id: opId,
      kind: "operation",
      label: row.title,
      value: row.operation !== row.title ? row.operation : undefined,
      href: row.learnMoreHref,
    });

    if (!isConcat && !isTemplateRow) {
      for (const [key, inputVal] of Object.entries(row.inputs)) {
        if (key === "groupCount") {
          const groupsId = outputBoxByRowKey.get(`${i - 1}:groups`);
          if (groupsId) {
            addArrow(groupsId, opId);
            continue;
          }
        }
        if (key === "combinedBitLength") {
          const combinedId =
            outputBoxByRowKey.get(`${i - 1}:combinedBits`) ??
            outputBoxByRowKey.get(`${i - 1}:combinedBitLength`);
          if (combinedId) {
            addArrow(combinedId, opId);
            continue;
          }
        }
        if (key === "indices") {
          const indicesId = outputBoxByRowKey.get(`${i - 1}:indices`);
          if (indicesId) {
            addArrow(indicesId, opId);
            continue;
          }
        }

        let boxId = valueToBoxId.get(inputVal);
        if (
          !boxId &&
          bytesBoxId &&
          key === "bytes" &&
          i === 0 &&
          inputVal === rows[0]?.inputs.bytes
        ) {
          boxId = bytesBoxId;
        }
        if (!boxId && previousOutputValues.has(inputVal)) {
          boxId = valueToBoxId.get(inputVal);
        }
        if (!boxId) {
          boxId = ensureValueBox(
            `r${i}-in-${slug(key)}`,
            "value",
            key,
            inputVal,
          );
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
            row.revealSensitive ? { sensitive: true } : undefined,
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

    if (
      row.operation === "NFKD + salt" ||
      row.title === "Password and salt (NFKD)"
    ) {
      const inputRowIdx = rows.findIndex((r) => r.operation === "input");
      if (inputRowIdx >= 0) {
        const mnemonicId = outputBoxByRowKey.get(`${inputRowIdx}:mnemonic`);
        const passphraseId = outputBoxByRowKey.get(`${inputRowIdx}:passphrase`);
        if (mnemonicId && passphraseId) {
          groups.push({
            inputIds: [mnemonicId, passphraseId],
            operationId: opId,
          });
          addArrow(mnemonicId, opId);
          addArrow(passphraseId, opId);
        }
      }
    }

    if (isTemplateRow) {
      const keyOriginId = [...outputBoxByRowKey.entries()].find(([k]) =>
        k.endsWith(":keyOrigin"),
      )?.[1];
      const accountXpubRowIdx = rows.findIndex(
        (r) => r.title === "Account xpub",
      );
      const xpubId =
        accountXpubRowIdx >= 0
          ? outputBoxByRowKey.get(`${accountXpubRowIdx}:accountXpub`)
          : undefined;
      if (keyOriginId && xpubId) {
        groups.push({
          inputIds: [keyOriginId, xpubId],
          operationId: opId,
        });
        addArrow(keyOriginId, opId);
        addArrow(xpubId, opId);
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
