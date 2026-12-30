# JINCHO GOLDEN MULTISOURCE

Addon multiscraper para **Stremio** y **Nuvio (sección Addons)** con 32 proveedores independientes de películas, series, anime y donghua en español, y prioridad absoluta en enlaces reproducibles en **Roku OS**.

- **Tipo:** addon HTTP con protocolo oficial de Stremio (`/manifest.json`, `/stream/{type}/{id}.json`). No es un plugin local de Nuvio.
- **Motor:** JavaScript (Node.js ≥ 20), sin dependencias externas (`crypto-js` viene vendorizado en `vendor/`).
- **Proveedores:** 25 de películas/series, 5 de anime, 2 de donghua. Cada uno en su propio archivo y activable/desactivable por separado.
- **Interfaz de administración:** `/configure` (tarjetas por categoría, iconos, selector individual, seleccionar/desactivar todos, contador de activos), separada del motor de búsqueda (`core/`).
- **Sin VPS obligatorio:** funciona en local (`node src/server.js`) y en hosting serverless gratuito (Vercel, Render) con el mismo código.

## Arquitectura

```
JINCHO-GOLDEN-MULTISOURCE/
├── manifest.json              # manifest Stremio por defecto (todos los proveedores activos)
├── config/providers.json      # registro de los 32 proveedores (id, nombre, categoría, idiomas, formatos, archivo)
├── providers/
│   ├── movies-series/*.js     # 25 scrapers
│   ├── anime/*.js             # 5 scrapers
│   └── donghua/*.js           # 2 scrapers
├── core/
│   ├── provider-manager.js    # registro, selección, concurrencia, timeouts, caché en memoria
│   ├── result-normalizer.js   # normalización a streams Stremio (nombre, título, idioma, calidad, formato)
│   ├── language-filter.js     # prioridad latino > castellano > subtitulado > otros (solo si se habilita)
│   ├── roku-validator.js      # clasificación Roku A/B/C/D/E + sondeo HTTP opcional
│   ├── deduplicator.js        # eliminación de duplicados por URL (sin alterar enlaces firmados)
│   ├── error-handler.js       # timeouts y aislamiento de fallos por proveedor
│   ├── tmdb.js                # resolución IMDb (tt…) -> TMDB para los scrapers
│   └── cache.js               # caché TTL acotada
├── src/
│   ├── addon.js               # manifest + manejo de /stream
│   ├── router.js              # rutas HTTP (compartido por Node y Vercel)
│   ├── server.js              # servidor Node
│   └── ui.js                  # página /configure
├── scripts/                   # build-manifest, make-logos, test, smoke
├── assets/logos/              # iconos SVG locales
├── docs/                      # INSTALLATION, PROVIDERS, COMPATIBILITY, REPORTE-PRUEBAS
├── api/index.js + vercel.json + render.yaml + Dockerfile
└── vendor/crypto-js.js        # copia MIT de crypto-js 4.2.0 (los scrapers la requieren)
```

### Flujo de una búsqueda

1. El cliente (Stremio/Nuvio) pide `GET /stream/{movie|series}/{ttID}.json` (o `/c/<config>/stream/...`).
2. `core/tmdb.js` convierte el IMDb ID a TMDB ID.
3. `core/provider-manager.js` consulta solo los proveedores activos, en paralelo (máx. 8 por defecto), con timeout por proveedor (25 s) y caché de 10 min.
4. `core/result-normalizer.js` convierte cada resultado a stream Stremio y detecta formato, calidad e idioma.
5. `core/deduplicator.js` elimina duplicados; `core/language-filter.js` ordena por idioma; `core/roku-validator.js` clasifica para Roku.
6. Se devuelve `{ "streams": [...] }`. Un proveedor que falla o tarda no interrumpe a los demás.

## Inicio rápido (local)

```powershell
node src/server.js
# Addon:       http://localhost:7000/manifest.json
# Configurar:  http://localhost:7000/configure
```

Pruebas: `npm test` (reporte real en `docs/REPORTE-PRUEBAS.md`). Humo: `npm run smoke` o `node scripts/smoke.js anime`.

## Configuración

- Por interfaz: `/configure` genera una URL `/c/<config>/manifest.json` con los proveedores elegidos, la opción "Incluir otros idiomas" y "Validar enlaces por HTTP".
- Por ruta: `/c/<base64url>/manifest.json` y `/c/<base64url>/stream/{type}/{id}.json`.
- Por query en el stream: `?p=lamovie,cuevana&other=1&validate=1`.
- Variables de entorno: `PORT`, `HOST`, `PROVIDER_TIMEOUT_MS`, `PROVIDER_CONCURRENCY`, `CACHE_TTL_MS`, `CACHE_MAX_ENTRIES`, `TMDB_API_KEY`, `ADDON_BASE_URL` (para `npm run build`).

