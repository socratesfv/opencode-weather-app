import { afterEach, describe, expect, mock, test } from "bun:test";
import {
  getForecast,
  getWeather,
  weatherDescription,
} from "../src/api/weather";
import { searchCities } from "../src/api/geocoding";
import type { City } from "../src/types/City";

const originalFetch = globalThis.fetch;

const lima: City = {
  name: "Lima",
  country: "Perú",
  admin1: "Lima",
  latitude: -12.0464,
  longitude: -77.0428,
};

function mockFetch(json: unknown): void {
  globalThis.fetch = mock(
    async (): Promise<Response> => new Response(JSON.stringify(json), { status: 200 })
  ) as unknown as typeof fetch;
}

function mockFetchStatus(status: number): void {
  globalThis.fetch = mock(
    async (): Promise<Response> => new Response("", { status })
  ) as unknown as typeof fetch;
}

afterEach(() => {
  globalThis.fetch = originalFetch;
});

describe("searchCities", () => {
  test("mapea los resultados del geocoding", async () => {
    mockFetch({
      results: [
        { name: "Lima", country: "Perú", admin1: "Lima", latitude: -12.0, longitude: -77.0 },
        { name: "Lima", country: "Estados Unidos", admin1: "Ohio", latitude: 40.7, longitude: -84.1 },
      ],
    });

    const cities = await searchCities("lima", 5);
    expect(cities).toEqual([
      { name: "Lima", country: "Perú", admin1: "Lima", latitude: -12.0, longitude: -77.0 },
      { name: "Lima", country: "Estados Unidos", admin1: "Ohio", latitude: 40.7, longitude: -84.1 },
    ]);
  });

  test("devuelve [] cuando no hay resultados", async () => {
    mockFetch({ results: [] });
    const cities = await searchCities("ciudadinexistente");
    expect(cities).toEqual([]);
  });

  test("devuelve [] cuando la respuesta no trae results", async () => {
    mockFetch({});
    const cities = await searchCities("lima");
    expect(cities).toEqual([]);
  });

  test("lanza error cuando el status no es ok", async () => {
    mockFetchStatus(500);
    await expect(searchCities("lima")).rejects.toThrow();
  });
});

describe("getWeather", () => {
  test("devuelve temperatura, condición y símbolo en celsius", async () => {
    mockFetch({ current: { temperature_2m: 21.4, weather_code: 2 } });

    const weather = await getWeather(lima, "celsius");
    expect(weather).toEqual({
      temperature: 21.4,
      condition: "Parcialmente nublado",
      unit: "°C",
    });
  });

  test("soporta fahrenheit", async () => {
    mockFetch({ current: { temperature_2m: 70.5, weather_code: 0 } });

    const weather = await getWeather(lima, "fahrenheit");
    expect(weather.temperature).toBe(70.5);
    expect(weather.unit).toBe("°F");
  });
});

describe("getForecast", () => {
  test("devuelve el pronóstico diario mapeado", async () => {
    mockFetch({
      daily: {
        time: ["2026-08-04", "2026-08-05", "2026-08-06"],
        temperature_2m_max: [28, 27, 26],
        temperature_2m_min: [18, 17, 16],
        weather_code: [0, 61, 95],
      },
    });

    const days = await getForecast(lima, "celsius", 3);
    expect(days).toHaveLength(3);
    expect(days[0]).toEqual({
      date: "2026-08-04",
      tempMax: 28,
      tempMin: 18,
      condition: "Despejado",
    });
    expect(days[2]!.condition).toBe("Tormenta");
  });

  test("devuelve [] cuando no hay daily", async () => {
    mockFetch({});
    const days = await getForecast(lima);
    expect(days).toEqual([]);
  });
});

describe("weatherDescription", () => {
  test("mapea códigos conocidos", () => {
    expect(weatherDescription(0)).toBe("Despejado");
    expect(weatherDescription(61)).toBe("Lluvia ligera");
    expect(weatherDescription(95)).toBe("Tormenta");
  });

  test("usa fallback para códigos desconocidos", () => {
    expect(weatherDescription(999)).toBe("Código 999");
  });
});
