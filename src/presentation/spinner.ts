import { color } from "../utils/colors";

const FRAMES = ["|", "/", "-", "\\"];

export async function withSpinner<T>(
  message: string,
  task: () => Promise<T>
): Promise<T> {
  const label = `  ${message} `;
  process.stdout.write(label);

  let i = 0;
  const timer = setInterval(() => {
    process.stdout.write(`\r\x1b[K${label}${color.info(FRAMES[i++ % FRAMES.length])}`);
  }, 100);

  try {
    const result = await task();
    process.stdout.write(`\r\x1b[K${label}${color.ok("✓")}\n`);
    return result;
  } catch (err) {
    process.stdout.write(`\r\x1b[K${label}${color.error("✗")}\n`);
    throw err;
  } finally {
    clearInterval(timer);
  }
}
