export interface WeatherData {
  temperature: number;
  condition: string;
  unit: string;
}

export interface DailyForecast {
  date: string;
  tempMax: number;
  tempMin: number;
  condition: string;
}
