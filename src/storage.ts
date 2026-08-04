import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { AppState } from "./types";

const DATA_FILE = "data.json";

const defaultData: AppState = {
  defaultCity: null,
  cities: [],
  settings: { unit: "celsius" },
};

export function loadData(): AppState {
  if (!existsSync(DATA_FILE)) {
    return defaultData;
  }
  const raw = readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw) as AppState;
}

export function saveData(data: AppState): void {
  writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), "utf-8");
}
