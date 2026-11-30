import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ErrorBox from "./ErrorBox.tsx";

afterEach(cleanup);

describe("ErrorBox", () => {
  it("shows the error message", () => {
    render(<ErrorBox message="Could not reach the server." onRetry={() => {}} />);
    expect(screen.getByRole("alert").textContent).toContain("Could not reach the server.");
  });

  it("calls onRetry once when Try again is clicked", async () => {
    const onRetry = vi.fn();
    render(<ErrorBox message="Could not reach the server." onRetry={onRetry} />);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
