import type { AppState } from "../types/AppState";
import type { MenuContext, MenuItem } from "../types/MenuOption";
import { loadCities, loadDefaultCity } from "../storage/citiesStorage";
import { loadSettings } from "../storage/settingsStorage";
import { createPrompt, ask } from "./input";
import { printMenu, printError } from "./output";
import { handleShowDefaultWeather, handleShowAllWeather } from "../actions/getWeather";
import { handleShowForecast } from "../actions/getForecast";
import { handleAddCity } from "../actions/addCity";
import { handleRemoveCity } from "../actions/removeCity";
import { handleSetDefaultCity } from "../actions/setDefaultCity";
import { handleListCities } from "../actions/listCities";
import { handleToggleUnit } from "../actions/toggleUnit";
import { color } from "../utils/colors";
import { unitSymbol } from "../utils/format";

function loadState(): AppState {
  return {
    defaultCity: loadDefaultCity(),
    cities: loadCities(),
    settings: loadSettings(),
  };
}

const MENU_ITEMS: MenuItem[] = [
  { label: () => "Clima de ciudad default", handler: handleShowDefaultWeather },
  { label: (s) => `Clima de todas las ciudades (${s.cities.length})`, handler: handleShowAllWeather },
  { label: () => "Pronóstico de 7 días", handler: handleShowForecast },
  { label: () => "Buscar y agregar ciudad", handler: handleAddCity },
  { label: () => "Eliminar ciudad", handler: handleRemoveCity },
  { label: () => "Establecer ciudad default", handler: handleSetDefaultCity },
  { label: () => "Listar ciudades guardadas", handler: handleListCities },
  { label: (s) => `Ajustes (${unitSymbol(s.settings.unit)})`, handler: handleToggleUnit },
  { label: () => "Salir", handler: async () => { printError("\n  ¡Hasta luego!"); return false; } },
];

async function handleOption(
  option: string,
  ctx: MenuContext
): Promise<boolean> {
  const num = parseInt(option, 10);
  const item = MENU_ITEMS[num - 1];
  if (!item) {
    printError("\n  Opción no válida.");
    return true;
  }
  return item.handler(ctx);
}

export async function showMenuLoop(): Promise<void> {
  const state = loadState();
  const rl = createPrompt();
  const ctx: MenuContext = { state, rl };
  let running = true;

  while (running) {
    printMenu(state, MENU_ITEMS);
    const option = await ask(rl, color.prompt("\n  Selecciona una opción: "));
    running = await handleOption(option, ctx);
  }

  rl.close();
}
