import { vi } from "vitest";

// Mock rrweb — returns a stop function
vi.mock("rrweb", () => ({
  record: vi.fn((options: { emit: (event: unknown) => void }) => {
    // Store the emit callback so tests can trigger events
    (globalThis as Record<string, unknown>).__rrwebEmit = options.emit;
    return vi.fn(); // stop function
  }),
}));

// Mock fflate
vi.mock("fflate", () => ({
  gzipSync: vi.fn((input: Uint8Array) => input),
}));