## Documentación

- [docs/INSTALLATION.md](docs/INSTALLATION.md): instalación local, Vercel, Render y en Stremio/Nuvio.
- [docs/PROVIDERS.md](docs/PROVIDERS.md): tabla de los 32 proveedores y cómo activar/desactivar.
- [docs/COMPATIBILITY.md](docs/COMPATIBILITY.md): clasificación Roku, formatos/codecs, Stremio vs Nuvio, y compatibilidad Stremio del módulo.
- [docs/REPORTE-PRUEBAS.md](docs/REPORTE-PRUEBAS.md): pruebas ejecutadas y pendientes (generado por `npm test`).

## Actualización

GitHub es la fuente de distribución. Para añadir/actualizar un scraper: reemplaza su archivo en `providers/<categoría>/<id>.js` manteniendo el mismo `id` y el mismo nombre de archivo, actualiza `config/providers.json` (versión) y ejecuta `npm run build && npm test`. Los demás proveedores no se tocan. El despliegue (Vercel/Render) se redespliega al hacer push; no hay borrado automático de proveedores funcionales.

## Limitaciones conocidas

- Un addon Stremio necesita un endpoint HTTP: **no** puede ejecutarse solo desde `raw.githubusercontent.com`. Se necesita un hosting gratuito (Vercel/Render) o un equipo local; no hace falta VPS.
- Los scrapers dependen de sitios de terceros; si un sitio cambia o bloquea (p. ej. Cloudflare en AnimeJL/EntrePeliculasYSeries), ese proveedor devuelve vacío y se documenta en el reporte.
- La reproducción en Roku depende además de los codecs del stream concreto; el validador clasifica por formato/cabeceras/codecs declarados y el sondeo HTTP real es opcional (`validate=1`).

## Créditos

Proveedores adaptados de los scrapers públicos de la comunidad latina para Nuvio: `Droydr13/pluggin-latino` (base de 29 proveedores), `pirs02/Nuvio-Repack-Latam` (VitaminaGG), `yoruix/nuvio-providers` (Vidnest) y `justemir84/nuvio-dexter-plugin` (VidBolt). `crypto-js` 4.2.0 (MIT) vendorizado.
## URL publicada (producción)

- Addon (Vercel, plan Hobby): **https://jincho-golden-multisource.vercel.app/manifest.json**
- Configurador: https://jincho-golden-multisource.vercel.app/configure
- Salud: https://jincho-golden-multisource.vercel.app/health

Instalar: en Stremio (*Addons → Instalar desde URL*) o en Nuvio (*Ajustes → Addons*) pega la URL del manifest (o la URL `/c/<config>/manifest.json` que genera `/configure`).
## Capacidad y estabilidad (Vercel Hobby, plan gratis)

Presupuesto Hobby (2026): 4 h de CPU activa/mes, 1M invocaciones, 1M peticiones de borde, 100 GB de transferencia, 300 s por funcion, 2 GB RAM.

Capas de cache apiladas:
1. **Borde (CDN de Vercel)**: manifest 10 min, catalogos 10 min, metas 15 min, streams 3 min (`stale-while-revalidate`). Un HIT no consume CPU ni invocacion de funcion.
2. **Memoria de la funcion**: respuestas crudas de proveedores 10 min y catalogos/metas 30 min.
3. **Dedupe + normalizacion** por peticion.

Consumo medido: busqueda completa de 32 proveedores ~1-1,6 s de CPU (~9 s de reloj por timeout de 9 s); catalogos/metas ~0,1-0,3 s de CPU la primera vez y 0 en HIT de borde.

Estimacion practica:

| Uso | Usuarios estimados | Nota |
|---|---|---|
| Ligero (3-5 busquedas/mes, catalogo ocasional) | ~5.000 | Todo cabe en 4 h CPU gracias a cache de borde |
| Moderado (10-15 busquedas/mes + navegar catalogo a diario) | ~2.000 | Objetivo del proyecto; vigilar peticiones de borde (1M/mes) |
| Intenso (30+ busquedas/mes o titulos poco populares) | ~1.000 | Contenido poco popular no aprovecha cache |
| Mas de 2.000-3.000 activos intensos | - | Subir a Vercel Pro ($20), Cloudflare Workers Paid ($5, 30M CPU-ms) o VPS 2 GB |

Mecanismos de estabilidad: timeout de 9 s y aislamiento por proveedor (`core/error-handler.js`), concurrencia 16, reintentos de TMDB (3 intentos), cache de 3 niveles, errores reportados por busqueda (`?debug=1`), `/health`, pruebas automaticas (27) y logs de cada peticion en Vercel.