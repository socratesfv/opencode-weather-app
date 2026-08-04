import { color } from "../utils/colors";
import { MENU_BORDER, APP_TITLE } from "../utils/constants";
import type { AppState } from "../types/AppState";
import type { City } from "../types/City";
import type { WeatherData, DailyForecast } from "../types/Weather";
import type { MenuItem } from "../types/MenuOption";
import { cityLabel, unitSymbol, formatDate } from "../utils/format";

export function printMenu(state: AppState, items: MenuItem[]): void {
  console.log("");
  console.log(color.menuBorder(MENU_BORDER));
  console.log(color.menuTitle(`         ${APP_TITLE}`));
  console.log(color.menuBorder(MENU_BORDER));
  items.forEach((item, i) => {
    console.log(color.menuOption(`  ${i + 1}. ${item.label(state)}`));
  });
  console.log(color.menuBorder(MENU_BORDER));
}

export function printWeather(cityName: string, weather: WeatherData): void {
  console.log(`  ${color.city(cityName)}`);
  console.log(`  🌡  ${color.temp(weather.temperature)}${color.unit(weather.unit)}  ${color.condition(weather.condition)}`);
}

export function printForecast(cityName: string, days: DailyForecast[], unit: "celsius" | "fahrenheit"): void {
  const symbol = unitSymbol(unit);
  console.log(`\n  ${color.city(cityName)}`);
  for (const day of days) {
    console.log(
      `    ${color.info(formatDate(day.date))}  ${color.temp(day.tempMax)}${color.unit(symbol)} / ${color.temp(day.tempMin)}${color.unit(symbol)}  ${color.condition(day.condition)}`
    );
  }
}

export function printCityList(cities: City[]): void {
  console.log("");
  cities.forEach((c, i) => {
    console.log(`    ${i + 1}. ${color.city(cityLabel(c))}`);
  });
}

export function printError(msg: string): void {
  console.log(color.error(msg));
}

export function printOk(msg: string): void {
  console.log(color.ok(msg));
}

export function printInfo(msg: string): void {
  console.log(color.info(msg));
}
