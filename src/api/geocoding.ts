import type { City } from "../types/City";

interface GeocodingResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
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

export function sameCity(a: City, b: City): boolean {
  return a.name === b.name && a.latitude === b.latitude && a.longitude === b.longitude;
}
