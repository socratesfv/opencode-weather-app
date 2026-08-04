import type { MenuContext } from "../types/MenuOption";
import { getWeather } from "../api/weather";
import { withSpinner } from "../presentation/spinner";
import { printWeather, printError } from "../presentation/output";
import { cityLabel } from "../utils/format";

export async function handleShowDefaultWeather(ctx: MenuContext): Promise<boolean> {
  const { state } = ctx;
  if (!state.defaultCity) {
    printError("\n  No hay ciudad default configurada.");
    return true;
  }
  try {
    const weather = await withSpinner(
      `Obteniendo clima de ${cityLabel(state.defaultCity)}...`,
      () => getWeather(state.defaultCity!, state.settings.unit)
    );
    printWeather(cityLabel(state.defaultCity), weather);
  } catch {
    printError("\n  Error al obtener el clima.");
  }
  return true;
}

export async function handleShowAllWeather(ctx: MenuContext): Promise<boolean> {
  const { state } = ctx;
  if (state.cities.length === 0) {
    printError("\n  No hay ciudades guardadas.");
    return true;
  }
  console.log("");
  for (const city of state.cities) {
    try {
      const weather = await withSpinner(
        `Obteniendo clima de ${cityLabel(city)}...`,
        () => getWeather(city, state.settings.unit)
      );
      printWeather(cityLabel(city), weather);
    } catch {
      printError(`  ${cityLabel(city)} — Error al obtener clima`);
    }
  }
  return true;
}
