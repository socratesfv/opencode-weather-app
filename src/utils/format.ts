import type { City } from "../types/City";
import type { WeatherData } from "../types/Weather";

export function cityLabel(city: City): string {
  return city.admin1 ? `${city.name}, ${city.admin1}, ${city.country}` : `${city.name}, ${city.country}`;
}

export function unitSymbol(unit: "celsius" | "fahrenheit"): string {
  return unit === "celsius" ? "°C" : "°F";
}

export function formatWeatherLine(weather: WeatherData): string {
  const { temperature, unit, condition } = weather;
  return `  🌡  ${temperature}${unit}  ${condition}`;
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
