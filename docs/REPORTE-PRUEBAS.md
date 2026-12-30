# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T18:40:50.326Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (27/27)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 32 proveedores, 3 categorias, v1.2.0 |
| Estructura | todos los archivos de proveedores existen | OK | 32 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 32 proveedores cargan y exportan getStreams | OK | 32/32 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 17 streams en 27012 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, pelishax:2, allcalidad:1, allpeliculasse:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":8,"E":3,"C":6} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 11467 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 32 streams en 12886 ms \| con resultados: animeav1:11, monoschinos:8, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":15,"E":3,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 10514 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":3,"E":1,"C":1} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 15 streams, idiomas: latino, desconocido, castellano, subtitulado |
| HTTP | GET /manifest.json | OK | 200, 32 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 22106 bytes |
| HTTP | GET /api/providers | OK | 200, 32 proveedores |
| HTTP | GET /health | OK | ok, disponibles 32/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club) | OK | 15 streams, primer enlace: https://g6m5vwc8rl.premilkyway.com/hls2/01/02570/wymjh93vztpq_,n,h,.ur... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo lamovie) | OK | 1 streams solo de LaMovie |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 13 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 15 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 17 streams · duplicados eliminados: 3 · tiempo: 27012 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2506 |  |
| cuevana | OK | 4 | 11701 |  |
| gnula | OK | 4 | 9707 |  |
| pelishax | OK | 2 | 5451 |  |
| allcalidad | OK | 1 | 3936 |  |
| allpeliculasse | OK | 1 | 2933 |  |
| hackstore | OK | 1 | 4415 |  |
| lamovie | OK | 1 | 4803 |  |
| pelispanda | OK | 1 | 1251 |  |
| animeav1 | OK | 0 | 2358 |  |
| animejl | OK | 0 | 3223 |  |
| cinecalidad | OK | 0 | 27008 |  |
| donghualife | OK | 0 | 3973 |  |
| entrepeliculasyseries | OK | 0 | 2100 |  |
| frikiseries | OK | 0 | 1596 |  |
| henaojara | OK | 0 | 2252 |  |
| homecine | OK | 0 | 6750 |  |
| monoschinos | OK | 0 | 2411 |  |
| peliculasflix | OK | 0 | 4965 |  |
| peliserieshoy | OK | 0 | 1936 |  |
| pelispedia | OK | 0 | 3622 |  |
| pelisplus | OK | 0 | 4072 |  |
| plutotv | OK | 0 | 2442 |  |
| seriesflix | OK | 0 | 3975 |  |
| seriesmetro | OK | 0 | 8476 |  |
| tioanime | OK | 0 | 2817 |  |
| tioplus | OK | 0 | 3851 |  |
| unlimplay | OK | 0 | 574 |  |
| vidnest | OK | 0 | 643 |  |
| vimeus | OK | 0 | 1458 |  |
| vitaminagg | OK | 0 | 5103 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 11467 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 1105 |  |
| pelispedia | OK | 3 | 11465 |  |
| seriesflix | OK | 3 | 4301 |  |
| allcalidad | OK | 1 | 2508 |  |
| allpeliculasse | OK | 1 | 2894 |  |
| cinecalidad | OK | 1 | 10391 |  |
| cuevana | OK | 1 | 2989 |  |
| gnula | OK | 1 | 3495 |  |
| hackstore | OK | 1 | 1924 |  |
| lamovie | OK | 1 | 3513 |  |
| pelishax | OK | 1 | 1964 |  |
| pelispanda | OK | 1 | 3141 |  |
| animeav1 | OK | 0 | 1542 |  |
| animejl | OK | 0 | 3148 |  |
| donghualife | OK | 0 | 897 |  |
| entrepeliculasyseries | OK | 0 | 807 |  |
| frikiseries | OK | 0 | 56 |  |
| henaojara | OK | 0 | 1361 |  |
| homecine | OK | 0 | 3578 |  |
| monoschinos | OK | 0 | 1359 |  |
| mundodonghua | OK | 0 | 1153 |  |
| peliserieshoy | OK | 0 | 556 |  |
| pelisplus | OK | 0 | 1050 |  |
| plutotv | OK | 0 | 975 |  |
| seriesmetro | OK | 0 | 5111 |  |
| tioanime | OK | 0 | 2116 |  |
| tioplus | OK | 0 | 1635 |  |
| unlimplay | OK | 0 | 360 |  |
| vidnest | OK | 0 | 271 |  |
| vimeus | OK | 0 | 560 |  |
| vitaminagg | OK | 0 | 2768 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 32 streams · duplicados eliminados: 5 · tiempo: 12886 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 7605 |  |
| monoschinos | OK | 8 | 10400 |  |
| henaojara | OK | 5 | 10178 |  |
| animejl | OK | 3 | 11236 |  |
| vidbolt | OK | 3 | 1089 |  |
| tioanime | OK | 2 | 7304 |  |
| allcalidad | OK | 1 | 3284 |  |
| cuevana | OK | 1 | 3589 |  |
| gnula | OK | 1 | 3423 |  |
| lamovie | OK | 1 | 5040 |  |
| pelishax | OK | 1 | 1381 |  |
| allpeliculasse | OK | 0 | 863 |  |
| cinecalidad | OK | 0 | 11597 |  |
| donghualife | OK | 0 | 4569 |  |
| entrepeliculasyseries | OK | 0 | 1189 |  |
| frikiseries | OK | 0 | 52 |  |
| hackstore | OK | 0 | 6206 |  |
| homecine | OK | 0 | 3744 |  |
| mundodonghua | OK | 0 | 1322 |  |
| peliserieshoy | OK | 0 | 624 |  |
| pelispanda | OK | 0 | 402 |  |
| pelispedia | OK | 0 | 1647 |  |
| pelisplus | OK | 0 | 1145 |  |
| plutotv | OK | 0 | 951 |  |
| seriesflix | OK | 0 | 2101 |  |
| seriesmetro | OK | 0 | 4181 |  |
| tioplus | OK | 0 | 1400 |  |
| unlimplay | OK | 0 | 325 |  |
| vidnest | OK | 0 | 308 |  |
| vimeus | OK | 0 | 703 |  |
| vitaminagg | OK | 0 | 2500 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 10514 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2449 |  |
| donghualife | OK | 1 | 1744 |  |
| vidbolt | OK | 1 | 9724 |  |
| allcalidad | OK | 0 | 1358 |  |
| allpeliculasse | OK | 0 | 808 |  |
| animeav1 | OK | 0 | 474 |  |
| animejl | OK | 0 | 1146 |  |
| cinecalidad | OK | 0 | 6677 |  |
| cuevana | OK | 0 | 790 |  |
| entrepeliculasyseries | OK | 0 | 782 |  |
| frikiseries | OK | 0 | 62 |  |
| gnula | OK | 0 | 378 |  |
| hackstore | OK | 0 | 2914 |  |
| henaojara | OK | 0 | 465 |  |
| homecine | OK | 0 | 3026 |  |
| lamovie | OK | 0 | 1652 |  |
| monoschinos | OK | 0 | 459 |  |
| peliserieshoy | OK | 0 | 454 |  |
| pelishax | OK | 0 | 209 |  |
| pelispanda | OK | 0 | 620 |  |
| pelispedia | OK | 0 | 1223 |  |
| pelisplus | OK | 0 | 778 |  |
| plutotv | OK | 0 | 1013 |  |
| seriesflix | OK | 0 | 1924 |  |
| seriesmetro | OK | 0 | 3940 |  |
| tioanime | OK | 0 | 729 |  |
| tioplus | OK | 0 | 1274 |  |
| unlimplay | OK | 0 | 378 |  |
| vidnest | OK | 0 | 250 |  |
| vimeus | OK | 0 | 544 |  |
| vitaminagg | OK | 0 | 1934 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
