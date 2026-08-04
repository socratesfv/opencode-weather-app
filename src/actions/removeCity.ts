import type { MenuContext } from "../types/MenuOption";
import { sameCity } from "../api/geocoding";
import { saveCities, saveDefaultCity } from "../storage/citiesStorage";
import { pickCity } from "../presentation/input";
import { printOk, printError } from "../presentation/output";
import { cityLabel } from "../utils/format";

export async function handleRemoveCity(ctx: MenuContext): Promise<boolean> {
  const { state, rl } = ctx;
  if (state.cities.length === 0) {
    printError("\n  No hay ciudades guardadas.");
    return true;
  }
  const city = await pickCity(rl, state.cities, "Ciudades guardadas");
  if (!city) return true;

  state.cities = state.cities.filter((c) => !sameCity(c, city));
  if (state.defaultCity && sameCity(state.defaultCity, city)) {
    state.defaultCity = null;
    saveDefaultCity(null);
  }
  saveCities(state.cities);
  printOk(`\n  ${city.name} eliminada.`);
  return true;
}
