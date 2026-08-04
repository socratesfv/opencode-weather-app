import type { MenuContext } from "../types/MenuOption";
import { cityLabel } from "../utils/format";
import { printInfo } from "../presentation/output";

export async function handleListCities(ctx: MenuContext): Promise<boolean> {
  const { state } = ctx;
  if (state.cities.length === 0) {
    printInfo("\n  No hay ciudades guardadas.");
    return true;
  }
  console.log("");
  state.cities.forEach((c, i) => {
    const marker = state.defaultCity && state.defaultCity.name === c.name && state.defaultCity.latitude === c.latitude ? " ★" : "";
    console.log(`    ${i + 1}. ${cityLabel(c)}${marker}`);
  });
  return true;
}
