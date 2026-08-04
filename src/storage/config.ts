import { join } from "node:path";
import { homedir } from "node:os";
import { CONFIG_DIR_ENV, CONFIG_DIR_NAME } from "../utils/constants";

export function getConfigDir(): string {
  return (
    process.env[CONFIG_DIR_ENV] ??
    join(homedir(), ".config", CONFIG_DIR_NAME)
  );
}
