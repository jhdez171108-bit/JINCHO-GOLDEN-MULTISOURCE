# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T19:14:37.706Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (28/28)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 50 proveedores, 3 categorias, v1.7.0 |
| Estructura | todos los archivos de proveedores existen | OK | 50 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 50 proveedores cargan y exportan getStreams | OK | 50/50 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 11 streams en 21562 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cinehdplus:1, hackstore:1, lamovie:1, pelisgo:1, pelispanda:1 \| Roku: {"A":6,"B":5} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 16 streams en 25131 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelisgo:1, pelishax:1, pelispanda:1 \| Roku: {"A":7,"B":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 26 streams en 19831 ms \| con resultados: animeav1:11, jkanime:8, monoschinos:8, henaojara:5, latanime:4, animejl:3, vidbolt:3, areshd:2, katanime:2, moviebox:2, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"A":10,"B":16} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 13111 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"A":3,"B":2} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 8 streams, idiomas: latino, desconocido |
| HTTP | GET /manifest.json | OK | 200, 50 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 29046 bytes |
| HTTP | GET /monitor | OK | ok, 50/50 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 50 proveedores |
| HTTP | GET /health | OK | ok, disponibles 50/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 8 streams (A:6 B:2), primer enlace: https://vidhideplus.com/stream/r3UZCRHqJvKO2J2bugGYYw/hjkrhuihghfvu/17... |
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

