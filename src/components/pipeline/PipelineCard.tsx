import { ChevronDown, Copy } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import {
  BuildGuideLinks,
  type BuildGuideLink,
} from "@/components/pipeline/BuildGuideLinks";
import { Button } from "@/components/ui/button";
import { AvalancheValue } from "@/components/pipeline/AvalancheValue";
import { copyText } from "@/lib/copy-text";
import type { DiffChunk } from "@/lib/value-diff";
import { focusRingClass } from "@/lib/focus";
import { cn } from "@/lib/utils";

export type PrimaryHighlights = [DiffChunk[] | null, DiffChunk[] | null];

export type PipelinePrimaryValue = {
  label: string;
  value: string;
  copyValue?: string;
};

type PipelineCardProps = {
  cardId: string;
  title: string;
  badge: string;
  whyHref: string;
  primaryValues:
    | readonly [PipelinePrimaryValue]
    | readonly [PipelinePrimaryValue, PipelinePrimaryValue];
  stepsContent: ReactNode;
  codeSource: string;
  valueHighlights?: PrimaryHighlights;
  skipped?: boolean;
  buildLinks?: readonly BuildGuideLink[];
};

export function PipelineCard({
  cardId,
  title,
  badge,
  whyHref,
  primaryValues,
  stepsContent,
  codeSource,
  valueHighlights,
  skipped,
  buildLinks = [],
}: PipelineCardProps) {
  const baseId = useId();
  const drawerId = `${baseId}-drawer`;
  const stepsTabId = `${baseId}-tab-steps`;
  const codeTabId = `${baseId}-tab-code`;
  const stepsPanelId = `${baseId}-panel-steps`;
  const codePanelId = `${baseId}-panel-code`;
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"steps" | "code">("steps");

  return (
    <article
      data-testid={`pipeline-card-${cardId}`}
      className="border-border bg-card flex max-w-full min-w-0 flex-col gap-3 overflow-hidden rounded-lg border p-4"
    >
      <header className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold">{title}</h2>
          <span className="bg-muted text-muted-foreground rounded px-2 py-0.5 font-mono text-xs tabular-nums">
            {badge}
          </span>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <Link
            to={whyHref}
            className={cn(
              focusRingClass,
              "text-secondary rounded-sm text-xs font-medium hover:underline",
            )}
          >
            Why
          </Link>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="border-border size-8 shrink-0 border"
            aria-label={`Copy ${title.toLowerCase()} values`}
            onClick={() => {
              void copyText(
                primaryValues
                  .map((pv) => pv.copyValue ?? pv.value)
                  .join(primaryValues.length > 1 ? "\n" : ""),
              );
            }}
          >
            <Copy className="size-4" aria-hidden />
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="border-border min-w-0 flex-1 gap-1 border sm:flex-none"
            aria-expanded={expanded}
            aria-controls={drawerId}
            onClick={() => setExpanded((open) => !open)}
          >
            <span className="truncate text-xs">Steps &amp; code</span>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 transition-transform",
                expanded && "rotate-180",
              )}
              aria-hidden
            />
          </Button>
        </div>
      </header>

      {skipped ? (
        <p
          className="text-secondary text-xs font-medium"
          data-testid="card-avalanche-skipped"
        >
          Unchanged — passphrase does not affect this card.
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        {primaryValues.map((pv, index) => (
          <div
            key={pv.label}
            data-testid="card-primary-value"
            className="bg-muted/60 border-border min-w-0 rounded-md border p-3"
          >
            <span className="text-muted-foreground mb-1 block text-xs font-medium">
              {pv.label}
            </span>
            <p className="font-mono text-sm leading-relaxed [overflow-wrap:anywhere] break-all tabular-nums">
              {valueHighlights?.[index] ? (
                <AvalancheValue chunks={valueHighlights[index]} />
              ) : (
                pv.value
              )}
            </p>
          </div>
        ))}
      </div>

      {expanded ? (
        <div
          id={drawerId}
          data-testid="pipeline-card-drawer"
          className="border-border flex flex-col gap-3 border-t pt-3"
        >
          <div
            role="tablist"
            aria-label={`${title} steps and code`}
            className="border-border bg-muted/40 inline-flex max-w-full flex-wrap gap-1 self-start rounded-md border p-1"
          >
            <button
              id={stepsTabId}
              type="button"
              role="tab"
              aria-selected={activeTab === "steps"}
              aria-controls={stepsPanelId}
              tabIndex={activeTab === "steps" ? 0 : -1}
              className={cn(
                focusRingClass,
                "rounded px-3 py-1 text-xs font-medium transition-colors",
                activeTab === "steps"
                  ? "bg-card text-primary border-border border"
                  : "text-muted-foreground",
              )}
              onClick={() => setActiveTab("steps")}
            >
              Steps
            </button>
            <button
              id={codeTabId}
              type="button"
              role="tab"
              aria-selected={activeTab === "code"}
              aria-controls={codePanelId}
              tabIndex={activeTab === "code" ? 0 : -1}
              className={cn(
                focusRingClass,
                "rounded px-3 py-1 text-xs font-medium transition-colors",
                activeTab === "code"
                  ? "bg-card text-primary border-border border"
                  : "text-muted-foreground",
              )}
              onClick={() => setActiveTab("code")}
            >
              Code
            </button>
          </div>

          {activeTab === "steps" ? (
            <div
              id={stepsPanelId}
              role="tabpanel"
              aria-labelledby={stepsTabId}
              className="bg-muted/60 border-border min-w-0 rounded-md border p-3 text-sm"
            >
              {stepsContent}
            </div>
          ) : (
            <div
              id={codePanelId}
              role="tabpanel"
              aria-labelledby={codeTabId}
              className="bg-muted/60 border-border max-w-full min-w-0 overflow-x-auto rounded-md border p-3"
            >
              <pre className="font-mono text-xs leading-relaxed break-words whitespace-pre-wrap">
                <code>{codeSource}</code>
              </pre>
              <BuildGuideLinks links={buildLinks} />
            </div>
          )}
        </div>
      ) : null}
    </article>
  );
}
