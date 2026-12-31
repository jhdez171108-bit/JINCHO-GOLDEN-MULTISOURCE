'use strict';

const fs = require('fs');
const path = require('path');
const addon = require('./addon');
const manager = require('../core/provider-manager');
const ui = require('./ui');
const catalog = require('../core/catalog');
const monitor = require('../core/monitor');
const availability = require('../core/availability');

const ROOT = path.join(__dirname, '..');
const MIME = {
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function send(status, body, type, extraHeaders) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Content-Type': type || 'application/json; charset=utf-8',
    ...(extraHeaders || {})
  };
  let payload = body;
  if (body !== null && body !== undefined && typeof body !== 'string' && !Buffer.isBuffer(body)) {
    payload = JSON.stringify(body);
  }
  return { status, headers, body: payload === undefined || payload === null ? '' : payload };
}

function serveFile(relPath, cacheSeconds) {
  const safeRel = String(relPath || '').replace(/\\/g, '/');
  const abs = path.join(ROOT, safeRel);
  if (!abs.startsWith(ROOT) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) return null;
  const ext = path.extname(abs).toLowerCase();
  const data = fs.readFileSync(abs);
  return send(200, data, MIME[ext] || 'application/octet-stream', cacheSeconds ? { 'Cache-Control': `public, max-age=${cacheSeconds}` } : {});
}

