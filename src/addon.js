'use strict';

const pkg = require('../package.json');
const path = require('path');
const manager = require('../core/provider-manager');
const { resolveTmdb } = require('../core/tmdb');
const { validateAvailability, CLASS } = require('../core/roku-validator');
const catalog = require('../core/catalog');
const availability = require('../core/availability');

const ADDON_ID = 'com.jincho.goldenmultisource';
const CATEGORY_LABELS = {
  'movies-series': 'A. PELÍCULAS Y SERIES',
  anime: 'B. ANIME',
  donghua: 'C. DONGHUA'
};
const ROOT = path.join(__dirname, '..');

function normalizeConfig(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const out = { v: 1 };
  if (Array.isArray(c.p)) out.p = c.p.map(String);
  if (typeof c.other === 'boolean') out.other = c.other;
  if (typeof c.validate === 'boolean') out.validate = c.validate;
  if (typeof c.roku === 'boolean') out.roku = c.roku;
  if (typeof c.prefer === 'string') out.prefer = c.prefer;
  return out;
}

function encodeConfig(cfg) {
  return Buffer.from(JSON.stringify(normalizeConfig(cfg)), 'utf8').toString('base64url');
}

function decodeConfig(value) {
  try {
    const raw = Buffer.from(String(value), 'base64url').toString('utf8');
    return normalizeConfig(JSON.parse(raw));
  } catch (e) {
    return normalizeConfig({});
  }
}

function enabledFromConfig(cfg) {
  if (!cfg || cfg.p === undefined) return null;
  return cfg.p;
}

function absolute(baseUrl, rel) {
  const clean = String(rel || '').replace(/^\/+/, '');
  const base = String(baseUrl || '').replace(/\/+$/, '');
  return base ? `${base}/${clean}` : `/${clean}`;
}

function buildManifest(baseUrl, cfg) {
  const base = String(baseUrl || '').replace(/\/+$/, '');
  const providers = manager.listProviders();
  const config = normalizeConfig(cfg);
  const enabledSet = config.p !== undefined ? new Set(config.p) : null;
  const categories = manager.CATEGORIES.map((cat) => ({
    id: cat,
    name: CATEGORY_LABELS[cat] || cat,
    providers: providers.filter((p) => p.category === cat).map((p) => p.id)
  }));
  const manifest = {
    id: ADDON_ID,
    version: pkg.version,
    name: 'JINCHO GOLDEN MULTISOURCE',
    description: 'Multiscraper latino para Stremio y Nuvio (addon): 32 proveedores de películas, series, anime y donghua ejecutados en el servidor del addon, con prioridad de idioma (latino > castellano > subtitulado) y clasificación de compatibilidad Roku OS. Configurable: elige proveedores en /configure.',
    logo: absolute(base, 'assets/logos/jincho.svg'),
    background: absolute(base, 'assets/logos/jincho-bg.svg'),
    types: ['movie', 'series'],
    resources: ['catalog', 'meta', 'stream'],
    catalogs: catalog.catalogDefinitions(),
    behaviorHints: {
      configurable: true,
      configurationRequired: false
    },
    config: [
      { key: 'p', type: 'text', title: 'Proveedores activos (lista separada por comas; vacío = todos)', required: false },
      { key: 'other', type: 'boolean', title: 'Incluir otros idiomas', required: false },
      { key: 'validate', type: 'boolean', title: 'Validar enlaces por HTTP antes de devolverlos', required: false }
    ],
    // Metadatos del proyecto (campos adicionales tolerados por Stremio/Nuvio)
    author: 'JINCHO',
    addonType: 'stremio-addon',
    categories,
    providers: providers.map((p) => ({
      id: p.id,
      name: p.name,
      category: p.category,
      categoryLabel: CATEGORY_LABELS[p.category] || p.category,
      version: p.version,
      description: p.description,
      author: p.author,
      file: p.file,
      path: absolute(base, p.file),
      logo: absolute(base, p.logo),
      languages: p.languages,
      formats: p.formats,
      supportedTypes: p.supportedTypes,
      enabled: enabledSet ? enabledSet.has(p.id) : Boolean(p.enabled)
    })),
    languages: ['es-419', 'es-539', 'es'],
    compatibility: {
      clients: ['Stremio (protocolo addon)', 'Nuvio (seccion Addons)'],
      roku: {
        preferredFormats: ['m3u8 (HLS)', 'mp4'],
        restrictedFormats: ['mpd (DASH)', 'mkv'],
        classes: CLASS
      }
    }
  };
  return manifest;
}

