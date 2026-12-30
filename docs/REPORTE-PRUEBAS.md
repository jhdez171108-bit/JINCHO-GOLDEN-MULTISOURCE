# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T17:36:32.587Z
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
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 17 streams en 15623 ms \| con resultados: cuevana:4, gnula:4, vidbolt:4, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, hackstore:1, lamovie:1, pelispanda:1 \| Roku: {"B":7,"E":3,"C":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 20 streams en 10789 ms \| con resultados: vidbolt:5, pelispedia:3, seriesflix:3, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelishax:1, pelispanda:1 \| Roku: {"B":11,"C":9} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 32 streams en 13852 ms \| con resultados: animeav1:11, monoschinos:8, henaojara:5, animejl:3, vidbolt:3, tioanime:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"B":15,"E":3,"C":14} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 5 streams en 6502 ms \| con resultados: mundodonghua:3, donghualife:1, vidbolt:1 \| Roku: {"B":3,"E":1,"C":1} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 16 streams, idiomas: latino, desconocido, castellano, subtitulado |
| HTTP | GET /manifest.json | OK | 200, 32 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 22106 bytes |
| HTTP | GET /api/providers | OK | 200, 32 proveedores |
| HTTP | GET /health | OK | ok, disponibles 32/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club) | OK | 16 streams, primer enlace: https://g6m5vwc8rl.premilkyway.com/hls2/01/02570/wymjh93vztpq_,n,h,.ur... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo lamovie) | OK | 1 streams solo de LaMovie |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 17 streams |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 17 streams · duplicados eliminados: 3 · tiempo: 15623 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| cuevana | OK | 4 | 7774 |  |
| gnula | OK | 4 | 7155 |  |
| vidbolt | OK | 4 | 749 |  |
| pelishax | OK | 2 | 3654 |  |
| allcalidad | OK | 1 | 1613 |  |
| allpeliculasse | OK | 1 | 1459 |  |
| cinecalidad | OK | 1 | 15617 |  |
| hackstore | OK | 1 | 1849 |  |
| lamovie | OK | 1 | 2905 |  |
| pelispanda | OK | 1 | 1435 |  |
| animeav1 | OK | 0 | 822 |  |
| animejl | OK | 0 | 2050 |  |
| donghualife | OK | 0 | 860 |  |
| entrepeliculasyseries | OK | 0 | 919 |  |
| frikiseries | OK | 0 | 924 |  |
| henaojara | OK | 0 | 3548 |  |
| homecine | OK | 0 | 1965 |  |
| monoschinos | OK | 0 | 5002 |  |
| peliculasflix | OK | 0 | 1631 |  |
| peliserieshoy | OK | 0 | 700 |  |
| pelispedia | OK | 0 | 2237 |  |
| pelisplus | OK | 0 | 1632 |  |
| plutotv | OK | 0 | 1249 |  |
| seriesflix | OK | 0 | 1215 |  |
| seriesmetro | OK | 0 | 3119 |  |
| tioanime | OK | 0 | 1278 |  |
| tioplus | OK | 0 | 1651 |  |
| unlimplay | OK | 0 | 383 |  |
| vidnest | OK | 0 | 314 |  |
| vimeus | OK | 0 | 301 |  |
| vitaminagg | OK | 0 | 2792 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 20 streams · duplicados eliminados: 0 · tiempo: 10789 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 893 |  |
| pelispedia | OK | 3 | 10788 |  |
| seriesflix | OK | 3 | 3068 |  |
| allcalidad | OK | 1 | 1497 |  |
| allpeliculasse | OK | 1 | 1477 |  |
| cinecalidad | OK | 1 | 10255 |  |
| cuevana | OK | 1 | 2789 |  |
| gnula | OK | 1 | 2564 |  |
| hackstore | OK | 1 | 1455 |  |
| lamovie | OK | 1 | 2265 |  |
| pelishax | OK | 1 | 2001 |  |
| pelispanda | OK | 1 | 1372 |  |
| animeav1 | OK | 0 | 971 |  |
| animejl | OK | 0 | 2947 |  |
| donghualife | OK | 0 | 469 |  |
| entrepeliculasyseries | OK | 0 | 588 |  |
| frikiseries | OK | 0 | 49 |  |
| henaojara | OK | 0 | 1017 |  |
| homecine | OK | 0 | 1320 |  |
| monoschinos | OK | 0 | 1119 |  |
| mundodonghua | OK | 0 | 765 |  |
| peliserieshoy | OK | 0 | 436 |  |
| pelisplus | OK | 0 | 1022 |  |
| plutotv | OK | 0 | 720 |  |
| seriesmetro | OK | 0 | 4539 |  |
| tioanime | OK | 0 | 1850 |  |
| tioplus | OK | 0 | 1016 |  |
| unlimplay | OK | 0 | 383 |  |
| vidnest | OK | 0 | 308 |  |
| vimeus | OK | 0 | 240 |  |
| vitaminagg | OK | 0 | 2079 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 32 streams · duplicados eliminados: 5 · tiempo: 13852 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 3259 |  |
| monoschinos | OK | 8 | 8436 |  |
| henaojara | OK | 5 | 3990 |  |
| animejl | OK | 3 | 10074 |  |
| vidbolt | OK | 3 | 1741 |  |
| tioanime | OK | 2 | 6636 |  |
| allcalidad | OK | 1 | 1685 |  |
| cuevana | OK | 1 | 2963 |  |
| gnula | OK | 1 | 2623 |  |
| lamovie | OK | 1 | 2201 |  |
| pelishax | OK | 1 | 1418 |  |
| allpeliculasse | OK | 0 | 531 |  |
| cinecalidad | OK | 0 | 5311 |  |
| donghualife | OK | 0 | 3454 |  |
| entrepeliculasyseries | OK | 0 | 566 |  |
| frikiseries | OK | 0 | 47 |  |
| hackstore | OK | 0 | 2638 |  |
| homecine | OK | 0 | 3237 |  |
| mundodonghua | OK | 0 | 1002 |  |
| peliserieshoy | OK | 0 | 431 |  |
| pelispanda | OK | 0 | 390 |  |
| pelispedia | OK | 0 | 1331 |  |
| pelisplus | OK | 0 | 893 |  |
| plutotv | OK | 0 | 1062 |  |
| seriesflix | OK | 0 | 1752 |  |
| seriesmetro | OK | 0 | 2243 |  |
| tioplus | OK | 0 | 1064 |  |
| unlimplay | OK | 0 | 321 |  |
| vidnest | OK | 0 | 257 |  |
| vimeus | OK | 0 | 257 |  |
| vitaminagg | OK | 0 | 1876 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 5 streams · duplicados eliminados: 0 · tiempo: 6502 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 2761 |  |
| donghualife | OK | 1 | 1567 |  |
| vidbolt | OK | 1 | 911 |  |
| allcalidad | OK | 0 | 990 |  |
| allpeliculasse | OK | 0 | 572 |  |
| animeav1 | OK | 0 | 409 |  |
| animejl | OK | 0 | 649 |  |
| cinecalidad | OK | 0 | 4896 |  |
| cuevana | OK | 0 | 683 |  |
| entrepeliculasyseries | OK | 0 | 565 |  |
| frikiseries | OK | 0 | 48 |  |
| gnula | OK | 0 | 354 |  |
| hackstore | OK | 0 | 2585 |  |
| henaojara | OK | 0 | 659 |  |
| homecine | OK | 0 | 3871 |  |
| lamovie | OK | 0 | 1565 |  |
| monoschinos | OK | 0 | 734 |  |
| peliserieshoy | OK | 0 | 523 |  |
| pelishax | OK | 0 | 665 |  |
| pelispanda | OK | 0 | 612 |  |
| pelispedia | OK | 0 | 1352 |  |
| pelisplus | OK | 0 | 602 |  |
| plutotv | OK | 0 | 799 |  |
| seriesflix | OK | 0 | 1527 |  |
| seriesmetro | OK | 0 | 4349 |  |
| tioanime | OK | 0 | 1718 |  |
| tioplus | OK | 0 | 1034 |  |
| unlimplay | OK | 0 | 676 |  |
| vidnest | OK | 0 | 316 |  |
| vimeus | OK | 0 | 243 |  |
| vitaminagg | OK | 0 | 1664 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).

## Verificacion en produccion (Vercel, 2026-12-30)

Desplegado en https://jincho-golden-multisource.vercel.app (equipo `jincho`, plan Hobby, funcion `api/index.js` con `crypto-js` resuelto al bundle vendorizado).

| Prueba | Resultado |
|---|---|
| GET /health | 200, 32/32 proveedores disponibles |
| GET /manifest.json | 200 |
| GET /configure | 200 (HTML) |
| GET /assets/logos/jincho.svg | 200 |
| GET /stream/movie/tt0137523.json (Fight Club) | 200, 17 streams, 31/31 proveedores OK (0 errores), 13.7 s en frio |
| Misma busqueda repetida | 200, 0.3 s (cache) |
| GET /stream/series/tt0903747:1:1.json (Breaking Bad) | 200, 17 streams, 6.8 s |
| GET /stream/series/tt2560140:1:1.json (Attack on Titan) | 200, 28 streams, 10.2 s |

Pendiente: instalacion/reproduccion real en la app Nuvio/Stremio y en dispositivo Roku.