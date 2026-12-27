export type DiffChunk = {
  text: string;
  changed: boolean;
};

function mergeChunk(chunks: DiffChunk[], changed: boolean, char: string): void {
  const last = chunks[chunks.length - 1];
  if (last && last.changed === changed) {
    last.text += char;
    return;
  }
  chunks.push({ text: char, changed });
}

/** Character-level diff for hex, base58, and bech32m strings. */
export function diffCharacterValues(
  previous: string,
  next: string,
): DiffChunk[] {
  if (previous === next) {
    return [{ text: next, changed: false }];
  }
  const maxLength = Math.max(previous.length, next.length);
  const chunks: DiffChunk[] = [];
  for (let i = 0; i < maxLength; i++) {
    const prevChar = previous[i] ?? "";
    const nextChar = next[i] ?? "";
    mergeChunk(chunks, prevChar !== nextChar, nextChar || " ");
  }
  return chunks.filter((chunk) => chunk.text.length > 0);
}

/** Word-level diff for BIP-39 mnemonics. */
export function diffWordValues(previous: string, next: string): DiffChunk[] {
  const prevWords = previous.split(/\s+/).filter(Boolean);
  const nextWords = next.split(/\s+/).filter(Boolean);
  if (prevWords.length !== nextWords.length) {
    return [{ text: next, changed: true }];
  }
  const chunks: DiffChunk[] = [];
  for (let i = 0; i < nextWords.length; i++) {
    const changed = prevWords[i] !== nextWords[i];
    if (chunks.length > 0) {
      chunks.push({ text: " ", changed: false });
    }
    chunks.push({ text: nextWords[i]!, changed });
  }
  return chunks;
}
