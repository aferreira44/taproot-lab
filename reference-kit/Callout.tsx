import type { ReactNode } from "react";

export type CalloutProps = {
  title?: string;
  children: ReactNode;
};

export function Callout({ title, children }: CalloutProps) {
  return (
    <aside
      role="note"
      className="border-accent bg-card text-card-foreground rounded-lg border-l-4 px-4 py-3 text-sm"
    >
      {title ? <p className="mb-1 font-semibold">{title}</p> : null}
      <div className="text-muted-foreground">{children}</div>
    </aside>
  );
}
