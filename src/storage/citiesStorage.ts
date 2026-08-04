import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { City } from "../types/City";
import { getConfigDir } from "./config";
import { CITIES_FILE_NAME } from "../utils/constants";

interface CitiesData {
  cities: City[];
  defaultCity: City | null;
}

const defaultData: CitiesData = { cities: [], defaultCity: null };

function getCitiesFile(): string {
  return join(getConfigDir(), CITIES_FILE_NAME);
}

export function loadCities(): City[] {
  const file = getCitiesFile();
  if (!existsSync(file)) {
    return [];
  }
  const raw = readFileSync(file, "utf-8");
  const data = JSON.parse(raw) as Partial<CitiesData>;
  return data.cities ?? [];
}

export function saveCities(cities: City[]): void {
  const file = getCitiesFile();
  const existing = loadFullData(file);
  writeData(file, { ...existing, cities });
}

export function loadDefaultCity(): City | null {
  const file = getCitiesFile();
  if (!existsSync(file)) {
    return null;
  }
  const raw = readFileSync(file, "utf-8");
  const data = JSON.parse(raw) as Partial<CitiesData>;
  return data.defaultCity ?? null;
}

export function saveDefaultCity(city: City | null): void {
  const file = getCitiesFile();
  const existing = loadFullData(file);
  writeData(file, { ...existing, defaultCity: city });
}

function loadFullData(file: string): CitiesData {
  if (!existsSync(file)) {
    return structuredClone(defaultData);
  }
  const raw = readFileSync(file, "utf-8");
  const data = JSON.parse(raw) as Partial<CitiesData>;
  return {
    cities: data.cities ?? [],
    defaultCity: data.defaultCity ?? null,
  };
}

function writeData(file: string, data: CitiesData): void {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2), "utf-8");
}
