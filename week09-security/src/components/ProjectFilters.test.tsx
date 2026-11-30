import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ProjectFilters from "./ProjectFilters.tsx";

afterEach(cleanup);

describe("ProjectFilters", () => {
  it("marks the current filter as pressed", () => {
    render(<ProjectFilters current="active" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Active" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("calls onChange with the clicked filter", async () => {
    const onChange = vi.fn();
    render(<ProjectFilters current="all" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("done");
  });
});
