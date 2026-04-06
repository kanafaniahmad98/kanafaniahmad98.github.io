export type PrivacyMode = "strict" | "balanced" | "off";

export interface BehaviorConfig {
  apiEndpoint: string;
  projectId: string;
  sampleRate?: number;
  privacyMode?: PrivacyMode;
  flushIntervalMs?: number;
  maxBatchSize?: number;
}

export interface ResolvedConfig {
  apiEndpoint: string;
  projectId: string;
  sampleRate: number;
  privacyMode: PrivacyMode;
  flushIntervalMs: number;
  maxBatchSize: number;
}

export interface CustomEventPayload {
  type: string;
  data: Record<string, unknown>;
  timestamp: number;
}

export interface ClickEventData {
  selector: string;
  tagName: string;
  innerText: string;
  href?: string;
}

export interface RageClickEventData extends ClickEventData {
  clickCount: number;
  windowMs: number;
}

export interface DeadClickEventData extends ClickEventData {
  waitMs: number;
}

export interface PageViewEventData {
  url: string;
  title: string;
  referrer: string;
}

export interface ErrorEventData {
  message: string;
  stack: string;
  source?: string;
  lineno?: number;
  colno?: number;
  type: "error" | "unhandledrejection";
}

export interface FormSubmitEventData {
  action: string;
  method: string;
  filledFields: string[];
  emptyFields: string[];
}

export interface IdleEventData {
  idleDurationMs: number;
}

export interface IdentifyData {
  userId: string;
  traits?: Record<string, unknown>;
}
