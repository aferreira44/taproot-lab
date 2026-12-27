import { Fragment, useMemo, useState, type ReactNode } from "react";

import {
  copyDisplayValue,
  formatDisplayValue,
  isLongDisplayValue,
} from "./display-value";

const focusRingClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export type FlowBoxKind = "value" | "operation" | "source";

export type FlowBox = {
  id: string;
  kind: FlowBoxKind;
  label: string;
  value?: string;
  sensitive?: boolean;
  href?: string;
};

export type FlowArrow = {
  from: string;
  to: string;
};

/** Multiple inputs visually grouped before one operation. */
export type FlowInputGroup = {
  inputIds: string[];
  operationId: string;
};

export type FlowDiagramData = {
  boxes: FlowBox[];
  arrows: FlowArrow[];
  groups?: FlowInputGroup[];
};

export type FlowDiagramProps = {
  title: string;
  data: FlowDiagramData;
  /** Stable id for tests and aria-labelledby. */
  id?: string;
};

const kindLabel: Record<FlowBoxKind, string> = {
  source: "Source",
  operation: "Operation",
  value: "Value",
};

function buildTextAlternative(data: FlowDiagramData, boxMap: Map<string, FlowBox>): string {
  const lines: string[] = ["Text alternative."];
  data.boxes.forEach((box, index) => {
    lines.push(`${index + 1}. ${kindLabel[box.kind]}: ${box.label}`);
  });
  if (data.arrows.length > 0) {
    lines.push("Arrows:");
    data.arrows.forEach((arrow) => {
      const from = boxMap.get(arrow.from)?.label ?? arrow.from;
      const to = boxMap.get(arrow.to)?.label ?? arrow.to;
      lines.push(`${from} → ${to}`);
    });
  }
  return lines.join(" ");
}

type LayoutSegment =
  | { type: "box"; id: string }
  | { type: "group"; inputIds: string[]; operationId: string }
  | { type: "fork"; fromId: string; branchIds: string[] };

function buildLayoutSegments(data: FlowDiagramData): LayoutSegment[] {
  const boxIds = new Set(data.boxes.map((b) => b.id));
  const groupedInputs = new Set(
    (data.groups ?? []).flatMap((g) => g.inputIds),
  );
  const groupedOps = new Set((data.groups ?? []).map((g) => g.operationId));

  const childrenOf = new Map<string, string[]>();
  const parentsOf = new Map<string, string[]>();
  for (const { from, to } of data.arrows) {
    if (!boxIds.has(from) || !boxIds.has(to)) continue;
    childrenOf.set(from, [...(childrenOf.get(from) ?? []), to]);
    parentsOf.set(to, [...(parentsOf.get(to) ?? []), from]);
  }

  const roots = data.boxes
    .map((b) => b.id)
    .filter((id) => !(parentsOf.get(id)?.length ?? 0));

  const segments: LayoutSegment[] = [];
  const placed = new Set<string>();

  const emitBox = (id: string) => {
    if (placed.has(id)) return;
    placed.add(id);
    segments.push({ type: "box", id });
  };

  const emitGroup = (group: FlowInputGroup) => {
    for (const inputId of group.inputIds) placed.add(inputId);
    placed.add(group.operationId);
    segments.push({
      type: "group",
      inputIds: group.inputIds,
      operationId: group.operationId,
    });
  };

  const walk = (startId: string): void => {
    let current: string | undefined = startId;
    while (current !== undefined) {
      const boxId: string = current;
      if (placed.has(boxId)) break;

      const group: FlowInputGroup | undefined = data.groups?.find(
        (g) => g.operationId === boxId || g.inputIds.includes(boxId),
      );
      if (group && !placed.has(group.operationId)) {
        emitGroup(group);
        const opId = group.operationId;
        const next: string[] = (childrenOf.get(opId) ?? []).filter((id) => !placed.has(id));
        current = next.length === 1 ? next[0] : undefined;
        continue;
      }

      if (groupedInputs.has(boxId) || groupedOps.has(boxId)) {
        break;
      }

      const children = (childrenOf.get(boxId) ?? []).filter((id) => !placed.has(id));
      if (children.length > 1) {
        emitBox(boxId);
        segments.push({ type: "fork", fromId: boxId, branchIds: children });
        for (const branchId of children) {
          placed.add(branchId);
          const subChildren = (childrenOf.get(branchId) ?? []).filter(
            (id) => !placed.has(id),
          );
          if (subChildren.length === 1) {
            walk(subChildren[0]);
          } else if (subChildren.length > 1) {
            walk(branchId);
          }
        }
        break;
      }

      emitBox(boxId);
      current = children[0];
    }
  };

  for (const root of roots) {
    walk(root);
  }

  for (const box of data.boxes) {
    if (!placed.has(box.id)) {
      emitBox(box.id);
    }
  }

  return segments;
}

function DiagramButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-border bg-card text-card-foreground hover:bg-muted h-6 rounded-md border px-2 text-xs font-medium ${focusRingClass}`}
    >
      {children}
    </button>
  );
}

function FlowValueBody({ box }: { box: FlowBox }) {
  const [expanded, setExpanded] = useState(false);
  const [revealed, setRevealed] = useState(!box.sensitive);
  const value = box.value ?? "";

  if (box.sensitive && !revealed) {
    return (
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-muted-foreground">Hidden — reveal to inspect.</span>
        <DiagramButton onClick={() => setRevealed(true)}>Reveal</DiagramButton>
      </div>
    );
  }

  if (!value) return null;

  const long = isLongDisplayValue(value);

  return (
    <div className="flex flex-wrap items-start gap-2 text-xs">
      <code className="font-mono [overflow-wrap:anywhere] min-w-0 flex-1 break-all tabular-nums">
        {formatDisplayValue(value, expanded)}
      </code>
      {long ? (
        <DiagramButton onClick={() => setExpanded((open) => !open)}>
          {expanded ? "Collapse" : "Expand"}
        </DiagramButton>
      ) : null}
      <DiagramButton onClick={() => void copyDisplayValue(value)}>Copy</DiagramButton>
    </div>
  );
}

function BoxTitle({ box }: { box: FlowBox }) {
  const className = `text-sm font-semibold ${box.href ? `text-secondary hover:underline ${focusRingClass}` : ""}`;
  if (box.href) {
    return (
      <a href={box.href} className={className}>
        {box.label}
      </a>
    );
  }
  return <p className="text-sm font-semibold">{box.label}</p>;
}

function FlowBoxCard({ box }: { box: FlowBox }) {
  const kind = kindLabel[box.kind];
  const shapeClass =
    box.kind === "source"
      ? "border-dashed"
      : box.kind === "operation"
        ? "bg-muted/50"
        : "border-solid";

  return (
    <div
      className={`border-border max-w-full min-w-0 flex-1 rounded-lg border p-3 sm:max-w-[14rem] sm:flex-none ${shapeClass}`}
    >
      <p className="text-muted-foreground mb-1 text-[10px] font-semibold tracking-wide uppercase" data-box-kind>
        {kind}
      </p>
      <BoxTitle box={box} />
      {box.kind === "operation" && box.value ? (
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{box.value}</p>
      ) : null}
      {box.kind !== "operation" ? <FlowValueBody box={box} /> : null}
    </div>
  );
}

function FlowArrowGlyph({ label }: { label: string }) {
  return (
    <div
      className="text-muted-foreground flex shrink-0 items-center justify-center self-center px-1"
      aria-hidden="true"
    >
      <span className="hidden sm:inline" title={label}>
        →
      </span>
      <span className="sm:hidden" title={label}>
        ↓
      </span>
    </div>
  );
}

function FlowSegmentView({
  segment,
  boxMap,
  forkFromLabel,
}: {
  segment: LayoutSegment;
  boxMap: Map<string, FlowBox>;
  forkFromLabel?: string;
}) {
  if (segment.type === "box") {
    const box = boxMap.get(segment.id);
    if (!box) return null;
    return <FlowBoxCard box={box} />;
  }

  if (segment.type === "group") {
    const operation = boxMap.get(segment.operationId);
    if (!operation) return null;
    return (
      <div className="flex max-w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex max-w-full min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          {segment.inputIds.map((id, index) => {
            const input = boxMap.get(id);
            if (!input) return null;
            return (
              <Fragment key={id}>
                {index > 0 ? (
                  <span className="text-muted-foreground self-center text-xs" aria-hidden="true">
                    +
                  </span>
                ) : null}
                <FlowBoxCard box={input} />
              </Fragment>
            );
          })}
        </div>
        <FlowArrowGlyph label="into operation" />
        <FlowBoxCard box={operation} />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 border-border border-l-2 pl-3 sm:border-l-0 sm:pl-0">
      {forkFromLabel ? (
        <p className="text-muted-foreground sr-only">
          Branches from {forkFromLabel}
        </p>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-start">
        {segment.branchIds.map((id) => {
          const box = boxMap.get(id);
          if (!box) return null;
          return (
            <div key={id} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
              <FlowArrowGlyph label="branch" />
              <FlowBoxCard box={box} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function FlowDiagram({ title, data, id }: FlowDiagramProps) {
  const figureId = id ?? `flow-diagram-${title.replace(/\s+/g, "-").toLowerCase()}`;
  const boxMap = useMemo(
    () => new Map(data.boxes.map((box) => [box.id, box])),
    [data.boxes],
  );
  const segments = useMemo(() => buildLayoutSegments(data), [data]);
  const textAlternative = useMemo(
    () => buildTextAlternative(data, boxMap),
    [data, boxMap],
  );

  return (
    <figure
      data-testid={id ? `flow-diagram-${id}` : "flow-diagram"}
      className="border-border bg-card max-w-full min-w-0 space-y-3 overflow-x-clip rounded-lg border p-4"
      aria-labelledby={`${figureId}-title`}
      aria-describedby={`${figureId}-description`}
    >
      <figcaption id={`${figureId}-description`} className="sr-only">
        {textAlternative}
      </figcaption>
      <p id={`${figureId}-title`} className="text-sm font-semibold">
        {title}
      </p>
      <div className="flex max-w-full min-w-0 flex-col flex-wrap items-stretch gap-2 sm:flex-row sm:items-center">
        {segments.map((segment, index) => {
          const nodes: ReactNode[] = [];

          if (index > 0 && segment.type !== "fork") {
            nodes.push(<FlowArrowGlyph key={`arrow-${index}`} label="next" />);
          }

          if (segment.type === "fork") {
            const from = boxMap.get(segment.fromId);
            nodes.push(
              <FlowSegmentView
                key={`fork-${segment.fromId}`}
                segment={segment}
                boxMap={boxMap}
                forkFromLabel={from?.label}
              />,
            );
          } else {
            nodes.push(
              <FlowSegmentView key={`seg-${index}`} segment={segment} boxMap={boxMap} />,
            );
          }

          return (
            <div
              key={`wrap-${index}`}
              className={
                segment.type === "fork"
                  ? "w-full min-w-0 basis-full"
                  : "flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center"
              }
            >
              {nodes}
            </div>
          );
        })}
      </div>
    </figure>
  );
}