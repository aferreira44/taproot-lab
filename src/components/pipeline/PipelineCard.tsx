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
  primaryValues: readonly [PipelinePrimaryValue] | readonly [PipelinePrimaryValue, PipelinePrimaryValue];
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
  const drawerId = useId();
  const [expanded, setExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<"steps" | "code">("steps");

  return (
    <article
      data-testid={`pipeline-card-${cardId}`}
      className="border-border bg-card flex flex-col gap-3 rounded-lg border p-4"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-semibold">{title}</h2>
          <span className="bg-muted text-muted-foreground rounded px-2 py-0.5 font-mono text-xs tabular-nums">
            {badge}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={whyHref}
            className="text-secondary text-xs font-medium hover:underline"
          >
            Why
          </Link>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="border-border size-8 border"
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
            className="border-border gap-1 border"
            aria-expanded={expanded}
            aria-controls={drawerId}
            onClick={() => setExpanded((open) => !open)}
          >
            <span className="text-xs">Steps &amp; code</span>
            <ChevronDown
              className={cn("size-4 transition-transform", expanded && "rotate-180")}
              aria-hidden
            />
          </Button>
        </div>
      </header>

      {skipped ? (
        <p className="text-secondary text-xs font-medium" data-testid="card-avalanche-skipped">
          Unchanged — passphrase does not affect this card.
        </p>
      ) : null}

      <div className="flex flex-col gap-2">
        {primaryValues.map((pv, index) => (
          <div
            key={pv.label}
            data-testid="card-primary-value"
            className="bg-muted/60 border-border rounded-md border p-3"
          >
            <span className="text-muted-foreground mb-1 block text-xs font-medium">
              {pv.label}
            </span>
            <p className="font-mono text-sm leading-relaxed break-all tabular-nums">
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
            aria-label={`${title} details`}
            className="border-border bg-muted/40 inline-flex gap-1 self-start rounded-md border p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "steps"}
              className={cn(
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
              type="button"
              role="tab"
              aria-selected={activeTab === "code"}
              className={cn(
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
              role="tabpanel"
              className="bg-muted/60 border-border rounded-md border p-3 text-sm"
            >
              {stepsContent}
            </div>
          ) : (
            <div
              role="tabpanel"
              className="bg-muted/60 border-border overflow-x-auto rounded-md border p-3"
            >
              <pre className="font-mono text-xs leading-relaxed whitespace-pre">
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