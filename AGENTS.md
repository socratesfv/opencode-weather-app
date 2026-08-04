# AGENTS.md

## Runtime

- **Bun**, not Node.js. Use `bun` commands (`bun run`, `bun install`).
- Entry point: `index.ts`
- ESM project (`"type": "module"` in package.json)
- `chalk` is the only runtime dependency (colors).

## Commands

```bash
bun install        # install dependencies
bun run index.ts   # run the app
bun run dev        # run the app with --watch
bun run build      # compile to a standalone `weather` binary
bun test           # run unit tests (Bun test runner)
bun run tsc        # typecheck (see below)
```

## TypeScript

- Strict mode enabled in `tsconfig.json`
- Bun-specific: `"types": ["bun"]`, `noEmit: true`, `"module": "Preserve"`
- Do not add `node` types — this project uses Bun types only
- Typecheck with `bunx tsc --noEmit`

## Structure

- `index.ts` — entry point, starts the menu loop
- `src/menu.ts` — interactive menu (data-driven: add a `MenuItem` in `MENU_ITEMS`)
- `src/api.ts` — Open-Meteo client: `searchCities`, `getWeather`, `getForecast`
- `src/storage.ts` — persistent state, saved to `~/.config/weather-cli/data.json`
- `src/colors.ts` — color helpers (cyan menú, amarillo temp, verde/rojo ok/error)
- `src/spinner.ts` — loading indicator for async tasks
- `src/types.ts` — shared types
- `tests/` — unit tests (`api.test.ts`, `storage.test.ts`)

## Storage

State is saved to `~/.config/weather-cli/data.json`. Override with the
`WEATHER_CLI_CONFIG_DIR` env var (also used by tests).

## API

Weather data from [Open-Meteo](https://open-meteo.com/) (free, no API key):
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=...&count=...&language=es&format=json`
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m,weather_code&temperature_unit=...`
3. Daily (7 days): same forecast URL with `daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7`

- Puedes usar `@bun-instructions.md` para seguir instrucciones
