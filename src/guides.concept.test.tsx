import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { guideMdxRoutes } from "@/guide-mdx-routes";
import DescriptorsGuide from "../guides/descriptors.mdx";
import TaprootGuide from "../guides/taproot.mdx";

describe("concept guides", () => {
  beforeEach(() => {
    cleanup();
  });

  it("registers MDX routes for taproot and descriptors", () => {
    expect(guideMdxRoutes).toHaveProperty("guide/taproot");
    expect(guideMdxRoutes).toHaveProperty("guide/descriptors");
  });

  it("renders Taproot guide topics", () => {
    render(<TaprootGuide />);

    expect(
      screen.getByRole("heading", { name: /taproot guide/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /schnorr signatures/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /key-path vs\. script-path/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /mast/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /even-y parity/i })).toBeInTheDocument();
    expect(screen.getByText(/x-only public key/i)).toBeInTheDocument();
  });

  it("renders Descriptors guide topics", () => {
    render(<DescriptorsGuide />);

    expect(
      screen.getByRole("heading", { name: /descriptors guide/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /why a bare xpub fails/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /descriptor syntax/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /checksum and watch-only wallets/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/0;1/)).toBeInTheDocument();
    expect(screen.getAllByText(/8-character/i).length).toBeGreaterThan(0);
  });

  it("serves Taproot guide through the router without placeholder copy", () => {
    const TaprootPage = guideMdxRoutes["guide/taproot"];
    render(
      <MemoryRouter initialEntries={["/guide/taproot"]}>
        <Routes>
          <Route path="guide/taproot" element={<TaprootPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.queryByText(/placeholder/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /taproot guide/i })).toBeInTheDocument();
  });

  it("serves Descriptors guide through the router without placeholder copy", () => {
    const DescriptorsPage = guideMdxRoutes["guide/descriptors"];
    render(
      <MemoryRouter initialEntries={["/guide/descriptors"]}>
        <Routes>
          <Route path="guide/descriptors" element={<DescriptorsPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(screen.queryByText(/placeholder/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /descriptors guide/i })).toBeInTheDocument();
  });
});