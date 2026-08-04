import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { setupTempDir, cleanupTempDir, mockFetch, mockFetchStatus, restoreFetch, makeCity, makeState, fakeRl, lima, madrid } from "../helpers";
import { handleAddCity } from "../../src/actions/addCity";
import { handleRemoveCity } from "../../src/actions/removeCity";
import { handleSetDefaultCity } from "../../src/actions/setDefaultCity";
import { handleToggleUnit } from "../../src/actions/toggleUnit";
import { handleListCities } from "../../src/actions/listCities";
import { handleShowDefaultWeather, handleShowAllWeather } from "../../src/actions/getWeather";
import { saveCities, saveDefaultCity } from "../../src/storage/citiesStorage";
import { saveSettings } from "../../src/storage/settingsStorage";
import type { AppState } from "../../src/types/AppState";

let logs: string[];
const originalLog = console.log;

beforeEach(() => {
  setupTempDir();
  logs = [];
  console.log = (...args: unknown[]) => logs.push(args.join(" "));
});

afterEach(() => {
  console.log = originalLog;
  cleanupTempDir();
  restoreFetch();
});

function makeCtx(overrides: Partial<AppState> = {}, answers: string[] = []) {
  const state = makeState(overrides);
  const rl = fakeRl(...answers);
  return { state, rl };
}

describe("addCity", () => {
  test("agrega ciudad cuando hay un solo match", async () => {
    mockFetch({ results: [{ name: "Lima", country: "Perú", admin1: "Lima", latitude: -12.0, longitude: -77.0 }] });
    const ctx = makeCtx({}, ["Lima"]);
    await handleAddCity(ctx);
    expect(ctx.state.cities).toHaveLength(1);
    expect(ctx.state.cities[0]!.name).toBe("Lima");
  });

  test("no agrega ciudad duplicada", async () => {
    mockFetch({
      results: [
        { name: "Lima", country: "Perú", admin1: "Lima", latitude: lima.latitude, longitude: lima.longitude },
        { name: "Lima", country: "Estados Unidos", admin1: "Ohio", latitude: 40.7, longitude: -84.1 },
      ],
    });
    const ctx = makeCtx({ cities: [{ ...lima }] }, ["Lima", "1"]);
    await handleAddCity(ctx);
    expect(ctx.state.cities).toHaveLength(1);
  });

  test("no agrega cuando no hay resultados", async () => {
    mockFetch({ results: [] });
    const ctx = makeCtx({}, ["ciudadinexistente"]);
    await handleAddCity(ctx);
    expect(ctx.state.cities).toHaveLength(0);
  });

  test("no agrega cuando el usuario cancela el input", async () => {
    const ctx = makeCtx({}, [""]);
    await handleAddCity(ctx);
    expect(ctx.state.cities).toHaveLength(0);
  });

  test("maneja error de búsqueda sin lanzar excepción", async () => {
    mockFetchStatus(500);
    const ctx = makeCtx({}, ["Lima"]);
    await handleAddCity(ctx);
    expect(ctx.state.cities).toHaveLength(0);
  });

  test("maneja ambigüedad con múltiples resultados", async () => {
    mockFetch({
      results: [
        { name: "Lima", country: "Perú", admin1: "Lima", latitude: -12.0, longitude: -77.0 },
        { name: "Lima", country: "Estados Unidos", admin1: "Ohio", latitude: 40.7, longitude: -84.1 },
      ],
    });
    const ctx = makeCtx({}, ["Lima", "1"]);
    await handleAddCity(ctx);
    expect(ctx.state.cities).toHaveLength(1);
    expect(ctx.state.cities[0]!.country).toBe("Perú");
  });
});

describe("removeCity", () => {
  test("elimina una ciudad guardada", async () => {
    const ctx = makeCtx({ cities: [lima, madrid] }, ["1"]);
    await handleRemoveCity(ctx);
    expect(ctx.state.cities).toHaveLength(1);
    expect(ctx.state.cities[0]!.name).toBe("Madrid");
  });

  test("limpia defaultCity si se elimina la default", async () => {
    saveDefaultCity(lima);
    const ctx = makeCtx({ cities: [lima, madrid], defaultCity: lima }, ["1"]);
    await handleRemoveCity(ctx);
    expect(ctx.state.defaultCity).toBeNull();
  });

  test("no error cuando no hay ciudades", async () => {
    const ctx = makeCtx({ cities: [] }, []);
    await handleRemoveCity(ctx);
    expect(ctx.state.cities).toHaveLength(0);
  });

  test("no elimina cuando el usuario cancela", async () => {
    const ctx = makeCtx({ cities: [lima, madrid] }, ["0"]);
    await handleRemoveCity(ctx);
    expect(ctx.state.cities).toHaveLength(2);
  });
});

