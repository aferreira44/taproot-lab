export const routes = {
  home: "/",
  reference: "/reference",
  guideTaproot: "/guide/taproot",
  guideDescriptors: "/guide/descriptors",
  guideBuildBech32m: "/guide/build/bech32m",
  guideBuildTaprootTweak: "/guide/build/taproot-tweak",
  guideBuildDescriptorChecksum: "/guide/build/descriptor-checksum",
} as const;

export type RouteId = keyof typeof routes;