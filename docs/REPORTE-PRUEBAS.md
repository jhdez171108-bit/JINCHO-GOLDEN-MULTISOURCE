# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-30T20:33:25.759Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (29/29)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 55 proveedores, 3 categorias, v1.10.0 |
| Estructura | todos los archivos de proveedores existen | OK | 55 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 55 proveedores cargan y exportan getStreams | OK | 55/55 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 14 streams en 26479 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cinehdplus:1, gnulahd:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelispanda:1, xupalace:1 \| Roku: {"A":7,"B":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 12 streams en 16122 ms \| con resultados: vidbolt:5, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelishax:1, pelispanda:1, xupalace:1 \| Roku: {"A":6,"B":6} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 22 streams en 22505 ms \| con resultados: animeav1:11, jkanime:8, henaojara:5, latanime:4, vidbolt:3, areshd:2, katanime:2, moviebox:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1, xupalace:1 \| Roku: {"A":11,"B":11} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 7 streams en 17220 ms \| con resultados: mundodonghua:3, tiodonghua:2, donghualife:1, vidbolt:1 \| Roku: {"A":5,"B":2} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 10 streams, idiomas: latino, desconocido |
| HTTP | GET /manifest.json | OK | 200, 55 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 31450 bytes |
| HTTP | GET /monitor | OK | ok, 55/55 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 55 proveedores |
| HTTP | GET /health | OK | ok, disponibles 55/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 10 streams (A:6 B:4), primer enlace: https://vidhideplus.com/stream/aDwl_2RvAhT2YcolKjTrUA/hjkrhuihghfvu/17... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 2 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 9 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias:20 jincho_series:20 jincho_doramas:20 jincho_anime:20 jincho_donghua:20 jincho_peliculas_es:20 jincho_peliculas_terror:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 20 metas, primero: Matrix |
| HTTP | filtro Roku de catalogo (?roku=1) | OK | 20 -> 5 titulos con enlace Roku verificado |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 10 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 14 streams · duplicados eliminados: 4 · tiempo: 26479 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2503 |  |
| cuevana | OK | 4 | 9876 |  |
| gnula | OK | 4 | 9874 |  |
| areshd | OK | 2 | 9841 |  |
| moviebox | OK | 2 | 3369 |  |
| pelishax | OK | 2 | 5195 |  |
| allcalidad | OK | 1 | 3614 |  |
| allpeliculasse | OK | 1 | 3346 |  |
| cinecalidad | OK | 1 | 21414 |  |
| cinehdplus | OK | 1 | 8849 |  |
| gnulahd | OK | 1 | 4492 |  |
| hackstore | OK | 1 | 2597 |  |
| lamovie | OK | 1 | 4968 |  |
| pelis182 | OK | 1 | 2504 |  |
| pelisgo | OK | 1 | 4315 |  |
| pelispanda | OK | 1 | 2552 |  |
| xupalace | OK | 1 | 3147 |  |
| animeav1 | OK | 0 | 1476 |  |
| donghualife | OK | 0 | 1398 |  |
| henaojara | OK | 0 | 2890 |  |
| jkanime | OK | 0 | 2678 |  |
| katanime | OK | 0 | 3342 |  |
| latanime | OK | 0 | 1409 |  |
| tiodonghua | OK | 0 | 2079 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 12 streams · duplicados eliminados: 1 · tiempo: 16122 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 1621 |  |
| areshd | OK | 2 | 6735 |  |
| cinehdplus | OK | 2 | 7457 |  |
| moviebox | OK | 2 | 1752 |  |
| allcalidad | OK | 1 | 1983 |  |
| allpeliculasse | OK | 1 | 1998 |  |
| cinecalidad | OK | 1 | 11082 |  |
| cuevana | OK | 1 | 3762 |  |
| gnula | OK | 1 | 3752 |  |
| hackstore | OK | 1 | 1888 |  |
| lamovie | OK | 1 | 2397 |  |
| pelis182 | OK | 1 | 2475 |  |
| pelisgo | OK | 1 | 2698 |  |
| pelishax | OK | 1 | 2027 |  |
| pelispanda | OK | 1 | 1915 |  |
| xupalace | OK | 1 | 2388 |  |
| animeav1 | OK | 0 | 1341 |  |
| donghualife | OK | 0 | 726 |  |
| gnulahd | OK | 0 | 1184 |  |
| henaojara | OK | 0 | 2332 |  |
| jkanime | OK | 0 | 1541 |  |
| katanime | OK | 0 | 1410 |  |
| latanime | OK | 0 | 775 |  |
| mundodonghua | OK | 0 | 1041 |  |
| tiodonghua | OK | 0 | 1949 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 22 streams · duplicados eliminados: 6 · tiempo: 22505 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 5332 |  |
| jkanime | OK | 8 | 2883 |  |
| henaojara | OK | 5 | 5583 |  |
| latanime | OK | 4 | 4783 |  |
| vidbolt | OK | 3 | 2046 |  |
| areshd | OK | 2 | 7140 |  |
| katanime | OK | 2 | 16743 |  |
| moviebox | OK | 2 | 2046 |  |
| allcalidad | OK | 1 | 2341 |  |
| cuevana | OK | 1 | 3957 |  |
| gnula | OK | 1 | 3793 |  |
| lamovie | OK | 1 | 3316 |  |
| pelishax | OK | 1 | 1318 |  |
| xupalace | OK | 1 | 2460 |  |
| allpeliculasse | OK | 0 | 713 |  |
| cinecalidad | OK | 0 | 10176 |  |
| cinehdplus | OK | 0 | 1938 |  |
| donghualife | OK | 0 | 3319 |  |
| gnulahd | OK | 0 | 1655 |  |
| hackstore | OK | 0 | 2937 |  |
| mundodonghua | OK | 0 | 1305 |  |
| pelis182 | OK | 0 | 1907 |  |
| pelisgo | OK | 0 | 3814 |  |
| pelispanda | OK | 0 | 733 |  |
| tiodonghua | OK | 0 | 2031 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 7 streams · duplicados eliminados: 0 · tiempo: 17220 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 3374 |  |
| tiodonghua | OK | 2 | 6696 |  |
| donghualife | OK | 1 | 1892 |  |
| vidbolt | OK | 1 | 9991 |  |
| allcalidad | OK | 0 | 1237 |  |
| allpeliculasse | OK | 0 | 845 |  |
| animeav1 | OK | 0 | 685 |  |
| areshd | OK | 0 | 519 |  |
| cinecalidad | OK | 0 | 15474 |  |
| cinehdplus | OK | 0 | 1515 |  |
| cuevana | OK | 0 | 2806 |  |
| gnula | OK | 0 | 762 |  |
| gnulahd | OK | 0 | 1097 |  |
| hackstore | OK | 0 | 2844 |  |
| henaojara | OK | 0 | 1548 |  |
| jkanime | OK | 0 | 421 |  |
| katanime | OK | 0 | 976 |  |
| lamovie | OK | 0 | 1760 |  |
| latanime | OK | 0 | 461 |  |
| moviebox | OK | 0 | 1265 |  |
| pelis182 | OK | 0 | 1003 |  |
| pelisgo | OK | 0 | 3424 |  |
| pelishax | OK | 0 | 684 |  |
| pelispanda | OK | 0 | 811 |  |
| xupalace | OK | 0 | 873 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
