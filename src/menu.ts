import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import type { AppState, City } from "./types";
import { loadData, saveData } from "./storage";
import {
  cityLabel,
  getForecast,
  getWeather,
  sameCity,
  searchCities,
} from "./api";
import { color } from "./colors";
import { withSpinner } from "./spinner";

interface MenuContext {
  state: AppState;
  rl: ReturnType<typeof createInterface>;
}

type Handler = (ctx: MenuContext) => Promise<boolean>;

interface MenuItem {
  label: (state: AppState) => string;
  handler: Handler;
}

function unitSymbol(unit: AppState["settings"]["unit"]): string {
  return unit === "celsius" ? "°C" : "°F";
}

function createPrompt() {
  return createInterface({ input: stdin, output: stdout });
}

function ask(
  rl: ReturnType<typeof createInterface>,
  question: string
): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

function formatWeather(weather: { temperature: number; condition: string; unit: string }): string {
  return `  🌡  ${color.temp(weather.temperature)}${color.unit(weather.unit)}  ${color.condition(weather.condition)}`;
}

function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

async function pickCity(
  rl: ReturnType<typeof createInterface>,
  cities: City[],
  title: string
): Promise<City | null> {
  console.log("");
  console.log(`  ${title}:`);
  cities.forEach((c, i) => {
    console.log(`    ${i + 1}. ${color.city(cityLabel(c))}`);
  });
  const answer = await ask(rl, `  Selecciona (1-${cities.length}, 0 para cancelar): `);
  const num = parseInt(answer, 10);
  if (isNaN(num) || num < 1 || num > cities.length) {
    return null;
  }
  return cities[num - 1]!;
}

const showDefaultWeather: Handler = async ({ state }) => {
  const city = state.defaultCity;
  if (!city) {
    console.log(color.error("\n  No hay ciudad default configurada."));
    return true;
  }
  try {
    const weather = await withSpinner(
      `Obteniendo clima de ${cityLabel(city)}...`,
      () => getWeather(city, state.settings.unit)
    );
    console.log(`  ${color.city(cityLabel(city))}`);
    console.log(formatWeather(weather));
  } catch {
    console.log(color.error("\n  Error al obtener el clima."));
  }
  return true;
};

const showAllWeather: Handler = async ({ state }) => {
  if (state.cities.length === 0) {
    console.log(color.error("\n  No hay ciudades guardadas."));
    return true;
  }
  console.log("");
  for (const city of state.cities) {
    try {
      const weather = await withSpinner(
        `Obteniendo clima de ${cityLabel(city)}...`,
        () => getWeather(city, state.settings.unit)
      );
      console.log(`  ${color.city(cityLabel(city))}`);
      console.log(formatWeather(weather));
    } catch {
      console.log(color.error(`  ${cityLabel(city)} — Error al obtener clima`));
    }
  }
  return true;
};

const showForecast: Handler = async ({ state, rl }) => {
  if (state.cities.length === 0) {
    console.log(color.error("\n  No hay ciudades guardadas."));
    return true;
  }
  const city =
    state.cities.length === 1
      ? state.cities[0]!
      : await pickCity(rl, state.cities, "Ciudades guardadas");
  if (!city) return true;

  try {
    const days = await withSpinner(
      `Obteniendo pronóstico de ${cityLabel(city)}...`,
      () => getForecast(city, state.settings.unit)
    );
    const symbol = unitSymbol(state.settings.unit);
    console.log(`\n  ${color.city(cityLabel(city))}`);
    for (const day of days) {
      console.log(
        `    ${color.info(formatDate(day.date))}  ${color.temp(day.tempMax)}${color.unit(symbol)} / ${color.temp(day.tempMin)}${color.unit(symbol)}  ${color.condition(day.condition)}`
      );
    }
  } catch {
    console.log(color.error("\n  Error al obtener el pronóstico."));
  }
  return true;
};

