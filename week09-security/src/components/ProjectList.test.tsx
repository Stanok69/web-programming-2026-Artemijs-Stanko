import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../types.ts";
import ProjectList from "./ProjectList.tsx";

afterEach(cleanup);

const onRetry = vi.fn();

function project(id: string, status: Project["status"]): Project {
  return {
    id,
    title: `Project ${id}`,
    description: "Test project",
    category: "Frontend",
    status,
    dueDate: "2026-12-01",
    progress: 50,
  };
}

describe("ProjectList", () => {
  it("shows only finished projects for the done filter", () => {
    render(
      <MemoryRouter>
        <ProjectList
          state={{ status: "success", data: [project("a", "active"), project("b", "done")] }}
          filter="done"
          onRetry={onRetry}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Project b" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Project a" })).toBeNull();
  });

  it("shows a loading status while data is coming", () => {
    render(
      <MemoryRouter>
        <ProjectList state={{ status: "loading" }} filter="all" onRetry={onRetry} />
      </MemoryRouter>,
    );

    expect(screen.getByRole("status").textContent).toContain("Loading projects…");
  });
});
