import type { City } from "../types/City";
import type { MenuContext } from "../types/MenuOption";
import { searchCities, sameCity } from "../api/geocoding";
import { saveCities } from "../storage/citiesStorage";
import { withSpinner } from "../presentation/spinner";
import { printOk, printError, printInfo } from "../presentation/output";
import { pickCity, ask } from "../presentation/input";
import { cityLabel } from "../utils/format";
import { color } from "../utils/colors";

export async function handleAddCity(ctx: MenuContext): Promise<boolean> {
  const { state, rl } = ctx;
  const name = await ask(rl, color.prompt("\n  Nombre de la ciudad: "));
  if (!name) return true;

  let matches: City[];
  try {
    matches = await withSpinner("Buscando...", () => searchCities(name));
  } catch {
    printError("\n  Error al buscar la ciudad.");
    return true;
  }

  if (matches.length === 0) {
    printError(`\n  Ciudad "${name}" no encontrada.`);
    return true;
  }

  const city =
    matches.length === 1 ? matches[0]! : await pickCity(rl, matches, "Coincidencias");
  if (!city) return true;

  if (state.cities.some((c) => sameCity(c, city))) {
    printInfo(`\n  ${cityLabel(city)} ya está guardada.`);
    return true;
  }

  state.cities.push(city);
  saveCities(state.cities);
  printOk(`\n  ${cityLabel(city)} agregada.`);
  return true;
}
