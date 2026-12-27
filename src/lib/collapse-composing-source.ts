/** Hides composing trace functions in pipeline Code tabs (ADR-0004). */
export function collapseComposingSource(
  source: string,
  marker = "// --- code tab: composing functions",
): string {
  const index = source.indexOf(marker);
  if (index === -1) return source;
  return `${source.slice(0, index).trimEnd()}\n\n${marker} (collapsed in the app UI)\n`;
}
