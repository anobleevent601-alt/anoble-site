import "server-only";
import { currentRmsProvider } from "./current-rms";
import { mockProvider } from "./mock";
import type { RmsProvider } from "./provider";

/** RMS_PROVIDER=current-rms switches the whole site to live stock. Default: mock. */
export function rms(): RmsProvider {
  return process.env.RMS_PROVIDER === "current-rms" ? currentRmsProvider : mockProvider;
}

export type * from "./types";
