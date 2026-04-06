import type {
  CustomEventPayload,
  ClickEventData,
  RageClickEventData,
  DeadClickEventData,
  PageViewEventData,
  ErrorEventData,
  FormSubmitEventData,
  IdleEventData,
} from "./types";
import { getCSSSelector, truncate, safeExec } from "./utils";

const RAGE_CLICK_THRESHOLD = 3;
const RAGE_CLICK_WINDOW_MS = 800;
const DEAD_CLICK_WAIT_MS = 500;
const IDLE_TIMEOUT_MS = 15_000;
const MAX_TEXT_LENGTH = 100;
const MAX_STACK_LENGTH = 500;

interface ClickRecord {
  selector: string;
  timestamps: number[];
}

export class Instrumentation {
  private emit: (payload: CustomEventPayload) => void;
  private teardowns: Array<() => void> = [];
  private lastClickRecord: ClickRecord = { selector: "", timestamps: [] };
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private lastActivityTs = Date.now();

  constructor(emit: (payload: CustomEventPayload) => void) {
    this.emit = emit;
  }

  start(): void {
    this.attachClickTracking();
    this.attachNavigationTracking();
    this.attachErrorTracking();
    this.attachFormTracking();
    this.attachIdleTracking();

    // Emit initial page view
    this.emitPageView();
  }

  stop(): void {
    for (const teardown of this.teardowns) {
      safeExec(teardown);
    }
    this.teardowns = [];

    if (this.idleTimer) {
      clearTimeout(this.idleTimer);
      this.idleTimer = null;
    }
  }

  // ── Click tracking: regular clicks, rage clicks, dead clicks ──

  private attachClickTracking(): void {
    const handler = (e: MouseEvent) => {
      safeExec(() => this.handleClick(e));
    };

    document.addEventListener("click", handler, { capture: true });
    this.teardowns.push(() =>
      document.removeEventListener("click", handler, { capture: true })
    );
  }

  private handleClick(e: MouseEvent): void {
    const target = e.target;
    if (!(target instanceof Element)) return;

    const now = Date.now();
    const clickData = this.buildClickData(target);

    // Emit click event
    this.emit({
      type: "click",
      data: clickData as unknown as Record<string, unknown>,
      timestamp: now,
    });

    // Rage click detection
    this.detectRageClick(clickData, now);

    // Dead click detection
    this.detectDeadClick(target, clickData, now);
  }

  private buildClickData(el: Element): ClickEventData {
    const data: ClickEventData = {
      selector: getCSSSelector(el),
      tagName: el.tagName.toLowerCase(),
      innerText: truncate((el.textContent ?? "").trim(), MAX_TEXT_LENGTH),
    };

    if (el instanceof HTMLAnchorElement && el.href) {
      data.href = el.href;
    }

    return data;
  }

  private detectRageClick(clickData: ClickEventData, now: number): void {
    const record = this.lastClickRecord;

    if (record.selector === clickData.selector) {
      record.timestamps.push(now);
      // Remove timestamps outside the window
      record.timestamps = record.timestamps.filter(
        (ts) => now - ts < RAGE_CLICK_WINDOW_MS
      );

      if (record.timestamps.length >= RAGE_CLICK_THRESHOLD) {
        const rageData: RageClickEventData = {
          ...clickData,
          clickCount: record.timestamps.length,
          windowMs: RAGE_CLICK_WINDOW_MS,
        };
        this.emit({
          type: "rage_click",
          data: rageData as unknown as Record<string, unknown>,
          timestamp: now,
        });
        // Reset after emitting to avoid repeated rage click events
        record.timestamps = [];
      }
    } else {
      this.lastClickRecord = {
        selector: clickData.selector,
        timestamps: [now],
      };
    }
  }

  private detectDeadClick(
    target: Element,
    clickData: ClickEventData,
    now: number
  ): void {
    // Skip elements that naturally don't cause DOM mutations
    const interactiveTags = new Set([
      "a",
      "button",
      "input",
      "select",
      "textarea",
    ]);
    const tagName = target.tagName.toLowerCase();

    // Only check for dead clicks on interactive-looking elements
    const isInteractive =
      interactiveTags.has(tagName) ||
      target.hasAttribute("role") ||
      target.hasAttribute("onclick") ||
      target.closest("[role='button']") !== null;

    if (!isInteractive) return;

    let mutationDetected = false;

    const observer = new MutationObserver(() => {
      mutationDetected = true;
      observer.disconnect();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });

    setTimeout(() => {
      observer.disconnect();
      if (!mutationDetected) {
        const deadData: DeadClickEventData = {
          ...clickData,
          waitMs: DEAD_CLICK_WAIT_MS,
        };
        this.emit({
          type: "dead_click",
          data: deadData as unknown as Record<string, unknown>,
          timestamp: now,
        });
      }
    }, DEAD_CLICK_WAIT_MS);
  }

  // ── Navigation / page view tracking ──

