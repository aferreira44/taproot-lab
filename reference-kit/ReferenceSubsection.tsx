import type { ReactNode } from "react";

export type ReferenceSubsectionProps = {
  id: string;
  title: string;
  children?: ReactNode;
};

export function ReferenceSubsection({
  id,
  title,
  children,
}: ReferenceSubsectionProps) {
  return (
    <div
      id={id}
      data-testid={`reference-section-${id}`}
      className="border-border scroll-mt-24 space-y-2 border-t pt-6"
    >
      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      {children ? (
        <div className="text-muted-foreground space-y-2 text-sm leading-relaxed">
          {children}
        </div>
      ) : null}
    </div>
  );
}
