# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T18:47:23.616Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (28/28)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 32 proveedores, 3 categorias, v1.3.0 |
| Estructura | todos los archivos de proveedores existen | OK | 32 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 32 proveedores cargan y exportan getStreams | OK | 32/32 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 21 streams en 13484 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":14,"C":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 15302 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 33 streams en 12036 ms \| con resultados: animeav1:11, monoschinos:9, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":17,"E":2,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 12493 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":4,"C":1} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 17 streams, idiomas: latino, castellano, subtitulado, desconocido |
| HTTP | GET /manifest.json | OK | 200, 32 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 22106 bytes |
| HTTP | GET /monitor | OK | ok, 32/32 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 32 proveedores |
| HTTP | GET /health | OK | ok, disponibles 32/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club) | OK | 17 streams, primer enlace: https://g6m5vwc8rl.premilkyway.com/hls2/01/02570/wymjh93vztpq_,n,h,.ur... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo lamovie) | OK | 1 streams solo de LaMovie |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 14 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 17 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 21 streams · duplicados eliminados: 0 · tiempo: 13484 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2002 |  |
| cuevana | OK | 4 | 12486 |  |
| gnula | OK | 4 | 9046 |  |
| pelishax | OK | 2 | 5513 |  |
| allcalidad | OK | 1 | 4815 |  |
| allpeliculasse | OK | 1 | 4487 |  |
| cinecalidad | OK | 1 | 12398 |  |
| hackstore | OK | 1 | 4762 |  |
| lamovie | OK | 1 | 6634 |  |
| pelispanda | OK | 1 | 2858 |  |
| animeav1 | OK | 0 | 1729 |  |
| animejl | OK | 0 | 2606 |  |
| donghualife | OK | 0 | 1568 |  |
| entrepeliculasyseries | OK | 0 | 4425 |  |
| frikiseries | OK | 0 | 2280 |  |
| henaojara | OK | 0 | 1190 |  |
| homecine | OK | 0 | 7793 |  |
| monoschinos | OK | 0 | 1537 |  |
| peliculasflix | OK | 0 | 6614 |  |
| peliserieshoy | OK | 0 | 1390 |  |
| pelispedia | OK | 0 | 4725 |  |
| pelisplus | OK | 0 | 4464 |  |
| plutotv | OK | 0 | 3369 |  |
| seriesflix | OK | 0 | 4840 |  |
| seriesmetro | OK | 0 | 8152 |  |
| tioanime | OK | 0 | 1764 |  |
| tioplus | OK | 0 | 4590 |  |
| unlimplay | OK | 0 | 1570 |  |
| vidnest | OK | 0 | 1506 |  |
| vimeus | OK | 0 | 2355 |  |
| vitaminagg | OK | 0 | 7988 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 15302 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 911 |  |
| pelispedia | OK | 3 | 12600 |  |
| seriesflix | OK | 3 | 4847 |  |
| allcalidad | OK | 1 | 1858 |  |
| allpeliculasse | OK | 1 | 2059 |  |
| cinecalidad | OK | 1 | 15300 |  |
| cuevana | OK | 1 | 8925 |  |
| gnula | OK | 1 | 8262 |  |
| hackstore | OK | 1 | 2240 |  |
| lamovie | OK | 1 | 2980 |  |
| pelishax | OK | 1 | 1940 |  |
| pelispanda | OK | 1 | 1434 |  |
| animeav1 | OK | 0 | 1024 |  |
| animejl | OK | 0 | 2957 |  |
| donghualife | OK | 0 | 679 |  |
| entrepeliculasyseries | OK | 0 | 978 |  |
| frikiseries | OK | 0 | 60 |  |
| henaojara | OK | 0 | 1040 |  |
| homecine | OK | 0 | 4092 |  |
| monoschinos | OK | 0 | 1026 |  |
| mundodonghua | OK | 0 | 999 |  |
| peliserieshoy | OK | 0 | 592 |  |
| pelisplus | OK | 0 | 1099 |  |
| plutotv | OK | 0 | 753 |  |
| seriesmetro | OK | 0 | 5721 |  |
| tioanime | OK | 0 | 2154 |  |
| tioplus | OK | 0 | 1386 |  |
| unlimplay | OK | 0 | 427 |  |
| vidnest | OK | 0 | 249 |  |
| vimeus | OK | 0 | 735 |  |
| vitaminagg | OK | 0 | 2442 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 33 streams · duplicados eliminados: 5 · tiempo: 12036 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 3474 |  |
| monoschinos | OK | 9 | 8846 |  |
| henaojara | OK | 5 | 5440 |  |
| animejl | OK | 3 | 10344 |  |
| vidbolt | OK | 3 | 1746 |  |
| tioanime | OK | 2 | 6671 |  |
| allcalidad | OK | 1 | 2224 |  |
| cuevana | OK | 1 | 3184 |  |
| gnula | OK | 1 | 2988 |  |
| lamovie | OK | 1 | 2302 |  |
| pelishax | OK | 1 | 1384 |  |
| allpeliculasse | OK | 0 | 647 |  |
| cinecalidad | OK | 0 | 9770 |  |
| donghualife | OK | 0 | 2617 |  |
| entrepeliculasyseries | OK | 0 | 870 |  |
| frikiseries | OK | 0 | 69 |  |
| hackstore | OK | 0 | 2981 |  |
| homecine | OK | 0 | 3253 |  |
| mundodonghua | OK | 0 | 1319 |  |
| peliserieshoy | OK | 0 | 602 |  |
| pelispanda | OK | 0 | 583 |  |
| pelispedia | OK | 0 | 1682 |  |
| pelisplus | OK | 0 | 1012 |  |
| plutotv | OK | 0 | 1160 |  |
| seriesflix | OK | 0 | 2048 |  |
| seriesmetro | OK | 0 | 4019 |  |
| tioplus | OK | 0 | 1350 |  |
| unlimplay | OK | 0 | 336 |  |
| vidnest | OK | 0 | 260 |  |
| vimeus | OK | 0 | 538 |  |
| vitaminagg | OK | 0 | 2423 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 12493 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2664 |  |
| donghualife | OK | 1 | 1526 |  |
| vidbolt | OK | 1 | 9993 |  |
| allcalidad | OK | 0 | 1178 |  |
| allpeliculasse | OK | 0 | 710 |  |
| animeav1 | OK | 0 | 484 |  |
| animejl | OK | 0 | 1062 |  |
| cinecalidad | OK | 0 | 12493 |  |
| cuevana | OK | 0 | 837 |  |
| entrepeliculasyseries | OK | 0 | 896 |  |
| frikiseries | OK | 0 | 49 |  |
| gnula | OK | 0 | 246 |  |
| hackstore | OK | 0 | 2524 |  |
| henaojara | OK | 0 | 467 |  |
| homecine | OK | 0 | 3375 |  |
| lamovie | OK | 0 | 1630 |  |
| monoschinos | OK | 0 | 430 |  |
| peliserieshoy | OK | 0 | 546 |  |
| pelishax | OK | 0 | 211 |  |
| pelispanda | OK | 0 | 541 |  |
| pelispedia | OK | 0 | 1403 |  |
| pelisplus | OK | 0 | 695 |  |
| plutotv | OK | 0 | 960 |  |
| seriesflix | OK | 0 | 1753 |  |
| seriesmetro | OK | 0 | 4255 |  |
| tioanime | OK | 0 | 773 |  |
| tioplus | OK | 0 | 1324 |  |
| unlimplay | OK | 0 | 362 |  |
| vidnest | OK | 0 | 261 |  |
| vimeus | OK | 0 | 515 |  |
| vitaminagg | OK | 0 | 2578 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
