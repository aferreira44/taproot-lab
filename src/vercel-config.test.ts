import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("vercel.json CSP", () => {
  it("sets default-src and connect-src to self", () => {
    const vercelPath = path.resolve(__dirname, "../vercel.json");
    const config = JSON.parse(readFileSync(vercelPath, "utf8")) as {
      headers?: { source: string; headers: { key: string; value: string }[] }[];
    };

    const headerRules = config.headers ?? [];
    const allHeaders = headerRules.flatMap((rule) => rule.headers);
    const csp = allHeaders.find(
      (h) => h.key.toLowerCase() === "content-security-policy",
    );

    expect(csp?.value).toContain("default-src 'self'");
    expect(csp?.value).toContain("connect-src 'self'");
  });
});