describe("setDefaultCity", () => {
  test("establece la ciudad default", async () => {
    const ctx = makeCtx({ cities: [lima, madrid] }, ["1"]);
    await handleSetDefaultCity(ctx);
    expect(ctx.state.defaultCity).toEqual(lima);
  });

  test("no error cuando no hay ciudades", async () => {
    const ctx = makeCtx({ cities: [] }, []);
    await handleSetDefaultCity(ctx);
    expect(ctx.state.defaultCity).toBeNull();
  });

  test("no cambia default cuando cancela", async () => {
    const ctx = makeCtx({ cities: [lima, madrid], defaultCity: lima }, ["0"]);
    await handleSetDefaultCity(ctx);
    expect(ctx.state.defaultCity).toEqual(lima);
  });
});

describe("toggleUnit", () => {
  test("alterna de celsius a fahrenheit", async () => {
    saveSettings({ unit: "celsius" });
    const ctx = makeCtx({ settings: { unit: "celsius" } });
    await handleToggleUnit(ctx);
    expect(ctx.state.settings.unit).toBe("fahrenheit");
  });

  test("alterna de fahrenheit a celsius", async () => {
    saveSettings({ unit: "fahrenheit" });
    const ctx = makeCtx({ settings: { unit: "fahrenheit" } });
    await handleToggleUnit(ctx);
    expect(ctx.state.settings.unit).toBe("celsius");
  });

  test("persiste el cambio en settingsStorage", async () => {
    saveSettings({ unit: "celsius" });
    const ctx = makeCtx({ settings: { unit: "celsius" } });
    await handleToggleUnit(ctx);
    const { loadSettings } = require("../../src/storage/settingsStorage");
    expect(loadSettings().unit).toBe("fahrenheit");
  });
});

describe("listCities", () => {
  test("muestra ciudades en consola", async () => {
    const ctx = makeCtx({ cities: [lima, madrid] });
    await handleListCities(ctx);
    expect(logs.some((l) => l.includes("Lima"))).toBe(true);
    expect(logs.some((l) => l.includes("Madrid"))).toBe(true);
  });

  test("marca la default con ★", async () => {
    const ctx = makeCtx({ cities: [lima, madrid], defaultCity: lima });
    await handleListCities(ctx);
    expect(logs.some((l) => l.includes("★"))).toBe(true);
  });

  test("no muestra nada cuando no hay ciudades", async () => {
    const ctx = makeCtx({ cities: [] });
    await handleListCities(ctx);
    expect(logs.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });
});

describe("handleShowDefaultWeather", () => {
  test("error cuando no hay defaultCity", async () => {
    const ctx = makeCtx({ defaultCity: null });
    await handleShowDefaultWeather(ctx);
    expect(logs.some((l) => l.includes("No hay ciudad default"))).toBe(true);
  });

  test("muestra clima de la ciudad default", async () => {
    mockFetch({ current: { temperature_2m: 21, weather_code: 0 } });
    const ctx = makeCtx({ defaultCity: lima });
    await handleShowDefaultWeather(ctx);
    expect(logs.some((l) => l.includes("21"))).toBe(true);
  });

  test("maneja error de API sin lanzar excepción", async () => {
    mockFetchStatus(500);
    const ctx = makeCtx({ defaultCity: lima });
    await handleShowDefaultWeather(ctx);
    expect(logs.some((l) => l.includes("Error"))).toBe(true);
  });
});

describe("handleShowAllWeather", () => {
  test("error cuando no hay ciudades", async () => {
    const ctx = makeCtx({ cities: [] });
    await handleShowAllWeather(ctx);
    expect(logs.some((l) => l.includes("No hay ciudades"))).toBe(true);
  });

  test("muestra clima de todas las ciudades", async () => {
    mockFetch({ current: { temperature_2m: 25, weather_code: 0 } });
    const ctx = makeCtx({ cities: [lima, madrid] });
    await handleShowAllWeather(ctx);
    expect(logs.some((l) => l.includes("25"))).toBe(true);
  });
});
