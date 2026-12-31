'use strict';

// Filtro Roku para catalogos: comprueba rapido si un titulo tiene al menos un enlace HLS/MP4
// reproducible en Roku OS usando proveedores que resuelven por TMDB (rapidos) y cachea el resultado.
const manager = require('./provider-manager');
const { probeRoku } = require('./roku-validator');
const { TtlCache } = require('./cache');

const cache = new TtlCache({ ttlMs: 12 * 3600 * 1000, maxEntries: 4000 });
const inflight = new Map();
const QUICK_PROVIDERS = (process.env.ROKU_FILTER_PROVIDERS || 'vidbolt,moviebox,xupalace,pelishax').split(',').map((s) => s.trim()).filter(Boolean);
const PROVIDER_TIMEOUT_MS = Number(process.env.ROKU_FILTER_TIMEOUT_MS || 5000);
const PROBE_TIMEOUT_MS = Number(process.env.ROKU_FILTER_PROBE_MS || 2000);

function tmdbOf(meta) {
  const m = String(meta && meta.id || '').match(/^(?:tmdb:)?(\d+)$/);
  return m ? m[1] : null;
}

async function race(promise, ms) {
  let timer;
  const timeout = new Promise((resolve) => { timer = setTimeout(() => resolve(null), ms); });
  try { return await Promise.race([promise, timeout]); } finally { clearTimeout(timer); }
}

async function checkOne(meta) {
  const tmdbId = tmdbOf(meta);
  if (!tmdbId) return true;
  const isTv = meta.type === 'series';
  const key = `${meta.type}|${tmdbId}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (inflight.has(key)) return inflight.get(key);
  const task = (async () => {
    let available = false;
    await Promise.all(QUICK_PROVIDERS.map(async (id) => {
      if (available) return;
      let mod;
      try { mod = manager.getProvider(id); } catch (e) { return; }
      const fn = mod && (mod.getStreams || (mod.default && mod.default.getStreams));
      if (typeof fn !== 'function') return;
      try {
        const raw = await race(Promise.resolve(fn.call(mod, tmdbId, isTv ? 'tv' : 'movie', isTv ? 1 : null, isTv ? 1 : null)), PROVIDER_TIMEOUT_MS);
        if (!Array.isArray(raw)) return;
        for (const s of raw.slice(0, 2)) {
          if (!s || !s.url) continue;
          const pr = await probeRoku(s.url, s.headers || {}, PROBE_TIMEOUT_MS);
          if (pr.ok && pr.mode === 'none' && !pr.codecRestricted) { available = true; return; }
        }
      } catch (e) { /* proveedor no disponible */ }
    }));
    cache.set(key, available, available ? 12 * 3600 * 1000 : 2 * 3600 * 1000);
    return available;
  })();
  inflight.set(key, task);
  try { return await task; } finally { inflight.delete(key); }
}

// Devuelve solo los metas con enlace Roku verificado. Si ninguno pasa, devuelve la lista original
// para no dejar el catalogo vacio.
async function filterAvailable(type, metas, opts) {
  const list = Array.isArray(metas) ? metas : [];
  const concurrency = Math.max(1, Number((opts && opts.concurrency) || 8));
  const flags = new Array(list.length).fill(false);
  let cursor = 0;
  async function worker() {
    while (cursor < list.length) {
      const i = cursor++;
      flags[i] = await checkOne(list[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, list.length || 1) }, () => worker()));
  const filtered = list.filter((_, i) => flags[i]);
  return { metas: filtered.length ? filtered : list, checked: list.length, kept: filtered.length || list.length };
}

function clearCache() { cache.clear(); }

module.exports = { checkOne, filterAvailable, clearCache, QUICK_PROVIDERS };