import type { City, DailyForecast } from "./types";

interface GeocodingResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface ForecastResult {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
  daily?: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    weather_code: number[];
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

export function weatherDescription(code: number): string {
  return WEATHER_DESCRIPTIONS[code] ?? `Código ${code}`;
}

export async function searchCities(query: string, count = 5): Promise<City[]> {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=${count}&language=es&format=json`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Geocoding falló con status ${res.status}`);
  }
  const data = (await res.json()) as { results?: GeocodingResult[] };

  if (!data.results) {
    return [];
  }

  return data.results.map((r) => ({
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export function cityLabel(city: City): string {
  return city.admin1 ? `${city.name}, ${city.admin1}, ${city.country}` : `${city.name}, ${city.country}`;
}

export function sameCity(a: City, b: City): boolean {
  return a.name === b.name && a.latitude === b.latitude && a.longitude === b.longitude;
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
  if (!res.ok) {
    throw new Error(`Forecast falló con status ${res.status}`);
  }
  const data = (await res.json()) as ForecastResult;

  const symbol = unit === "fahrenheit" ? "°F" : "°C";

  return {
    temperature: data.current.temperature_2m,
    condition: weatherDescription(data.current.weather_code),
    unit: symbol,
  };
}

export async function getForecast(
  city: City,
  unit: "celsius" | "fahrenheit" = "celsius",
  days = 7
): Promise<DailyForecast[]> {
  const tempUnit = unit === "fahrenheit" ? "fahrenheit" : "celsius";
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=${days}&temperature_unit=${tempUnit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Forecast falló con status ${res.status}`);
  }
  const data = (await res.json()) as ForecastResult;

  if (!data.daily) {
    return [];
  }

  const { time, temperature_2m_max: max, temperature_2m_min: min, weather_code: codes } = data.daily;

  return time.map((date, i) => ({
    date,
    tempMax: max[i]!,
    tempMin: min[i]!,
    condition: weatherDescription(codes[i]!),
  }));
}
