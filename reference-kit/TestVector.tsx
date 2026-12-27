export type TestVectorProps = {
  name: string;
  input: Record<string, string>;
  expected: Record<string, string>;
};

export function TestVector({ name, input, expected }: TestVectorProps) {
  return (
    <section
      role="region"
      aria-label={name}
      className="border-border bg-card space-y-3 rounded-lg border p-4"
    >
      <h2 className="text-base font-semibold">{name}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <VectorBlock label="Input" values={input} />
        <VectorBlock label="Expected" values={expected} />
      </div>
    </section>
  );
}

function VectorBlock({
  label,
  values,
}: {
  label: string;
  values: Record<string, string>;
}) {
  return (
    <div>
      <h3 className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
        {label}
      </h3>
      <dl className="space-y-1 text-sm">
        {Object.entries(values).map(([key, value]) => (
          <div key={key} className="grid grid-cols-[minmax(0,6rem)_1fr] gap-2">
            <dt className="text-muted-foreground font-medium">{key}</dt>
            <dd className="font-mono text-xs break-all">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
