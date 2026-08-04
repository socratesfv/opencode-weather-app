import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Settings } from "../types/Settings";
import { getConfigDir } from "./config";
import { SETTINGS_FILE_NAME } from "../utils/constants";

const defaultSettings: Settings = { unit: "celsius" };

function getSettingsFile(): string {
  return join(getConfigDir(), SETTINGS_FILE_NAME);
}

export function loadSettings(): Settings {
  const file = getSettingsFile();
  if (!existsSync(file)) {
    return structuredClone(defaultSettings);
  }
  const raw = readFileSync(file, "utf-8");
  const data = JSON.parse(raw) as Partial<Settings>;
  return {
    unit: data.unit === "fahrenheit" ? "fahrenheit" : "celsius",
  };
}

export function saveSettings(settings: Settings): void {
  const file = getSettingsFile();
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(settings, null, 2), "utf-8");
}
