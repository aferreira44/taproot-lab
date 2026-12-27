import { useId, useState } from "react";

export type RunnableCodeProps = {
  title: string;
  source: string;
  run: () => unknown;
};

export function RunnableCode({ title, source, run }: RunnableCodeProps) {
  const outputId = useId();
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRun = () => {
    try {
      const result = run();
      setOutput(
        typeof result === "string" ? result : JSON.stringify(result, null, 2),
      );
      setError(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : String(caught));
      setOutput(null);
    }
  };

  return (
    <section
      aria-labelledby={`${outputId}-title`}
      className="border-border bg-card space-y-3 rounded-lg border p-4"
    >
      <h2 id={`${outputId}-title`} className="text-base font-semibold">
        {title}
      </h2>
      <pre
        tabIndex={0}
        className="bg-muted text-foreground overflow-x-auto rounded-md p-3 font-mono text-xs leading-relaxed"
      >
        <code>{source.trim()}</code>
      </pre>
      <button
        type="button"
        onClick={handleRun}
        className="bg-primary text-primary-foreground focus-visible:ring-ring rounded-md px-3 py-1.5 text-sm font-medium focus-visible:ring-2 focus-visible:outline-none"
      >
        Run
      </button>
      {error ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      ) : null}
      {output !== null ? (
        <pre
          role="status"
          aria-live="polite"
          className="bg-muted text-foreground rounded-md p-3 font-mono text-xs"
        >
          <code>{output}</code>
        </pre>
      ) : null}
    </section>
  );
}
