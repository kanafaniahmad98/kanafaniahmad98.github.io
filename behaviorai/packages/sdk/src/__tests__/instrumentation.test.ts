import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Instrumentation } from "../instrumentation";
import type { CustomEventPayload } from "../types";

describe("Instrumentation", () => {
  let emitted: CustomEventPayload[];
  let emit: (payload: CustomEventPayload) => void;
  let instrumentation: Instrumentation;

  beforeEach(() => {
    emitted = [];
    emit = (payload) => emitted.push(payload);
    instrumentation = new Instrumentation(emit);
    instrumentation.start();
  });

  afterEach(() => {
    instrumentation.stop();
  });

  describe("click tracking", () => {
    it("emits a click event when an element is clicked", () => {
      const button = document.createElement("button");
      button.textContent = "Click me";
      document.body.appendChild(button);

      button.click();

      const clickEvents = emitted.filter((e) => e.type === "click");
      expect(clickEvents.length).toBeGreaterThanOrEqual(1);

      const evt = clickEvents[0];
      expect(evt.data.tagName).toBe("button");
      expect(evt.data.innerText).toBe("Click me");
      expect(evt.data.selector).toBeDefined();

      button.remove();
    });

    it("captures href for anchor elements", () => {
      const link = document.createElement("a");
      link.href = "https://example.com";
      link.textContent = "Link";
      document.body.appendChild(link);

      link.click();

      const clickEvents = emitted.filter((e) => e.type === "click");
      expect(clickEvents.length).toBeGreaterThanOrEqual(1);
      expect(clickEvents[0].data.href).toContain("example.com");

      link.remove();
    });

    it("truncates long innerText to 100 characters", () => {
      const button = document.createElement("button");
      button.textContent = "x".repeat(200);
      document.body.appendChild(button);

      button.click();

      const clickEvents = emitted.filter((e) => e.type === "click");
      const text = clickEvents[0].data.innerText as string;
      expect(text.length).toBeLessThanOrEqual(101); // 100 + ellipsis

      button.remove();
    });
  });

  describe("rage click detection", () => {
    it("emits rage_click after 3+ clicks on same element within 800ms", () => {
      const button = document.createElement("button");
      button.id = "rage-target";
      button.textContent = "Rage";
      document.body.appendChild(button);

      // Simulate 3 rapid clicks
      button.click();
      button.click();
      button.click();

      const rageEvents = emitted.filter((e) => e.type === "rage_click");
      expect(rageEvents.length).toBe(1);
      expect(rageEvents[0].data.clickCount).toBe(3);

      button.remove();
    });

    it("does not emit rage_click for spread out clicks", () => {
      vi.useFakeTimers();

      const button = document.createElement("button");
      button.id = "slow-target";
      document.body.appendChild(button);

      button.click();
      vi.advanceTimersByTime(1000);
      button.click();
      vi.advanceTimersByTime(1000);
      button.click();

      const rageEvents = emitted.filter((e) => e.type === "rage_click");
      expect(rageEvents.length).toBe(0);

      button.remove();
      vi.useRealTimers();
    });
  });

  describe("dead click detection", () => {
    it("emits dead_click when a button click causes no DOM mutation", async () => {
      vi.useFakeTimers();

      const button = document.createElement("button");
      button.textContent = "Dead";
      document.body.appendChild(button);

      button.click();

      // Advance past the dead click wait period
      vi.advanceTimersByTime(600);

      const deadEvents = emitted.filter((e) => e.type === "dead_click");
      expect(deadEvents.length).toBe(1);
      expect(deadEvents[0].data.waitMs).toBe(500);

      button.remove();
      vi.useRealTimers();
    });

    it("does not emit dead_click when DOM mutation occurs", async () => {
      vi.useFakeTimers();

      const button = document.createElement("button");
      button.textContent = "Live";
      document.body.appendChild(button);

      button.addEventListener("click", () => {
        // Use queueMicrotask so jsdom's MutationObserver can pick it up
        queueMicrotask(() => {
          const span = document.createElement("span");
          document.body.appendChild(span);
        });
      });

      button.click();

      // Flush microtasks so MutationObserver fires before the timeout
      await vi.advanceTimersByTimeAsync(600);

      const deadEvents = emitted.filter((e) => e.type === "dead_click");
      expect(deadEvents.length).toBe(0);

      button.remove();
      vi.useRealTimers();
    });
  });

  describe("page view tracking", () => {
    it("emits initial page_view on start", () => {
      // The instrumentation.start() in beforeEach already emits one
      const pageViews = emitted.filter((e) => e.type === "page_view");
      expect(pageViews.length).toBeGreaterThanOrEqual(1);
      expect(pageViews[0].data.url).toBeDefined();
      expect(pageViews[0].data.title).toBeDefined();
    });

    it("emits page_view on pushState", () => {
      const before = emitted.filter((e) => e.type === "page_view").length;
      history.pushState({}, "", "/test-page");
      const after = emitted.filter((e) => e.type === "page_view").length;
      expect(after).toBeGreaterThan(before);
    });

    it("emits page_view on replaceState", () => {
      const before = emitted.filter((e) => e.type === "page_view").length;
      history.replaceState({}, "", "/replaced-page");
      const after = emitted.filter((e) => e.type === "page_view").length;
      expect(after).toBeGreaterThan(before);
    });
  });

  describe("error tracking", () => {
    it("emits js_error on window error event", () => {
      const errorEvent = new ErrorEvent("error", {
        message: "Test error",
        filename: "test.js",
        lineno: 42,
        colno: 10,
        error: new Error("Test error"),
      });
      window.dispatchEvent(errorEvent);

      const errors = emitted.filter((e) => e.type === "js_error");
      expect(errors.length).toBe(1);
      expect(errors[0].data.message).toBe("Test error");
      expect(errors[0].data.type).toBe("error");
    });

    it("emits js_error on unhandled rejection", () => {
      const event = new Event(
        "unhandledrejection"
      ) as unknown as PromiseRejectionEvent;
      Object.defineProperty(event, "reason", {
        value: new Error("Promise failed"),
      });
      window.dispatchEvent(event);

      const errors = emitted.filter((e) => e.type === "js_error");
      expect(errors.length).toBe(1);
      expect(errors[0].data.message).toBe("Promise failed");
      expect(errors[0].data.type).toBe("unhandledrejection");
    });

    it("truncates long stack traces to 500 chars", () => {
      const longStack = "x".repeat(1000);
      const error = new Error("err");
      error.stack = longStack;

      const errorEvent = new ErrorEvent("error", {
        message: "err",
        error,
      });
      window.dispatchEvent(errorEvent);

      const errors = emitted.filter((e) => e.type === "js_error");
      const stack = errors[0].data.stack as string;
      expect(stack.length).toBeLessThanOrEqual(501); // 500 + ellipsis
    });
  });

  describe("form submission tracking", () => {
    it("emits form_submit with filled/empty field analysis", () => {
      const form = document.createElement("form");
      form.action = "/submit";
      form.method = "POST";

      const input1 = document.createElement("input");
      input1.name = "email";
      input1.value = "test@test.com";
      form.appendChild(input1);

      const input2 = document.createElement("input");
      input2.name = "phone";
      input2.value = "";
      form.appendChild(input2);

      document.body.appendChild(form);

      // Dispatch submit event (prevent actual submission)
      const submitEvent = new Event("submit", {
        bubbles: true,
        cancelable: true,
      });
      form.dispatchEvent(submitEvent);

      const formEvents = emitted.filter((e) => e.type === "form_submit");
      expect(formEvents.length).toBe(1);
      expect(formEvents[0].data.method).toBe("POST");
      expect(formEvents[0].data.filledFields).toContain("email");
      expect(formEvents[0].data.emptyFields).toContain("phone");

      form.remove();
    });

    it("does not capture field values", () => {
      const form = document.createElement("form");
      const input = document.createElement("input");
      input.name = "password";
      input.value = "secret123";
      form.appendChild(input);
      document.body.appendChild(form);

      const submitEvent = new Event("submit", { bubbles: true });
      form.dispatchEvent(submitEvent);

      const formEvents = emitted.filter((e) => e.type === "form_submit");
      const payload = JSON.stringify(formEvents[0].data);
      expect(payload).not.toContain("secret123");

      form.remove();
    });
  });

  describe("idle detection", () => {
    it("emits long_idle after 15 seconds of inactivity", () => {
      vi.useFakeTimers();

      // Trigger activity to reset idle timer
      window.dispatchEvent(new Event("mousemove"));
      vi.advanceTimersByTime(16_000);

      const idleEvents = emitted.filter((e) => e.type === "long_idle");
      expect(idleEvents.length).toBeGreaterThanOrEqual(1);

      vi.useRealTimers();
    });

    it("resets idle timer on user activity", () => {
      vi.useFakeTimers();

      window.dispatchEvent(new Event("mousemove"));
      vi.advanceTimersByTime(10_000);

      // Activity should reset the timer
      window.dispatchEvent(new Event("keydown"));
      vi.advanceTimersByTime(10_000);

      // Should NOT have emitted idle since we reset at 10s
      const idleEvents = emitted.filter((e) => e.type === "long_idle");
      expect(idleEvents.length).toBe(0);

      vi.useRealTimers();
    });
  });

  describe("teardown", () => {
    it("removes all event listeners on stop", () => {
      const removeEventListenerSpy = vi.spyOn(window, "removeEventListener");
      instrumentation.stop();

      // Should have removed error, unhandledrejection, popstate, and activity listeners
      const removedEvents = removeEventListenerSpy.mock.calls.map(
        (call) => call[0]
      );
      expect(removedEvents).toContain("error");
      expect(removedEvents).toContain("unhandledrejection");

      removeEventListenerSpy.mockRestore();
    });
  });
});
