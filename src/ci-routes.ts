/**
 * Public routes audited in CI (smoke, axe, Lighthouse).
 * Register new shipped routes here so every gate picks them up automatically.
 */
export type CiPublicRoute = {
  /** Stable id used in failure messages */
  id: string;
  path: string;
  /** Heading expected after client navigation / direct load */
  headingName: RegExp;
};

export const ciPublicRoutes = [
  {
    id: "home",
    path: "/",
    headingName: /taproot & descriptors lab/i,
  },
  {
    id: "reference",
    path: "/reference",
    headingName: /^reference$/i,
  },
  {
    id: "reference-build-bip32",
    path: "/reference/build/bip32",
    headingName: /build:\s*bip32/i,
  },
  {
    id: "reference-build-bech32m",
    path: "/reference/build/bech32m",
    headingName: /build:\s*bech32m/i,
  },
  {
    id: "reference-build-taproot-tweak",
    path: "/reference/build/taproot-tweak",
    headingName: /build:\s*taproot-tweak/i,
  },
  {
    id: "reference-build-descriptor-checksum",
    path: "/reference/build/descriptor-checksum",
    headingName: /build:\s*descriptor-checksum/i,
  },
] as const satisfies readonly CiPublicRoute[];

export type CiPublicRouteId = (typeof ciPublicRoutes)[number]["id"];
