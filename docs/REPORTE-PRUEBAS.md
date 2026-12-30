# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T19:43:07.613Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (28/28)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 54 proveedores, 3 categorias, v1.8.0 |
| Estructura | todos los archivos de proveedores existen | OK | 54 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 54 proveedores cargan y exportan getStreams | OK | 54/54 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 14 streams en 28685 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, cinehdplus:1, gnulahd:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelispanda:1, xupalace:1 \| Roku: {"A":7,"B":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 11 streams en 30785 ms \| con resultados: vidbolt:5, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelishax:1, pelispanda:1 \| Roku: {"A":5,"B":6} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 21 streams en 20214 ms \| con resultados: animeav1:11, jkanime:8, henaojara:5, latanime:4, vidbolt:3, areshd:2, katanime:2, moviebox:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"A":10,"B":11} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 7 streams en 15073 ms \| con resultados: mundodonghua:3, tiodonghua:2, donghualife:1, vidbolt:1 \| Roku: {"A":5,"B":2} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 11 streams, idiomas: latino, desconocido |
| HTTP | GET /manifest.json | OK | 200, 54 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 30743 bytes |
| HTTP | GET /monitor | OK | ok, 54/54 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 54 proveedores |
| HTTP | GET /health | OK | ok, disponibles 54/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 11 streams (A:7 B:4), primer enlace: https://usercontent-media-cdn-w6d2kuc3ehpz4wnczfyz.latencywriter-uplin... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 2 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 8 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 11 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 14 streams · duplicados eliminados: 4 · tiempo: 28685 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2934 |  |
| cuevana | OK | 4 | 15478 |  |
| gnula | OK | 4 | 15371 |  |
| areshd | OK | 2 | 18088 |  |
| moviebox | OK | 2 | 6989 |  |
| pelishax | OK | 2 | 13564 |  |
| allcalidad | OK | 1 | 9956 |  |
| allpeliculasse | OK | 1 | 9933 |  |
| cinehdplus | OK | 1 | 17617 |  |
| gnulahd | OK | 1 | 6459 |  |
| hackstore | OK | 1 | 9913 |  |
| lamovie | OK | 1 | 13125 |  |
| pelis182 | OK | 1 | 4220 |  |
| pelisgo | OK | 1 | 5325 |  |
| pelispanda | OK | 1 | 9831 |  |
| xupalace | OK | 1 | 5936 |  |
| animeav1 | OK | 0 | 7975 |  |
| cinecalidad | OK | 0 | 23653 |  |
| donghualife | OK | 0 | 12021 |  |
| henaojara | OK | 0 | 7897 |  |
| jkanime | OK | 0 | 10184 |  |
| katanime | OK | 0 | 8674 |  |
| latanime | OK | 0 | 4935 |  |
| tiodonghua | OK | 0 | 3721 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 11 streams · duplicados eliminados: 1 · tiempo: 30785 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 828 |  |
| areshd | OK | 2 | 6805 |  |
| cinehdplus | OK | 2 | 23023 |  |
| moviebox | OK | 2 | 1815 |  |
| allcalidad | OK | 1 | 2280 |  |
| allpeliculasse | OK | 1 | 2163 |  |
| cuevana | OK | 1 | 3644 |  |
| gnula | OK | 1 | 3501 |  |
| hackstore | OK | 1 | 1906 |  |
| lamovie | OK | 1 | 2948 |  |
| pelis182 | OK | 1 | 2370 |  |
| pelisgo | OK | 1 | 2637 |  |
| pelishax | OK | 1 | 2665 |  |
| pelispanda | OK | 1 | 2013 |  |
| animeav1 | OK | 0 | 1470 |  |
| cinecalidad | OK | 0 | 25750 |  |
| donghualife | OK | 0 | 1020 |  |
| gnulahd | OK | 0 | 1141 |  |
| henaojara | OK | 0 | 2624 |  |
| jkanime | OK | 0 | 1369 |  |
| katanime | OK | 0 | 1155 |  |
| latanime | OK | 0 | 798 |  |
| mundodonghua | OK | 0 | 1328 |  |
| tiodonghua | OK | 0 | 1799 |  |
| xupalace | OK | 0 | 1537 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 21 streams · duplicados eliminados: 6 · tiempo: 20214 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 7261 |  |
| jkanime | OK | 8 | 2550 |  |
| henaojara | OK | 5 | 5512 |  |
| latanime | OK | 4 | 4905 |  |
| vidbolt | OK | 3 | 2458 |  |
| areshd | OK | 2 | 6727 |  |
| katanime | OK | 2 | 14374 |  |
| moviebox | OK | 2 | 1877 |  |
| allcalidad | OK | 1 | 2236 |  |
| cuevana | OK | 1 | 3848 |  |
| gnula | OK | 1 | 3756 |  |
| lamovie | OK | 1 | 2438 |  |
| pelishax | OK | 1 | 2056 |  |
| allpeliculasse | OK | 0 | 633 |  |
| cinecalidad | OK | 0 | 7898 |  |
| cinehdplus | OK | 0 | 2355 |  |
| donghualife | OK | 0 | 3055 |  |
| gnulahd | OK | 0 | 1753 |  |
| hackstore | OK | 0 | 2815 |  |
| mundodonghua | OK | 0 | 1053 |  |
| pelis182 | OK | 0 | 1858 |  |
| pelisgo | OK | 0 | 3835 |  |
| pelispanda | OK | 0 | 811 |  |
| tiodonghua | OK | 0 | 2271 |  |
| xupalace | OK | 0 | 1582 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 7 streams · duplicados eliminados: 0 · tiempo: 15073 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2817 |  |
| tiodonghua | OK | 2 | 3566 |  |
| donghualife | OK | 1 | 1980 |  |
| vidbolt | OK | 1 | 10464 |  |
| allcalidad | OK | 0 | 1785 |  |
| allpeliculasse | OK | 0 | 898 |  |
| animeav1 | OK | 0 | 828 |  |
| areshd | OK | 0 | 648 |  |
| cinecalidad | OK | 0 | 13909 |  |
| cinehdplus | OK | 0 | 1867 |  |
| cuevana | OK | 0 | 2999 |  |
| gnula | OK | 0 | 721 |  |
| gnulahd | OK | 0 | 1162 |  |
| hackstore | OK | 0 | 2550 |  |
| henaojara | OK | 0 | 1783 |  |
| jkanime | OK | 0 | 564 |  |
| katanime | OK | 0 | 650 |  |
| lamovie | OK | 0 | 2090 |  |
| latanime | OK | 0 | 361 |  |
| moviebox | OK | 0 | 1025 |  |
| pelis182 | OK | 0 | 582 |  |
| pelisgo | OK | 0 | 3400 |  |
| pelishax | OK | 0 | 224 |  |
| pelispanda | OK | 0 | 1294 |  |
| xupalace | OK | 0 | 835 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
