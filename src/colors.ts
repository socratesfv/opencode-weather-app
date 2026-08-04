import chalk from "chalk";

export const color = {
  menuTitle: chalk.cyan.bold,
  menuBorder: chalk.cyan,
  menuOption: chalk.cyan,
  info: chalk.cyan,
  temp: chalk.yellow.bold,
  unit: chalk.yellow,
  condition: chalk.dim,
  ok: chalk.green,
  error: chalk.red,
  city: chalk.white.bold,
  prompt: chalk.cyan,
};

export const success = color.ok;
export const fail = color.error;
