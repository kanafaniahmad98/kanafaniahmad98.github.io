import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BehaviorRecorder } from "../recorder";
import type { ResolvedConfig } from "../types";

describe("BehaviorRecorder", () => {
  let config: ResolvedConfig;
  let fetchSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    config = {
      apiEndpoint: "http://localhost:4000",
      projectId: "test-project",
      sampleRate: 1.0,
      privacyMode: "balanced",
      flushIntervalMs: 10_000,
      maxBatchSize: 50,
    };

    fetchSpy = vi.fn().mockResolvedValue({ ok: true });
    globalThis.fetch = fetchSpy;

    vi.spyOn(Math, "random").mockReturnValue(0.5);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("generates a unique session ID", () => {
    const recorder = new BehaviorRecorder(config);
    const id = recorder.getSessionId();
    expect(id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
    );
  });

  it("starts and stops without errors", () => {
    const recorder = new BehaviorRecorder(config);
    expect(() => {
      recorder.start();
      recorder.stop();
    }).not.toThrow();
  });

  it("does not record when sampleRate is 0", () => {
    config.sampleRate = 0;
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const recorder = new BehaviorRecorder(config);
    recorder.start();
    // If not sampled, stop should be safe too
    recorder.stop();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("flushes events when batch size is reached", () => {
    vi.useFakeTimers();

    const recorder = new BehaviorRecorder({ ...config, maxBatchSize: 3 });
    recorder.start();

    // Get the rrweb emit callback
    const rrwebEmit = (globalThis as Record<string, unknown>).__rrwebEmit as (
      event: unknown
    ) => void;

    // Emit 3 events to trigger flush
    rrwebEmit({ type: 3, data: {}, timestamp: Date.now() });
    rrwebEmit({ type: 3, data: {}, timestamp: Date.now() });
    rrwebEmit({ type: 3, data: {}, timestamp: Date.now() });

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    const call = fetchSpy.mock.calls[0];
    expect(call[0]).toBe("http://localhost:4000/v1/events");
    expect(call[1].headers["x-project-id"]).toBe("test-project");
    expect(call[1].headers["x-session-id"]).toBeDefined();

    recorder.stop();
    vi.useRealTimers();
  });

  it("flushes on interval", () => {
    vi.useFakeTimers();

    const recorder = new BehaviorRecorder({
      ...config,
      flushIntervalMs: 1000,
    });
    recorder.start();

    const rrwebEmit = (globalThis as Record<string, unknown>).__rrwebEmit as (
      event: unknown
    ) => void;

    rrwebEmit({ type: 3, data: {}, timestamp: Date.now() });

    // Not yet flushed
    expect(fetchSpy).not.toHaveBeenCalled();

    // Advance past flush interval
    vi.advanceTimersByTime(1100);

    expect(fetchSpy).toHaveBeenCalledTimes(1);

    recorder.stop();
    vi.useRealTimers();
  });

  it("identify sets user data", () => {
    const recorder = new BehaviorRecorder(config);
    recorder.start();

    expect(() => {
      recorder.identify("user-123", { plan: "pro" });
    }).not.toThrow();

    recorder.stop();
  });

  it("uses sendBeacon on beforeunload", () => {
    const sendBeaconSpy = vi.fn().mockReturnValue(true);
    navigator.sendBeacon = sendBeaconSpy;

    const recorder = new BehaviorRecorder(config);
    recorder.start();

    const rrwebEmit = (globalThis as Record<string, unknown>).__rrwebEmit as (
      event: unknown
    ) => void;
    rrwebEmit({ type: 3, data: {}, timestamp: Date.now() });

    // Trigger beforeunload
    window.dispatchEvent(new Event("beforeunload"));

    expect(sendBeaconSpy).toHaveBeenCalled();

    recorder.stop();
  });
});
