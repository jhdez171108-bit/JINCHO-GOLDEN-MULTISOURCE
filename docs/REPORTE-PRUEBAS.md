# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T17:32:29.867Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (22/22)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 32 proveedores, 3 categorias, v1.0.0 |
| Estructura | todos los archivos de proveedores existen | OK | 32 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 32 proveedores cargan y exportan getStreams | OK | 32/32 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 17 streams en 12309 ms \| con resultados: cuevana:4, gnula:4, vidbolt:4, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":7,"E":3,"C":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 12247 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 32 streams en 16798 ms \| con resultados: animeav1:11, monoschinos:8, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":15,"E":3,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 12991 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":3,"E":1,"C":1} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 15 streams, idiomas: latino, desconocido, castellano, subtitulado |
| HTTP | GET /manifest.json | OK | 200, 32 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 22106 bytes |
| HTTP | GET /api/providers | OK | 200, 32 proveedores |
| HTTP | GET /health | OK | ok, disponibles 32/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club) | OK | 15 streams, primer enlace: https://g6m5vwc8rl.premilkyway.com/hls2/01/02570/wymjh93vztpq_,n,h,.ur... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo lamovie) | OK | 1 streams solo de LaMovie |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 17 streams |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 17 streams · duplicados eliminados: 3 · tiempo: 12309 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| cuevana | OK | 4 | 7816 |  |
| gnula | OK | 4 | 7670 |  |
| vidbolt | OK | 4 | 1265 |  |
| pelishax | OK | 2 | 4421 |  |
| allcalidad | OK | 1 | 1701 |  |
| allpeliculasse | OK | 1 | 1510 |  |
| cinecalidad | OK | 1 | 11926 |  |
| hackstore | OK | 1 | 2229 |  |
| lamovie | OK | 1 | 2912 |  |
| pelispanda | OK | 1 | 1559 |  |
| animeav1 | OK | 0 | 850 |  |
| animejl | OK | 0 | 2096 |  |
| donghualife | OK | 0 | 839 |  |
| entrepeliculasyseries | OK | 0 | 1007 |  |
| frikiseries | OK | 0 | 1095 |  |
| henaojara | OK | 0 | 1011 |  |
| homecine | OK | 0 | 4997 |  |
| monoschinos | OK | 0 | 1041 |  |
| peliculasflix | OK | 0 | 1886 |  |
| peliserieshoy | OK | 0 | 1037 |  |
| pelispedia | OK | 0 | 2166 |  |
| pelisplus | OK | 0 | 2461 |  |
| plutotv | OK | 0 | 1257 |  |
| seriesflix | OK | 0 | 1722 |  |
| seriesmetro | OK | 0 | 6879 |  |
| tioanime | OK | 0 | 2239 |  |
| tioplus | OK | 0 | 1708 |  |
| unlimplay | OK | 0 | 352 |  |
| vidnest | OK | 0 | 446 |  |
| vimeus | OK | 0 | 429 |  |
| vitaminagg | OK | 0 | 3181 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 12247 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 599 |  |
| pelispedia | OK | 3 | 10768 |  |
| seriesflix | OK | 3 | 2685 |  |
| allcalidad | OK | 1 | 1644 |  |
| allpeliculasse | OK | 1 | 1532 |  |
| cinecalidad | OK | 1 | 12245 |  |
| cuevana | OK | 1 | 2453 |  |
| gnula | OK | 1 | 2611 |  |
| hackstore | OK | 1 | 1276 |  |
| lamovie | OK | 1 | 2081 |  |
| pelishax | OK | 1 | 1960 |  |
| pelispanda | OK | 1 | 1389 |  |
| animeav1 | OK | 0 | 966 |  |
| animejl | OK | 0 | 3087 |  |
| donghualife | OK | 0 | 464 |  |
| entrepeliculasyseries | OK | 0 | 541 |  |
| frikiseries | OK | 0 | 45 |  |
| henaojara | OK | 0 | 1114 |  |
| homecine | OK | 0 | 3731 |  |
| monoschinos | OK | 0 | 1108 |  |
| mundodonghua | OK | 0 | 1014 |  |
| peliserieshoy | OK | 0 | 304 |  |
| pelisplus | OK | 0 | 833 |  |
| plutotv | OK | 0 | 840 |  |
| seriesmetro | OK | 0 | 2306 |  |
| tioanime | OK | 0 | 1838 |  |
| tioplus | OK | 0 | 1013 |  |
| unlimplay | OK | 0 | 354 |  |
| vidnest | OK | 0 | 296 |  |
| vimeus | OK | 0 | 244 |  |
| vitaminagg | OK | 0 | 1775 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 32 streams · duplicados eliminados: 5 · tiempo: 16798 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 3058 |  |
| monoschinos | OK | 8 | 8745 |  |
| henaojara | OK | 5 | 4253 |  |
| animejl | OK | 3 | 10247 |  |
| vidbolt | OK | 3 | 496 |  |
| tioanime | OK | 2 | 6975 |  |
| allcalidad | OK | 1 | 1955 |  |
| cuevana | OK | 1 | 2632 |  |
| gnula | OK | 1 | 2948 |  |
| lamovie | OK | 1 | 2317 |  |
| pelishax | OK | 1 | 1252 |  |
| allpeliculasse | OK | 0 | 565 |  |
| cinecalidad | OK | 0 | 10396 |  |
| donghualife | OK | 0 | 11559 |  |
| entrepeliculasyseries | OK | 0 | 562 |  |
| frikiseries | OK | 0 | 49 |  |
| hackstore | OK | 0 | 2982 |  |
| homecine | OK | 0 | 1475 |  |
| mundodonghua | OK | 0 | 786 |  |
| peliserieshoy | OK | 0 | 571 |  |
| pelispanda | OK | 0 | 580 |  |
| pelispedia | OK | 0 | 1325 |  |
| pelisplus | OK | 0 | 998 |  |
| plutotv | OK | 0 | 734 |  |
| seriesflix | OK | 0 | 1689 |  |
| seriesmetro | OK | 0 | 4310 |  |
| tioplus | OK | 0 | 1011 |  |
| unlimplay | OK | 0 | 365 |  |
| vidnest | OK | 0 | 243 |  |
| vimeus | OK | 0 | 231 |  |
| vitaminagg | OK | 0 | 1669 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 12991 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 3024 |  |
| donghualife | OK | 1 | 2092 |  |
| vidbolt | OK | 1 | 10497 |  |
| allcalidad | OK | 0 | 1117 |  |
| allpeliculasse | OK | 0 | 580 |  |
| animeav1 | OK | 0 | 468 |  |
| animejl | OK | 0 | 1134 |  |
| cinecalidad | OK | 0 | 4985 |  |
| cuevana | OK | 0 | 882 |  |
| entrepeliculasyseries | OK | 0 | 577 |  |
| frikiseries | OK | 0 | 56 |  |
| gnula | OK | 0 | 296 |  |
| hackstore | OK | 0 | 2494 |  |
| henaojara | OK | 0 | 478 |  |
| homecine | OK | 0 | 955 |  |
| lamovie | OK | 0 | 1581 |  |
| monoschinos | OK | 0 | 590 |  |
| peliserieshoy | OK | 0 | 495 |  |
| pelishax | OK | 0 | 203 |  |
| pelispanda | OK | 0 | 416 |  |
| pelispedia | OK | 0 | 1182 |  |
| pelisplus | OK | 0 | 710 |  |
| plutotv | OK | 0 | 791 |  |
| seriesflix | OK | 0 | 1639 |  |
| seriesmetro | OK | 0 | 2048 |  |
| tioanime | OK | 0 | 728 |  |
| tioplus | OK | 0 | 1006 |  |
| unlimplay | OK | 0 | 324 |  |
| vidnest | OK | 0 | 401 |  |
| vimeus | OK | 0 | 247 |  |
| vitaminagg | OK | 0 | 1953 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
