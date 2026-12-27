export type TraceFields = Record<string, string>;

export type CryptoTraceRow = {
  title: string;
  description: string;
  operation: string;
  inputs: TraceFields;
  output: TraceFields;
  learnMoreHref?: string;
};

export type CryptoTraceResult<T> = {
  result: T;
  trace: CryptoTraceRow[];
};