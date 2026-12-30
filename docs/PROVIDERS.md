# Proveedores

32 proveedores independientes en `providers/`. El registro está en `config/providers.json` (identificador permanente, nombre visible, categoría, idiomas, formatos conocidos, tipos soportados, versión y ruta del archivo).

## A. Películas y series (`providers/movies-series/`)

| # | ID | Nombre | Tipos | Formatos conocidos | Versión |
|---|---|---|---|---|---|
| 1 | `lamovie` | LaMovie | movie, tv | m3u8, mp4 | 3.7.10 |
| 2 | `cinecalidad` | CineCalidad | movie, tv | — | 3.8.10 |
| 3 | `peliserieshoy` | PelisSeriesHoy | movie, tv | — | 3.7.10 |
| 4 | `seriesmetro` | SeriesMetro | movie, tv | — | 3.6.10 |
| 5 | `hackstore` | HackStore | movie, tv | — | 3.7.10 |
| 6 | `cuevana` | Cuevana | movie, tv | — | 2.7.10 |
| 7 | `pelispedia` | PelisPedia | movie, tv | — | 2.6.10 |
| 8 | `pelisplus` | PelisPlus | movie, tv | — | 2.6.10 |
| 9 | `tioplus` | TioPlus | movie, tv | — | 2.6.10 |
| 10 | `allcalidad` | AllCalidad | movie, tv | — | 2.7.10 |
| 11 | `entrepeliculasyseries` | EntrePeliculasYSeries | movie, tv | — | 2.6.10 |
| 12 | `seriesflix` | SeriesFlix | movie, tv | — | 1.6.10 |
| 13 | `peliculasflix` | PeliculasFlix | movie | — | 2.6.10 |
| 14 | `vitaminagg` | VitaminaGG | movie, tv | — | 2.6.10 |
| 15 | `vimeus` | Vimeus | movie, tv | — | 1.1.10 |
| 16 | `homecine` | HomeCine | movie, tv | — | 1.1.10 |
| 17 | `allpeliculasse` | AllpeliculasSE | movie, tv | — | 1.1.10 |
| 18 | `plutotv` | Pluto TV | movie, tv | — | 1.0.7 |
| 19 | `gnula` | Gnula | movie, tv | — | 2.0.6 |
| 20 | `pelishax` | PelisHax | movie, tv | — | 1.0.3 |
| 21 | `pelispanda` | PelisPanda | movie, tv | — | 1.0.3 |
| 22 | `vidbolt` | VidBolt | movie, tv | m3u8 | 1.1.0 |
| 23 | `vidnest` | Vidnest | movie, tv | mp4, m3u8 | 1.0.0 |
| 24 | `frikiseries` | FrikiSeries | movie, tv | m3u8, mp4 | 1.0.0 |
| 25 | `unlimplay` | UnlimPlay | movie, tv | — | 2.0.0 |

## B. Anime (`providers/anime/`)

| # | ID | Nombre | Tipos | Versión |
|---|---|---|---|---|
| 26 | `animeav1` | AnimeAV1 | movie, tv | 2.6.10 |
| 27 | `animejl` | AnimeJL | movie, tv | 2.6.10 |
| 28 | `monoschinos` | Monoschinos | movie, tv | 2.6.10 |
| 29 | `tioanime` | TioAnime | movie, tv | 2.6.10 |
| 30 | `henaojara` | Henaojara | movie, tv | 1.1.10 |

## C. Donghua (`providers/donghua/`)

| # | ID | Nombre | Tipos | Versión |
|---|---|---|---|---|
| 31 | `mundodonghua` | MundoDonghua | tv | 2.7.10 |
| 32 | `donghualife` | DonghuaLife | movie, tv | 1.0.5 |

«—» = el proveedor no declara formatos fijos; el formato real se detecta por URL al normalizar (HLS/MP4/MKV/DASH/embed).

## Interfaz de cada módulo

Cada archivo exporta `getStreams(tmdbId, tipo, temporada, episodio)` y devuelve un arreglo de objetos `{ name, title, url, quality, language, headers? }`. El motor lo envuelve con timeout y captura de errores (`core/error-handler.js`), normaliza (`core/result-normalizer.js`) y clasifica (`core/roku-validator.js`).

## Activar y desactivar

- **Interfaz:** `/configure` → tarjeta de cada proveedor (interruptor), botones *Seleccionar todos* / *Desactivar todos*, contador de activos. La selección se codifica en la URL `/c/<config>/manifest.json`.
- **Por query:** `/stream/movie/tt0137523.json?p=lamovie,cuevana`.
- **Por defecto:** todos los proveedores con `"enabled": true` en `config/providers.json`.

## Añadir un proveedor nuevo

1. Crea `providers/<categoría>/<id>.js` que exporte `getStreams`.
2. Añade su entrada en `config/providers.json` con `id` único, `name`, `category` (`movies-series` | `anime` | `donghua`), `languages`, `formats`, `supportedTypes`, `file`, `version`, `enabled`.
3. Genera su icono: `node scripts/make-logos.js` (o coloca un SVG propio en `assets/logos/<id>.svg`).
4. `npm run build && npm test`.

## Estado de disponibilidad

`/health` y `/api/providers` informan cuántos proveedores están disponibles (archivo presente y módulo cargado). Si un sitio de origen cambia, solo ese proveedor devuelve 0/error; el reporte por búsqueda (`?debug=1`) indica el error exacto de cada uno.
## Estado actual (v1.8.0)

- Registro: 54 proveedores (25 activos por defecto y 29 desactivados por no responder o no entregar enlaces verificados en Roku OS; se pueden volver a activar desde /configure).
- Activos: lamovie, cinecalidad, hackstore, cuevana, allcalidad, allpeliculasse, gnula, pelishax, pelispanda, vidbolt, animeav1, henaojara, mundodonghua, donghualife, areshd, cinehdplus, jkanime, katanime, latanime, moviebox, pelisgo, xupalace, gnulahd, pelis182, tiodonghua.
- Cada busqueda entrega solo enlaces clase A (sin cabeceras) o B (con cabeceras), verificados por HTTP (HLS #EXTM3U, MP4 u otro video).