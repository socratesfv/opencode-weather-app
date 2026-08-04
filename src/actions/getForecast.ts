import type { MenuContext } from "../types/MenuOption";
import { getForecast } from "../api/weather";
import { withSpinner } from "../presentation/spinner";
import { printForecast, printError } from "../presentation/output";
import { cityLabel } from "../utils/format";
import { pickCity } from "../presentation/input";

export async function handleShowForecast(ctx: MenuContext): Promise<boolean> {
  const { state, rl } = ctx;
  if (state.cities.length === 0) {
    printError("\n  No hay ciudades guardadas.");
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
    printForecast(cityLabel(city), days, state.settings.unit);
  } catch {
    printError("\n  Error al obtener el pronóstico.");
  }
  return true;
}
