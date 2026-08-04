import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import type { Rl } from "../types/MenuOption";
import type { City } from "../types/City";
import { cityLabel } from "../utils/format";
import { color } from "../utils/colors";

export function createPrompt(): Rl {
  return createInterface({ input: stdin, output: stdout });
}

export function ask(rl: Rl, question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

export async function pickCity(
  rl: Rl,
  cities: City[],
  title: string
): Promise<City | null> {
  console.log("");
  console.log(`  ${title}:`);
  cities.forEach((c, i) => {
    console.log(`    ${i + 1}. ${color.city(cityLabel(c))}`);
  });
  const answer = await ask(rl, `  Selecciona (1-${cities.length}, 0 para cancelar): `);
  const num = parseInt(answer, 10);
  if (isNaN(num) || num < 1 || num > cities.length) {
    return null;
  }
  return cities[num - 1]!;
}
