# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE

- Fecha (UTC): 2026-12-31T20:50:25.908Z
- Entorno: Node v26.15.1 en win32
- Resultado global: **TODO OK** (29/29)

## Pruebas ejecutadas

| Grupo | Prueba | Resultado | Detalle |
|---|---|---|---|
| Manifiesto | manifest.json es JSON valido y tiene campos Stremio | OK | 56 proveedores, 3 categorias, v1.13.0 |
| Estructura | todos los archivos de proveedores existen | OK | 56 archivos verificados |
| Estructura | archivos core/ y docs/ presentes | OK | 11 archivos |
| Modulos | los 56 proveedores cargan y exportan getStreams | OK | 56/56 cargados |
| Deduplicador | elimina URLs duplicadas y conserva la primera | OK | 4 -> 2 streams |
| Idioma | prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia | OK | orden: lat > cast > sub > gen (otro filtrado) |
| Roku | clasificacion A/B/C/D/E por formato | OK | 12 casos verificados |
| Errores | un proveedor que lanza excepcion no interrumpe a los demas | OK | excepcion y timeout aislados; proveedor sano respondio |
| Errores | safeRun captura errores sincronos y asincronos | OK | ok |
| En vivo | Pelicula: Fight Club (TMDB 550) | OK | 7 streams en 13362 ms \| con resultados: vidbolt:5, cuevana:4, gnula:4, areshd:2, moviebox:2, pelishax:2, gnulahd:1, xupalace:1 \| Roku: {"A":7} |
| En vivo | Serie: Breaking Bad T1E1 (TMDB 1396) | OK | 7 streams en 10878 ms \| con resultados: seriesflix:6, vidbolt:5, areshd:2, moviebox:2, multibridge:2, cuevana:1, gnula:1, pelishax:1 \| Roku: {"A":7} |
| En vivo | Anime: Attack on Titan T1E1 (TMDB 1429) | OK | 7 streams en 20963 ms \| con resultados: animeav1:11, jkanime:8, henaojara:5, latanime:4, multibridge:3, vidbolt:3, areshd:2, katanime:2, moviebox:2, cuevana:1, gnula:1, pelishax:1 \| Roku: {"A":7} |
| En vivo | Donghua: Perfect World T1E1 (TMDB 7120) | OK | 6 streams en 12085 ms \| con resultados: mundodonghua:3, tiodonghua:2, vidbolt:1 \| Roku: {"A":6} |
| En vivo | filtrado de espanol latino (allowOther=false) | OK | 7 streams, idiomas: latino, castellano, desconocido |
| HTTP | GET /manifest.json | OK | 200, 56 proveedores |
| HTTP | GET /configure (UI de administracion) | OK | 200, HTML 32083 bytes |
| HTTP | GET /monitor | OK | ok, 56/56 proveedores, peticiones=2 |
| HTTP | GET /api/providers | OK | 200, 56 proveedores |
| HTTP | GET /health | OK | ok, disponibles 56/32 |
| HTTP | GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B) | OK | 7 streams (A:7 B:undefined), primer enlace: https://usercontent-media-cdn-w6d2wxoegnr3ejk5gd86.latencywriter-uplin... |
| HTTP | config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula) | OK | 2 streams solo de Gnula |
| HTTP | GET /stream/series/tt0903747:1:1.json (Breaking Bad) | OK | 7 streams |
| HTTP | GET /catalog/movie/jincho_peliculas.json | OK | 20 metas, primero: tmdb:1003596 Avengers: Doomsday \| jincho_peliculas_tendencias?roku=0:20 jincho_series?roku=0:20 jincho_doramas?roku=0:20 jincho_anime?roku=0:20 jincho_donghua?roku=0:20 jincho_peliculas_es?roku=0:20 jincho_peliculas_terror?roku=0:20 |
| HTTP | GET /catalog/movie/jincho_peliculas/search=matrix.json | OK | 5 metas, primero: Matrix |
| HTTP | filtro Roku de catalogo (?roku=1) | OK | 20 -> 5 titulos con enlace Roku verificado |
| HTTP | GET /meta/movie/tmdb:550.json | OK | El club de la pelea \| generos: Drama, Suspense |
| HTTP | GET /meta/series/tmdb:1396.json (videos/episodios) | OK | 62 episodios, primero: tmdb:1396:1:1 |
| HTTP | GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json | OK | 6 streams por tmdb:550; catalogo /c OK (20) |
| HTTP | rutas inexistentes y estaticos | OK | 404 y logo OK |

