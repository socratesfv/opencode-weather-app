import type { City } from "./types";

interface GeocodingResult {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

interface ForecastResult {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
}

const WEATHER_DESCRIPTIONS: Record<number, string> = {
  0: "Despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Lluvia ligera",
  53: "Lluvia moderada",
  55: "Lluvia intensa",
  56: "Lluvia helada ligera",
  57: "Lluvia helada intensa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia intensa",
  66: "Lluvia helada ligera",
  67: "Lluvia helada intensa",
  71: "Nieve ligera",
  73: "Nieve moderada",
  75: "Nieve intensa",
  77: "Granizo",
  80: "Lluvia ligera",
  81: "Lluvia moderada",
  82: "Lluvia intensa",
  85: "Nieve ligera",
  86: "Nieve intensa",
  95: "Tormenta",
  96: "Tormenta con granizo",
  99: "Tormenta con granizo intenso",
};

export async function getCoordinates(
  cityName: string
): Promise<City | null> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=es&format=json`;
  const res = await fetch(url);
  const data = (await res.json()) as { results?: GeocodingResult[] };

  if (!data.results || data.results.length === 0) {
    return null;
  }

  const r = data.results[0];
  return {
    name: r.name,
    country: r.country,
    latitude: r.latitude,
    longitude: r.longitude,
  };
}

export interface WeatherData {
  temperature: number;
  condition: string;
  unit: string;
}

export async function getWeather(
  city: City,
  unit: "celsius" | "fahrenheit" = "celsius"
): Promise<WeatherData> {
  const tempUnit = unit === "fahrenheit" ? "fahrenheit" : "celsius";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,weather_code&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  const data = (await res.json()) as ForecastResult;

  const code = data.current.weather_code;
  const condition = WEATHER_DESCRIPTIONS[code] ?? `Código ${code}`;
  const symbol = unit === "fahrenheit" ? "°F" : "°C";

  return {
    temperature: data.current.temperature_2m,
    condition,
    unit: symbol,
  };
}