const addCity: Handler = async ({ state, rl }) => {
  const name = await ask(rl, color.prompt("\n  Nombre de la ciudad: "));
  if (!name) return true;

  let matches: City[];
  try {
    matches = await withSpinner("Buscando...", () => searchCities(name));
  } catch {
    console.log(color.error("\n  Error al buscar la ciudad."));
    return true;
  }

  if (matches.length === 0) {
    console.log(color.error(`\n  Ciudad "${name}" no encontrada.`));
    return true;
  }

  const city =
    matches.length === 1 ? matches[0]! : await pickCity(rl, matches, "Coincidencias");
  if (!city) return true;

  if (state.cities.some((c) => sameCity(c, city))) {
    console.log(color.info(`\n  ${cityLabel(city)} ya está guardada.`));
    return true;
  }

  state.cities.push(city);
  saveData(state);
  console.log(color.ok(`\n  ${cityLabel(city)} agregada.`));
  return true;
};

const removeCity: Handler = async ({ state, rl }) => {
  if (state.cities.length === 0) {
    console.log(color.error("\n  No hay ciudades guardadas."));
    return true;
  }
  const city = await pickCity(rl, state.cities, "Ciudades guardadas");
  if (!city) return true;

  state.cities = state.cities.filter((c) => !sameCity(c, city));
  if (state.defaultCity && sameCity(state.defaultCity, city)) {
    state.defaultCity = null;
  }
  saveData(state);
  console.log(color.ok(`\n  ${city.name} eliminada.`));
  return true;
};

const setDefault: Handler = async ({ state, rl }) => {
  if (state.cities.length === 0) {
    console.log(color.error("\n  No hay ciudades guardadas. Agrega una primero."));
    return true;
  }
  const city = await pickCity(rl, state.cities, "Ciudades guardadas");
  if (!city) return true;

  state.defaultCity = city;
  saveData(state);
  console.log(color.ok(`\n  ${city.name} es ahora la ciudad default.`));
  return true;
};

const toggleUnit: Handler = async ({ state }) => {
  state.settings.unit =
    state.settings.unit === "celsius" ? "fahrenheit" : "celsius";
  saveData(state);
  console.log(
    color.ok(`\n  Unidad cambiada a ${unitSymbol(state.settings.unit)}.`)
  );
  return true;
};

const exitApp: Handler = async () => {
  console.log(color.info("\n  ¡Hasta luego!"));
  return false;
};

const MENU_ITEMS: MenuItem[] = [
  { label: () => "Clima de ciudad default", handler: showDefaultWeather },
  { label: (s) => `Clima de todas las ciudades (${s.cities.length})`, handler: showAllWeather },
  { label: () => "Pronóstico de 7 días", handler: showForecast },
  { label: () => "Buscar y agregar ciudad", handler: addCity },
  { label: () => "Eliminar ciudad", handler: removeCity },
  { label: () => "Establecer ciudad default", handler: setDefault },
  { label: (s) => `Ajustes (${unitSymbol(s.settings.unit)})`, handler: toggleUnit },
  { label: () => "Salir", handler: exitApp },
];

function showMenu(state: AppState): void {
  console.log("");
  console.log(color.menuBorder("════════════════════════════════════════"));
  console.log(color.menuTitle("         WEATHER CLI"));
  console.log(color.menuBorder("════════════════════════════════════════"));
  MENU_ITEMS.forEach((item, i) => {
    console.log(color.menuOption(`  ${i + 1}. ${item.label(state)}`));
  });
  console.log(color.menuBorder("════════════════════════════════════════"));
}

async function handleOption(
  option: string,
  ctx: MenuContext
): Promise<boolean> {
  const num = parseInt(option, 10);
  const item = MENU_ITEMS[num - 1];
  if (!item) {
    console.log(color.error("\n  Opción no válida."));
    return true;
  }
  return item.handler(ctx);
}

export async function showMenuLoop(): Promise<void> {
  const state = loadData();
  const rl = createPrompt();
  const ctx: MenuContext = { state, rl };
  let running = true;

  while (running) {
    showMenu(state);
    const option = await ask(rl, color.prompt("\n  Selecciona una opción: "));
    running = await handleOption(option, ctx);
  }

  rl.close();
}
