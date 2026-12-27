import { RefreshCw } from "lucide-react";

import { FlipBitControls } from "@/components/controls/FlipBitControls";
import { HelpLink } from "@/components/controls/HelpLink";
import { Button } from "@/components/ui/button";
import type { EntropyBitLength } from "@/crypto/entropy";
import { focusRingClass } from "@/lib/focus";
import { cn } from "@/lib/utils";
import { routes } from "@/routes";

export type EntropySource = "random" | "hex" | "dice";

const SOURCES: { id: EntropySource; label: string }[] = [
  { id: "random", label: "Random" },
  { id: "hex", label: "Hex" },
  { id: "dice", label: "Dice" },
];

type EntropyControlsProps = {
  source: EntropySource;
  onSourceChange: (source: EntropySource) => void;
  bitLength: EntropyBitLength;
  onBitLengthChange: (length: EntropyBitLength) => void;
  lengthControlDisabled: boolean;
  hexInput: string;
  onHexInputChange: (value: string) => void;
  hexShowError: boolean;
  hexErrorMessage: string | null;
  hexStatusLabel: string;
  diceInput: string;
  onDiceInputChange: (value: string) => void;
  diceRollCount: number;
  diceMinRolls: number;
  onRegenerate: () => void;
  pipelineEntropy: Uint8Array | null;
  flipReport: string | null;
  onFlipBit: (bitIndex: number) => void;
  onFlipRandomBit: () => void;
};

export function EntropyControls({
  source,
  onSourceChange,
  bitLength,
  onBitLengthChange,
  lengthControlDisabled,
  hexInput,
  onHexInputChange,
  hexShowError,
  hexErrorMessage,
  hexStatusLabel,
  diceInput,
  onDiceInputChange,
  diceRollCount,
  diceMinRolls,
  onRegenerate,
  pipelineEntropy,
  flipReport,
  onFlipBit,
  onFlipRandomBit,
}: EntropyControlsProps) {
  const diceProgress = Math.min(
    100,
    Math.round((diceRollCount / diceMinRolls) * 100),
  );

  return (
    <section
      aria-label="Entropy controls"
      className="border-border bg-card flex min-w-0 flex-col gap-4 rounded-lg border p-4 shadow-none"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Entropy source"
            className="border-border bg-muted inline-flex max-w-full flex-wrap gap-1 rounded-md border p-1"
          >
            <HelpLink
              to={`${routes.reference}#entropy`}
              label="Help: entropy source"
            />
            {SOURCES.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={source === id}
                className={cn(
                  focusRingClass,
                  "rounded px-3 py-1 text-xs font-medium transition-colors",
                  source === id
                    ? "bg-card text-primary border-border border"
                    : "text-muted-foreground hover:text-foreground",
                )}
                onClick={() => onSourceChange(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            role="group"
            aria-label="Entropy bit length"
            className={cn(
              "border-border bg-muted inline-flex gap-1 rounded-md border p-1",
              lengthControlDisabled && "opacity-50",
            )}
          >
            <HelpLink
              to={`${routes.reference}#entropy`}
              label="Help: entropy length"
            />
            {([128, 256] as const).map((bits) => (
              <button
                key={bits}
                type="button"
                disabled={lengthControlDisabled}
                aria-pressed={bitLength === bits}
                className={cn(
                  focusRingClass,
                  "rounded px-3 py-1 font-mono text-xs tabular-nums transition-colors",
                  lengthControlDisabled && "cursor-not-allowed",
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

        {source !== "hex" ? (
          <Button
            type="button"
            size="sm"
            className="w-full gap-2 sm:w-auto"
            onClick={onRegenerate}
          >
            <RefreshCw className="size-4" aria-hidden />
            Regenerate
          </Button>
        ) : null}
      </div>

      {source === "hex" ? (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="hex-entropy-input"
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="text-muted-foreground text-xs font-medium">
              Hex entropy (32 or 64 hex chars)
            </span>
            <span className="text-secondary text-xs font-medium tabular-nums">
              {hexStatusLabel}
            </span>
          </label>
          <input
            id="hex-entropy-input"
            type="text"
            spellCheck={false}
            autoComplete="off"
            value={hexInput}
            placeholder="Paste 32 or 64 hex characters…"
            className="border-border bg-muted focus:border-primary focus:ring-primary/30 w-full rounded-md border px-3 py-2 font-mono text-sm focus:ring-2 focus:outline-none"
            onChange={(event) => onHexInputChange(event.target.value)}
          />
          {hexShowError && hexErrorMessage ? (
            <p role="alert" className="text-destructive text-xs">
              {hexErrorMessage}
            </p>
          ) : null}
        </div>
      ) : null}

      {source === "dice" ? (
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="dice-rolls-input"
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="text-muted-foreground text-xs font-medium">
              Dice rolls (digits 1–6)
            </span>
            <span className="text-muted-foreground text-xs tabular-nums">
              {diceRollCount} / {diceMinRolls} rolls minimum
            </span>
          </label>
          <input
            id="dice-rolls-input"
            type="text"
            inputMode="numeric"
            spellCheck={false}
            autoComplete="off"
            value={diceInput}
            placeholder="Type digits 1–6 (e.g. 426153…)"
            className="border-border bg-muted focus:border-primary focus:ring-primary/30 w-full rounded-md border px-3 py-2 font-mono text-sm focus:ring-2 focus:outline-none"
            onChange={(event) => onDiceInputChange(event.target.value)}
          />
          <div
            className="bg-muted h-1.5 w-full overflow-hidden rounded-full"
            role="progressbar"
            aria-valuenow={diceProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Dice rolls toward minimum"
          >
            <div
              className="bg-primary-container h-full transition-[width] duration-200"
              style={{ width: `${diceProgress}%` }}
            />
          </div>
        </div>
      ) : null}

      {source === "random" ? (
        <p className="text-muted-foreground text-xs">
          Fresh random entropy on load and when you regenerate.
        </p>
      ) : null}

      <FlipBitControls
        entropy={pipelineEntropy}
        flipReport={flipReport}
        onFlipBit={onFlipBit}
        onFlipRandomBit={onFlipRandomBit}
      />
    </section>
  );
}
