import { ChevronDown, ChevronUp, Shuffle } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { entropyToBitGrid } from "@/crypto/flip-bit";
import { cn } from "@/lib/utils";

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
    <ul className="flex flex-col gap-3">
      <li className="flex flex-wrap items-center gap-2">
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
            "text-secondary text-xs font-medium tabular-nums",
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
          className="border-border bg-muted/40 flex flex-col gap-2 rounded-md border p-3"
        >
          <p className="text-muted-foreground text-xs">
            Click any bit to flip it and update the pipeline.
          </p>
          <div className="max-w-full overflow-x-auto">
          <div
            className="grid min-w-0 gap-1"
            style={{
              gridTemplateColumns: "repeat(16, minmax(0, 1fr))",
            }}
          >
            {bits.map((bit, index) => (
              <button
                key={index}
                type="button"
                className={cn(
                  "h-6 rounded-sm border font-mono text-xs tabular-nums",
                  bit
                    ? "bg-primary-container text-primary-container-foreground border-primary/30"
                    : "bg-card text-foreground border-border",
                )}
                aria-label={`Flip bit ${index} (currently ${bit})`}
                onClick={() => onFlipBit(index)}
              >
                {bit}
              </button>
            ))}
          </div>
          </div>
        </li>
      ) : null}
    </ul>
  );
}