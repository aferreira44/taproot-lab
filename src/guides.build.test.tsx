import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { guideMdxRoutes } from "@/guide-mdx-routes";
import { addressBuildLinks } from "@/components/pipeline/AddressSteps";
import { descriptorBuildLinks } from "@/components/pipeline/DescriptorSteps";
import { BIP86_ABANDON_RECEIVE_TAPROOT } from "@/crypto/bip350-vectors";
import { BIP380_CHECKSUM_VECTORS } from "@/crypto/bip380-vectors";
import { routes } from "@/routes";
import Bech32mGuide from "../guides/build/bech32m.mdx";
import DescriptorChecksumGuide from "../guides/build/descriptor-checksum.mdx";
import TaprootTweakGuide from "../guides/build/taproot-tweak.mdx";

const sampleAddress = {
  tweakHex: BIP86_ABANDON_RECEIVE_TAPROOT.tweakHex,
  address: "bc1p5cyxnuxmeuwuvkwfem96lqzszd02n6xdcjrs20cac6yqjjwudpxqkedrcr",
};

const sampleDescriptor = {
  body: `tr([73c5da0a/86h/0h/0h]xpub6BgBgsespWvERF3LHQu6CnqdvfEvtMcQjYrcRzx53QJjSxarj2afYWcLteoGVky7D3UKDP9QyrLprQ3VCECoY49yfdDEHGCtMMj92pReUsQ/0/*)`,
  checksum: BIP380_CHECKSUM_VECTORS[1]!.checksum,
  full: `${BIP380_CHECKSUM_VECTORS[1]!.script}#${BIP380_CHECKSUM_VECTORS[1]!.checksum}`,
};

describe("build guides", () => {
  beforeEach(() => {
    cleanup();
  });

  it("registers MDX routes for build primitives", () => {
    expect(guideMdxRoutes).toHaveProperty("guide/build/bech32m");
    expect(guideMdxRoutes).toHaveProperty("guide/build/taproot-tweak");
    expect(guideMdxRoutes).toHaveProperty("guide/build/descriptor-checksum");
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
    fireEvent.click(screen.getByRole("button", { name: /run/i }));
    expect(screen.getByRole("status")).toHaveTextContent(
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
    const runButtons = screen.getAllByRole("button", { name: /run/i });
    fireEvent.click(runButtons[0]!);
    expect(screen.getAllByRole("status")[0]).toHaveTextContent(
      sampleDescriptor.checksum,
    );
  });

  it("serves build guides through the router", () => {
    const Bech32mPage = guideMdxRoutes["guide/build/bech32m"];
    render(
      <MemoryRouter initialEntries={[routes.guideBuildBech32m]}>
        <Routes>
          <Route path="guide/build/bech32m" element={<Bech32mPage />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("heading", { name: /build: bech32m/i }),
    ).toBeInTheDocument();
  });

  it("exposes Address and Descriptor build-page targets", () => {
    expect(addressBuildLinks[0]!.href).toBe(routes.guideBuildTaprootTweak);
    expect(addressBuildLinks[1]!.href).toBe(routes.guideBuildBech32m);
    expect(descriptorBuildLinks[0]!.href).toBe(
      routes.guideBuildDescriptorChecksum,
    );
  });
});
