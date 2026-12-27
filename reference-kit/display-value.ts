/** Shared with Steps rows — keep truncation rules in one place. */
export const DISPLAY_VALUE_COLLAPSE_THRESHOLD = 48;
export const DISPLAY_VALUE_HEAD_TAIL = 20;

export function formatDisplayValue(value: string, expanded: boolean): string {
  if (expanded || value.length <= DISPLAY_VALUE_COLLAPSE_THRESHOLD)
    return value;
  return `${value.slice(0, DISPLAY_VALUE_HEAD_TAIL)}…${value.slice(-DISPLAY_VALUE_HEAD_TAIL)}`;
}

export function isLongDisplayValue(value: string): boolean {
  return value.length > DISPLAY_VALUE_COLLAPSE_THRESHOLD;
}

export async function copyDisplayValue(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}
