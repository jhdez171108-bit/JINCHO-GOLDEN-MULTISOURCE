# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T18:54:45.344Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (28/28)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 32 proveedores, 3 categorias, v1.5.0 |
| Estructura | todos los archivos de proveedores existen | OK | 32 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 32 proveedores cargan y exportan getStreams | OK | 32/32 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 20 streams en 11288 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":13,"C":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 13494 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 32 streams en 11178 ms \| con resultados: animeav1:11, monoschinos:8, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":18,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 10927 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":4,"C":1} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 17 streams, idiomas: latino, castellano, subtitulado, desconocido |
| HTTP | GET /manifest.json | OK | 200, 32 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 22106 bytes |
| HTTP | GET /monitor | OK | ok, 32/32 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 32 proveedores |
| HTTP | GET /health | OK | ok, disponibles 32/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club) | OK | 17 streams, primer enlace: https://g6m5vwc8rl.premilkyway.com/hls2/01/02570/wymjh93vztpq_,n,h,.ur... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo lamovie) | OK | 1 streams solo de LaMovie |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 14 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 17 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 20 streams · duplicados eliminados: 1 · tiempo: 11288 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 935 |  |
| cuevana | OK | 4 | 7493 |  |
| gnula | OK | 4 | 7178 |  |
| pelishax | OK | 2 | 3717 |  |
| allcalidad | OK | 1 | 2398 |  |
| allpeliculasse | OK | 1 | 1614 |  |
| cinecalidad | OK | 1 | 11283 |  |
| hackstore | OK | 1 | 1918 |  |
| lamovie | OK | 1 | 3821 |  |
| pelispanda | OK | 1 | 1294 |  |
| animeav1 | OK | 0 | 933 |  |
| animejl | OK | 0 | 1917 |  |
| donghualife | OK | 0 | 1064 |  |
| entrepeliculasyseries | OK | 0 | 1692 |  |
| frikiseries | OK | 0 | 861 |  |
| henaojara | OK | 0 | 821 |  |
| homecine | OK | 0 | 2652 |  |
| monoschinos | OK | 0 | 869 |  |
| peliculasflix | OK | 0 | 2332 |  |
| peliserieshoy | OK | 0 | 648 |  |
| pelispedia | OK | 0 | 2343 |  |
| pelisplus | OK | 0 | 1892 |  |
| plutotv | OK | 0 | 1448 |  |
| seriesflix | OK | 0 | 1786 |  |
| seriesmetro | OK | 0 | 3475 |  |
| tioanime | OK | 0 | 1283 |  |
| tioplus | OK | 0 | 2201 |  |
| unlimplay | OK | 0 | 365 |  |
| vidnest | OK | 0 | 260 |  |
| vimeus | OK | 0 | 818 |  |
| vitaminagg | OK | 0 | 3376 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 13494 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 1190 |  |
| pelispedia | OK | 3 | 11196 |  |
| seriesflix | OK | 3 | 3573 |  |
| allcalidad | OK | 1 | 2021 |  |
| allpeliculasse | OK | 1 | 1840 |  |
| cinecalidad | OK | 1 | 13492 |  |
| cuevana | OK | 1 | 2895 |  |
| gnula | OK | 1 | 2694 |  |
| hackstore | OK | 1 | 1647 |  |
| lamovie | OK | 1 | 2337 |  |
| pelishax | OK | 1 | 1919 |  |
| pelispanda | OK | 1 | 1319 |  |
| animeav1 | OK | 0 | 962 |  |
| animejl | OK | 0 | 2879 |  |
| donghualife | OK | 0 | 475 |  |
| entrepeliculasyseries | OK | 0 | 1096 |  |
| frikiseries | OK | 0 | 52 |  |
| henaojara | OK | 0 | 1018 |  |
| homecine | OK | 0 | 3974 |  |
| monoschinos | OK | 0 | 1135 |  |
| mundodonghua | OK | 0 | 767 |  |
| peliserieshoy | OK | 0 | 670 |  |
| pelisplus | OK | 0 | 1089 |  |
| plutotv | OK | 0 | 782 |  |
| seriesmetro | OK | 0 | 4611 |  |
| tioanime | OK | 0 | 1970 |  |
| tioplus | OK | 0 | 1365 |  |
| unlimplay | OK | 0 | 410 |  |
| vidnest | OK | 0 | 265 |  |
| vimeus | OK | 0 | 591 |  |
| vitaminagg | OK | 0 | 2410 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 32 streams · duplicados eliminados: 5 · tiempo: 11178 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 3642 |  |
| monoschinos | OK | 8 | 8904 |  |
| henaojara | OK | 5 | 4389 |  |
| animejl | OK | 3 | 9751 |  |
| vidbolt | OK | 3 | 1978 |  |
| tioanime | OK | 2 | 6719 |  |
| allcalidad | OK | 1 | 1995 |  |
| cuevana | OK | 1 | 2826 |  |
| gnula | OK | 1 | 2882 |  |
| lamovie | OK | 1 | 2350 |  |
| pelishax | OK | 1 | 1267 |  |
| allpeliculasse | OK | 0 | 669 |  |
| cinecalidad | OK | 0 | 5694 |  |
| donghualife | OK | 0 | 2862 |  |
| entrepeliculasyseries | OK | 0 | 836 |  |
| frikiseries | OK | 0 | 58 |  |
| hackstore | OK | 0 | 2825 |  |
| homecine | OK | 0 | 3531 |  |
| mundodonghua | OK | 0 | 1271 |  |
| peliserieshoy | OK | 0 | 511 |  |
| pelispanda | OK | 0 | 364 |  |
| pelispedia | OK | 0 | 1425 |  |
| pelisplus | OK | 0 | 1109 |  |
| plutotv | OK | 0 | 848 |  |
| seriesflix | OK | 0 | 1788 |  |
| seriesmetro | OK | 0 | 1879 |  |
| tioplus | OK | 0 | 1296 |  |
| unlimplay | OK | 0 | 331 |  |
| vidnest | OK | 0 | 245 |  |
| vimeus | OK | 0 | 515 |  |
| vitaminagg | OK | 0 | 2070 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 10927 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2601 |  |
| donghualife | OK | 1 | 1636 |  |
| vidbolt | OK | 1 | 10113 |  |
| allcalidad | OK | 0 | 1179 |  |
| allpeliculasse | OK | 0 | 812 |  |
| animeav1 | OK | 0 | 450 |  |
| animejl | OK | 0 | 1082 |  |
| cinecalidad | OK | 0 | 7059 |  |
| cuevana | OK | 0 | 767 |  |
| entrepeliculasyseries | OK | 0 | 998 |  |
| frikiseries | OK | 0 | 45 |  |
| gnula | OK | 0 | 227 |  |
| hackstore | OK | 0 | 2586 |  |
| henaojara | OK | 0 | 436 |  |
| homecine | OK | 0 | 2909 |  |
| lamovie | OK | 0 | 1557 |  |
| monoschinos | OK | 0 | 436 |  |
| peliserieshoy | OK | 0 | 433 |  |
| pelishax | OK | 0 | 228 |  |
| pelispanda | OK | 0 | 562 |  |
| pelispedia | OK | 0 | 1259 |  |
| pelisplus | OK | 0 | 1929 |  |
| plutotv | OK | 0 | 918 |  |
| seriesflix | OK | 0 | 1690 |  |
| seriesmetro | OK | 0 | 3411 |  |
| tioanime | OK | 0 | 725 |  |
| tioplus | OK | 0 | 1276 |  |
| unlimplay | OK | 0 | 388 |  |
| vidnest | OK | 0 | 233 |  |
| vimeus | OK | 0 | 493 |  |
| vitaminagg | OK | 0 | 2148 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
