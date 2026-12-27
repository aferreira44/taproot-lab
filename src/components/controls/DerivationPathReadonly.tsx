import { RECEIVE_ADDRESS_PATH } from "@/crypto/account";

export function DerivationPathReadonly() {
  return (
    <div className="border-border bg-muted text-muted-foreground flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-2 text-xs">
      <span className="font-medium">Derivation path (read-only)</span>
      <code className="text-foreground font-mono tabular-nums">
        {RECEIVE_ADDRESS_PATH}
      </code>
    </div>
  );
}
