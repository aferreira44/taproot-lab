import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import { App } from "@/App";
import { routes } from "@/routes";

afterEach(() => {
  cleanup();
});

describe("smoke", () => {
  it("renders home and exposes client navigation to the Reference", () => {
    render(
      <MemoryRouter initialEntries={[routes.home]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^reference$/i })).toHaveAttribute(
      "href",
      routes.reference,
    );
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

  it("falls back from a retired /guide path to the lab", () => {
    render(
      <MemoryRouter initialEntries={["/guide/taproot"]}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: /taproot & descriptors lab/i }),
    ).toBeInTheDocument();
  });
});
