export const routes = {
  home: "/",
  guideTaproot: "/guide/taproot",
  guideDescriptors: "/guide/descriptors",
} as const;

export type RouteId = keyof typeof routes;