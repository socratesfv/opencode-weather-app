import type { City } from "./City";
import type { Settings } from "./Settings";

export interface AppState {
  defaultCity: City | null;
  cities: City[];
  settings: Settings;
}
