import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { AccountKeyMaterial } from "@/crypto/account";

type AccountKeyStepsProps = {
  account: AccountKeyMaterial;
};

export function AccountKeySteps({ account }: AccountKeyStepsProps) {
  const [showXprv, setShowXprv] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs font-medium">
          BIP-86 account path
        </span>
        <code className="font-mono text-xs tabular-nums">
          {account.derivationPath}
        </code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs font-medium">
          Key origin fingerprint
        </span>
        <code className="font-mono text-xs tabular-nums">
          {account.masterFingerprint}
        </code>
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-muted-foreground text-xs font-medium">
            Account xprv
          </span>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            aria-pressed={showXprv}
            onClick={() => setShowXprv((open) => !open)}
          >
            {showXprv ? "Hide" : "Reveal"}
          </Button>
        </div>
        {showXprv ? (
          <code className="font-mono text-xs leading-relaxed break-all">
            {account.accountXprv}
          </code>
        ) : (
          <p className="text-muted-foreground text-xs">
            Hidden — reveal to inspect the extended private key.
          </p>
        )}
      </div>
    </div>
  );
}
