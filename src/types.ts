export interface City {
  name: string;
  country: string;
  admin1?: string;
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

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  condition: string;
}
