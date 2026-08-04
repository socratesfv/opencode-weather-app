import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getConfigDir } from "../../src/storage/config";
import { loadCities, saveCities, loadDefaultCity, saveDefaultCity } from "../../src/storage/citiesStorage";
import { loadSettings, saveSettings } from "../../src/storage/settingsStorage";
import { setupTempDir, cleanupTempDir, lima, madrid } from "../helpers";
import type { City } from "../../src/types/City";
import type { Settings } from "../../src/types/Settings";

beforeEach(() => {
  setupTempDir();
});

afterEach(() => {
  cleanupTempDir();
});

describe("getConfigDir", () => {
  test("respeta WEATHER_CLI_CONFIG_DIR si está definido", () => {
    process.env.WEATHER_CLI_CONFIG_DIR = join("test-custom-dir");
    expect(getConfigDir()).toBe(join("test-custom-dir"));
  });
});

describe("citiesStorage", () => {
  test("loadCities devuelve [] cuando no existe el archivo", () => {
    expect(loadCities()).toEqual([]);
  });

  test("loadDefaultCity devuelve null cuando no existe el archivo", () => {
    expect(loadDefaultCity()).toBeNull();
  });

  test("saveCities y loadCities persisten la lista", () => {
    const cities: City[] = [lima, madrid];
    saveCities(cities);
    expect(loadCities()).toEqual(cities);
  });

  test("saveDefaultCity y loadDefaultCity persisten la ciudad default", () => {
    saveDefaultCity(lima);
    expect(loadDefaultCity()).toEqual(lima);
  });

  test("saveDefaultCity con null limpia la ciudad default", () => {
    saveDefaultCity(lima);
    saveDefaultCity(null);
    expect(loadDefaultCity()).toBeNull();
  });

  test("saveCities preserva el defaultCity existente", () => {
    saveDefaultCity(lima);
    saveCities([madrid]);
    expect(loadDefaultCity()).toEqual(lima);
    expect(loadCities()).toEqual([madrid]);
  });

  test("saveDefaultCity preserva las ciudades existentes", () => {
    saveCities([lima, madrid]);
    saveDefaultCity(madrid);
    expect(loadCities()).toEqual([lima, madrid]);
    expect(loadDefaultCity()).toEqual(madrid);
  });
});

describe("settingsStorage", () => {
  test("loadSettings devuelve defaults cuando no existe el archivo", () => {
    expect(loadSettings()).toEqual({ unit: "celsius" });
  });

  test("saveSettings y loadSettings persisten la configuración", () => {
    const settings: Settings = { unit: "fahrenheit" };
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });

  test("loadSettings ignora valores inválidos y devuelve celsius", () => {
    saveSettings({ unit: "fahrenheit" } as Settings);
    expect(loadSettings().unit).toBe("fahrenheit");
    const file = join(getConfigDir(), "settings.json");
    const raw = readFileSync(file, "utf-8").replace('"fahrenheit"', '"invalid"');
    const { writeFileSync: wf } = require("node:fs");
    wf(file, raw, "utf-8");
    expect(loadSettings().unit).toBe("celsius");
  });
});
