import { record } from "rrweb";
import type { eventWithTime } from "@rrweb/types";
import type { recordOptions } from "rrweb";
import { gzipSync } from "fflate";
import type { ResolvedConfig, IdentifyData, CustomEventPayload } from "./types";
import { generateUUID, safeExec } from "./utils";
import { Instrumentation } from "./instrumentation";

export class BehaviorRecorder {
  private config: ResolvedConfig;
  private sessionId: string;
  private eventBuffer: eventWithTime[] = [];
  private flushTimer: ReturnType<typeof setInterval> | null = null;
  private stopRecording: (() => void) | null = null;
  private instrumentation: Instrumentation | null = null;
  private identifyData: IdentifyData | null = null;
  private running = false;

  constructor(config: ResolvedConfig) {
    this.config = config;
    this.sessionId = generateUUID();
  }

  start(): void {
    if (this.running) return;

    // Sample rate check — skip recording entirely if not sampled
    if (Math.random() > this.config.sampleRate) return;

    this.running = true;

    safeExec(() => {
      const rrwebOptions = this.buildRrwebOptions();

      this.stopRecording = record({
        ...rrwebOptions,
        emit: (event: eventWithTime) => {
          safeExec(() => this.onEvent(event));
        },
      }) ?? null;

      // Start auto-instrumentation
      this.instrumentation = new Instrumentation((payload: CustomEventPayload) => {
        safeExec(() => this.addCustomEvent(payload));
      });
      this.instrumentation.start();

      // Flush timer
      this.flushTimer = setInterval(() => {
        safeExec(() => this.flush());
      }, this.config.flushIntervalMs);

      // Beacon on unload
      window.addEventListener("beforeunload", this.onBeforeUnload);
    });
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;

    safeExec(() => {
      if (this.stopRecording) {
        this.stopRecording();
        this.stopRecording = null;
      }

      if (this.instrumentation) {
        this.instrumentation.stop();
        this.instrumentation = null;
      }

      if (this.flushTimer) {
        clearInterval(this.flushTimer);
        this.flushTimer = null;
      }

      window.removeEventListener("beforeunload", this.onBeforeUnload);

      // Final flush
      this.flush();
    });
  }

  identify(userId: string, traits?: Record<string, unknown>): void {
    this.identifyData = { userId, traits };
    this.addCustomEvent({
      type: "identify",
      data: { userId, ...traits },
      timestamp: Date.now(),
    });
  }

  getSessionId(): string {
    return this.sessionId;
  }

  private buildRrwebOptions(): Partial<recordOptions<eventWithTime>> {
    const options: Partial<recordOptions<eventWithTime>> = {};

    if (this.config.privacyMode === "strict") {
      options.maskAllInputs = true;
      options.maskTextSelector = "*";
    } else if (this.config.privacyMode === "balanced") {
      options.maskAllInputs = true;
    } else {
      // 'off' — still mask inputs by default for baseline privacy
      options.maskAllInputs = true;
    }

    return options;
  }

  private onEvent(event: eventWithTime): void {
    this.eventBuffer.push(event);

    if (this.eventBuffer.length >= this.config.maxBatchSize) {
      this.flush();
    }
  }

  private addCustomEvent(payload: CustomEventPayload): void {
    // Inject as an rrweb custom event
    const customEvent: eventWithTime = {
      type: 5, // EventType.Custom
      data: {
        tag: `behaviorai:${payload.type}`,
        payload: payload.data,
      },
      timestamp: payload.timestamp,
    };
    this.onEvent(customEvent);
  }

  private flush(): void {
    if (this.eventBuffer.length === 0) return;

    const events = this.eventBuffer.splice(0);
    const payload = JSON.stringify({
      sessionId: this.sessionId,
      events,
      identify: this.identifyData,
      timestamp: Date.now(),
    });

    safeExec(() => {
      this.sendPayload(payload);
    });
  }

  private sendPayload(jsonPayload: string): void {
    try {
      const compressed = gzipSync(new TextEncoder().encode(jsonPayload));
      const blob = new Blob([compressed.buffer as ArrayBuffer], { type: "application/octet-stream" });

      const url = `${this.config.apiEndpoint}/v1/events`;
      const headers: Record<string, string> = {
        "Content-Type": "application/octet-stream",
        "Content-Encoding": "gzip",
        "x-project-id": this.config.projectId,
        "x-session-id": this.sessionId,
      };

      // Use fetch for normal sends
      if (typeof fetch !== "undefined") {
        fetch(url, {
          method: "POST",
          headers,
          body: blob,
          keepalive: true,
        }).catch(() => {
          // Silently drop — don't crash the host page
        });
      }
    } catch {
      // Compression or send failed — silently drop
    }
  }

  private onBeforeUnload = (): void => {
    safeExec(() => {
      if (this.eventBuffer.length === 0) return;

      const events = this.eventBuffer.splice(0);
      const payload = JSON.stringify({
        sessionId: this.sessionId,
        events,
        identify: this.identifyData,
        timestamp: Date.now(),
      });

      try {
        const compressed = gzipSync(new TextEncoder().encode(payload));
        const blob = new Blob([compressed.buffer as ArrayBuffer], { type: "application/octet-stream" });
        const url = `${this.config.apiEndpoint}/v1/events?projectId=${encodeURIComponent(this.config.projectId)}&sessionId=${encodeURIComponent(this.sessionId)}`;

        // sendBeacon doesn't support custom headers, so encode IDs in the URL
        const sent = navigator.sendBeacon(url, blob);
        if (!sent) {
          // Fallback to synchronous-style fetch with keepalive
          fetch(url, {
            method: "POST",
            body: blob,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {
        // Best-effort — silently drop
      }
    });
  };
}
