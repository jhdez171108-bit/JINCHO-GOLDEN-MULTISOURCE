# Instalación

## 1. Local (PC, Android con Termux, etc.)

Requisitos: Node.js 20 o superior.

```powershell
cd JINCHO-GOLDEN-MULTISOURCE
node src/server.js
```

- Manifest: `http://localhost:7000/manifest.json`
- Configurador: `http://localhost:7000/configure`

Para usarlo desde otro dispositivo de la red local, usa la IP del equipo (p. ej. `http://192.168.1.50:7000/manifest.json`). No hay dependencias que instalar: `node_modules/crypto-js` apunta al bundle vendorizado en `vendor/`.

## 2. Vercel (gratis, sin VPS)

> Ya desplegado en https://jincho-golden-multisource.vercel.app/manifest.json (equipo `jincho`, plan Hobby).

1. Sube el repositorio a GitHub.
2. En Vercel: *Add New → Project* → importa el repositorio (framework: Other).
3. Sin configuración extra: `vercel.json` redirige todo a `api/index.js` (mismo router que `src/server.js`).
4. URL del addon: `https://<proyecto>.vercel.app/manifest.json`.

Límite del plan gratuito: 10 s por invocación de función. Con `PROVIDER_TIMEOUT_MS=8000` y la caché (10 min) funciona; la primera búsqueda de un título puede recortar proveedores lentos.

## 3. Render (gratis, sin VPS)

El repositorio incluye `render.yaml`. En Render: *New → Blueprint* → selecciona el repositorio → aplica. Comando de inicio: `npm start`, health check en `/health`. El plan free duerme tras inactividad; la primera petición tarda unos segundos.

## 4. Docker

```powershell
docker build -t jincho-golden-multisource .
docker run -p 7000:7000 jincho-golden-multisource
```

## 5. Instalar en Stremio

1. Abre el configurador: `https://<tu-host>/configure`.
2. Activa/desactiva proveedores (o usa *Seleccionar todos* / *Desactivar todos*).
3. Copia la URL del addon (`.../c/<config>/manifest.json`) o pulsa **Abrir en Stremio**.
4. En Stremio: *Addons → Instalar desde URL* → pega la URL.

## 6. Instalar en Nuvio (como Addon)

Nuvio acepta addons con protocolo Stremio en **Ajustes → Addons → añadir URL del manifest** con `https://<tu-host>/manifest.json` (o la URL configurada `/c/<config>/manifest.json`). Los plugins locales de Nuvio son otro sistema distinto; este proyecto es un addon.

## 7. Instalación automática de prueba

```powershell
npm test          # valida manifest, rutas, módulos, búsquedas en vivo, dedupe, idioma, Roku y HTTP
npm run smoke     # búsqueda rápida de película
node scripts/smoke.js anime
```