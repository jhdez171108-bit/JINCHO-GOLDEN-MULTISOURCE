# Procedimiento de actualización

1. **Actualizar un scraper:** reemplaza `providers/<categoría>/<id>.js` manteniendo el mismo `id` y nombre de archivo. Sube `version` en `config/providers.json`.
2. **Añadir proveedor:** nuevo archivo + entrada en `config/providers.json` + `node scripts/make-logos.js`.
3. **Activar/desactivar por defecto:** campo `enabled` en `config/providers.json`.
4. **Regenerar manifest:** `npm run build`.
5. **Probar antes de publicar:** `npm test` (debe quedar TODO OK o revisar `docs/REPORTE-PRUEBAS.md`).
6. **Publicar:** commit y push a GitHub. En Vercel el redeploy es automático con el push; en Render, igual si el servicio está conectado al repo. En local, reinicia `node src/server.js`.
7. **Rollback:** si una actualización rompe un proveedor, restaura su archivo anterior (git revert del archivo). Los demás proveedores no se ven afectados porque cada uno vive en su propio módulo.
8. **Caché:** las respuestas se cachean 10 minutos en memoria (`CACHE_TTL_MS`). Tras actualizar en un hosting, la caché se reinicia con el proceso/redeploy.