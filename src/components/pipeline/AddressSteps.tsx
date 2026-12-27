import { routes } from "@/routes";

export const addressBuildLinks = [
  {
    href: routes.guideBuildTaprootTweak,
    label: "Inspect taproot-tweak implementation",
  },
  {
    href: routes.guideBuildBech32m,
    label: "Inspect bech32m implementation",
  },
] as const;
