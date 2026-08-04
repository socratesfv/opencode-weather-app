import type { createInterface } from "node:readline";
import type { AppState } from "./AppState";

export type Rl = ReturnType<typeof createInterface>;

export interface MenuContext {
  state: AppState;
  rl: Rl;
}

export type Handler = (ctx: MenuContext) => Promise<boolean>;

export interface MenuItem {
  label: (state: AppState) => string;
  handler: Handler;
}
