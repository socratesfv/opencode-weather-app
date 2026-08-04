import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import type { AppState } from "./types";
import { loadData, saveData } from "./storage";
import { getCoordinates, getWeather } from "./api";

function createPrompt() {
  return createInterface({ input: stdin, output: stdout });
}

function ask(rl: ReturnType<typeof createInterface>, question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

function showMenu(unit: string, cityCount: number): void {
  console.log("");
  console.log("════════════════════════════════════════");
  console.log("         WEATHER CLI");
  console.log("════════════════════════════════════════");
  console.log("  1. Clima de ciudad default");
  console.log(`  2. Clima de todas las ciudades (${cityCount})`);
  console.log("  3. Buscar y agregar ciudad");
  console.log("  4. Eliminar ciudad");
  console.log("  5. Establecer ciudad default");
  console.log(`  8. Ajustes (${unit === "celsius" ? "°C" : "°F"})`);
  console.log("  9. Salir");
  console.log("════════════════════════════════════════");
}

async function handleOption(
  option: string,
  state: AppState,
  rl: ReturnType<typeof createInterface>
): Promise<boolean> {
  switch (option) {
    case "1": {
      if (!state.defaultCity) {
        console.log("\n  No hay ciudad default configurada.");
        break;
      }
      console.log(`\n  Obteniendo clima de ${state.defaultCity.name}...`);
      try {
        const weather = await getWeather(state.defaultCity, state.settings.unit);
        console.log(`\n  ${state.defaultCity.name}, ${state.defaultCity.country}`);
        console.log(`    🌡  ${weather.temperature}${weather.unit}  ${weather.condition}`);
      } catch {
        console.log("\n  Error al obtener el clima.");
      }
      break;
    }
    case "2": {
      if (state.cities.length === 0) {
        console.log("\n  No hay ciudades guardadas.");
        break;
      }
      console.log("");
      for (const city of state.cities) {
        try {
          const weather = await getWeather(city, state.settings.unit);
          console.log(`  ${city.name}, ${city.country}`);
          console.log(`    🌡  ${weather.temperature}${weather.unit}  ${weather.condition}`);
        } catch {
          console.log(`  ${city.name}, ${city.country} — Error al obtener clima`);
        }
      }
      break;
    }
    case "3": {
      const name = await ask(rl, "\n  Nombre de la ciudad: ");
      if (!name) break;
      console.log("  Buscando...");
      try {
        const city = await getCoordinates(name);
        if (!city) {
          console.log(`\n  Ciudad "${name}" no encontrada.`);
          break;
        }
        const exists = state.cities.some(
          (c) =>
            c.name === city.name &&
            c.latitude === city.latitude &&
            c.longitude === city.longitude
        );
        if (exists) {
          console.log(`\n  ${city.name}, ${city.country} ya está guardada.`);
          break;
        }
        state.cities.push(city);
        saveData(state);
        console.log(`\n  ${city.name}, ${city.country} agregada.`);
      } catch {
        console.log("\n  Error al buscar la ciudad.");
      }
      break;
    }
    case "4": {
      if (state.cities.length === 0) {
        console.log("\n  No hay ciudades guardadas.");
        break;
      }
      console.log("\n  Ciudades guardadas:");
      state.cities.forEach((c, i) => {
        console.log(`    ${i + 1}. ${c.name}, ${c.country}`);
      });
      const idx = await ask(rl, "\n  Número de la ciudad a eliminar: ");
      const num = parseInt(idx, 10);
      if (isNaN(num) || num < 1 || num > state.cities.length) {
        console.log("\n  Opción inválida.");
        break;
      }
      const removed = state.cities.splice(num - 1, 1)[0];
      if (
        state.defaultCity &&
        state.defaultCity.name === removed.name &&
        state.defaultCity.latitude === removed.latitude
      ) {
        state.defaultCity = null;
      }
      saveData(state);
      console.log(`\n  ${removed.name} eliminada.`);
      break;
    }
    case "5": {
      if (state.cities.length === 0) {
        console.log("\n  No hay ciudades guardadas. Agrega una primero.");
        break;
      }
      console.log("\n  Ciudades guardadas:");
      state.cities.forEach((c, i) => {
        console.log(`    ${i + 1}. ${c.name}, ${c.country}`);
      });
      const idx = await ask(rl, "\n  Número de la ciudad default: ");
      const num = parseInt(idx, 10);
      if (isNaN(num) || num < 1 || num > state.cities.length) {
        console.log("\n  Opción inválida.");
        break;
      }
      state.defaultCity = state.cities[num - 1];
      saveData(state);
      console.log(`\n  ${state.defaultCity.name} es ahora la ciudad default.`);
      break;
    }
    case "8": {
      state.settings.unit = state.settings.unit === "celsius" ? "fahrenheit" : "celsius";
      saveData(state);
      console.log(
        `\n  Unidad cambiada a ${state.settings.unit === "celsius" ? "°C" : "°F"}.`
      );
      break;
    }
    case "9": {
      console.log("\n  ¡Hasta luego!");
      return false;
    }
    default:
      console.log("\n  Opción no válida.");
  }
  return true;
}

export async function showMenuLoop(): Promise<void> {
  const state = loadData();
  const rl = createPrompt();
  let running = true;

  while (running) {
    showMenu(state.settings.unit, state.cities.length);
    const option = await ask(rl, "\n  Selecciona una opción: ");
    running = await handleOption(option, state, rl);
  }

  rl.close();
}