  private attachNavigationTracking(): void {
    // Intercept History API
    const origPushState = history.pushState.bind(history);
    const origReplaceState = history.replaceState.bind(history);

    history.pushState = (...args: Parameters<typeof history.pushState>) => {
      origPushState(...args);
      safeExec(() => this.emitPageView());
    };

    history.replaceState = (
      ...args: Parameters<typeof history.replaceState>
    ) => {
      origReplaceState(...args);
      safeExec(() => this.emitPageView());
    };

    const popstateHandler = () => {
      safeExec(() => this.emitPageView());
    };
    window.addEventListener("popstate", popstateHandler);

    this.teardowns.push(() => {
      history.pushState = origPushState;
      history.replaceState = origReplaceState;
      window.removeEventListener("popstate", popstateHandler);
    });
  }

  private emitPageView(): void {
    const data: PageViewEventData = {
      url: location.href,
      title: document.title,
      referrer: document.referrer,
    };
    this.emit({
      type: "page_view",
      data: data as unknown as Record<string, unknown>,
      timestamp: Date.now(),
    });
  }

  // ── Error tracking ──

  private attachErrorTracking(): void {
    const errorHandler = (event: ErrorEvent) => {
      safeExec(() => {
        const data: ErrorEventData = {
          message: truncate(event.message || "Unknown error", MAX_STACK_LENGTH),
          stack: truncate(event.error?.stack || "", MAX_STACK_LENGTH),
          source: event.filename,
          lineno: event.lineno,
          colno: event.colno,
          type: "error",
        };
        this.emit({
          type: "js_error",
          data: data as unknown as Record<string, unknown>,
          timestamp: Date.now(),
        });
      });
    };

    const rejectionHandler = (event: PromiseRejectionEvent) => {
      safeExec(() => {
        const reason = event.reason;
        const message =
          reason instanceof Error
            ? reason.message
            : typeof reason === "string"
              ? reason
              : "Unhandled promise rejection";
        const stack = reason instanceof Error ? reason.stack || "" : "";

        const data: ErrorEventData = {
          message: truncate(message, MAX_STACK_LENGTH),
          stack: truncate(stack, MAX_STACK_LENGTH),
          type: "unhandledrejection",
        };
        this.emit({
          type: "js_error",
          data: data as unknown as Record<string, unknown>,
          timestamp: Date.now(),
        });
      });
    };

    window.addEventListener("error", errorHandler);
    window.addEventListener("unhandledrejection", rejectionHandler);

    this.teardowns.push(() => {
      window.removeEventListener("error", errorHandler);
      window.removeEventListener("unhandledrejection", rejectionHandler);
    });
  }

  // ── Form submission tracking ──

  private attachFormTracking(): void {
    const handler = (e: Event) => {
      safeExec(() => {
        const form = e.target;
        if (!(form instanceof HTMLFormElement)) return;

        const filledFields: string[] = [];
        const emptyFields: string[] = [];

        const elements = form.elements;
        for (let i = 0; i < elements.length; i++) {
          const el = elements[i];
          if (
            el instanceof HTMLInputElement ||
            el instanceof HTMLTextAreaElement ||
            el instanceof HTMLSelectElement
          ) {
            const name = el.name || el.id || `field_${i}`;
            if (el.value.trim()) {
              filledFields.push(name);
            } else {
              emptyFields.push(name);
            }
          }
        }

        const data: FormSubmitEventData = {
          action: form.action || "",
          method: (form.method || "GET").toUpperCase(),
          filledFields,
          emptyFields,
        };

        this.emit({
          type: "form_submit",
          data: data as unknown as Record<string, unknown>,
          timestamp: Date.now(),
        });
      });
    };

    document.addEventListener("submit", handler, { capture: true });
    this.teardowns.push(() =>
      document.removeEventListener("submit", handler, { capture: true })
    );
  }

  // ── Idle detection ──

  private attachIdleTracking(): void {
    const activityEvents = ["mousemove", "keydown", "scroll", "touchstart"];

    const resetIdle = () => {
      this.lastActivityTs = Date.now();
      if (this.idleTimer) clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        safeExec(() => this.onIdle());
      }, IDLE_TIMEOUT_MS);
    };

    for (const eventName of activityEvents) {
      window.addEventListener(eventName, resetIdle, { passive: true });
    }

    this.teardowns.push(() => {
      for (const eventName of activityEvents) {
        window.removeEventListener(eventName, resetIdle);
      }
      if (this.idleTimer) {
        clearTimeout(this.idleTimer);
        this.idleTimer = null;
      }
    });

    // Start initial idle timer
    resetIdle();
  }

  private onIdle(): void {
    const idleDuration = Date.now() - this.lastActivityTs;
    const data: IdleEventData = {
      idleDurationMs: idleDuration,
    };
    this.emit({
      type: "long_idle",
      data: data as unknown as Record<string, unknown>,
      timestamp: Date.now(),
    });

    // Continue watching — set another timer
    this.idleTimer = setTimeout(() => {
      safeExec(() => this.onIdle());
    }, IDLE_TIMEOUT_MS);
  }
}