Total: 11 streams · duplicados eliminados: 4 · tiempo: 21562 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 1186 |  |
| cuevana | OK | 4 | 7664 |  |
| gnula | OK | 4 | 7041 |  |
| areshd | OK | 2 | 7937 |  |
| moviebox | OK | 2 | 3785 |  |
| pelishax | OK | 2 | 3634 |  |
| allcalidad | OK | 1 | 2633 |  |
| allpeliculasse | OK | 1 | 1737 |  |
| cinecalidad | OK | 1 | 14529 |  |
| cinehdplus | OK | 1 | 6489 |  |
| hackstore | OK | 1 | 1964 |  |
| lamovie | OK | 1 | 3070 |  |
| pelisgo | OK | 1 | 2889 |  |
| pelispanda | OK | 1 | 1392 |  |
| animeav1 | OK | 0 | 899 |  |
| animejl | OK | 0 | 2022 |  |
| areadocumental | OK | 0 | 1515 |  |
| danimados | OK | 0 | 1872 |  |
| detodopeliculas | OK | 0 | 670 |  |
| documaniatv | OK | 0 | 473 |  |
| donghualife | OK | 0 | 904 |  |
| doramasflix | OK | 0 | 1558 |  |
| doramasyt | OK | 0 | 1266 |  |
| embed69 | OK | 0 | 343 |  |
| entrepeliculasyseries | OK | 0 | 1395 |  |
| frikiseries | OK | 0 | 872 |  |
| fuegocine | OK | 0 | 1104 |  |
| henaojara | OK | 0 | 818 |  |
| homecine | OK | 0 | 2404 |  |
| jkanime | OK | 0 | 1881 |  |
| katanime | OK | 0 | 2015 |  |
| lacartoons | OK | 0 | 0 |  |
| latanime | OK | 0 | 624 |  |
| monoschinos | OK | 0 | 842 |  |
| peliculasflix | OK | 0 | 2456 |  |
| peliserieshoy | OK | 0 | 659 |  |
| pelispedia | OK | 0 | 2420 |  |
| pelisplus | OK | 0 | 3292 |  |
| plutotv | OK | 0 | 1349 |  |
| rcn | OK | 0 | 483 |  |
| seriesflix | OK | 0 | 1766 |  |
| seriesmetro | OK | 0 | 3323 |  |
| sololatino | OK | 0 | 654 |  |
| tioanime | OK | 0 | 1211 |  |
| tioplus | OK | 0 | 2146 |  |
| unlimplay | OK | 0 | 357 |  |
| vidnest | OK | 0 | 239 |  |
| vimeus | OK | 0 | 750 |  |
| vitaminagg | OK | 0 | 2881 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 16 streams · duplicados eliminados: 1 · tiempo: 25131 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 4298 |  |
| pelispedia | OK | 3 | 10407 |  |
| seriesflix | OK | 3 | 3059 |  |
| areshd | OK | 2 | 6118 |  |
| cinehdplus | OK | 2 | 6867 |  |
| moviebox | OK | 2 | 1693 |  |
| allcalidad | OK | 1 | 1879 |  |
| allpeliculasse | OK | 1 | 2015 |  |
| cinecalidad | OK | 1 | 18104 |  |
| cuevana | OK | 1 | 2570 |  |
| gnula | OK | 1 | 2520 |  |
| hackstore | OK | 1 | 1661 |  |
| lamovie | OK | 1 | 2440 |  |
| pelisgo | OK | 1 | 2586 |  |
| pelishax | OK | 1 | 1825 |  |
| pelispanda | OK | 1 | 1434 |  |
| animeav1 | OK | 0 | 891 |  |
| animejl | OK | 0 | 3216 |  |
| areadocumental | OK | 0 | 1239 |  |
| danimados | OK | 0 | 956 |  |
| detodopeliculas | OK | 0 | 508 |  |
| documaniatv | OK | 0 | 0 |  |
| donghualife | OK | 0 | 489 |  |
| doramasflix | OK | 0 | 1885 |  |
| doramasyt | OK | 0 | 1139 |  |
| embed69 | OK | 0 | 431 |  |
| entrepeliculasyseries | OK | 0 | 854 |  |
| frikiseries | OK | 0 | 48 |  |
| fuegocine | OK | 0 | 472 |  |
| henaojara | OK | 0 | 967 |  |
| homecine | OK | 0 | 1349 |  |
| jkanime | OK | 0 | 1333 |  |
| katanime | OK | 0 | 1431 |  |
| lacartoons | OK | 0 | 539 |  |
| latanime | OK | 0 | 802 |  |
| monoschinos | OK | 0 | 1068 |  |
| mundodonghua | OK | 0 | 598 |  |
| peliserieshoy | OK | 0 | 501 |  |
| pelisplus | OK | 0 | 965 |  |
| plutotv | OK | 0 | 1236 |  |
| rcn | OK | 0 | 429 |  |
| seriesmetro | OK | 0 | 2296 |  |
| sololatino | OK | 0 | 511 |  |
| tioanime | OK | 0 | 1744 |  |
| tioplus | OK | 0 | 1290 |  |
| unlimplay | OK | 0 | 345 |  |
| vidnest | OK | 0 | 223 |  |
| vimeus | OK | 0 | 541 |  |
| vitaminagg | OK | 0 | 2319 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 26 streams · duplicados eliminados: 11 · tiempo: 19831 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 3332 |  |
| jkanime | OK | 8 | 2577 |  |
| monoschinos | OK | 8 | 8598 |  |
| henaojara | OK | 5 | 4596 |  |
| latanime | OK | 4 | 3061 |  |
| animejl | OK | 3 | 11357 |  |
| vidbolt | OK | 3 | 1954 |  |
| areshd | OK | 2 | 6260 |  |
| katanime | OK | 2 | 4552 |  |
| moviebox | OK | 2 | 1899 |  |
| tioanime | OK | 2 | 6375 |  |
| allcalidad | OK | 1 | 2317 |  |
| cuevana | OK | 1 | 2787 |  |
| gnula | OK | 1 | 2500 |  |
| lamovie | OK | 1 | 2522 |  |
| pelishax | OK | 1 | 2340 |  |
| allpeliculasse | OK | 0 | 896 |  |
| areadocumental | OK | 0 | 1256 |  |
| cinecalidad | OK | 0 | 8063 |  |
| cinehdplus | OK | 0 | 1530 |  |
| danimados | OK | 0 | 736 |  |
| detodopeliculas | OK | 0 | 419 |  |
| documaniatv | OK | 0 | 0 |  |
| donghualife | OK | 0 | 3015 |  |
| doramasflix | OK | 0 | 2202 |  |
| doramasyt | OK | 0 | 1581 |  |
| embed69 | OK | 0 | 432 |  |
| entrepeliculasyseries | OK | 0 | 785 |  |
| frikiseries | OK | 0 | 45 |  |
| fuegocine | OK | 0 | 797 |  |
| hackstore | OK | 0 | 2558 |  |
| homecine | OK | 0 | 3835 |  |
| lacartoons | OK | 0 | 608 |  |
| mundodonghua | OK | 0 | 1048 |  |
| peliserieshoy | OK | 0 | 570 |  |
| pelisgo | OK | 0 | 3965 |  |
| pelispanda | OK | 0 | 558 |  |
| pelispedia | OK | 0 | 1340 |  |
| pelisplus | OK | 0 | 953 |  |
| plutotv | OK | 0 | 892 |  |
| rcn | OK | 0 | 688 |  |
| seriesflix | OK | 0 | 1947 |  |
| seriesmetro | OK | 0 | 3757 |  |
| sololatino | OK | 0 | 806 |  |
| tioplus | OK | 0 | 1281 |  |
| unlimplay | OK | 0 | 346 |  |
| vidnest | OK | 0 | 243 |  |
| vimeus | OK | 0 | 546 |  |
| vitaminagg | OK | 0 | 2280 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 13111 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 3124 |  |
| donghualife | OK | 1 | 1542 |  |
| vidbolt | OK | 1 | 11172 |  |
| allcalidad | OK | 0 | 1214 |  |
| allpeliculasse | OK | 0 | 695 |  |
| animeav1 | OK | 0 | 446 |  |
| animejl | OK | 0 | 1100 |  |
| areadocumental | OK | 0 | 1188 |  |
| areshd | OK | 0 | 304 |  |
| cinecalidad | OK | 0 | 9467 |  |
| cinehdplus | OK | 0 | 1631 |  |
| cuevana | OK | 0 | 746 |  |
| danimados | OK | 0 | 1148 |  |
| detodopeliculas | OK | 0 | 515 |  |
| documaniatv | OK | 0 | 0 |  |
| doramasflix | OK | 0 | 1169 |  |
| doramasyt | OK | 0 | 884 |  |
| embed69 | OK | 0 | 429 |  |
| entrepeliculasyseries | OK | 0 | 870 |  |
| frikiseries | OK | 0 | 49 |  |
| fuegocine | OK | 0 | 614 |  |
| gnula | OK | 0 | 266 |  |
| hackstore | OK | 0 | 2809 |  |
| henaojara | OK | 0 | 468 |  |
| homecine | OK | 0 | 3308 |  |
| jkanime | OK | 0 | 435 |  |
| katanime | OK | 0 | 922 |  |
| lacartoons | OK | 0 | 845 |  |
| lamovie | OK | 0 | 1690 |  |
| latanime | OK | 0 | 480 |  |
| monoschinos | OK | 0 | 455 |  |
| moviebox | OK | 0 | 1183 |  |
| peliserieshoy | OK | 0 | 492 |  |
| pelisgo | OK | 0 | 3330 |  |
| pelishax | OK | 0 | 188 |  |
| pelispanda | OK | 0 | 566 |  |
| pelispedia | OK | 0 | 1415 |  |
| pelisplus | OK | 0 | 740 |  |
| plutotv | OK | 0 | 899 |  |
| rcn | OK | 0 | 318 |  |
| seriesflix | OK | 0 | 2124 |  |
| seriesmetro | OK | 0 | 3736 |  |
| sololatino | OK | 0 | 503 |  |
| tioanime | OK | 0 | 919 |  |
| tioplus | OK | 0 | 1315 |  |
| unlimplay | OK | 0 | 354 |  |
| vidnest | OK | 0 | 274 |  |
| vimeus | OK | 0 | 496 |  |
| vitaminagg | OK | 0 | 1890 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
