export type TraceFields = Record<string, string>;

export type CryptoTraceRow = {
  title: string;
  description: string;
  operation: string;
  inputs: TraceFields;
  output: TraceFields;
  learnMoreHref?: string;
  /** When true, the Steps tab hides this row until the user reveals secrets (e.g. xprv). */
  revealSensitive?: boolean;
};

export type CryptoTraceResult<T> = {
  result: T;
  trace: CryptoTraceRow[];
};
