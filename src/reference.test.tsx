import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { referenceMdxRoutes } from "@/reference-mdx-routes";
import { BIP350_BECH32M_VECTORS } from "crypto/bip350-vectors";

describe("reference page", () => {
  it("registers the /reference MDX route", () => {
    expect(referenceMdxRoutes).toHaveProperty("reference");
  });

  it("renders sections, index links, and a TestVector tied to crypto/", () => {
    const ReferencePage = referenceMdxRoutes.reference;
    const witness = BIP350_BECH32M_VECTORS[0];

    render(
      <MemoryRouter initialEntries={["/reference"]}>
        <Routes>
          <Route path="reference" element={<ReferencePage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { name: /^reference$/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^entropy$/i })).toHaveAttribute(
      "href",
      "#entropy",
    );
    expect(screen.getByTestId("reference-section-entropy")).toBeInTheDocument();
    expect(
      screen.getByTestId("reference-section-descriptor"),
    ).toBeInTheDocument();
    expect(screen.getAllByText(witness.address).length).toBeGreaterThan(0);
  });
});
