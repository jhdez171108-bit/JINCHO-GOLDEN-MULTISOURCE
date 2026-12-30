# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T20:07:19.668Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (29/29)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 54 proveedores, 3 categorias, v1.9.0 |
| Estructura | todos los archivos de proveedores existen | OK | 54 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 54 proveedores cargan y exportan getStreams | OK | 54/54 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 14 streams en 35035 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, cinehdplus:1, gnulahd:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelispanda:1, xupalace:1 \| Roku: {"A":7,"B":7} \| errores: cinecalidad:Timeout tras 30000 ms en cinecalidad |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 12 streams en 27383 ms \| con resultados: vidbolt:5, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelishax:1, pelispanda:1, xupalace:1 \| Roku: {"A":6,"B":6} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 22 streams en 25010 ms \| con resultados: animeav1:11, jkanime:8, henaojara:5, latanime:4, vidbolt:3, areshd:2, katanime:2, moviebox:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1, xupalace:1 \| Roku: {"A":11,"B":11} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 7 streams en 13149 ms \| con resultados: mundodonghua:3, tiodonghua:2, donghualife:1, vidbolt:1 \| Roku: {"A":5,"B":2} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 10 streams, idiomas: latino, desconocido |
| HTTP | GET /manifest.json | OK | 200, 54 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 30968 bytes |
| HTTP | GET /monitor | OK | ok, 54/54 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 54 proveedores |
| HTTP | GET /health | OK | ok, disponibles 54/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 10 streams (A:7 B:3), primer enlace: https://usercontent-media-cdn-w6d2kuc3ehpz4wnczfyz.latencywriter-uplin... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 2 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 9 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | filtro Roku de catalogo (?roku=1) | OK | 20 -> 7 titulos con enlace Roku verificado |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 10 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 14 streams · duplicados eliminados: 4 · tiempo: 35035 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 764 |  |
| cuevana | OK | 4 | 9180 |  |
| gnula | OK | 4 | 9181 |  |
| areshd | OK | 2 | 9681 |  |
| moviebox | OK | 2 | 2872 |  |
| pelishax | OK | 2 | 5317 |  |
| allcalidad | OK | 1 | 3273 |  |
| allpeliculasse | OK | 1 | 3022 |  |
| cinehdplus | OK | 1 | 7984 |  |
| gnulahd | OK | 1 | 4277 |  |
| hackstore | OK | 1 | 2622 |  |
| lamovie | OK | 1 | 3968 |  |
| pelis182 | OK | 1 | 2063 |  |
| pelisgo | OK | 1 | 3180 |  |
| pelispanda | OK | 1 | 2484 |  |
| xupalace | OK | 1 | 2868 |  |
| animeav1 | OK | 0 | 1812 |  |
| cinecalidad | ERROR | 0 | 30000 | Timeout tras 30000 ms en cinecalidad |
| donghualife | OK | 0 | 1830 |  |
| henaojara | OK | 0 | 2733 |  |
| jkanime | OK | 0 | 2603 |  |
| katanime | OK | 0 | 2831 |  |
| latanime | OK | 0 | 613 |  |
| tiodonghua | OK | 0 | 1909 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 12 streams · duplicados eliminados: 1 · tiempo: 27383 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 1951 |  |
| areshd | OK | 2 | 8062 |  |
| cinehdplus | OK | 2 | 22157 |  |
| moviebox | OK | 2 | 1904 |  |
| allcalidad | OK | 1 | 1993 |  |
| allpeliculasse | OK | 1 | 1997 |  |
| cinecalidad | OK | 1 | 21947 |  |
| cuevana | OK | 1 | 3790 |  |
| gnula | OK | 1 | 3827 |  |
| hackstore | OK | 1 | 2014 |  |
| lamovie | OK | 1 | 2638 |  |
| pelis182 | OK | 1 | 2673 |  |
| pelisgo | OK | 1 | 2918 |  |
| pelishax | OK | 1 | 2306 |  |
| pelispanda | OK | 1 | 1876 |  |
| xupalace | OK | 1 | 2139 |  |
| animeav1 | OK | 0 | 1148 |  |
| donghualife | OK | 0 | 917 |  |
| gnulahd | OK | 0 | 1315 |  |
| henaojara | OK | 0 | 2364 |  |
| jkanime | OK | 0 | 1333 |  |
| katanime | OK | 0 | 1680 |  |
| latanime | OK | 0 | 989 |  |
| mundodonghua | OK | 0 | 1036 |  |
| tiodonghua | OK | 0 | 2048 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 22 streams · duplicados eliminados: 6 · tiempo: 25010 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 14757 |  |
| jkanime | OK | 8 | 14117 |  |
| henaojara | OK | 5 | 19971 |  |
| latanime | OK | 4 | 12487 |  |
| vidbolt | OK | 3 | 2047 |  |
| areshd | OK | 2 | 19858 |  |
| katanime | OK | 2 | 14041 |  |
| moviebox | OK | 2 | 2019 |  |
| allcalidad | OK | 1 | 2510 |  |
| cuevana | OK | 1 | 17989 |  |
| gnula | OK | 1 | 17366 |  |
| lamovie | OK | 1 | 2582 |  |
| pelishax | OK | 1 | 2458 |  |
| xupalace | OK | 1 | 3108 |  |
| allpeliculasse | OK | 0 | 689 |  |
| cinecalidad | OK | 0 | 9185 |  |
| cinehdplus | OK | 0 | 1957 |  |
| donghualife | OK | 0 | 3571 |  |
| gnulahd | OK | 0 | 1785 |  |
| hackstore | OK | 0 | 3064 |  |
| mundodonghua | OK | 0 | 1540 |  |
| pelis182 | OK | 0 | 1615 |  |
| pelisgo | OK | 0 | 3755 |  |
| pelispanda | OK | 0 | 766 |  |
| tiodonghua | OK | 0 | 2183 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 7 streams · duplicados eliminados: 0 · tiempo: 13149 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2850 |  |
| tiodonghua | OK | 2 | 4536 |  |
| donghualife | OK | 1 | 2516 |  |
| vidbolt | OK | 1 | 10105 |  |
| allcalidad | OK | 0 | 1672 |  |
| allpeliculasse | OK | 0 | 637 |  |
| animeav1 | OK | 0 | 755 |  |
| areshd | OK | 0 | 739 |  |
| cinecalidad | OK | 0 | 11620 |  |
| cinehdplus | OK | 0 | 1633 |  |
| cuevana | OK | 0 | 3192 |  |
| gnula | OK | 0 | 707 |  |
| gnulahd | OK | 0 | 1231 |  |
| hackstore | OK | 0 | 3091 |  |
| henaojara | OK | 0 | 1625 |  |
| jkanime | OK | 0 | 465 |  |
| katanime | OK | 0 | 762 |  |
| lamovie | OK | 0 | 2403 |  |
| latanime | OK | 0 | 519 |  |
| moviebox | OK | 0 | 1202 |  |
| pelis182 | OK | 0 | 671 |  |
| pelisgo | OK | 0 | 3295 |  |
| pelishax | OK | 0 | 205 |  |
| pelispanda | OK | 0 | 737 |  |
| xupalace | OK | 0 | 967 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
