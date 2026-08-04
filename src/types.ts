export interface City {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface Settings {
  unit: "celsius" | "fahrenheit";
}

export interface AppState {
  defaultCity: City | null;
  cities: City[];
  settings: Settings;
}
