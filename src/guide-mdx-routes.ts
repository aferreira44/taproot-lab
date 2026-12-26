import type { ComponentType } from "react";

const guideModules = import.meta.glob<{ default: ComponentType }>("../guides/**/*.mdx", {
  eager: true,
});

function routePathFromModule(modulePath: string): string {
  const slug = modulePath.replace("../guides/", "").replace(/\.mdx$/, "");
  return `guide/${slug}`;
}

export const guideMdxRoutes = Object.fromEntries(
  Object.entries(guideModules)
    .filter(([modulePath]) => !modulePath.includes("__fixtures__"))
    .filter(
      ([modulePath]) =>
        !import.meta.env.PROD || !modulePath.endsWith("/demo.mdx"),
    )
    .map(([modulePath, module]) => [routePathFromModule(modulePath), module.default]),
) as Record<string, ComponentType>;