import { useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/copy-text";
import { focusRingClass } from "@/lib/focus";
import { cn } from "@/lib/utils";
import {
  traceRowsToFlowDiagram,
  type TraceDiagramContext,
} from "@/lib/trace-to-flow-diagram";
import type { CryptoTraceRow } from "crypto/trace";
import {
  FlowDiagram,
  formatDisplayValue,
  isLongDisplayValue,
} from "reference-kit";

type TraceStepsProps = {
  rows: readonly CryptoTraceRow[];
  /** Stable id for the Steps flow diagram (e.g. mnemonic-steps). */
  diagramId?: string;
  diagramTitle?: string;
  diagramContext?: TraceDiagramContext;
};

function TraceField({ fieldKey, value }: { fieldKey: string; value: string }) {
  const [expanded, setExpanded] = useState(false);
  const long = isLongDisplayValue(value);

  return (
    <div className="flex flex-wrap items-start gap-2 text-xs">
      <span className="text-muted-foreground min-w-[4rem] font-medium">
        {fieldKey}
      </span>
      <code className="min-w-0 flex-1 font-mono [overflow-wrap:anywhere] break-all tabular-nums">
        {formatDisplayValue(value, expanded)}
      </code>
      {long ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="h-6 px-2 text-xs"
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "Collapse" : "Expand"}
        </Button>
      ) : null}
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="h-6 px-2 text-xs"
        onClick={() => void copyText(value)}
      >
        Copy
      </Button>
    </div>
  );
}

function TraceFieldList({
  label,
  fields,
}: {
  label: string;
  fields: Record<string, string>;
}) {
  const entries = Object.entries(fields);
  if (entries.length === 0) return null;

  return (
    <div className="space-y-1">
      <p className="text-muted-foreground text-xs font-medium">{label}</p>
      {entries.map(([key, value]) => (
        <TraceField key={key} fieldKey={key} value={value} />
      ))}
    </div>
  );
}

function TraceStepRow({ row, index }: { row: CryptoTraceRow; index: number }) {
  const [revealed, setRevealed] = useState(!row.revealSensitive);
  const hideOutput = row.revealSensitive && !revealed;

  return (
    <li key={`${row.title}-${index}`} className="space-y-2">
      <p className="text-xs font-semibold">{row.title}</p>
      <p className="text-muted-foreground text-xs leading-relaxed">
        {row.description}
      </p>
      <p className="text-xs">
        <span className="text-muted-foreground font-medium">Operation: </span>
        <code className="font-mono">{row.operation}</code>
      </p>
      <TraceFieldList label="Inputs" fields={row.inputs} />
      {hideOutput ? (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-muted-foreground text-xs">
            Hidden — reveal to inspect the extended private key.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => setRevealed(true)}
          >
            Reveal
          </Button>
        </div>
      ) : (
        <TraceFieldList label="Output" fields={row.output} />
      )}
      {row.learnMoreHref ? (
        <Link
          to={row.learnMoreHref}
          className={cn(
            focusRingClass,
            "text-secondary inline-block text-xs font-medium hover:underline",
          )}
        >
          Learn more
        </Link>
      ) : null}
    </li>
  );
}

export function TraceSteps({
  rows,
  diagramId,
  diagramTitle = "Steps",
  diagramContext,
}: TraceStepsProps) {
  const diagramData = diagramId
    ? traceRowsToFlowDiagram(rows, diagramContext)
    : null;

  return (
    <div className="space-y-4">
      {diagramId && diagramData ? (
        <FlowDiagram id={diagramId} title={diagramTitle} data={diagramData} />
      ) : null}
      <ol className="list-decimal space-y-4 pl-4">
        {rows.map((row, index) => (
          <TraceStepRow key={`${row.title}-${index}`} row={row} index={index} />
        ))}
      </ol>
    </div>
  );
}
