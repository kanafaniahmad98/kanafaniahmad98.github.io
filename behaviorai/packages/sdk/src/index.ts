import { BehaviorRecorder } from "./recorder";
import type { BehaviorConfig, ResolvedConfig } from "./types";

export type { BehaviorConfig, PrivacyMode } from "./types";
export { BehaviorRecorder } from "./recorder";

const DEFAULT_CONFIG: Omit<ResolvedConfig, "apiEndpoint" | "projectId"> = {
  sampleRate: 1.0,
  privacyMode: "balanced",
  flushIntervalMs: 10_000,
  maxBatchSize: 50,
};

let activeRecorder: BehaviorRecorder | null = null;

/**
 * Initialize BehaviorAI session recording.
 *
 * @example
 * BehaviorAI.init({
 *   apiEndpoint: 'http://localhost:4000',
 *   projectId: 'my-project',
 *   sampleRate: 1.0,
 * });
 */
function init(config: BehaviorConfig): BehaviorRecorder {
  if (activeRecorder) {
    activeRecorder.stop();
  }

  const resolved: ResolvedConfig = {
    ...DEFAULT_CONFIG,
    ...config,
    sampleRate: config.sampleRate ?? DEFAULT_CONFIG.sampleRate,
    privacyMode: config.privacyMode ?? DEFAULT_CONFIG.privacyMode,
    flushIntervalMs: config.flushIntervalMs ?? DEFAULT_CONFIG.flushIntervalMs,
    maxBatchSize: config.maxBatchSize ?? DEFAULT_CONFIG.maxBatchSize,
  };

  activeRecorder = new BehaviorRecorder(resolved);
  activeRecorder.start();
  return activeRecorder;
}

/**
 * Identify the current user.
 */
function identify(userId: string, traits?: Record<string, unknown>): void {
  if (activeRecorder) {
    activeRecorder.identify(userId, traits);
  }
}

/**
 * Stop recording and flush remaining events.
 */
function stop(): void {
  if (activeRecorder) {
    activeRecorder.stop();
    activeRecorder = null;
  }
}

/**
 * Get the current session ID.
 */
function getSessionId(): string | null {
  return activeRecorder?.getSessionId() ?? null;
}

export const BehaviorAI = {
  init,
  identify,
  stop,
  getSessionId,
};

export default BehaviorAI;
