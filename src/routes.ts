export const routes = {
  home: "/",
  reference: "/reference",
  referenceBuildBip32: "/reference/build/bip32",
  referenceBuildBech32m: "/reference/build/bech32m",
  referenceBuildTaprootTweak: "/reference/build/taproot-tweak",
  referenceBuildDescriptorChecksum: "/reference/build/descriptor-checksum",
} as const;

export type RouteId = keyof typeof routes;
