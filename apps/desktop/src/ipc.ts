import { invoke } from "@tauri-apps/api/core";

/** Mirrors `cajueiro_core::Greeting` (serde camelCase). Keep in sync manually. */
export interface Greeting {
  message: string;
  coreVersion: string;
}

export const hello = (name: string): Promise<Greeting> =>
  invoke<Greeting>("hello", { name });
