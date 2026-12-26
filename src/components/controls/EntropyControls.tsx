import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { EntropyBitLength } from "@/crypto/entropy";
import { cn } from "@/lib/utils";

type EntropyControlsProps = {
  bitLength: EntropyBitLength;
  onBitLengthChange: (length: EntropyBitLength) => void;
  onRegenerate: () => void;
};

export function EntropyControls({
  bitLength,
  onBitLengthChange,
  onRegenerate,
}: EntropyControlsProps) {
  return (
    <section
      aria-label="Entropy controls"
      className="border-border bg-card flex flex-col gap-4 rounded-lg border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div
            role="tablist"
            aria-label="Entropy source"
            className="border-border bg-muted/40 inline-flex gap-1 rounded-md border p-1"
          >
            <span
              role="tab"
              aria-selected
              className="bg-card text-primary border-border rounded border px-3 py-1 text-xs font-medium"
            >
              Random
            </span>
          </div>

          <div
            role="group"
            aria-label="Entropy bit length"
            className="border-border bg-muted/40 inline-flex gap-1 rounded-md border p-1"
          >
            {([128, 256] as const).map((bits) => (
              <button
                key={bits}
                type="button"
                aria-pressed={bitLength === bits}
                className={cn(
                  "rounded px-3 py-1 font-mono text-xs tabular-nums transition-colors",
                  bitLength === bits
                    ? "bg-card text-foreground border-border border font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => onBitLengthChange(bits)}
              >
                {bits} bits
              </button>
            ))}
          </div>
        </div>

        <Button type="button" size="sm" className="gap-2" onClick={onRegenerate}>
          <RefreshCw className="size-4" aria-hidden />
          Regenerate
        </Button>
      </div>
      <p className="text-muted-foreground text-xs">
        Fresh random entropy on load and when you regenerate. Hex and dice sources arrive in a
        later slice.
      </p>
    </section>
  );
}