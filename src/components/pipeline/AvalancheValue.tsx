import { useEffect, useState } from "react";

import type { DiffChunk } from "@/lib/value-diff";
import { cn } from "@/lib/utils";

type AvalancheValueProps = {
  chunks: DiffChunk[] | null;
  className?: string;
};

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function AvalancheValue({ chunks, className }: AvalancheValueProps) {
  const reducedMotion = usePrefersReducedMotion();
  if (!chunks) {
    return null;
  }

  return (
    <>
      {chunks.map((chunk, index) =>
        chunk.changed ? (
          <mark
            key={`${index}-${chunk.text}`}
            className={cn(
              "bg-primary-container/80 rounded-sm px-0.5 text-inherit",
              !reducedMotion && "animate-avalanche-fade",
              className,
            )}
          >
            {chunk.text}
          </mark>
        ) : (
          <span key={`${index}-${chunk.text}`}>{chunk.text}</span>
        ),
      )}
    </>
  );
}
