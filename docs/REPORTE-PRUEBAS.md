# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T19:25:17.088Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (28/28)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 50 proveedores, 3 categorias, v1.7.2 |
| Estructura | todos los archivos de proveedores existen | OK | 50 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 50 proveedores cargan y exportan getStreams | OK | 50/50 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 11 streams en 24271 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cinehdplus:1, hackstore:1, lamovie:1, pelisgo:1, pelispanda:1 \| Roku: {"A":6,"B":5} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 15 streams en 30305 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelisgo:1, pelishax:1, pelispanda:1 \| Roku: {"A":7,"B":8} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 26 streams en 17661 ms \| con resultados: animeav1:11, jkanime:8, monoschinos:8, henaojara:5, latanime:4, animejl:3, vidbolt:3, areshd:2, katanime:2, moviebox:2, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"A":10,"B":16} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 12628 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"A":3,"B":2} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 8 streams, idiomas: latino, desconocido |
| HTTP | GET /manifest.json | OK | 200, 50 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 29046 bytes |
| HTTP | GET /monitor | OK | ok, 50/50 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 50 proveedores |
| HTTP | GET /health | OK | ok, disponibles 50/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 8 streams (A:6 B:2), primer enlace: https://vidhideplus.com/stream/rO-ismqWmwqfgmKnOmSNTg/hjkrhuihghfvu/17... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 2 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 10 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 8 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 11 streams · duplicados eliminados: 4 · tiempo: 24271 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 4785 |  |
| cuevana | OK | 4 | 7706 |  |
| gnula | OK | 4 | 7245 |  |
| areshd | OK | 2 | 7491 |  |
| moviebox | OK | 2 | 3030 |  |
| pelishax | OK | 2 | 3431 |  |
| allcalidad | OK | 1 | 2073 |  |
| allpeliculasse | OK | 1 | 1550 |  |
| cinecalidad | OK | 1 | 19252 |  |
| cinehdplus | OK | 1 | 6190 |  |
| hackstore | OK | 1 | 1803 |  |
| lamovie | OK | 1 | 2486 |  |
| pelisgo | OK | 1 | 2316 |  |
| pelispanda | OK | 1 | 1482 |  |
| animeav1 | OK | 0 | 852 |  |
| animejl | OK | 0 | 1626 |  |
| areadocumental | OK | 0 | 1543 |  |
| danimados | OK | 0 | 1631 |  |
| detodopeliculas | OK | 0 | 430 |  |
| documaniatv | OK | 0 | 392 |  |
| donghualife | OK | 0 | 1896 |  |
| doramasflix | OK | 0 | 1428 |  |
| doramasyt | OK | 0 | 833 |  |
| embed69 | OK | 0 | 392 |  |
| entrepeliculasyseries | OK | 0 | 1403 |  |
| frikiseries | OK | 0 | 1123 |  |
| fuegocine | OK | 0 | 717 |  |
| henaojara | OK | 0 | 721 |  |
| homecine | OK | 0 | 2596 |  |
| jkanime | OK | 0 | 2023 |  |
| katanime | OK | 0 | 2228 |  |
| lacartoons | OK | 0 | 1 |  |
| latanime | OK | 0 | 546 |  |
| monoschinos | OK | 0 | 694 |  |
| peliculasflix | OK | 0 | 2133 |  |
| peliserieshoy | OK | 0 | 673 |  |
| pelispedia | OK | 0 | 2451 |  |
| pelisplus | OK | 0 | 1610 |  |
| plutotv | OK | 0 | 1305 |  |
| rcn | OK | 0 | 537 |  |
| seriesflix | OK | 0 | 1806 |  |
| seriesmetro | OK | 0 | 3157 |  |
| sololatino | OK | 0 | 644 |  |
| tioanime | OK | 0 | 1396 |  |
| tioplus | OK | 0 | 2015 |  |
| unlimplay | OK | 0 | 386 |  |
| vidnest | OK | 0 | 271 |  |
| vimeus | OK | 0 | 649 |  |
| vitaminagg | OK | 0 | 3201 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 15 streams · duplicados eliminados: 1 · tiempo: 30305 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2160 |  |
| pelispedia | OK | 3 | 10586 |  |
| seriesflix | OK | 3 | 3328 |  |
| areshd | OK | 2 | 6408 |  |
| cinehdplus | OK | 2 | 6760 |  |
| moviebox | OK | 2 | 1813 |  |
| allcalidad | OK | 1 | 1885 |  |
| allpeliculasse | OK | 1 | 1915 |  |
| cuevana | OK | 1 | 2780 |  |
| gnula | OK | 1 | 2542 |  |
| hackstore | OK | 1 | 1747 |  |
| lamovie | OK | 1 | 2583 |  |
| pelisgo | OK | 1 | 2566 |  |
| pelishax | OK | 1 | 1912 |  |
| pelispanda | OK | 1 | 1450 |  |
| animeav1 | OK | 0 | 986 |  |
| animejl | OK | 0 | 2293 |  |
| areadocumental | OK | 0 | 1283 |  |
| cinecalidad | OK | 0 | 25250 |  |
| danimados | OK | 0 | 1065 |  |
| detodopeliculas | OK | 0 | 412 |  |
| documaniatv | OK | 0 | 0 |  |
| donghualife | OK | 0 | 711 |  |
| doramasflix | OK | 0 | 2382 |  |
| doramasyt | OK | 0 | 1493 |  |
| embed69 | OK | 0 | 437 |  |
| entrepeliculasyseries | OK | 0 | 890 |  |
| frikiseries | OK | 0 | 56 |  |
| fuegocine | OK | 0 | 463 |  |
| henaojara | OK | 0 | 1040 |  |
| homecine | OK | 0 | 1281 |  |
| jkanime | OK | 0 | 1374 |  |
| katanime | OK | 0 | 1143 |  |
| lacartoons | OK | 0 | 856 |  |
| latanime | OK | 0 | 842 |  |
| monoschinos | OK | 0 | 1175 |  |
| mundodonghua | OK | 0 | 654 |  |
| peliserieshoy | OK | 0 | 470 |  |
| pelisplus | OK | 0 | 1101 |  |
| plutotv | OK | 0 | 725 |  |
| rcn | OK | 0 | 270 |  |
| seriesmetro | OK | 0 | 2362 |  |
| sololatino | OK | 0 | 563 |  |
| tioanime | OK | 0 | 1882 |  |
| tioplus | OK | 0 | 1283 |  |
| unlimplay | OK | 0 | 370 |  |
| vidnest | OK | 0 | 249 |  |
| vimeus | OK | 0 | 547 |  |
| vitaminagg | OK | 0 | 2332 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 26 streams · duplicados eliminados: 11 · tiempo: 17661 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 7807 |  |
| jkanime | OK | 8 | 3333 |  |
| monoschinos | OK | 8 | 8574 |  |
| henaojara | OK | 5 | 5372 |  |
| latanime | OK | 4 | 3645 |  |
| animejl | OK | 3 | 11065 |  |
| vidbolt | OK | 3 | 1491 |  |
| areshd | OK | 2 | 6581 |  |
| katanime | OK | 2 | 4949 |  |
| moviebox | OK | 2 | 1855 |  |
| tioanime | OK | 2 | 6683 |  |
| allcalidad | OK | 1 | 2847 |  |
| cuevana | OK | 1 | 2928 |  |
| gnula | OK | 1 | 2605 |  |
| lamovie | OK | 1 | 3074 |  |
| pelishax | OK | 1 | 1382 |  |
| allpeliculasse | OK | 0 | 917 |  |
| areadocumental | OK | 0 | 1200 |  |
| cinecalidad | OK | 0 | 8687 |  |
| cinehdplus | OK | 0 | 1953 |  |
| danimados | OK | 0 | 958 |  |
| detodopeliculas | OK | 0 | 424 |  |
| documaniatv | OK | 0 | 0 |  |
| donghualife | OK | 0 | 2595 |  |
| doramasflix | OK | 0 | 1931 |  |
| doramasyt | OK | 0 | 1964 |  |
| embed69 | OK | 0 | 863 |  |
| entrepeliculasyseries | OK | 0 | 1088 |  |
| frikiseries | OK | 0 | 52 |  |
| fuegocine | OK | 0 | 1341 |  |
| hackstore | OK | 0 | 3188 |  |
| homecine | OK | 0 | 3532 |  |
| lacartoons | OK | 0 | 1034 |  |
| mundodonghua | OK | 0 | 1132 |  |
| peliserieshoy | OK | 0 | 532 |  |
| pelisgo | OK | 0 | 4228 |  |
| pelispanda | OK | 0 | 565 |  |
| pelispedia | OK | 0 | 1329 |  |
| pelisplus | OK | 0 | 1037 |  |
| plutotv | OK | 0 | 800 |  |
| rcn | OK | 0 | 274 |  |
| seriesflix | OK | 0 | 1851 |  |
| seriesmetro | OK | 0 | 3814 |  |
| sololatino | OK | 0 | 621 |  |
| tioplus | OK | 0 | 1352 |  |
| unlimplay | OK | 0 | 356 |  |
| vidnest | OK | 0 | 245 |  |
| vimeus | OK | 0 | 569 |  |
| vitaminagg | OK | 0 | 2497 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 12628 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2874 |  |
| donghualife | OK | 1 | 1717 |  |
| vidbolt | OK | 1 | 10096 |  |
| allcalidad | OK | 0 | 1446 |  |
| allpeliculasse | OK | 0 | 930 |  |
| animeav1 | OK | 0 | 436 |  |
| animejl | OK | 0 | 1055 |  |
| areadocumental | OK | 0 | 1250 |  |
| areshd | OK | 0 | 264 |  |
| cinecalidad | OK | 0 | 8620 |  |
| cinehdplus | OK | 0 | 1350 |  |
| cuevana | OK | 0 | 925 |  |
| danimados | OK | 0 | 1080 |  |
| detodopeliculas | OK | 0 | 469 |  |
| documaniatv | OK | 0 | 0 |  |
| doramasflix | OK | 0 | 1328 |  |
| doramasyt | OK | 0 | 891 |  |
| embed69 | OK | 0 | 417 |  |
| entrepeliculasyseries | OK | 0 | 1102 |  |
| frikiseries | OK | 0 | 54 |  |
| fuegocine | OK | 0 | 470 |  |
| gnula | OK | 0 | 407 |  |
| hackstore | OK | 0 | 2725 |  |
| henaojara | OK | 0 | 421 |  |
| homecine | OK | 0 | 3220 |  |
| jkanime | OK | 0 | 494 |  |
| katanime | OK | 0 | 713 |  |
| lacartoons | OK | 0 | 618 |  |
| lamovie | OK | 0 | 1639 |  |
| latanime | OK | 0 | 454 |  |
| monoschinos | OK | 0 | 424 |  |
| moviebox | OK | 0 | 1184 |  |
| peliserieshoy | OK | 0 | 553 |  |
| pelisgo | OK | 0 | 3572 |  |
| pelishax | OK | 0 | 184 |  |
| pelispanda | OK | 0 | 566 |  |
| pelispedia | OK | 0 | 1404 |  |
| pelisplus | OK | 0 | 920 |  |
| plutotv | OK | 0 | 915 |  |
| rcn | OK | 0 | 393 |  |
| seriesflix | OK | 0 | 2148 |  |
| seriesmetro | OK | 0 | 3608 |  |
| sololatino | OK | 0 | 555 |  |
| tioanime | OK | 0 | 711 |  |
| tioplus | OK | 0 | 1375 |  |
| unlimplay | OK | 0 | 361 |  |
| vidnest | OK | 0 | 323 |  |
| vimeus | OK | 0 | 565 |  |
| vitaminagg | OK | 0 | 2482 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
