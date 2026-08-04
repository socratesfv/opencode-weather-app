import { describe, expect, test } from "bun:test";
import { cityLabel, unitSymbol, formatWeatherLine, formatDate } from "../../src/utils/format";
import { makeCity } from "../helpers";

describe("cityLabel", () => {
  test("incluye name, admin1 y country", () => {
    const city = makeCity({ name: "Lima", admin1: "Lima", country: "Perú" });
    expect(cityLabel(city)).toBe("Lima, Lima, Perú");
  });

  test("sin admin1 solo muestra name y country", () => {
    const city = makeCity({ name: "Lisboa", admin1: undefined, country: "Portugal" });
    expect(cityLabel(city)).toBe("Lisboa, Portugal");
  });
});

describe("unitSymbol", () => {
  test("celsius devuelve °C", () => {
    expect(unitSymbol("celsius")).toBe("°C");
  });

  test("fahrenheit devuelve °F", () => {
    expect(unitSymbol("fahrenheit")).toBe("°F");
  });
});

describe("formatWeatherLine", () => {
  test("formatea la línea del clima correctamente", () => {
    const line = formatWeatherLine({ temperature: 21.4, condition: "Parcialmente nublado", unit: "°C" });
    expect(line).toContain("21.4");
    expect(line).toContain("Parcialmente nublado");
    expect(line).toContain("°C");
  });
});

describe("formatDate", () => {
  test("formatea ISO a fecha legible", () => {
    const result = formatDate("2026-08-04");
    expect(result).toBeTruthy();
    expect(typeof result).toBe("string");
  });
});
