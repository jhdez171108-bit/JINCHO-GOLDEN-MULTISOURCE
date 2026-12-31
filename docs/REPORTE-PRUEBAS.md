# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-31T02:19:09.766Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (29/29)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 55 proveedores, 3 categorias, v1.11.0 |
| Estructura | todos los archivos de proveedores existen | OK | 55 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 55 proveedores cargan y exportan getStreams | OK | 55/55 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 6 streams en 24520 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, allcalidad:1, allpeliculasse:1, cinecalidad:1, cinehdplus:1, gnulahd:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelispanda:1, xupalace:1 \| Roku: {"A":6} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 6 streams en 28899 ms \| con resultados: vidbolt:5, areshd:2, cinehdplus:2, moviebox:2, allcalidad:1, allpeliculasse:1, cuevana:1, gnula:1, hackstore:1, lamovie:1, pelis182:1, pelisgo:1, pelishax:1, pelispanda:1 \| Roku: {"A":6} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 9 streams en 23991 ms \| con resultados: animeav1:11, jkanime:8, henaojara:5, latanime:4, vidbolt:3, areshd:2, moviebox:2, allcalidad:1, cuevana:1, gnula:1, lamovie:1, pelishax:1 \| Roku: {"A":9} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 4 streams en 23572 ms \| con resultados: mundodonghua:3, tiodonghua:2, donghualife:1, vidbolt:1 \| Roku: {"A":4} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 7 streams, idiomas: latino, desconocido |
| HTTP | GET /manifest.json | OK | 200, 55 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 31458 bytes |
| HTTP | GET /monitor | OK | ok, 55/55 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 55 proveedores |
| HTTP | GET /health | OK | ok, disponibles 55/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 7 streams (A:7 B:undefined), primer enlace: https://usercontent-media-cdn-w6d2qikereg8a9szdtsz.latencywriter-uplin... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 1 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 5 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias?roku=0:20 jincho_series?roku=0:20 jincho_doramas?roku=0:20 jincho_anime?roku=0:20 jincho_donghua?roku=0:20 jincho_peliculas_es?roku=0:20 jincho_peliculas_terror?roku=0:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 6 metas, primero: Matrix |
| HTTP | filtro Roku de catalogo (?roku=1) | OK | 20 -> 6 titulos con enlace Roku verificado |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 7 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 6 streams · duplicados eliminados: 4 · tiempo: 24520 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 653 |  |
| cuevana | OK | 4 | 7767 |  |
| gnula | OK | 4 | 7800 |  |
| areshd | OK | 2 | 8242 |  |
| moviebox | OK | 2 | 3099 |  |
| pelishax | OK | 2 | 3909 |  |
| allcalidad | OK | 1 | 2344 |  |
| allpeliculasse | OK | 1 | 1929 |  |
| cinecalidad | OK | 1 | 19489 |  |
| cinehdplus | OK | 1 | 7340 |  |
| gnulahd | OK | 1 | 4074 |  |
| hackstore | OK | 1 | 2008 |  |
| lamovie | OK | 1 | 2696 |  |
| pelis182 | OK | 1 | 1595 |  |
| pelisgo | OK | 1 | 3169 |  |
| pelispanda | OK | 1 | 1848 |  |
| xupalace | OK | 1 | 2248 |  |
| animeav1 | OK | 0 | 1168 |  |
| donghualife | OK | 0 | 1546 |  |
| henaojara | OK | 0 | 2346 |  |
| jkanime | OK | 0 | 2349 |  |
| katanime | OK | 0 | 2962 |  |
| latanime | OK | 0 | 597 |  |
| tiodonghua | OK | 0 | 1589 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 6 streams · duplicados eliminados: 1 · tiempo: 28899 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 759 |  |
| areshd | OK | 2 | 7231 |  |
| cinehdplus | OK | 2 | 7643 |  |
| moviebox | OK | 2 | 1758 |  |
| allcalidad | OK | 1 | 2247 |  |
| allpeliculasse | OK | 1 | 2590 |  |
| cuevana | OK | 1 | 3925 |  |
| gnula | OK | 1 | 3661 |  |
| hackstore | OK | 1 | 1887 |  |
| lamovie | OK | 1 | 2531 |  |
| pelis182 | OK | 1 | 2555 |  |
| pelisgo | OK | 1 | 2993 |  |
| pelishax | OK | 1 | 2219 |  |
| pelispanda | OK | 1 | 1866 |  |
| animeav1 | OK | 0 | 1361 |  |
| cinecalidad | OK | 0 | 22863 |  |
| donghualife | OK | 0 | 826 |  |
| gnulahd | OK | 0 | 1436 |  |
| henaojara | OK | 0 | 2281 |  |
| jkanime | OK | 0 | 1381 |  |
| katanime | OK | 0 | 2090 |  |
| latanime | OK | 0 | 856 |  |
| mundodonghua | OK | 0 | 1970 |  |
| tiodonghua | OK | 0 | 2155 |  |
| xupalace | OK | 0 | 1474 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 9 streams · duplicados eliminados: 5 · tiempo: 23991 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 5921 |  |
| jkanime | OK | 8 | 4450 |  |
| henaojara | OK | 5 | 6543 |  |
| latanime | OK | 4 | 4041 |  |
| vidbolt | OK | 3 | 2341 |  |
| areshd | OK | 2 | 6739 |  |
| moviebox | OK | 2 | 1797 |  |
| allcalidad | OK | 1 | 2425 |  |
| cuevana | OK | 1 | 3989 |  |
| gnula | OK | 1 | 3801 |  |
| lamovie | OK | 1 | 2623 |  |
| pelishax | OK | 1 | 2220 |  |
| allpeliculasse | OK | 0 | 890 |  |
| cinecalidad | OK | 0 | 15480 |  |
| cinehdplus | OK | 0 | 1888 |  |
| donghualife | OK | 0 | 3268 |  |
| gnulahd | OK | 0 | 1855 |  |
| hackstore | OK | 0 | 3207 |  |
| katanime | OK | 0 | 18022 |  |
| mundodonghua | OK | 0 | 1671 |  |
| pelis182 | OK | 0 | 1565 |  |
| pelisgo | OK | 0 | 4008 |  |
| pelispanda | OK | 0 | 584 |  |
| tiodonghua | OK | 0 | 2414 |  |
| xupalace | OK | 0 | 1232 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 4 streams · duplicados eliminados: 0 · tiempo: 23572 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 3581 |  |
| tiodonghua | OK | 2 | 5619 |  |
| donghualife | OK | 1 | 1882 |  |
| vidbolt | OK | 1 | 2166 |  |
| allcalidad | OK | 0 | 1423 |  |
| allpeliculasse | OK | 0 | 735 |  |
| animeav1 | OK | 0 | 725 |  |
| areshd | OK | 0 | 539 |  |
| cinecalidad | OK | 0 | 17262 |  |
| cinehdplus | OK | 0 | 1725 |  |
| cuevana | OK | 0 | 2905 |  |
| gnula | OK | 0 | 541 |  |
| gnulahd | OK | 0 | 1148 |  |
| hackstore | OK | 0 | 2737 |  |
| henaojara | OK | 0 | 1664 |  |
| jkanime | OK | 0 | 601 |  |
| katanime | OK | 0 | 2678 |  |
| lamovie | OK | 0 | 1934 |  |
| latanime | OK | 0 | 397 |  |
| moviebox | OK | 0 | 1188 |  |
| pelis182 | OK | 0 | 661 |  |
| pelisgo | OK | 0 | 3384 |  |
| pelishax | OK | 0 | 203 |  |
| pelispanda | OK | 0 | 812 |  |
| xupalace | OK | 0 | 791 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
