# AGENTS.md

## Runtime

- **Bun**, not Node.js. Use `bun` commands (`bun run`, `bun install`).
- Entry point: `src/index.ts`
- ESM project (`"type": "module"` in package.json)
- `chalk` is the only runtime dependency (colors).

## Commands

```bash
bun install        # install dependencies
bun run start      # run the app
bun run dev        # run the app with --watch
bun run build      # compile to a standalone `weather` binary (runs check first)
bun test           # run unit tests (Bun test runner)
bun run test:coverage  # tests with coverage report
bun run test:watch     # tests in watch mode
bun run tsc        # typecheck (see below)
bun run check      # tsc + test — must pass before build
```

> **Gate**: `bun run build` executes `bun run check` first. If tsc or tests fail, the binary is NOT built.

## TypeScript

- Strict mode enabled in `tsconfig.json`
- Bun-specific: `"types": ["bun"]`, `noEmit: true`, `"module": "Preserve"`
- Do not add `node` types — this project uses Bun types only
- Typecheck with `bunx tsc --noEmit`

## Structure

- `src/index.ts` — entry point, starts the menu loop
- `src/actions/` — user actions (getWeather, addCity, removeCity, setDefaultCity, listCities, getForecast, toggleUnit)
- `src/presentation/` — CLI interaction (menu, input, output, spinner)
- `src/api/` — Open-Meteo integration (geocoding, weather)
- `src/storage/` — local persistence (citiesStorage, settingsStorage, config)
- `src/types/` — shared TypeScript types (City, Settings, Weather, MenuOption, AppState)
- `src/utils/` — reusable helpers (colors, format, constants)
- `tests/` — unit tests (`api.test.ts`, `storage.test.ts`, `format.test.ts`, `actions.test.ts`, `input.test.ts`)
  - `tests/helpers.ts` — shared test utilities (mockFetch, fakeRl, factories, temp dir setup)

## Storage

Cities and settings are stored separately:
- `~/.config/weather-cli/cities.json` — saved cities + default city
- `~/.config/weather-cli/settings.json` — app settings (unit)

Override the config directory with `WEATHER_CLI_CONFIG_DIR` env var (also used by tests).

## API

Weather data from [Open-Meteo](https://open-meteo.com/) (free, no API key):
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=...&count=...&language=es&format=json`
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m,weather_code&temperature_unit=...`
3. Daily (7 days): same forecast URL with `daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7`

- Puedes usar `@bun-instructions.md` para seguir instrucciones
