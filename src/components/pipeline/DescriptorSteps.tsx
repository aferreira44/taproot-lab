import { BuildGuideLinks } from "@/components/pipeline/BuildGuideLinks";
import type { TaprootReceiveDescriptor } from "@/crypto/descriptor-checksum";
import { routes } from "@/routes";

export const descriptorBuildLinks = [
  {
    href: routes.guideBuildDescriptorChecksum,
    label: "Inspect descriptor-checksum implementation",
  },
] as const;

type DescriptorStepsProps = {
  descriptor: TaprootReceiveDescriptor;
  masterFingerprint: string;
};

export function DescriptorSteps({
  descriptor,
  masterFingerprint,
}: DescriptorStepsProps) {
  return (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">Key origin</span>
        <code className="font-mono tabular-nums">{masterFingerprint}</code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">
          BIP-86 hardened path
        </span>
        <code className="font-mono tabular-nums">86h/0h/0h</code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">Receive chain</span>
        <code className="font-mono tabular-nums">/0/*</code>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground font-medium">
          Descriptor body (pre-checksum)
        </span>
        <code className="font-mono text-xs leading-relaxed break-all">
          {descriptor.body}
        </code>
      </div>
      <BuildGuideLinks links={descriptorBuildLinks} />
    </div>
  );
}
