'use strict';

// Filtro estricto de catalogos y streams para Tavo TV/Nuvio en Roku OS.
// Fail-closed: un titulo solo se conserva si se verifica una cadena directa HLS/MP4
// sin cabeceras HTTP privadas y con codecs que podemos identificar como compatibles.
const manager = require('./provider-manager');
const { probeRoku } = require('./roku-validator');
const { TtlCache } = require('./cache');

const cache = new TtlCache({ ttlMs: 45 * 60 * 1000, maxEntries: 5000 });
const inflight = new Map();
const PROVIDER_TIMEOUT_MS = Number(process.env.ROKU_FILTER_PROVIDER_TIMEOUT_MS || 3500);
const PROBE_TIMEOUT_MS = Number(process.env.ROKU_FILTER_PROBE_MS || 2500);
const TITLE_CONCURRENCY = Math.max(1, Number(process.env.ROKU_FILTER_TITLE_CONCURRENCY || 4));
const PROBE_CONCURRENCY = Math.max(1, Number(process.env.ROKU_FILTER_PROBE_CONCURRENCY || 5));

function tmdbOf(meta) {
  const m = String(meta && meta.id || '').match(/^(?:tmdb:)?(\d+)$/);
  return m ? m[1] : null;
}

function hasKnownMp4Codecs(stream) {
  const codecs = stream && stream._jincho && stream._jincho.roku && stream._jincho.roku.codecs;
  const video = codecs && Array.isArray(codecs.video) ? codecs.video : [];
  const audio = codecs && Array.isArray(codecs.audio) ? codecs.audio : [];
  return video.some((v) => /H\.264\/AVC/i.test(v)) && audio.some((v) => /AAC/i.test(v));
}

function strictProbePasses(stream, probe) {
  if (!probe || !probe.ok || probe.mode !== 'none' || probe.codecRestricted) return false;
  const kind = String(probe.kind || '').toLowerCase();
  if (kind === 'hls') {
    // Solo HLS con CODECS explícitos AVC + AAC. Si el proveedor no publica codecs,
    // no afirmamos compatibilidad que no hemos podido verificar.
    const codecs = String(probe.codec || '');
    return /(?:^|[,\s])avc1(?:\.|[,\s]|$)/i.test(codecs) &&
      /(?:^|[,\s])mp4a(?:\.|[,\s]|$)/i.test(codecs);
  }
  if (kind === 'mp4') return hasKnownMp4Codecs(stream);
  // DASH, MKV, MPEG-TS y formatos desconocidos quedan fuera del perfil estricto
  // hasta que podamos inspeccionar sus codecs y confirmar el soporte del reproductor.
  return false;
}

async function filterRokuStreams(streams, opts) {
  const list = Array.isArray(streams) ? streams : [];
  const options = opts || {};
  const concurrency = Math.max(1, Number(options.concurrency || PROBE_CONCURRENCY));
  const firstOnly = options.firstOnly === true;
  const maxChecks = Math.max(1, Number(options.maxChecks || 40));
  const kept = [];
  let cursor = 0;
  let found = false;

  async function worker() {
    while ((!firstOnly || !found) && cursor < list.length && cursor < maxChecks) {
      const stream = list[cursor++];
      if (!stream || !stream.url) continue;
      const format = stream._jincho && stream._jincho.roku && stream._jincho.roku.format;
      if (format && !['hls', 'mp4'].includes(format)) continue;
      const probe = await probeRoku(stream.url, {}, Number((opts && opts.timeoutMs) || PROBE_TIMEOUT_MS));
      if (strictProbePasses(stream, probe)) {
        kept.push(stream);
        found = true;
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, list.length || 1) }, () => worker()));
  return kept;
}

async function checkOne(meta, opts) {
  const tmdbId = tmdbOf(meta);
  // No se puede validar un ID desconocido: ocultar en vez de mostrar sin comprobar.
  if (!tmdbId) return false;

  const enabled = opts && Array.isArray(opts.enabled) ? opts.enabled.slice().sort() : null;
  const providerKey = enabled ? enabled.join(',') : 'registry-enabled';
  const isTv = meta.type === 'series' || meta.type === 'tv';
  const key = `${meta.type}|${tmdbId}|${providerKey}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (inflight.has(key)) return inflight.get(key);

  const task = (async () => {
    try {
      // En series se prueban hasta los tres primeros episodios de la primera
      // temporada para no ocultar una serie solo porque el episodio 1 no esté publicado.
      const episodes = isTv ? [1, 2, 3] : [null];
      let available = false;
      for (const episode of episodes) {
        const result = await manager.search({
          tmdbId,
          type: isTv ? 'tv' : 'movie',
          season: isTv ? 1 : null,
          episode,
          enabled: enabled || undefined,
          allowOther: true,
          timeoutMs: PROVIDER_TIMEOUT_MS,
          concurrency: 16,
          useCache: true,
          verify: false,
          rokuOnly: false
        });
        const compatible = await filterRokuStreams(result.streams, {
          concurrency: PROBE_CONCURRENCY,
          timeoutMs: PROBE_TIMEOUT_MS,
          firstOnly: true
        });
        if (compatible.length) { available = true; break; }
      }
      cache.set(key, available, available ? 45 * 60 * 1000 : 10 * 60 * 1000);
      return available;
    } catch (e) {
      // Error de proveedor, timeout o fallo de red: fail-closed.
      cache.set(key, false, 2 * 60 * 1000);
      return false;
    }
  })();

  inflight.set(key, task);
  try { return await task; } finally { inflight.delete(key); }
}

async function filterAvailable(type, metas, opts) {
  const list = Array.isArray(metas) ? metas : [];
  const options = opts || {};
  const concurrency = Math.max(1, Number(options.concurrency || TITLE_CONCURRENCY));
  const flags = new Array(list.length).fill(false);
  let cursor = 0;

  async function worker() {
    while (cursor < list.length) {
      const i = cursor++;
      flags[i] = await checkOne({ ...list[i], type }, options);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, list.length || 1) }, () => worker()));
  const filtered = list.filter((_, i) => flags[i]);
  return {
    metas: filtered,
    checked: list.length,
    kept: filtered.length,
    hidden: list.length - filtered.length,
    policy: 'strict-roku-direct-hls-avc-aac-or-mp4-known-avc-aac'
  };
}

function clearCache() { cache.clear(); }

module.exports = {
  checkOne,
  filterAvailable,
  filterRokuStreams,
  strictProbePasses,
  clearCache
};
