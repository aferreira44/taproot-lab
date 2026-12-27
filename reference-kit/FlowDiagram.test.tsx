import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FlowDiagram, type FlowDiagramData } from "./FlowDiagram";

const longHex =
  "abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789";

describe("FlowDiagram", () => {
  it("lists boxes and arrows in order in the text alternative", () => {
    const data: FlowDiagramData = {
      boxes: [
        { id: "a", kind: "source", label: "Entropy", value: "bytes" },
        { id: "b", kind: "operation", label: "SHA-256" },
        { id: "c", kind: "value", label: "Hash", value: "deadbeef" },
      ],
      arrows: [
        { from: "a", to: "b" },
        { from: "b", to: "c" },
      ],
    };

    render(<FlowDiagram title="Mnemonic checksum" data={data} />);

    const alt = screen.getByText(/text alternative/i, {
      selector: "figcaption",
    });
    expect(alt).toHaveTextContent(/1\. Source: Entropy/);
    expect(alt).toHaveTextContent(/2\. Operation: SHA-256/);
    expect(alt).toHaveTextContent(/3\. Value: Hash/);
    expect(alt).toHaveTextContent(/Entropy → SHA-256/);
    expect(alt).toHaveTextContent(/SHA-256 → Hash/);
  });

  it("distinguishes kinds with visible type labels", () => {
    const data: FlowDiagramData = {
      boxes: [
        { id: "s", kind: "source", label: "From Card 1", value: "hex" },
        {
          id: "o",
          kind: "operation",
          label: "PBKDF2",
          href: "/reference#seed",
        },
        { id: "v", kind: "value", label: "Seed", value: "64 bytes" },
      ],
      arrows: [
        { from: "s", to: "o" },
        { from: "o", to: "v" },
      ],
    };

    render(<FlowDiagram title="Seed" data={data} />);

    const kindLabels = document.querySelectorAll("[data-box-kind]");
    const kinds = [...kindLabels].map((el) => el.textContent);
    expect(kinds).toContain("Source");
    expect(kinds).toContain("Operation");
    expect(kinds).toContain("Value");
  });

  it("truncates long values until Expand, then shows the full value", () => {
    const data: FlowDiagramData = {
      boxes: [{ id: "x", kind: "value", label: "Descriptor", value: longHex }],
      arrows: [],
    };

    render(<FlowDiagram title="Long value" data={data} />);

    expect(screen.getByText(/abcdef0123456789abcd…/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^expand$/i }));
    expect(screen.getByText(longHex)).toBeInTheDocument();
  });

  it("hides a sensitive value until Reveal", () => {
    const data: FlowDiagramData = {
      boxes: [
        {
          id: "key",
          kind: "value",
          label: "Account xprv",
          value: "xprv9s21ZrQH143K…",
          sensitive: true,
        },
      ],
      arrows: [],
    };

    render(<FlowDiagram title="Account key" data={data} />);

    expect(screen.queryByText(/xprv9s21/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^reveal$/i }));
    expect(screen.getByText("xprv9s21ZrQH143K…")).toBeInTheDocument();
  });

  it("links operation boxes when href is set", () => {
    const data: FlowDiagramData = {
      boxes: [
        {
          id: "op",
          kind: "operation",
          label: "bech32m",
          href: "/reference#address",
        },
      ],
      arrows: [],
    };

    render(<FlowDiagram title="Encode" data={data} />);

    expect(screen.getByRole("link", { name: /bech32m/i })).toHaveAttribute(
      "href",
      "/reference#address",
    );
  });

  it("shows operation metadata and links source boxes when href is set", () => {
    const data: FlowDiagramData = {
      boxes: [
        {
          id: "src",
          kind: "source",
          label: "From Card 1: Entropy",
          value: "128 bits",
          href: "/reference#entropy",
        },
        {
          id: "op",
          kind: "operation",
          label: "PBKDF2-HMAC-SHA512",
          value: "2048 rounds",
        },
      ],
      arrows: [{ from: "src", to: "op" }],
    };

    render(<FlowDiagram title="Seed" data={data} />);

    expect(
      screen.getByRole("link", { name: /From Card 1: Entropy/i }),
    ).toHaveAttribute("href", "/reference#entropy");
    expect(screen.getByText("2048 rounds")).toBeInTheDocument();
  });

  it("copies the full value from Copy", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", {
      ...navigator,
      clipboard: { writeText },
    });

    const data: FlowDiagramData = {
      boxes: [{ id: "x", kind: "value", label: "xpub", value: longHex }],
      arrows: [],
    };

    render(<FlowDiagram id="copy-test" title="Copy test" data={data} />);
    const diagram = screen.getByTestId("flow-diagram-copy-test");
    fireEvent.click(within(diagram).getByRole("button", { name: /^copy$/i }));

    expect(writeText).toHaveBeenCalledWith(longHex);
    vi.unstubAllGlobals();
  });
});
