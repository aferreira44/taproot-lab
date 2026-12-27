export const routes = {
  home: "/",
  reference: "/reference",
  referenceBuildBip32: "/reference/build/bip32",
  referenceBuildBech32m: "/reference/build/bech32m",
  referenceBuildTaprootTweak: "/reference/build/taproot-tweak",
  referenceBuildDescriptorChecksum: "/reference/build/descriptor-checksum",
  guideTaproot: "/guide/taproot",
  guideDescriptors: "/guide/descriptors",
  guideBuildBech32m: "/guide/build/bech32m",
  guideBuildTaprootTweak: "/guide/build/taproot-tweak",
  guideBuildDescriptorChecksum: "/guide/build/descriptor-checksum",
} as const;

export type RouteId = keyof typeof routes;
