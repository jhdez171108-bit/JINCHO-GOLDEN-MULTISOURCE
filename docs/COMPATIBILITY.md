# Compatibilidad

## Roku OS

`core/roku-validator.js` clasifica cada enlace. La clasificación usa formato/protocolo deducido de la URL, cabeceras requeridas y codecs declarados en título/nombre/URL. El sondeo HTTP real (`validate=1` o `validateAvailability()`) es opcional y puede cambiar la clase a D (no disponible) o C (Content-Type HTML).

| Clase | Significado | Reglas |
|---|---|---|
| **A** | ROKU COMPATIBLE | HLS (`.m3u8` o pista `hls`/`m3u8`) o MP4, sin cabeceras obligatorias y con codec H.264/AAC/no declarado |
| **B** | ROKU COMPATIBLE CON RESTRICCIONES | DASH (`.mpd`), MKV, MPEG-TS/M4V; o HLS/MP4 con HEVC/AV1; o requiere cabeceras (`Referer`/`User-Agent`/`Cookie`) que el reproductor debe enviar |
| **C** | NO COMPATIBLE CON ROKU | Host de reproductor web/embed (StreamWish, FileMoon, VidHide, StreamTape, VOE, OK.ru, etc.), `.m3u` (lista de canales, no HLS), página HTML, WebM/AVI/FLV/WMV/3GP |
| **D** | ENLACE NO DISPONIBLE | URL vacía/inválida o, con validación HTTP, respuesta ≥ 400 o error de red |
| **E** | FORMATO NO IDENTIFICADO | URL sin extensión ni pista de protocolo reconocible (p. ej. rutas opacas) |

Notas aplicadas:

- No se asume que cualquier archivo termine en `.m3u8` y ya sea compatible: se marca además "verificar codecs del manifiesto (H.264/AAC recomendado; HEVC según modelo)".
- `.m3u` sin `.m3u8` se trata como lista M3U de canales (C).
- Enlaces HTML de páginas y reproductores web dependientes de JavaScript se clasifican como C.
- HTTP 200 no basta: el sondeo mira Content-Type y estado.
- No se modifican enlaces firmados ni se eliminan parámetros; la deduplicación usa una clave en minúsculas pero entrega la URL original.

### Formatos y codecs Roku (referencia)

| Elemento | Soportado | Nota |
|---|---|---|
| HLS (`.m3u8`) | Sí | H.264/AAC recomendado; HEVC según modelo |
| MP4 | Sí | H.264/AVC + AAC (AC3/EAC3 según dispositivo) |
| DASH (`.mpd`) | Dispositivos/aplicaciones compatibles | Clasificado B |
| MKV | Limitado | Clasificado B; requiere reproductor compatible |
| HEVC/H.265 | Modelos compatibles | Clasificado B |
| AV1 | Solo DASH + dispositivos compatibles | Clasificado B |
| Subtítulos | SRT, WebVTT; TTML según compatibilidad | Se detectan si aparecen en metadatos |

## Orden de resultados

1. Clasificación Roku: A → B → E → C → D.
2. Idioma: español latino → español castellano → audio original subtitulado en español → español genérico/desconocido → otros (solo si "Incluir otros idiomas" está activo).
3. Calidad: 2160p → 1440p → 1080p → 720p → 480p → 360p.

Nunca se etiqueta "Español latino" sin evidencia textual (`latino`, `latam`, `es-419`, `es-MX`, …) en los datos devueltos por el proveedor. "Español" a secas se etiqueta como variante no declarada.

## Stremio vs Nuvio

| Sistema | Dónde corre | Protocolo | Este proyecto |
|---|---|---|---|
| Addon | Servidor del desarrollador | Stremio (`/manifest.json`, `/stream/...`) | **Sí** — es lo que implementa este repositorio |
| Plugin | Dentro de la app (QuickJS) | Manifest de plugins Nuvio con `scrapers` | No — los scrapers usados provienen de ese formato pero se ejecutan en el addon |

Un plugin local de Nuvio no puede instalarse directamente como addon de Stremio. Este addon sí puede añadirse a Nuvio en su sección **Addons** (Nuvio soporta addons con protocolo Stremio) y a Stremio directamente.

## Módulo Stremio

Es el addon en sí: `manifest.json` + `resources: ["stream"]` + `types: ["movie","series"]` + `idPrefixes: ["tt","tmdb:"]`. No requiere módulo adicional.

## Limitación de hosting

Un addon Stremio necesita un endpoint HTTP alcanzable por el cliente. GitHub Raw sirve para distribuir el código (`git clone`/descarga), pero no ejecuta el addon. Para publicar sin VPS: Vercel, Render o Deno Deploy (código Node estándar); o un equipo local/red doméstica.