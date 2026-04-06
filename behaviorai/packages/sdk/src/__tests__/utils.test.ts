import { describe, it, expect } from "vitest";
import { generateUUID, truncate, getCSSSelector, safeExec } from "../utils";

describe("generateUUID", () => {
  it("returns a valid UUID v4 format", () => {
    const uuid = generateUUID();
    expect(uuid).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
  });

  it("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateUUID()));
    expect(ids.size).toBe(100);
  });
});

describe("truncate", () => {
  it("does not truncate short strings", () => {
    expect(truncate("hello", 10)).toBe("hello");
  });

  it("truncates long strings with ellipsis", () => {
    const long = "a".repeat(200);
    const result = truncate(long, 100);
    expect(result.length).toBe(101); // 100 chars + ellipsis character
    expect(result.endsWith("…")).toBe(true);
  });

  it("handles exact length", () => {
    expect(truncate("12345", 5)).toBe("12345");
  });
});

describe("getCSSSelector", () => {
  it("returns #id for elements with an id", () => {
    const el = document.createElement("div");
    el.id = "my-element";
    document.body.appendChild(el);
    expect(getCSSSelector(el)).toBe("#my-element");
    el.remove();
  });

  it("includes tag name and classes", () => {
    const parent = document.createElement("div");
    const el = document.createElement("button");
    el.className = "btn primary";
    parent.appendChild(el);
    document.body.appendChild(parent);

    const selector = getCSSSelector(el);
    expect(selector).toContain("button");
    expect(selector).toContain(".btn");
    el.remove();
    parent.remove();
  });

  it("handles elements with no id or class", () => {
    const el = document.createElement("span");
    document.body.appendChild(el);
    const selector = getCSSSelector(el);
    expect(selector).toContain("span");
    el.remove();
  });
});

describe("safeExec", () => {
  it("executes function normally", () => {
    let called = false;
    safeExec(() => {
      called = true;
    });
    expect(called).toBe(true);
  });

  it("swallows errors without throwing", () => {
    expect(() => {
      safeExec(() => {
        throw new Error("boom");
      });
    }).not.toThrow();
  });
});
