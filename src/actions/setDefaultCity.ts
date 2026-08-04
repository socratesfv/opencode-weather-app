import type { MenuContext } from "../types/MenuOption";
import { saveDefaultCity } from "../storage/citiesStorage";
import { pickCity } from "../presentation/input";
import { printOk, printError } from "../presentation/output";

export async function handleSetDefaultCity(ctx: MenuContext): Promise<boolean> {
  const { state, rl } = ctx;
  if (state.cities.length === 0) {
    printError("\n  No hay ciudades guardadas. Agrega una primero.");
    return true;
  }
  const city = await pickCity(rl, state.cities, "Ciudades guardadas");
  if (!city) return true;

  state.defaultCity = city;
  saveDefaultCity(city);
  printOk(`\n  ${city.name} es ahora la ciudad default.`);
  return true;
}
