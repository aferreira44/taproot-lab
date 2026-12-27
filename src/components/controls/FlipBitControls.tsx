import { ChevronDown, ChevronUp, Shuffle } from "lucide-react";
import { useId, useState } from "react";

import { HelpLink } from "@/components/controls/HelpLink";
import { Button } from "@/components/ui/button";
import { entropyToBitGrid } from "@/crypto/flip-bit";
import { focusRingClass } from "@/lib/focus";
import { cn } from "@/lib/utils";
import { routes } from "@/routes";

type FlipBitControlsProps = {
  entropy: Uint8Array | null;
  flipReport: string | null;
  onFlipBit: (bitIndex: number) => void;
  onFlipRandomBit: () => void;
};

export function FlipBitControls({
  entropy,
  flipReport,
  onFlipBit,
  onFlipRandomBit,
}: FlipBitControlsProps) {
  const [gridOpen, setGridOpen] = useState(false);
  const drawerId = useId();
  const disabled = entropy === null;

  const bits = entropy ? entropyToBitGrid(entropy) : [];

  return (
    <ul className="flex min-w-0 flex-col gap-3">
      <li className="flex min-w-0 flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="gap-2"
          disabled={disabled}
          onClick={onFlipRandomBit}
        >
          <Shuffle className="size-4" aria-hidden />
          Flip 1 bit
        </Button>

        <HelpLink
          to={`${routes.reference}#entropy-avalanche`}
          label="Help: flip 1 bit"
        />

        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="gap-1"
          disabled={disabled}
          aria-expanded={gridOpen}
          aria-controls={drawerId}
          onClick={() => setGridOpen((open) => !open)}
        >
          Pick a bit
          {gridOpen ? (
            <ChevronUp className="size-4" aria-hidden />
          ) : (
            <ChevronDown className="size-4" aria-hidden />
          )}
        </Button>

        <span
          className={cn(
            "text-secondary min-w-0 flex-1 basis-full text-xs font-medium break-words tabular-nums sm:flex-none sm:basis-auto",
            !flipReport && "text-muted-foreground",
          )}
          aria-live="polite"
        >
          {flipReport ?? "No bit flipped yet"}
        </span>
      </li>

      {gridOpen && entropy ? (
        <li
          id={drawerId}
          className="border-border bg-muted/40 flex min-w-0 flex-col gap-2 rounded-md border p-3"
        >
          <p className="text-muted-foreground text-xs">
            Click any bit to flip it and update the pipeline.
          </p>
          <div className="grid min-w-0 grid-cols-8 gap-1 sm:grid-cols-16">
            {bits.map((bit, index) => (
              <button
                key={index}
                type="button"
                className={cn(
                  focusRingClass,
                  "h-6 min-w-0 rounded-sm border font-mono text-xs tabular-nums",
                  bit
                    ? "bg-primary-container text-on-primary-container border-primary/30"
                    : "bg-card text-foreground border-border",
                )}
                aria-label={`Flip bit ${index} (currently ${bit})`}
                onClick={() => onFlipBit(index)}
              >
                {bit}
              </button>
            ))}
          </div>
        </li>
      ) : null}
    </ul>
  );
}
