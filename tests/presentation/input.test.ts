import { describe, expect, test } from "bun:test";
import { ask, pickCity } from "../../src/presentation/input";
import { fakeRl, lima, madrid, buenosAires } from "../helpers";

let logs: string[];
const originalLog = console.log;

describe("ask", () => {
  test("devuelve el texto ingresado por el usuario", async () => {
    const rl = fakeRl("hola");
    const answer = await ask(rl, "Pregunta: ");
    expect(answer).toBe("hola");
  });

  test("hace trim al resultado", async () => {
    const rl = fakeRl("  espacio  ");
    const answer = await ask(rl, "Pregunta: ");
    expect(answer).toBe("espacio");
  });

  test("devuelve string vacío cuando no hay input", async () => {
    const rl = fakeRl("");
    const answer = await ask(rl, "Pregunta: ");
    expect(answer).toBe("");
  });
});

describe("pickCity", () => {
  test("selecciona la ciudad correcta por número", async () => {
    const rl = fakeRl("2");
    const cities = [lima, madrid, buenosAires];
    const result = await pickCity(rl, cities, "Test");
    expect(result).toEqual(madrid);
  });

  test("devuelve null cuando el usuario cancela con 0", async () => {
    const rl = fakeRl("0");
    const cities = [lima, madrid];
    const result = await pickCity(rl, cities, "Test");
    expect(result).toBeNull();
  });

  test("devuelve null con input inválido (texto)", async () => {
    const rl = fakeRl("abc");
    const cities = [lima, madrid];
    const result = await pickCity(rl, cities, "Test");
    expect(result).toBeNull();
  });

  test("devuelve null con número fuera de rango", async () => {
    const rl = fakeRl("99");
    const cities = [lima, madrid];
    const result = await pickCity(rl, cities, "Test");
    expect(result).toBeNull();
  });

  test("selecciona la primera ciudad", async () => {
    const rl = fakeRl("1");
    const cities = [lima, madrid];
    const result = await pickCity(rl, cities, "Test");
    expect(result).toEqual(lima);
  });

  test("selecciona la última ciudad", async () => {
    const rl = fakeRl("3");
    const cities = [lima, madrid, buenosAires];
    const result = await pickCity(rl, cities, "Test");
    expect(result).toEqual(buenosAires);
  });
});
