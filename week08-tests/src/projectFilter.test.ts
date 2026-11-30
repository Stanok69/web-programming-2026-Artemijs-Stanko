import { describe, expect, it } from "vitest";
import { filterProjects } from "./projectFilter.ts";
import type { Project } from "./types.ts";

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

const projects = [project("a", "active"), project("b", "done"), project("c", "active")];

describe("filterProjects", () => {
  it("returns a copy of every project for 'all'", () => {
    const result = filterProjects(projects, "all");
    expect(result).toHaveLength(3);
    expect(result).toEqual(projects);
    expect(result).not.toBe(projects);
  });

  it("returns only active projects for 'active'", () => {
    expect(filterProjects(projects, "active").map((p) => p.id)).toEqual(["a", "c"]);
  });

  it("returns only finished projects for 'done'", () => {
    expect(filterProjects(projects, "done").map((p) => p.id)).toEqual(["b"]);
  });

  it("returns an empty array when nothing matches", () => {
    expect(filterProjects([project("a", "active")], "done")).toEqual([]);
  });

  it("handles an empty project list", () => {
    expect(filterProjects([], "all")).toEqual([]);
  });
});
