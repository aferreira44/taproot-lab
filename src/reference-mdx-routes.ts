import type { ComponentType } from "react";

const referenceModules = import.meta.glob<{ default: ComponentType }>(
  "../reference/**/*.mdx",
  { eager: true },
);

function routePathFromModule(modulePath: string): string {
  const slug = modulePath.replace("../reference/", "").replace(/\.mdx$/, "");
  return slug === "reference" ? "reference" : `reference/${slug}`;
}

export const referenceMdxRoutes = Object.fromEntries(
  Object.entries(referenceModules)
    .filter(([modulePath]) => !modulePath.includes("__fixtures__"))
    .map(([modulePath, module]) => [
      routePathFromModule(modulePath),
      module.default,
    ]),
) as Record<string, ComponentType>;
