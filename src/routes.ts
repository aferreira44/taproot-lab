export const routes = {
  home: "/",
  guideDemo: "/guide/demo",
  guideTaproot: "/guide/taproot",
  guideDescriptors: "/guide/descriptors",
} as const;

export type RouteId = keyof typeof routes;