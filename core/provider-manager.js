'use strict';

const fs = require('fs');
const path = require('path');
const { safeRun } = require('./error-handler');
const { TtlCache } = require('./cache');
const { normalizeStream } = require('./result-normalizer');
const { filterAndSort } = require('./language-filter');
const { dedupe } = require('./deduplicator');
const { probeRoku, applyProbe } = require('./roku-validator');

const ROOT = path.join(__dirname, '..');
const Module = require('module');

// Los scrapers hacen require('crypto-js'); se resuelve siempre al bundle vendorizado para que funcione
// en serverless (Vercel) aunque node_modules no forme parte de la funcion.
const CRYPTO_VENDOR = path.join(ROOT, 'vendor', 'crypto-js.js');
if (!Module.__jinchoCryptoPatched) {
  const originalResolve = Module._resolveFilename;
  Module._resolveFilename = function jinchoResolve(request, parent, isMain, options) {
    if (request === 'crypto-js') {
      try { return originalResolve.call(this, CRYPTO_VENDOR, parent, isMain, options); } catch (e) { /* sigue al resolucion normal */ }
    }
    return originalResolve.call(this, request, parent, isMain, options);
  };
  Module.__jinchoCryptoPatched = true;
}
const PROVIDERS_FILE = path.join(ROOT, 'config', 'providers.json');
const CATEGORIES = ['movies-series', 'anime', 'donghua'];

let registry = null;
const modules = new Map();
const rawCache = new TtlCache({ ttlMs: Number(process.env.CACHE_TTL_MS || 10 * 60 * 1000), maxEntries: Number(process.env.CACHE_MAX_ENTRIES || 800) });

function loadRegistry() {
  if (registry) return registry;
  const raw = fs.readFileSync(PROVIDERS_FILE, 'utf8').replace(/^\uFEFF/, '');
  registry = JSON.parse(raw).map((p) => ({
    ...p,
    available: fs.existsSync(path.join(ROOT, p.file))
  }));
  return registry;
}

function listProviders() {
  return loadRegistry().map((p) => {
    const item = { ...p, loaded: modules.has(p.id) };
    return item;
  });
}

function getProvider(id) {
  const p = loadRegistry().find((x) => x.id === id);
  if (!p) throw new Error(`Proveedor no registrado: ${id}`);
  if (!p.available) throw new Error(`Archivo no encontrado: ${p.file}`);
  if (modules.has(p.id)) return modules.get(p.id);
  // eslint-disable-next-line global-require, import/no-dynamic-require
  const mod = require(path.join(ROOT, p.file));
  const fn = mod && (mod.getStreams || (mod.default && mod.default.getStreams));
  if (typeof fn !== 'function') throw new Error(`El modulo ${p.id} no exporta getStreams`);
  modules.set(p.id, mod);
  return mod;
}

function selectProviders(options) {
  const o = options || {};
  const list = loadRegistry();
  const enabledSet = o.enabled && Array.isArray(o.enabled) ? new Set(o.enabled) : null;
  return list.filter((p) => {
    if (!p.available) return false;
    if (o.category && p.category !== o.category) return false;
    if (o.categories && Array.isArray(o.categories) && o.categories.length && !o.categories.includes(p.category)) return false;
    if (o.type === 'movie' && Array.isArray(p.supportedTypes) && !p.supportedTypes.includes('movie')) return false;
    if (o.type === 'tv' && Array.isArray(p.supportedTypes) && !p.supportedTypes.includes('tv')) return false;
    if (enabledSet && !enabledSet.has(p.id)) return false;
    if (!p.enabled && !enabledSet) return false;
    return true;
  });
}

async function callProvider(provider, ctx) {
  const mod = provider.module || getProvider(provider.id);
  const fn = mod.getStreams || (mod.default && mod.default.getStreams);
  const value = await fn.call(mod, ctx.tmdbId, ctx.type, ctx.season, ctx.episode);
  if (!Array.isArray(value)) return [];
  const streams = value.filter((v) => v && typeof v === 'object' && typeof v.url === 'string');
  // Si un proveedor entrega una página pública VIDS.ST, intenta resolver
  // únicamente el HLS/MP4 explícitamente publicado en su HTML.
  // Las páginas bloqueadas o que requieren autenticación se descartan.
  const { resolveVidsStStream } = require('./vidsst-resolver');
  const resolved = await Promise.all(streams.map(resolveVidsStStream));
  return resolved.filter(Boolean);
}

