# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T18:51:28.112Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (28/28)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 32 proveedores, 3 categorias, v1.4.0 |
| Estructura | todos los archivos de proveedores existen | OK | 32 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 32 proveedores cargan y exportan getStreams | OK | 32/32 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 20 streams en 14974 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":13,"C":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 10882 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 32 streams en 11238 ms \| con resultados: animeav1:11, monoschinos:8, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":18,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 7396 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":4,"C":1} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 12 streams, idiomas: latino, castellano, subtitulado, desconocido |
| HTTP | GET /manifest.json | OK | 200, 32 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 22106 bytes |
| HTTP | GET /monitor | OK | ok, 32/32 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 32 proveedores |
| HTTP | GET /health | OK | ok, disponibles 32/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club) | OK | 12 streams, primer enlace: https://g6m5vwc8rl.premilkyway.com/hls2/01/02570/wymjh93vztpq_,n,h,.ur... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo lamovie) | OK | 1 streams solo de LaMovie |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 13 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 12 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 20 streams · duplicados eliminados: 1 · tiempo: 14974 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 1780 |  |
| cuevana | OK | 4 | 8158 |  |
| gnula | OK | 4 | 7611 |  |
| pelishax | OK | 2 | 4042 |  |
| allcalidad | OK | 1 | 2751 |  |
| allpeliculasse | OK | 1 | 2342 |  |
| cinecalidad | OK | 1 | 14967 |  |
| hackstore | OK | 1 | 2999 |  |
| lamovie | OK | 1 | 3849 |  |
| pelispanda | OK | 1 | 1506 |  |
| animeav1 | OK | 0 | 1044 |  |
| animejl | OK | 0 | 2162 |  |
| donghualife | OK | 0 | 1140 |  |
| entrepeliculasyseries | OK | 0 | 1486 |  |
| frikiseries | OK | 0 | 1160 |  |
| henaojara | OK | 0 | 1132 |  |
| homecine | OK | 0 | 2255 |  |
| monoschinos | OK | 0 | 936 |  |
| peliculasflix | OK | 0 | 2976 |  |
| peliserieshoy | OK | 0 | 1044 |  |
| pelispedia | OK | 0 | 2919 |  |
| pelisplus | OK | 0 | 1817 |  |
| plutotv | OK | 0 | 1825 |  |
| seriesflix | OK | 0 | 1941 |  |
| seriesmetro | OK | 0 | 3888 |  |
| tioanime | OK | 0 | 1468 |  |
| tioplus | OK | 0 | 2118 |  |
| unlimplay | OK | 0 | 378 |  |
| vidnest | OK | 0 | 335 |  |
| vimeus | OK | 0 | 687 |  |
| vitaminagg | OK | 0 | 3900 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 10882 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2394 |  |
| pelispedia | OK | 3 | 10881 |  |
| seriesflix | OK | 3 | 3698 |  |
| allcalidad | OK | 1 | 1806 |  |
| allpeliculasse | OK | 1 | 1983 |  |
| cinecalidad | OK | 1 | 8406 |  |
| cuevana | OK | 1 | 2506 |  |
| gnula | OK | 1 | 2606 |  |
| hackstore | OK | 1 | 1483 |  |
| lamovie | OK | 1 | 2334 |  |
| pelishax | OK | 1 | 1902 |  |
| pelispanda | OK | 1 | 1634 |  |
| animeav1 | OK | 0 | 953 |  |
| animejl | OK | 0 | 2937 |  |
| donghualife | OK | 0 | 508 |  |
| entrepeliculasyseries | OK | 0 | 847 |  |
| frikiseries | OK | 0 | 50 |  |
| henaojara | OK | 0 | 1554 |  |
| homecine | OK | 0 | 1188 |  |
| monoschinos | OK | 0 | 1331 |  |
| mundodonghua | OK | 0 | 800 |  |
| peliserieshoy | OK | 0 | 490 |  |
| pelisplus | OK | 0 | 916 |  |
| plutotv | OK | 0 | 763 |  |
| seriesmetro | OK | 0 | 2337 |  |
| tioanime | OK | 0 | 1903 |  |
| tioplus | OK | 0 | 1275 |  |
| unlimplay | OK | 0 | 347 |  |
| vidnest | OK | 0 | 294 |  |
| vimeus | OK | 0 | 518 |  |
| vitaminagg | OK | 0 | 2085 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 32 streams · duplicados eliminados: 5 · tiempo: 11238 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 5305 |  |
| monoschinos | OK | 8 | 8410 |  |
| henaojara | OK | 5 | 4325 |  |
| animejl | OK | 3 | 9265 |  |
| vidbolt | OK | 3 | 1376 |  |
| tioanime | OK | 2 | 6453 |  |
| allcalidad | OK | 1 | 3073 |  |
| cuevana | OK | 1 | 3415 |  |
| gnula | OK | 1 | 3536 |  |
| lamovie | OK | 1 | 3327 |  |
| pelishax | OK | 1 | 1780 |  |
| allpeliculasse | OK | 0 | 817 |  |
| cinecalidad | OK | 0 | 6815 |  |
| donghualife | OK | 0 | 3404 |  |
| entrepeliculasyseries | OK | 0 | 948 |  |
| frikiseries | OK | 0 | 71 |  |
| hackstore | OK | 0 | 3486 |  |
| homecine | OK | 0 | 1967 |  |
| mundodonghua | OK | 0 | 837 |  |
| peliserieshoy | OK | 0 | 586 |  |
| pelispanda | OK | 0 | 984 |  |
| pelispedia | OK | 0 | 1970 |  |
| pelisplus | OK | 0 | 1171 |  |
| plutotv | OK | 0 | 980 |  |
| seriesflix | OK | 0 | 2336 |  |
| seriesmetro | OK | 0 | 2565 |  |
| tioplus | OK | 0 | 1963 |  |
| unlimplay | OK | 0 | 317 |  |
| vidnest | OK | 0 | 591 |  |
| vimeus | OK | 0 | 591 |  |
| vitaminagg | OK | 0 | 3386 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 7396 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2786 |  |
| donghualife | OK | 1 | 1576 |  |
| vidbolt | OK | 1 | 1047 |  |
| allcalidad | OK | 0 | 1204 |  |
| allpeliculasse | OK | 0 | 757 |  |
| animeav1 | OK | 0 | 485 |  |
| animejl | OK | 0 | 1034 |  |
| cinecalidad | OK | 0 | 7396 |  |
| cuevana | OK | 0 | 797 |  |
| entrepeliculasyseries | OK | 0 | 941 |  |
| frikiseries | OK | 0 | 48 |  |
| gnula | OK | 0 | 294 |  |
| hackstore | OK | 0 | 2641 |  |
| henaojara | OK | 0 | 428 |  |
| homecine | OK | 0 | 1344 |  |
| lamovie | OK | 0 | 1587 |  |
| monoschinos | OK | 0 | 505 |  |
| peliserieshoy | OK | 0 | 441 |  |
| pelishax | OK | 0 | 214 |  |
| pelispanda | OK | 0 | 396 |  |
| pelispedia | OK | 0 | 1260 |  |
| pelisplus | OK | 0 | 763 |  |
| plutotv | OK | 0 | 895 |  |
| seriesflix | OK | 0 | 2020 |  |
| seriesmetro | OK | 0 | 1649 |  |
| tioanime | OK | 0 | 729 |  |
| tioplus | OK | 0 | 1277 |  |
| unlimplay | OK | 0 | 335 |  |
| vidnest | OK | 0 | 296 |  |
| vimeus | OK | 0 | 447 |  |
| vitaminagg | OK | 0 | 2299 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
