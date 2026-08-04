import { mock } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import type { City } from "../src/types/City";
import type { AppState } from "../src/types/AppState";
import type { Settings } from "../src/types/Settings";
import type { Rl } from "../src/types/MenuOption";

const originalFetch = globalThis.fetch;

export function mockFetch(json: unknown): void {
  globalThis.fetch = mock(
    async (): Promise<Response> => new Response(JSON.stringify(json), { status: 200 })
  ) as unknown as typeof fetch;
}

export function mockFetchStatus(status: number): void {
  globalThis.fetch = mock(
    async (): Promise<Response> => new Response("", { status })
  ) as unknown as typeof fetch;
}

export function restoreFetch(): void {
  globalThis.fetch = originalFetch;
}

export function makeCity(overrides: Partial<City> = {}): City {
  return {
    name: "TestCity",
    country: "TestCountry",
    admin1: "TestAdmin",
    latitude: 0,
    longitude: 0,
    ...overrides,
  };
}

export function makeState(overrides: Partial<AppState> = {}): AppState {
  return {
    defaultCity: null,
    cities: [],
    settings: { unit: "celsius" },
    ...overrides,
  };
}

export function makeSettings(overrides: Partial<Settings> = {}): Settings {
  return { unit: "celsius", ...overrides };
}

interface FakeRl {
  question(query: string, callback: (answer: string) => void): void;
  close(): void;
}

export function fakeRl(...answers: string[]): Rl {
  let index = 0;
  return {
    question(_query: string, callback: (answer: string) => void) {
      callback(answers[index] ?? "");
      index++;
    },
    close() {},
  } as Rl;
}

let tempDir: string;

export function setupTempDir(): string {
  tempDir = mkdtempSync(join(tmpdir(), "weather-test-"));
  process.env.WEATHER_CLI_CONFIG_DIR = tempDir;
  return tempDir;
}

export function cleanupTempDir(): void {
  if (tempDir) rmSync(tempDir, { recursive: true, force: true });
  delete process.env.WEATHER_CLI_CONFIG_DIR;
}

export const lima: City = {
  name: "Lima",
  country: "Perú",
  admin1: "Lima",
  latitude: -12.0464,
  longitude: -77.0428,
};

export const madrid: City = {
  name: "Madrid",
  country: "España",
  admin1: "Madrid",
  latitude: 40.4,
  longitude: -3.7,
};

export const buenosAires: City = {
  name: "Buenos Aires",
  country: "Argentina",
  admin1: "Buenos Aires",
  latitude: -34.6,
  longitude: -58.4,
};
