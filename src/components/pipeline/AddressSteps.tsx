import { routes } from "@/routes";

export const addressBuildLinks = [
  {
    href: routes.referenceBuildTaprootTweak,
    label: "Inspect taproot-tweak implementation",
  },
  {
    href: routes.referenceBuildBech32m,
    label: "Inspect bech32m implementation",
  },
] as const;
