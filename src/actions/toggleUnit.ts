import type { MenuContext } from "../types/MenuOption";
import { saveSettings } from "../storage/settingsStorage";
import { printOk } from "../presentation/output";
import { unitSymbol } from "../utils/format";

export async function handleToggleUnit(ctx: MenuContext): Promise<boolean> {
  const { state } = ctx;
  state.settings.unit =
    state.settings.unit === "celsius" ? "fahrenheit" : "celsius";
  saveSettings(state.settings);
  printOk(`\n  Unidad cambiada a ${unitSymbol(state.settings.unit)}.`);
  return true;
}