function extractBaseUrl(headers, fallback) {
  const h = headers || {};
  const proto = (h['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const host = h['x-forwarded-host'] || h.host || h[':authority'];
  if (!host) return fallback || 'http://localhost:7000';
  return `${proto}://${host}`;
}

// Punto de entrada unico para Node HTTP, Vercel y pruebas.
async function handleInner(request) {
  const req = request || {};
  const method = (req.method || 'GET').toUpperCase();
  const baseUrl = extractBaseUrl(req.headers, req.baseUrl);
  if (method === 'OPTIONS') return send(204, '', 'text/plain');
  if (method !== 'GET' && method !== 'HEAD') return send(405, { error: 'Metodo no permitido' }, null, { Allow: 'GET, HEAD, OPTIONS' });

  const url = new URL(req.url || '/', baseUrl);
  const pathname = url.pathname.replace(/\/+$/, '') || '/';
  const query = url.searchParams;

  if (pathname === '/monitor') {
    return send(200, await monitor.status(), null, { 'Cache-Control': 'no-store' });
  }

  if (pathname === '/monitor/warm') {
    const level = Number(query.get('level') || 1);
    const result = await monitor.warm(level);
    return send(result.ok ? 200 : 503, result, null, { 'Cache-Control': 'no-store' });
  }

  if (pathname === '/health') {
    const providers = manager.listProviders();
    return send(200, {
      status: 'ok',
      name: 'JINCHO GOLDEN MULTISOURCE',
      version: require('../package.json').version,
      providers: providers.length,
      available: providers.filter((p) => p.available).length,
      categories: manager.CATEGORIES,
      cache: manager.getCacheStats(),
      time: new Date().toISOString()
    });
  }

  if (pathname === '/api/providers' || pathname === '/providers.json') {
    return send(200, { categories: manager.CATEGORIES, labels: addon.CATEGORY_LABELS, providers: manager.listProviders() }, null, { 'Cache-Control': 'no-store' });
  }

  if (pathname === '/' || pathname === '/configure' || pathname === '/admin') {
    const html = ui.renderPage({ baseUrl, providers: manager.listProviders(), categories: manager.CATEGORIES, labels: addon.CATEGORY_LABELS });
    return send(200, html, 'text/html; charset=utf-8', { 'Cache-Control': 'no-store' });
  }

  // Config por ruta: /c/<base64url>/manifest.json  y  /c/<base64url>/stream/...
  let cfgSegment = null;
  let rest = pathname;
  const cfgMatch = pathname.match(/^\/c\/([A-Za-z0-9_-]+)(\/.*)?$/);
  if (cfgMatch) {
    cfgSegment = cfgMatch[1];
    rest = cfgMatch[2] || '/';
  }

  if (rest === '/manifest.json') {
    const cfg = cfgSegment ? addon.decodeConfig(cfgSegment) : addon.normalizeConfig({});
    const manifest = addon.buildManifest(baseUrl, cfg);
    return send(200, manifest, null, { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' });
  }

  if (rest.startsWith('/catalog/')) {
    const m = rest.match(/^\/catalog\/([^/]+)\/([^/]+?)(?:\/([^/]+))?\.json$/);
    if (!m) return send(404, { error: 'Ruta de catalogo invalida' });
    const type = decodeURIComponent(m[1]);
    const catalogId = decodeURIComponent(m[2]);
    const extra = {};
    if (m[3]) {
      for (const pair of m[3].split('&')) {
        const i = pair.indexOf('=');
        if (i > 0) extra[decodeURIComponent(pair.slice(0, i))] = decodeURIComponent(pair.slice(i + 1));
      }
    }
    for (const [k, v] of query.entries()) extra[k] = v;
    try {
      let metas = await catalog.getCatalog(type, catalogId, extra);
      const cfg = cfgSegment ? addon.decodeConfig(cfgSegment) : {};
      const ua = String((req.headers && (req.headers['user-agent'] || req.headers['User-Agent'])) || '');
      const qRoku = query.has('roku') ? !/^(0|false|no)$/i.test(String(query.get('roku') || '1')) : null;
      const wantRoku = qRoku !== null ? qRoku : cfg.roku !== false;
      if (wantRoku && metas.length) {
        const filtered = await availability.filterAvailable(type, metas);
        metas = filtered.metas;
      }
      return send(200, { metas }, null, { 'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400' });
    } catch (err) {
      return send(200, { metas: [], report: { error: String(err && err.message ? err.message : err) } });
    }
  }

  if (rest.startsWith('/meta/')) {
    const m = rest.match(/^\/meta\/([^/]+)\/(.+?)\.json$/);
    if (!m) return send(404, { error: 'Ruta de meta invalida' });
    const type = decodeURIComponent(m[1]);
    const metaId = decodeURIComponent(m[2]);
    try {
      const meta = await catalog.getMeta(type, metaId);
      return send(200, { meta }, null, { 'Cache-Control': 'public, s-maxage=900, stale-while-revalidate=86400' });
    } catch (err) {
      return send(200, { meta: null, report: { error: String(err && err.message ? err.message : err) } });
    }
  }

  if (rest.startsWith('/stream/')) {
    const m = rest.match(/^\/stream\/([^/]+)\/(.+)\.json$/);
    if (!m) return send(404, { error: 'Ruta de stream invalida. Use /stream/{type}/{id}.json' });
    const type = decodeURIComponent(m[1]);
    const id = decodeURIComponent(m[2]);
    const cfg = cfgSegment ? addon.decodeConfig(cfgSegment) : parseQueryConfig(query);
    try {
      const result = await addon.handleStream({ type, id, config: cfg });
      const payload = { streams: result.streams.map(addon.publicStream) };
      if (query.get('debug') === '1') payload.report = result.report;
      const cacheHeader = query.get('debug') === '1' ? 'no-store' : 'public, s-maxage=180, stale-while-revalidate=600';
      return send(200, payload, null, { 'Cache-Control': cacheHeader });
    } catch (err) {
      return send(200, { streams: [], report: { error: String(err && err.message ? err.message : err) } }, null, { 'Cache-Control': 'no-store' });
    }
  }

  if (pathname.startsWith('/assets/') || pathname.startsWith('/providers/') || pathname.startsWith('/docs/')) {
    const file = serveFile(pathname.slice(1), pathname.startsWith('/assets/') ? 604800 : 300);
    if (file) return file;
  }

  if (pathname === '/catalog' || pathname === '/catalogs') return send(200, { catalogs: [] });

  return send(404, { error: 'No encontrado', path: pathname, hint: 'Rutas: /manifest.json, /configure, /stream/{type}/{id}.json, /health' });
}

function parseQueryConfig(query) {
  const cfg = {};
  const p = query.get('p') || query.get('providers');
  if (p) cfg.p = p.split(',').map((s) => s.trim()).filter(Boolean);
  if (query.has('other')) cfg.other = /^(1|true|yes)$/i.test(query.get('other'));
  if (query.has('validate')) cfg.validate = /^(1|true|yes)$/i.test(query.get('validate'));
  return addon.normalizeConfig(cfg);
}

async function handle(request) {
  const started = Date.now();
  const result = await handleInner(request);
  monitor.note(request && request.url, result.status, Date.now() - started);
  return result;
}

module.exports = { handle, send, extractBaseUrl };