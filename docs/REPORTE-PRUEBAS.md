# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T18:33:47.007Z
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
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 18 streams en 9881 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":8,"E":3,"C":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 10672 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 32 streams en 12293 ms \| con resultados: animeav1:11, monoschinos:8, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":15,"E":3,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 10790 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":3,"E":1,"C":1} |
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

Total: 18 streams · duplicados eliminados: 3 · tiempo: 9881 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 959 |  |
| cuevana | OK | 4 | 8255 |  |
| gnula | OK | 4 | 7195 |  |
| pelishax | OK | 2 | 3376 |  |
| allcalidad | OK | 1 | 2273 |  |
| allpeliculasse | OK | 1 | 1525 |  |
| cinecalidad | OK | 1 | 9876 |  |
| hackstore | OK | 1 | 2092 |  |
| lamovie | OK | 1 | 2841 |  |
| pelispanda | OK | 1 | 1418 |  |
| animeav1 | OK | 0 | 971 |  |
| animejl | OK | 0 | 1617 |  |
| donghualife | OK | 0 | 1006 |  |
| entrepeliculasyseries | OK | 0 | 1578 |  |
| frikiseries | OK | 0 | 949 |  |
| henaojara | OK | 0 | 900 |  |
| homecine | OK | 0 | 2709 |  |
| monoschinos | OK | 0 | 888 |  |
| peliculasflix | OK | 0 | 2241 |  |
| peliserieshoy | OK | 0 | 856 |  |
| pelispedia | OK | 0 | 2413 |  |
| pelisplus | OK | 0 | 1832 |  |
| plutotv | OK | 0 | 1336 |  |
| seriesflix | OK | 0 | 1980 |  |
| seriesmetro | OK | 0 | 3544 |  |
| tioanime | OK | 0 | 1368 |  |
| tioplus | OK | 0 | 2292 |  |
| unlimplay | OK | 0 | 330 |  |
| vidnest | OK | 0 | 276 |  |
| vimeus | OK | 0 | 808 |  |
| vitaminagg | OK | 0 | 3263 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 10672 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 985 |  |
| pelispedia | OK | 3 | 10670 |  |
| seriesflix | OK | 3 | 3644 |  |
| allcalidad | OK | 1 | 2168 |  |
| allpeliculasse | OK | 1 | 2199 |  |
| cinecalidad | OK | 1 | 8664 |  |
| cuevana | OK | 1 | 2892 |  |
| gnula | OK | 1 | 2891 |  |
| hackstore | OK | 1 | 1840 |  |
| lamovie | OK | 1 | 2636 |  |
| pelishax | OK | 1 | 1846 |  |
| pelispanda | OK | 1 | 1492 |  |
| animeav1 | OK | 0 | 968 |  |
| animejl | OK | 0 | 2474 |  |
| donghualife | OK | 0 | 566 |  |
| entrepeliculasyseries | OK | 0 | 966 |  |
| frikiseries | OK | 0 | 52 |  |
| henaojara | OK | 0 | 915 |  |
| homecine | OK | 0 | 1405 |  |
| monoschinos | OK | 0 | 1153 |  |
| mundodonghua | OK | 0 | 641 |  |
| peliserieshoy | OK | 0 | 711 |  |
| pelisplus | OK | 0 | 1155 |  |
| plutotv | OK | 0 | 839 |  |
| seriesmetro | OK | 0 | 2920 |  |
| tioanime | OK | 0 | 1863 |  |
| tioplus | OK | 0 | 1417 |  |
| unlimplay | OK | 0 | 460 |  |
| vidnest | OK | 0 | 383 |  |
| vimeus | OK | 0 | 674 |  |
| vitaminagg | OK | 0 | 2464 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 32 streams · duplicados eliminados: 5 · tiempo: 12293 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 3337 |  |
| monoschinos | OK | 8 | 8663 |  |
| henaojara | OK | 5 | 5177 |  |
| animejl | OK | 3 | 10879 |  |
| vidbolt | OK | 3 | 1909 |  |
| tioanime | OK | 2 | 7817 |  |
| allcalidad | OK | 1 | 1991 |  |
| cuevana | OK | 1 | 2938 |  |
| gnula | OK | 1 | 2701 |  |
| lamovie | OK | 1 | 2253 |  |
| pelishax | OK | 1 | 1276 |  |
| allpeliculasse | OK | 0 | 873 |  |
| cinecalidad | OK | 0 | 6744 |  |
| donghualife | OK | 0 | 2741 |  |
| entrepeliculasyseries | OK | 0 | 816 |  |
| frikiseries | OK | 0 | 49 |  |
| hackstore | OK | 0 | 2741 |  |
| homecine | OK | 0 | 3127 |  |
| mundodonghua | OK | 0 | 960 |  |
| peliserieshoy | OK | 0 | 448 |  |
| pelispanda | OK | 0 | 538 |  |
| pelispedia | OK | 0 | 1334 |  |
| pelisplus | OK | 0 | 993 |  |
| plutotv | OK | 0 | 743 |  |
| seriesflix | OK | 0 | 2231 |  |
| seriesmetro | OK | 0 | 3684 |  |
| tioplus | OK | 0 | 1253 |  |
| unlimplay | OK | 0 | 342 |  |
| vidnest | OK | 0 | 340 |  |
| vimeus | OK | 0 | 518 |  |
| vitaminagg | OK | 0 | 2692 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 10790 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2828 |  |
| donghualife | OK | 1 | 1484 |  |
| vidbolt | OK | 1 | 10000 |  |
| allcalidad | OK | 0 | 1463 |  |
| allpeliculasse | OK | 0 | 738 |  |
| animeav1 | OK | 0 | 419 |  |
| animejl | OK | 0 | 1071 |  |
| cinecalidad | OK | 0 | 9349 |  |
| cuevana | OK | 0 | 1196 |  |
| entrepeliculasyseries | OK | 0 | 789 |  |
| frikiseries | OK | 0 | 46 |  |
| gnula | OK | 0 | 562 |  |
| hackstore | OK | 0 | 2390 |  |
| henaojara | OK | 0 | 582 |  |
| homecine | OK | 0 | 3135 |  |
| lamovie | OK | 0 | 1774 |  |
| monoschinos | OK | 0 | 662 |  |
| peliserieshoy | OK | 0 | 610 |  |
| pelishax | OK | 0 | 177 |  |
| pelispanda | OK | 0 | 539 |  |
| pelispedia | OK | 0 | 1280 |  |
| pelisplus | OK | 0 | 683 |  |
| plutotv | OK | 0 | 956 |  |
| seriesflix | OK | 0 | 2002 |  |
| seriesmetro | OK | 0 | 3736 |  |
| tioanime | OK | 0 | 713 |  |
| tioplus | OK | 0 | 1258 |  |
| unlimplay | OK | 0 | 318 |  |
| vidnest | OK | 0 | 298 |  |
| vimeus | OK | 0 | 549 |  |
| vitaminagg | OK | 0 | 2230 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
