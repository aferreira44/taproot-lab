import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import DemoGuide from "../guides/demo.mdx";

describe("demo guide MDX", () => {
  it("renders reference-kit components and RunnableCode output", () => {
    render(<DemoGuide />);

    expect(
      screen.getByRole("heading", { name: /guide kit demo/i, level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("note")).toHaveTextContent(/portable/i);
    expect(screen.getByRole("region", { name: /demo vector/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /run/i }));
    expect(screen.getByRole("status")).toHaveTextContent("42");
  });
});