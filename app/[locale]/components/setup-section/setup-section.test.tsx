import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { SetupSection } from "./setup-section";

vi.mock("next-intl", () => ({ useTranslations: () => (key: string) => key }));

afterEach(cleanup);

const base = {
  size: "A5" as const,
  onSizeChange: () => {},
  pages: 4,
  onPagesChange: () => {},
  pagesPerSheet: 4,
  maxPages: 200,
  isPagesInvalid: false,
};

describe("SetupSection", () => {
  it("renders size and page controls without the photo picker", () => {
    render(<SetupSection {...base} />);
    expect(screen.getByLabelText("sizeLabel")).toBeDefined();
    expect(screen.getByLabelText("pagesLabel")).toBeDefined();
    expect(screen.getByText("pagesPerSheetHint")).toBeDefined();
    expect(screen.queryByLabelText("photosLabel")).toBeNull();
  });

  it("emits page changes from the stepper", () => {
    const onPagesChange = vi.fn();
    render(<SetupSection {...base} onPagesChange={onPagesChange} />);
    fireEvent.click(screen.getByLabelText("increasePages"));
    expect(onPagesChange).toHaveBeenCalledWith(8);
  });

  it("shows the page error when invalid", () => {
    render(<SetupSection {...base} isPagesInvalid />);
    expect(screen.getByText("pagesError")).toBeDefined();
  });
});
