import { describe, expect, it } from "vitest";
import { validate, type FormValues } from "./validation.ts";

const valid: FormValues = {
  title: "Portfolio",
  description: "A small portfolio site",
  category: "Frontend",
  dueDate: "2026-12-01",
  progress: "40",
};

describe("validate", () => {
  it("accepts a valid form and builds a project", () => {
    const result = validate(valid);
    expect(result.ok).toBe(true);
    if (!result.ok) return; // sašaurina tipu pirms piekļuves result.project
    expect(result.project.progress).toBe(40);
    expect(result.project.status).toBe("active");
  });

  it("accepts a title of exactly three characters", () => {
    const result = validate({ ...valid, title: "abc" });
    expect(result.ok).toBe(true);
  });

  it("rejects a title shorter than three characters", () => {
    const result = validate({ ...valid, title: "ab" });
    expect(result).toEqual({ ok: false, errors: { title: "Title must be at least 3 characters." } });
  });

  it("marks a project with 100% progress as done", () => {
    const result = validate({ ...valid, progress: "100" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.project.status).toBe("done");
  });

  it("rejects a description longer than 200 characters", () => {
    const result = validate({ ...valid, description: "x".repeat(201) });
    expect(result).toEqual({
      ok: false,
      errors: { description: "Description must be 200 characters or fewer." },
    });
  });

  it("accepts a description of exactly 200 characters", () => {
    const result = validate({ ...valid, description: "x".repeat(200) });
    expect(result.ok).toBe(true);
  });

  it("rejects an unknown category", () => {
    const result = validate({ ...valid, category: "Python" });
    expect(result).toEqual({ ok: false, errors: { category: "Choose a category." } });
  });

  it("rejects an invalid due date", () => {
    const result = validate({ ...valid, dueDate: "12/01/2026" });
    expect(result).toEqual({ ok: false, errors: { dueDate: "Choose a due date." } });
  });

  it.each(["", "-1", "101", "50.5", "abc"])("rejects progress %j", (progress) => {
    const result = validate({ ...valid, progress });
    expect(result).toEqual({
      ok: false,
      errors: { progress: "Progress must be a whole number from 0 to 100." },
    });
  });
});