function parseStreamId(id, type) {
  const raw = String(id || '');
  const typeNorm = type === 'series' || type === 'tv' ? 'tv' : 'movie';
  const tm = raw.match(/^tmdb:(\d+)(?::(\d+))?(?::(\d+))?$/);
  if (tm) {
    return { baseId: 'tmdb:' + tm[1], season: tm[2] != null ? Number(tm[2]) : null, episode: tm[3] != null ? Number(tm[3]) : null, type: typeNorm };
  }
  const im = raw.match(/^(tt\d+)(?::(\d+))?(?::(\d+))?$/);
  if (im) {
    return { baseId: im[1], season: im[2] != null ? Number(im[2]) : null, episode: im[3] != null ? Number(im[3]) : null, type: typeNorm };
  }
  const parts = raw.split(':');
  return {
    baseId: parts[0] || '',
    season: parts.length > 1 && parts[1] !== '' ? Number(parts[1]) : null,
    episode: parts.length > 2 && parts[2] !== '' ? Number(parts[2]) : null,
    type: typeNorm
  };
}

async function handleStream(params) {
  const p = params || {};
  const cfg = normalizeConfig(p.config);
  const parsed = parseStreamId(p.id, p.type);
  if (!parsed.baseId) return { streams: [], report: { error: 'id vacio' } };
  let resolved = null;
  try {
    resolved = await resolveTmdb(parsed.baseId, parsed.type);
  } catch (err) {
    return { streams: [], report: { resolved: false, error: String(err && err.message ? err.message : err) } };
  }
  if (!resolved) return { streams: [], report: { resolved: false } };
  const result = await manager.search({
    // Scrapers with several extraction hops (Cuevana/Gnula/Areshd) need a
    // bounded window above the old 6.5s ceiling; providers still run in parallel.
    timeoutMs: Number(process.env.STREAM_PROVIDER_TIMEOUT_MS || 12000),
    tmdbId: resolved.tmdbId,
    type: parsed.type,
    season: parsed.season,
    episode: parsed.episode,
    enabled: enabledFromConfig(cfg),
    allowOther: cfg.other === true,
    preferCode: cfg.prefer || null,
    // La validación estricta se realiza abajo, sin confiar en la clasificación heurística.
    verify: false,
    rokuOnly: false
  });
  if (cfg.validate === true && result.streams.length) {
    const limit = Math.min(result.streams.length, 24);
    const checks = await Promise.all(result.streams.slice(0, limit).map((s) => validateAvailability(s.url, {
      timeoutMs: 6000,
      headers: s._jincho && s._jincho.roku ? s._jincho.roku.headers : undefined
    }).then((probe) => ({ s, probe }))));
    for (const { s, probe } of checks) {
      if (s._jincho && s._jincho.roku) {
        s._jincho.roku.probe = probe;
        if (!probe.ok) {
          s._jincho.roku.class = 'D';
          s._jincho.roku.label = CLASS.D;
          s._jincho.roku.order = 4;
          s._jincho.roku.reasons = s._jincho.roku.reasons.concat(`HTTP ${probe.status || 'sin respuesta'}`);
        } else if (probe.class === 'C' && s._jincho.roku.class === 'A') {
          s._jincho.roku.class = 'C';
          s._jincho.roku.label = CLASS.C;
          s._jincho.roku.order = 3;
          s._jincho.roku.reasons = s._jincho.roku.reasons.concat('Content-Type text/html (pagina, no video)');
        }
      }
    }
    result.streams.sort(manager.compareStreams);
  }

  // Entregar únicamente enlaces directos comprobados sin cabeceras privadas y con
  // codecs identificables como compatibles. Nunca devolver streams B/C/D por respaldo.
  const beforeRokuFilter = result.streams.length;
  const rokuDiagnostics = [];
  result.streams = await availability.filterRokuStreams(result.streams, {
    concurrency: Number(process.env.ROKU_STREAM_PROBE_CONCURRENCY || 5),
    timeoutMs: Number(process.env.ROKU_STREAM_PROBE_MS || 3500),
    diagnostics: rokuDiagnostics,
    maxChecks: 40
  });
  const rejectionReasons = {};
  for (const item of rokuDiagnostics) {
    if (item.accepted) continue;
    rejectionReasons[item.reason] = (rejectionReasons[item.reason] || 0) + 1;
  }
  result.report = {
    ...result.report,
    resolved,
    strictRoku: true,
    rokuFiltered: beforeRokuFilter - result.streams.length,
    rokuDiagnostics: {
      checked: rokuDiagnostics.length,
      accepted: rokuDiagnostics.filter((item) => item.accepted).length,
      rejected: rokuDiagnostics.filter((item) => !item.accepted).length,
      rejectionReasons,
      items: rokuDiagnostics
    },
    config: { providers: cfg.p ? cfg.p.length : 'default', allowOther: cfg.other === true, validate: cfg.validate === true }
  };
  return result;
}

// Objeto stream listo para Stremio: sin campos internos.
function publicStream(stream) {
  const out = { name: stream.name, title: stream.title, url: stream.url };
  if (stream.behaviorHints && Object.keys(stream.behaviorHints).length) out.behaviorHints = stream.behaviorHints;
  if (stream.description) out.description = stream.description;
  return out;
}

module.exports = {
  ADDON_ID,
  CATEGORY_LABELS,
  buildManifest,
  encodeConfig,
  decodeConfig,
  normalizeConfig,
  handleStream,
  publicStream,
  parseStreamId
};