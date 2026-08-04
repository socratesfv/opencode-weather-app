# Revisión Weather CLI

- [x] **Colores:** definidos en `src/colors.ts` con chalk — cyan (menú), amarillo (temp), verde/rojo (ok/error).
- [x] **AGENTS.md:** actualizado — documenta la app funcional, scripts, estructura y storage.
- [x] **Ciudades:** geocoding trae hasta 5 resultados; si hay ambigüedad el usuario elige. Se muestra `admin1` (región) para desambiguar.
- [x] **Tests:** `tests/api.test.ts` y `tests/storage.test.ts` (Bun test runner) con mocks de fetch.
- [x] **Binario:** `weather` compila y guarda datos en `~/.config/weather-cli/data.json` (override con `WEATHER_CLI_CONFIG_DIR`).
- [x] **Escalabilidad:** menú data-driven en `src/menu.ts` — agregar funcionalidad = agregar un `MenuItem` (label + handler).
- [x] **Carga:** `src/spinner.ts` muestra indicador animado en todas las tareas asíncronas.
- [x] **7 day forecast:** opción "Pronóstico de 7 días" vía `getForecast` (Open-Meteo `daily`).
