import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { App } from "@/App";
import { routes } from "@/routes";

describe("smoke", () => {
  it("renders home and exposes client navigation to both guides", () => {
    render(
      <MemoryRouter initialEntries={[routes.home]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /taproot guide/i }),
    ).toHaveAttribute("href", routes.guideTaproot);
    expect(
      screen.getByRole("link", { name: /descriptors guide/i }),
    ).toHaveAttribute("href", routes.guideDescriptors);
    expect(
      screen.getByRole("link", { name: "Help: entropy source" }),
    ).toHaveAttribute("href", `${routes.reference}#entropy`);
    expect(
      screen.getByRole("link", { name: "Help: passphrase" }),
    ).toHaveAttribute("href", `${routes.reference}#seed-passphrase`);
  });

  it("registers the reference route constant", () => {
    expect(routes.reference).toBe("/reference");
  });
});
