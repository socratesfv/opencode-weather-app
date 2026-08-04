# AGENTS.md

## Runtime

- **Bun**, not Node.js. Use `bun` commands (`bun run`, `bun install`).
- Entry point: `index.ts`
- ESM project (`"type": "module"` in package.json)

## Commands

```bash
bun install        # install dependencies
bun run index.ts   # run the app
bun init           # add a new package.json
```

No test, lint, build, or typecheck scripts are configured yet.

## TypeScript

- Strict mode enabled in `tsconfig.json`
- Bun-specific: `"types": ["bun"]`, `noEmit: true`, `"module": "Preserve"`
- Do not add `node` types — this project uses Bun types only

## API

Weather data from [Open-Meteo](https://open-meteo.com/) (free, no API key):
1. Geocoding: `https://geocoding-api.open-meteo.com/v1/search?name=...&count=1&language=es&format=json`
2. Forecast: `https://api.open-meteo.com/v1/forecast?latitude=...&longitude=...&current=temperature_2m`

- Puedes usar `@bun-instructions.md` para seguir instrucciones
