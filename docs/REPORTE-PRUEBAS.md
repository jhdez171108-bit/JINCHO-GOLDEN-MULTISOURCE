# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T20:55:30.939Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (29/29)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 55 proveedores, 3 categorias, v1.11.0 |
| Estructura | todos los archivos de proveedores existen | OK | 55 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 55 proveedores cargan y exportan getStreams | OK | 55/55 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 7 streams en 34367 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, gnulahd:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelispanda:1, xupalace:1 \| Roku: {"A":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 6 streams en 19241 ms \| con resultados: vidbolt:5, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelishax:1, pelispanda:1, xupalace:1 \| Roku: {"A":6} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 11 streams en 22925 ms \| con resultados: animeav1:11, jkanime:8, henaojara:5, latanime:4, vidbolt:3, areshd:2, katanime:2, moviebox:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1, xupalace:1 \| Roku: {"A":11} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 6 streams en 12147 ms \| con resultados: mundodonghua:3, tiodonghua:2, donghualife:1, vidbolt:1 \| Roku: {"A":6} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 7 streams, idiomas: latino, castellano |
| HTTP | GET /manifest.json | OK | 200, 55 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 31450 bytes |
| HTTP | GET /monitor | OK | ok, 55/55 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 55 proveedores |
| HTTP | GET /health | OK | ok, disponibles 55/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 7 streams (A:7 B:undefined), primer enlace: https://usercontent-media-cdn-w6d2kuc3ehpz4wnczfyz.latencywriter-uplin... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 2 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 6 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | filtro Roku de catalogo (?roku=1) | OK | 20 -> 5 titulos con enlace Roku verificado |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 7 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 7 streams · duplicados eliminados: 4 · tiempo: 34367 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2749 |  |
| cuevana | OK | 4 | 11068 |  |
| gnula | OK | 4 | 11081 |  |
| areshd | OK | 2 | 11369 |  |
| moviebox | OK | 2 | 4226 |  |
| pelishax | OK | 2 | 7225 |  |
| allcalidad | OK | 1 | 4272 |  |
| allpeliculasse | OK | 1 | 5358 |  |
| gnulahd | OK | 1 | 4913 |  |
| hackstore | OK | 1 | 3522 |  |
| lamovie | OK | 1 | 5360 |  |
| pelis182 | OK | 1 | 3052 |  |
| pelisgo | OK | 1 | 4124 |  |
| pelispanda | OK | 1 | 3634 |  |
| xupalace | OK | 1 | 4437 |  |
| animeav1 | OK | 0 | 2394 |  |
| cinecalidad | OK | 0 | 29124 |  |
| cinehdplus | OK | 0 | 23825 |  |
| donghualife | OK | 0 | 2625 |  |
| henaojara | OK | 0 | 4210 |  |
| jkanime | OK | 0 | 3342 |  |
| katanime | OK | 0 | 5361 |  |
| latanime | OK | 0 | 1375 |  |
| tiodonghua | OK | 0 | 2806 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 6 streams · duplicados eliminados: 1 · tiempo: 19241 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2095 |  |
| areshd | OK | 2 | 6807 |  |
| cinehdplus | OK | 2 | 10350 |  |
| moviebox | OK | 2 | 2294 |  |
| allcalidad | OK | 1 | 2035 |  |
| allpeliculasse | OK | 1 | 1941 |  |
| cinecalidad | OK | 1 | 13216 |  |
| cuevana | OK | 1 | 3367 |  |
| gnula | OK | 1 | 3368 |  |
| hackstore | OK | 1 | 1786 |  |
| lamovie | OK | 1 | 2470 |  |
| pelis182 | OK | 1 | 2697 |  |
| pelisgo | OK | 1 | 3142 |  |
| pelishax | OK | 1 | 2412 |  |
| pelispanda | OK | 1 | 1844 |  |
| xupalace | OK | 1 | 2688 |  |
| animeav1 | OK | 0 | 1433 |  |
| donghualife | OK | 0 | 947 |  |
| gnulahd | OK | 0 | 1198 |  |
| henaojara | OK | 0 | 2398 |  |
| jkanime | OK | 0 | 1368 |  |
| katanime | OK | 0 | 1895 |  |
| latanime | OK | 0 | 829 |  |
| mundodonghua | OK | 0 | 1232 |  |
| tiodonghua | OK | 0 | 2236 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 11 streams · duplicados eliminados: 6 · tiempo: 22925 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 8087 |  |
| jkanime | OK | 8 | 3583 |  |
| henaojara | OK | 5 | 8657 |  |
| latanime | OK | 4 | 6715 |  |
| vidbolt | OK | 3 | 1821 |  |
| areshd | OK | 2 | 9069 |  |
| katanime | OK | 2 | 16791 |  |
| moviebox | OK | 2 | 3029 |  |
| allcalidad | OK | 1 | 4449 |  |
| cuevana | OK | 1 | 4993 |  |
| gnula | OK | 1 | 5256 |  |
| lamovie | OK | 1 | 3873 |  |
| pelishax | OK | 1 | 2483 |  |
| xupalace | OK | 1 | 4171 |  |
| allpeliculasse | OK | 0 | 1103 |  |
| cinecalidad | OK | 0 | 8972 |  |
| cinehdplus | OK | 0 | 3293 |  |
| donghualife | OK | 0 | 4694 |  |
| gnulahd | OK | 0 | 1935 |  |
| hackstore | OK | 0 | 5249 |  |
| mundodonghua | OK | 0 | 1415 |  |
| pelis182 | OK | 0 | 2189 |  |
| pelisgo | OK | 0 | 4474 |  |
| pelispanda | OK | 0 | 890 |  |
| tiodonghua | OK | 0 | 3093 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 6 streams · duplicados eliminados: 0 · tiempo: 12147 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 3533 |  |
| tiodonghua | OK | 2 | 4353 |  |
| donghualife | OK | 1 | 2262 |  |
| vidbolt | OK | 1 | 10179 |  |
| allcalidad | OK | 0 | 1189 |  |
| allpeliculasse | OK | 0 | 660 |  |
| animeav1 | OK | 0 | 697 |  |
| areshd | OK | 0 | 685 |  |
| cinecalidad | OK | 0 | 6089 |  |
| cinehdplus | OK | 0 | 1939 |  |
| cuevana | OK | 0 | 3283 |  |
| gnula | OK | 0 | 656 |  |
| gnulahd | OK | 0 | 1181 |  |
| hackstore | OK | 0 | 2933 |  |
| henaojara | OK | 0 | 1781 |  |
| jkanime | OK | 0 | 535 |  |
| katanime | OK | 0 | 4670 |  |
| lamovie | OK | 0 | 2005 |  |
| latanime | OK | 0 | 359 |  |
| moviebox | OK | 0 | 1250 |  |
| pelis182 | OK | 0 | 717 |  |
| pelisgo | OK | 0 | 3443 |  |
| pelishax | OK | 0 | 203 |  |
| pelispanda | OK | 0 | 871 |  |
| xupalace | OK | 0 | 973 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
