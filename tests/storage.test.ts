import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { getConfigDir } from "../src/storage/config";
import { loadCities, saveCities, loadDefaultCity, saveDefaultCity } from "../src/storage/citiesStorage";
import { loadSettings, saveSettings } from "../src/storage/settingsStorage";
import type { City } from "../src/types/City";
import type { Settings } from "../src/types/Settings";

let dir: string;

function setupTempDir(): string {
  dir = mkdtempSync(join(tmpdir(), "weather-test-"));
  process.env.WEATHER_CLI_CONFIG_DIR = dir;
  return dir;
}

afterEach(() => {
  if (dir) rmSync(dir, { recursive: true, force: true });
  delete process.env.WEATHER_CLI_CONFIG_DIR;
});

const lima: City = { name: "Lima", country: "Perú", admin1: "Lima", latitude: -12.0, longitude: -77.0 };
const madrid: City = { name: "Madrid", country: "España", latitude: 40.4, longitude: -3.7 };

describe("getConfigDir", () => {
  test("respeta WEATHER_CLI_CONFIG_DIR si está definido", () => {
    process.env.WEATHER_CLI_CONFIG_DIR = join(tmpdir(), "weather-cli-test");
    expect(getConfigDir()).toBe(join(tmpdir(), "weather-cli-test"));
  });
});

describe("citiesStorage", () => {
  test("loadCities devuelve [] cuando no existe el archivo", () => {
    setupTempDir();
    expect(loadCities()).toEqual([]);
  });

  test("loadDefaultCity devuelve null cuando no existe el archivo", () => {
    setupTempDir();
    expect(loadDefaultCity()).toBeNull();
  });

  test("saveCities y loadCities persisten la lista", () => {
    setupTempDir();
    const cities: City[] = [lima, madrid];
    saveCities(cities);
    expect(loadCities()).toEqual(cities);
  });

  test("saveDefaultCity y loadDefaultCity persisten la ciudad default", () => {
    setupTempDir();
    saveDefaultCity(lima);
    expect(loadDefaultCity()).toEqual(lima);
  });

  test("saveDefaultCity con null limpia la ciudad default", () => {
    setupTempDir();
    saveDefaultCity(lima);
    saveDefaultCity(null);
    expect(loadDefaultCity()).toBeNull();
  });
});

describe("settingsStorage", () => {
  test("loadSettings devuelve defaults cuando no existe el archivo", () => {
    setupTempDir();
    expect(loadSettings()).toEqual({ unit: "celsius" });
  });

  test("saveSettings y loadSettings persisten la configuración", () => {
    setupTempDir();
    const settings: Settings = { unit: "fahrenheit" };
    saveSettings(settings);
    expect(loadSettings()).toEqual(settings);
  });
});
