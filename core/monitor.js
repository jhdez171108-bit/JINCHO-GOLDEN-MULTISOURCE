'use strict';

// Monitor y refresco de caché del addon. Mantiene las cachés calientes (catálogos, metas y,
// opcionalmente, streams populares) y expone métricas básicas para detectar degradación.
const manager = require('./provider-manager');
const catalog = require('./catalog');
const pkg = require('../package.json');

const stats = { startedAt: Date.now(), requests: 0, statuses: {}, errors: [] };

function note(url, status, ms) {
  stats.requests++;
  stats.statuses[status] = (stats.statuses[status] || 0) + 1;
  if (status >= 500) {
    stats.errors.push({ t: new Date().toISOString(), url: String(url || '').slice(0, 120), status, ms });
    if (stats.errors.length > 20) stats.errors.shift();
  }
}

function parseTmdbId(metaId) {
  const m = String(metaId || '').match(/^tmdb:(\d+)/);
  return m ? m[1] : null;
}

async function warm(level) {
  const lvl = Number(level) > 1 ? 2 : 1;
  const started = Date.now();
  const out = { level: lvl, ok: true, catalogs: [], metas: { total: 0, ok: 0, failed: 0 }, streams: [], ms: 0 };
  const topItems = [];
  for (const def of catalog.catalogDefinitions()) {
    try {
      const metas = await catalog.getCatalog(def.type, def.id, {});
      out.catalogs.push({ id: def.id, count: metas.length });
      for (const m of metas.slice(0, lvl === 2 ? 5 : 3)) topItems.push({ type: def.type, id: m.id, name: m.name });
    } catch (err) {
      out.ok = false;
      out.catalogs.push({ id: def.id, error: String(err && err.message ? err.message : err) });
    }
  }
  const seen = new Set();
  let metaWarmed = 0;
  for (const item of topItems) {
    if (metaWarmed >= (lvl === 2 ? 12 : 8)) break;
    const key = item.type + '|' + item.id;
    if (seen.has(key)) continue;
    seen.add(key);
    try {
      const meta = await catalog.getMeta(item.type, item.id);
      out.metas.total++;
      metaWarmed++;
      if (meta) out.metas.ok++; else out.metas.failed++;
    } catch (err) {
      out.metas.total++;
      out.metas.failed++;
      out.ok = false;
    }
  }
  if (lvl === 2) {
    const picks = topItems.filter((x) => x.type === 'movie').slice(0, 2).concat(topItems.filter((x) => x.type === 'series').slice(0, 2));
    for (const pick of picks) {
      const tmdbId = parseTmdbId(pick.id);
      if (!tmdbId) continue;
      try {
        const r = await manager.search({ tmdbId, type: pick.type === 'series' ? 'tv' : 'movie', season: pick.type === 'series' ? 1 : null, episode: pick.type === 'series' ? 1 : null, allowOther: true });
        out.streams.push({ id: pick.id, name: pick.name, count: r.streams.length, ms: r.report.ms });
      } catch (err) {
        out.streams.push({ id: pick.id, error: String(err && err.message ? err.message : err) });
      }
    }
  }
  out.ms = Date.now() - started;
  return out;
}

async function status() {
  const providers = manager.listProviders();
  const available = providers.filter((p) => p.available).length;
  const mem = process.memoryUsage();
  return {
    status: available === providers.length ? 'ok' : 'degraded',
    name: 'JINCHO GOLDEN MULTISOURCE',
    version: pkg.version,
    time: new Date().toISOString(),
    node: process.version,
    uptimeSec: Math.round(process.uptime()),
    providers: { total: providers.length, available },
    cache: manager.getCacheStats(),
    memoryMb: { rss: Math.round(mem.rss / 1048576), heapUsed: Math.round(mem.heapUsed / 1048576) },
    requests: { sinceInstanceStart: stats.requests, byStatus: stats.statuses },
    errorsRecent: stats.errors.slice(-5)
  };
}

module.exports = { note, warm, status, stats };