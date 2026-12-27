import { useEffect, useState, type ReactNode } from "react";

export type ReferenceSectionProps = {
  id: string;
  title: string;
  children?: ReactNode;
};

export function ReferenceSection({
  id,
  title,
  children,
}: ReferenceSectionProps) {
  const [highlighted, setHighlighted] = useState(false);

  useEffect(() => {
    let timer: number | undefined;

    const apply = () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timer = undefined;
      }
      const active = window.location.hash === `#${id}`;
      if (!active) {
        setHighlighted(false);
        return;
      }
      setHighlighted(true);
      document
        .getElementById(id)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      timer = window.setTimeout(() => setHighlighted(false), 2000);
    };

    apply();
    window.addEventListener("hashchange", apply);
    return () => {
      window.removeEventListener("hashchange", apply);
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [id]);

  return (
    <section
      id={id}
      data-testid={`reference-section-${id}`}
      className={[
        "border-border scroll-mt-24 space-y-2 border-t pt-8 first:border-t-0 first:pt-0",
        highlighted
          ? "bg-muted/60 -mx-4 rounded-lg px-4 py-4 transition-colors duration-500"
          : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children ? (
        <div className="text-muted-foreground space-y-2 text-sm leading-relaxed">
          {children}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm italic">
          Content coming in a later ticket.
        </p>
      )}
    </section>
  );
}
