import { routes } from "@/routes";

export const descriptorBuildLinks = [
  {
    href: routes.referenceBuildDescriptorChecksum,
    label: "Inspect descriptor-checksum implementation",
  },
] as const;

export const accountBuildLinks = [
  {
    href: routes.referenceBuildBip32,
    label: "Inspect bip32 implementation",
  },
] as const;
