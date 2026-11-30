import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { renderRichText } from "./richText.tsx";

afterEach(cleanup);

describe("renderRichText", () => {
  it("shows HTML from the user as text, not as elements", () => {
    const { container } = render(<p>{renderRichText('<img src="x" onerror="alert(1)">')}</p>);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toBe('<img src="x" onerror="alert(1)">');
  });

  it("makes **text** bold", () => {
    const { container } = render(<p>{renderRichText("a **b** c")}</p>);
    expect(container.querySelector("strong")?.textContent).toBe("b");
    expect(container.textContent).toBe("a b c");
  });

  it("turns a new line into a <br> element", () => {
    const { container } = render(<p>{renderRichText("first\nsecond")}</p>);
    expect(container.querySelectorAll("br")).toHaveLength(1);
    expect(container.textContent).toBe("firstsecond");
  });

  it("leaves text without ** unchanged", () => {
    const { container } = render(<p>{renderRichText("Just text")}</p>);
    expect(container.querySelector("strong")).toBeNull();
    expect(container.querySelector("br")).toBeNull();
    expect(container.textContent).toBe("Just text");
  });

  it("treats an unmatched ** as a bold marker for the rest of the line", () => {
    const { container } = render(<p>{renderRichText("a **b")}</p>);
    expect(container.querySelector("strong")?.textContent).toBe("b");
  });
});
