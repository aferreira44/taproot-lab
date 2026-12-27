import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { addressBuildLinks } from "@/components/pipeline/AddressSteps";
import {
  accountBuildLinks,
  descriptorBuildLinks,
} from "@/components/pipeline/DescriptorSteps";
import { BIP86_ABANDON_RECEIVE_TAPROOT } from "@/crypto/bip350-vectors";
import { BIP380_CHECKSUM_VECTORS } from "@/crypto/bip380-vectors";
import { referenceMdxRoutes } from "@/reference-mdx-routes";
import { routes } from "@/routes";
import Bech32mGuide from "../reference/build/bech32m.mdx";
import Bip32Guide from "../reference/build/bip32.mdx";
import DescriptorChecksumGuide from "../reference/build/descriptor-checksum.mdx";
import TaprootTweakGuide from "../reference/build/taproot-tweak.mdx";

const sampleAddress = {
  tweakHex: BIP86_ABANDON_RECEIVE_TAPROOT.tweakHex,
  address: "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
};

const sampleDescriptor = {
  checksum: BIP380_CHECKSUM_VECTORS[1]!.checksum,
};

describe("build guides", () => {
  beforeEach(() => {
    cleanup();
  });

  it("registers MDX routes for build primitives", () => {
    expect(referenceMdxRoutes).toHaveProperty("reference/build/bech32m");
    expect(referenceMdxRoutes).toHaveProperty("reference/build/taproot-tweak");
    expect(referenceMdxRoutes).toHaveProperty(
      "reference/build/descriptor-checksum",
    );
    expect(referenceMdxRoutes).toHaveProperty("reference/build/bip32");
  });

  it("renders bech32m build page and runnable vector", () => {
    render(<Bech32mGuide />);
    expect(
      screen.getByRole("heading", { name: /build: bech32m/i, level: 1 }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /run/i })[0]!);
    expect(screen.getAllByRole("status")[0]).toHaveTextContent(
      sampleAddress.address,
    );
  });

  it("renders taproot-tweak build page and runnable tweak", () => {
    render(<TaprootTweakGuide />);
    expect(
      screen.getByRole("heading", { name: /build: taproot-tweak/i, level: 1 }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /run/i })[0]!);
    expect(screen.getAllByRole("status")[0]).toHaveTextContent(
      sampleAddress.tweakHex,
    );
  });

  it("renders descriptor-checksum build page", () => {
    render(<DescriptorChecksumGuide />);
    expect(
      screen.getByRole("heading", {
        name: /build: descriptor-checksum/i,
        level: 1,
      }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /run/i })[0]!);
    expect(screen.getAllByRole("status")[0]).toHaveTextContent(
      sampleDescriptor.checksum,
    );
  });

  it("renders bip32 build page and official master xpub", () => {
    render(<Bip32Guide />);
    expect(
      screen.getByRole("heading", { name: /build: bip32/i, level: 1 }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /run/i })[0]!);
    expect(screen.getAllByRole("status")[0]).toHaveTextContent(
      "xpub661MyMwAqRbcFtXgS5sYJABqqG9YLmC4Q1Rdap9gSE8NqtwybGhePY2gZ29ESFjqJoCu1Rupje8YtGqsefD265TMg7usUDFdp6W1EGMcet8",
    );
  });

  it("serves build guides through the router", () => {
    const Bech32mPage = referenceMdxRoutes["reference/build/bech32m"];
    render(
      <MemoryRouter initialEntries={[routes.referenceBuildBech32m]}>
        <Routes>
          <Route path="reference/build/bech32m" element={<Bech32mPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: /build: bech32m/i }),
    ).toBeInTheDocument();
  });

  it("exposes Address, Descriptor, and Account Key build-page targets", () => {
    expect(addressBuildLinks[0]!.href).toBe(routes.referenceBuildTaprootTweak);
    expect(addressBuildLinks[1]!.href).toBe(routes.referenceBuildBech32m);
    expect(descriptorBuildLinks[0]!.href).toBe(
      routes.referenceBuildDescriptorChecksum,
    );
    expect(accountBuildLinks[0]!.href).toBe(routes.referenceBuildBip32);
  });
});