## Detalle por proveedor (consultas en vivo)

### Pelicula: Fight Club (TMDB 550)

Total: 7 streams · duplicados eliminados: 4 · tiempo: 13362 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| vidbolt | OK | 5 | 2165 |  |
| cuevana | OK | 4 | 9295 |  |
| gnula | OK | 4 | 9328 |  |
| areshd | OK | 2 | 8756 |  |
| moviebox | OK | 2 | 3981 |  |
| pelishax | OK | 2 | 4535 |  |
| gnulahd | OK | 1 | 5309 |  |
| xupalace | OK | 1 | 3939 |  |
| animeav1 | OK | 0 | 1584 |  |
| henaojara | OK | 0 | 2513 |  |
| jkanime | OK | 0 | 2963 |  |
| katanime | OK | 0 | 3644 |  |
| latanime | OK | 0 | 1311 |  |
| multibridge | OK | 0 | 1082 |  |
| seriesflix | OK | 0 | 2517 |  |
| tiodonghua | OK | 0 | 2300 |  |

### Serie: Breaking Bad T1E1 (TMDB 1396)

Total: 7 streams · duplicados eliminados: 1 · tiempo: 10878 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| seriesflix | OK | 6 | 3884 |  |
| vidbolt | OK | 5 | 1336 |  |
| areshd | OK | 2 | 6833 |  |
| moviebox | OK | 2 | 2135 |  |
| multibridge | OK | 2 | 326 |  |
| cuevana | OK | 1 | 3671 |  |
| gnula | OK | 1 | 3700 |  |
| pelishax | OK | 1 | 1968 |  |
| animeav1 | OK | 0 | 1447 |  |
| gnulahd | OK | 0 | 1510 |  |
| henaojara | OK | 0 | 2386 |  |
| jkanime | OK | 0 | 1852 |  |
| katanime | OK | 0 | 2014 |  |
| latanime | OK | 0 | 1253 |  |
| mundodonghua | OK | 0 | 1088 |  |
| tiodonghua | OK | 0 | 2244 |  |
| xupalace | OK | 0 | 1503 |  |

### Anime: Attack on Titan T1E1 (TMDB 1429)

Total: 7 streams · duplicados eliminados: 6 · tiempo: 20963 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| animeav1 | OK | 11 | 7925 |  |
| jkanime | OK | 8 | 5139 |  |
| henaojara | OK | 5 | 7175 |  |
| latanime | OK | 4 | 6639 |  |
| multibridge | OK | 3 | 866 |  |
| vidbolt | OK | 3 | 2959 |  |
| areshd | OK | 2 | 9037 |  |
| katanime | OK | 2 | 15806 |  |
| moviebox | OK | 2 | 4211 |  |
| cuevana | OK | 1 | 5321 |  |
| gnula | OK | 1 | 5654 |  |
| pelishax | OK | 1 | 1852 |  |
| gnulahd | OK | 0 | 2743 |  |
| mundodonghua | OK | 0 | 1832 |  |
| seriesflix | OK | 0 | 2537 |  |
| tiodonghua | OK | 0 | 4819 |  |
| xupalace | OK | 0 | 3357 |  |

### Donghua: Perfect World T1E1 (TMDB 7120)

Total: 6 streams · duplicados eliminados: 0 · tiempo: 12085 ms

| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |
|---|---|---|---|---|
| mundodonghua | OK | 3 | 3841 |  |
| tiodonghua | OK | 2 | 3735 |  |
| vidbolt | OK | 1 | 9995 |  |
| animeav1 | OK | 0 | 733 |  |
| areshd | OK | 0 | 735 |  |
| cuevana | OK | 0 | 2928 |  |
| gnula | OK | 0 | 681 |  |
| gnulahd | OK | 0 | 1548 |  |
| henaojara | OK | 0 | 1828 |  |
| jkanime | OK | 0 | 794 |  |
| katanime | OK | 0 | 1177 |  |
| latanime | OK | 0 | 734 |  |
| moviebox | OK | 0 | 1341 |  |
| multibridge | OK | 0 | 5467 |  |
| pelishax | OK | 0 | 218 |  |
| seriesflix | OK | 0 | 2130 |  |
| xupalace | OK | 0 | 1080 |  |

## Pruebas pendientes (requieren dispositivo o despliegue)

- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.
- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).
- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).
- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).
