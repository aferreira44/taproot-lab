import type { TaprootAddressMaterial } from "@/crypto/taproot-address";

type AddressStepsProps = {
  address: TaprootAddressMaterial;
};

export function AddressSteps({ address }: AddressStepsProps) {
  return (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">
          Derivation path
        </span>
        <code className="font-mono tabular-nums">{address.derivationPath}</code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">
          Internal key P (x-only)
        </span>
        <code className="font-mono break-all tabular-nums">
          {address.internalKeyHex}
        </code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">
          TapTweak t = H_TapTweak(P)
        </span>
        <code className="font-mono break-all tabular-nums">
          {address.tweakHex}
        </code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">
          Output key Q = P + t·G (x-only)
        </span>
        <code className="font-mono break-all tabular-nums">
          {address.outputKeyHex}
        </code>
      </div>
    </div>
  );
}