async function search(req) {
  const r = req || {};
  const started = Date.now();
  const type = r.type === 'tv' || r.type === 'series' ? 'tv' : 'movie';
  const ctx = {
    tmdbId: String(r.tmdbId),
    type,
    season: r.season != null && r.season !== '' ? Number(r.season) : null,
    episode: r.episode != null && r.episode !== '' ? Number(r.episode) : null
  };
  const timeoutMs = Number(r.timeoutMs || process.env.PROVIDER_TIMEOUT_MS || 6500);
  const concurrency = Math.max(1, Math.min(16, Number(r.concurrency || process.env.PROVIDER_CONCURRENCY || 16)));
  const useCache = r.useCache !== false;
  const selected = selectProviders({ type, enabled: r.enabled, category: r.category, categories: r.categories });
  if (Array.isArray(r.extraProviders)) {
    for (const extra of r.extraProviders) {
      selected.push({ supportedTypes: ['movie', 'tv'], enabled: true, category: 'test', version: '0.0.0', ...extra });
    }
  }
  const report = { totalProviders: selected.length, providers: [], duplicatesRemoved: 0, filteredOut: 0, ms: 0 };
  const collected = [];
  let cursor = 0;

  async function worker() {
    while (cursor < selected.length) {
      const idx = cursor++;
      const provider = selected[idx];
      const cacheKey = `${provider.id}|${ctx.type}|${ctx.tmdbId}|${ctx.season || ''}|${ctx.episode || ''}`;
      let rawStreams;
      let error = null;
      let ms = 0;
      const hit = useCache ? rawCache.get(cacheKey) : undefined;
      if (hit !== undefined && hit !== null) {
        rawStreams = hit;
      } else {
        const run = await safeRun(() => callProvider(provider, ctx), { timeoutMs, label: provider.id });
        ms = run.ms;
        if (run.ok) {
          rawStreams = run.value;
          if (useCache) rawCache.set(cacheKey, rawStreams);
        } else {
          rawStreams = [];
          error = run.error;
        }
      }
      report.providers.push({
        id: provider.id,
        name: provider.name,
        category: provider.category,
        ok: !error,
        ms,
        count: rawStreams.length,
        error
      });
      for (const raw of rawStreams) collected.push({ raw, provider });
    }
  }

  const workers = [];
  for (let i = 0; i < Math.min(concurrency, selected.length || 1); i++) workers.push(worker());
  await Promise.all(workers);

  const normalized = [];
  for (const item of collected) {
    const s = normalizeStream(item.raw, item.provider, ctx);
    if (s) normalized.push(s);
  }
  // Orden previo a dedupe: Roku (A/B/E/C/D) -> idioma -> calidad.
  normalized.sort(compareStreams);
  const ded = dedupe(normalized);
  report.duplicatesRemoved = ded.removed;
  const langResult = filterAndSort(ded.streams, { allowOther: r.allowOther !== false });
  report.filteredOut = langResult.filteredOut;
  const finalStreams = langResult.streams.slice().sort(compareStreams);
  let delivered = finalStreams;
  if (r.verify !== false && delivered.length) {
    const limit = Math.min(delivered.length, Number(r.verifyLimit || 12));
    const vTimeout = Number(r.verifyTimeoutMs || 2000);
    await Promise.all(delivered.slice(0, limit).map(async (s) => {
      const headers = s._jincho && s._jincho.roku ? s._jincho.roku.headers : {};
      const probe = await probeRoku(s.url, headers, vTimeout);
      applyProbe(s, probe);
    }));
    delivered.sort(compareStreams);
  }
  if (r.rokuOnly !== false) {
    const soloA = delivered.filter((s) => s._jincho && s._jincho.roku && s._jincho.roku.class === 'A');
    const conB = delivered.filter((s) => s._jincho && s._jincho.roku && s._jincho.roku.class === 'B');
    delivered = soloA.length ? soloA : conB;
    if (!soloA.length) { for (const s of delivered) { s.title = s.title + ' | AVISO: requiere cabeceras (si da acceso denegado, usa otro enlace)'; } }
  }
  const classes = {};
  for (const s of delivered) { const k = s._jincho.roku.class; classes[k] = (classes[k] || 0) + 1; }
  report.classes = classes;
  report.streams = delivered.length;
  report.ms = Date.now() - started;
  report.providers.sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
  return { streams: delivered, report };
}

function compareStreams(a, b) {
  const ra = a._jincho && a._jincho.roku ? a._jincho.roku.order : 9;
  const rb = b._jincho && b._jincho.roku ? b._jincho.roku.order : 9;
  if (ra !== rb) return ra - rb;
  const la = a._jincho && a._jincho.language ? a._jincho.language.tierIndex : 9;
  const lb = b._jincho && b._jincho.language ? b._jincho.language.tierIndex : 9;
  if (la !== lb) return la - lb;
  const qa = a._jincho ? a._jincho.qualityScore : 0;
  const qb = b._jincho ? b._jincho.qualityScore : 0;
  if (qa !== qb) return qb - qa;
  return 0;
}

function getCacheStats() {
  return { entries: rawCache.size, hits: rawCache.hits, misses: rawCache.misses, ttlMs: rawCache.ttlMs };
}

module.exports = { loadRegistry, listProviders, getProvider, selectProviders, search, CATEGORIES, getCacheStats, compareStreams };