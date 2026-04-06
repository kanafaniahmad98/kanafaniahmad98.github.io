/**
 * Generate a UUID v4 string.
 */
export function generateUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // Fallback for environments without crypto.randomUUID
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Build a CSS selector path for a DOM element.
 * Returns a reasonably unique selector without exposing sensitive data.
 */
export function getCSSSelector(el: Element): string {
  try {
    const esc = typeof CSS !== "undefined" && CSS.escape
      ? CSS.escape
      : (s: string) => s.replace(/([^\w-])/g, "\\$1");

    if (el.id) {
      return `#${esc(el.id)}`;
    }

    const parts: string[] = [];
    let current: Element | null = el;

    while (current && current !== document.documentElement) {
      let selector = current.tagName.toLowerCase();

      if (current.id) {
        selector = `#${esc(current.id)}`;
        parts.unshift(selector);
        break;
      }

      if (current.className && typeof current.className === "string") {
        const classes = current.className
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((c) => `.${esc(c)}`)
          .join("");
        selector += classes;
      }

      const parent = current.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter(
          (s) => s.tagName === current!.tagName
        );
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          selector += `:nth-of-type(${index})`;
        }
      }

      parts.unshift(selector);
      current = current.parentElement;

      // Limit depth to avoid excessively long selectors
      if (parts.length >= 5) break;
    }

    return parts.join(" > ");
  } catch {
    return el.tagName?.toLowerCase() ?? "unknown";
  }
}

/**
 * Truncate a string to a maximum length.
 */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + "…";
}

/**
 * Safely execute a callback, swallowing errors to avoid crashing the host page.
 */
export function safeExec(fn: () => void): void {
  try {
    fn();
  } catch (e) {
    if (typeof console !== "undefined" && console.warn) {
      console.warn("[BehaviorAI] internal error:", e);
    }
  }
}

/**
 * Safely execute an async callback.
 */
export async function safeExecAsync(fn: () => Promise<void>): Promise<void> {
  try {
    await fn();
  } catch (e) {
    if (typeof console !== "undefined" && console.warn) {
      console.warn("[BehaviorAI] internal error:", e);
    }
  }
}
