import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { getConfigDir, loadData, saveData } from "../src/storage";
import type { AppState } from "../src/types";

let dir: string;

function tempDataFile(): string {
  dir = mkdtempSync(join(tmpdir(), "weather-test-"));
  return join(dir, "data.json");
}

afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  delete process.env.WEATHER_CLI_CONFIG_DIR;
});

describe("loadData", () => {
  test("devuelve el estado default cuando el archivo no existe", () => {
    const state = loadData(tempDataFile());
    expect(state).toEqual({
      defaultCity: null,
      cities: [],
      settings: { unit: "celsius" },
    });
  });

  test("lee y parsea un archivo existente", () => {
    const file = tempDataFile();
    const saved: AppState = {
      defaultCity: { name: "Lima", country: "Perú", latitude: -12.0, longitude: -77.0 },
      cities: [
        { name: "Lima", country: "Perú", latitude: -12.0, longitude: -77.0 },
        { name: "Madrid", country: "España", latitude: 40.4, longitude: -3.7 },
      ],
      settings: { unit: "fahrenheit" },
    };
    saveData(saved, file);

    expect(loadData(file)).toEqual(saved);
  });

  test("normaliza datos incompletos o corruptos", () => {
    const file = tempDataFile();
    writeFileSync(file, JSON.stringify({ cities: null }), "utf-8");

    const state = loadData(file);
    expect(state.cities).toEqual([]);
    expect(state.defaultCity).toBeNull();
    expect(state.settings.unit).toBe("celsius");
  });
});

describe("saveData", () => {
  test("crea el directorio y escribe el archivo", () => {
    const file = tempDataFile();
    const state: AppState = {
      defaultCity: null,
      cities: [{ name: "Bogotá", country: "Colombia", latitude: 4.7, longitude: -74.1 }],
      settings: { unit: "celsius" },
    };

    saveData(state, file);

    expect(existsSync(file)).toBe(true);
    const raw = JSON.parse(readFileSync(file, "utf-8")) as AppState;
    expect(raw).toEqual(state);
  });
});

describe("getConfigDir", () => {
  test("respeta WEATHER_CLI_CONFIG_DIR si está definido", () => {
    process.env.WEATHER_CLI_CONFIG_DIR = join(tmpdir(), "weather-cli-test");
    expect(getConfigDir()).toBe(join(tmpdir(), "weather-cli-test"));
  });
});
