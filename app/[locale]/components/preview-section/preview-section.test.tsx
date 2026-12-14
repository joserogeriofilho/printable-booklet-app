import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PreviewSection } from "./preview-section";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

afterEach(cleanup);

const base = {
  files: null,
  totalPages: 4,
  fitMode: "stretch" as const,
  bgColor: "#ffffff",
  onFilesChange: vi.fn(),
  onFitModeChange: vi.fn(),
  onBgColorChange: vi.fn(),
  onReorder: vi.fn(),
};

describe("PreviewSection", () => {
  it("renders the photo picker, fit mode, and page preview", () => {
    render(<PreviewSection {...base} />);

    expect(screen.getByLabelText("photosLabel")).toBeDefined();
    expect(screen.getByRole("group", { name: "fitModeLabel" })).toBeDefined();
    expect(
      screen.getByRole("heading", { name: "previewLabel" }),
    ).toBeDefined();
    expect(screen.getByText("previewHelp")).toBeDefined();
    expect(screen.getByText("previewNoFiles")).toBeDefined();
  });

  it("shows the background colour control for fit inside", () => {
    render(<PreviewSection {...base} fitMode="contain" />);

    expect(screen.getByLabelText("bgColorLabel")).toBeDefined();
  });

  it("hides the background colour control for other fit modes", () => {
    render(<PreviewSection {...base} />);

    expect(screen.queryByLabelText("bgColorLabel")).toBeNull();
  });
});
