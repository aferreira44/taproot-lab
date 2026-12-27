import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ciPublicRoutes } from "../src/ci-routes";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const baseUrl = (
  process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:4173"
).replace(/\/$/, "");
const urls = ciPublicRoutes.map((route) => `${baseUrl}${route.path}`);

const formFactors = [
  {
    name: "mobile",
    settings: {
      formFactor: "mobile",
      screenEmulation: {
        mobile: true,
        width: 390,
        height: 844,
        deviceScaleFactor: 2,
      },
    },
  },
  {
    name: "desktop",
    settings: {
      formFactor: "desktop",
      screenEmulation: {
        mobile: false,
        width: 1350,
        height: 940,
        deviceScaleFactor: 1,
      },
    },
  },
] as const;

function previewReady(): boolean {
  const probe = spawnSync("curl", ["-fsS", "-o", "/dev/null", `${baseUrl}/`], {
    stdio: "ignore",
  });
  return probe.status === 0;
}

if (!previewReady()) {
  console.error(
    `Lighthouse CI expects a preview server at ${baseUrl}. Start with: pnpm build && pnpm preview --host 127.0.0.1 --port 4173`,
  );
  process.exit(1);
}

const tmpDir = path.join(root, ".lighthouseci");
rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(tmpDir, { recursive: true });

for (const form of formFactors) {
  const configPath = path.join(tmpDir, `lighthouserc.${form.name}.json`);
  writeFileSync(
    configPath,
    JSON.stringify(
      {
        ci: {
          collect: {
            url: urls,
            numberOfRuns: 1,
            settings: {
              ...form.settings,
              chromeFlags: "--headless --no-sandbox",
            },
          },
          assert: {
            assertions: {
              "categories:accessibility": ["error", { minScore: 1 }],
              "categories:best-practices": ["error", { minScore: 1 }],
            },
          },
          upload: {
            target: "temporary-public-storage",
          },
        },
      },
      null,
      2,
    ),
  );

  const result = spawnSync(
    "pnpm",
    ["exec", "lhci", "autorun", `--config=${configPath}`],
    { cwd: root, stdio: "inherit", env: process.env },
  );
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
