import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { homedir } from "node:os";
import type { AppState } from "./types";

export function getConfigDir(): string {
  return (
    process.env.WEATHER_CLI_CONFIG_DIR ??
    join(homedir(), ".config", "weather-cli")
  );
}

export function getDataFile(): string {
  return join(getConfigDir(), "data.json");
}

const defaultData: AppState = {
  defaultCity: null,
  cities: [],
  settings: { unit: "celsius" },
};

export function loadData(file = getDataFile()): AppState {
  if (!existsSync(file)) {
    return structuredClone(defaultData);
  }
  const raw = readFileSync(file, "utf-8");
  const data = JSON.parse(raw) as Partial<AppState>;
  return {
    defaultCity: data.defaultCity ?? null,
    cities: data.cities ?? [],
    settings: { unit: data.settings?.unit === "fahrenheit" ? "fahrenheit" : "celsius" },
  };
}

export function saveData(data: AppState, file = getDataFile()): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}
