'use strict';

const { classify, analyzeUrl } = require('./roku-validator');
const { inferLanguage } = require('./language-filter');

const QUALITY_RX = [
  [/(2160p|4k|uhd)/i, '2160p', 4],
  [/(1440p|2k)/i, '1440p', 3],
  [/(1080p|fhd)/i, '1080p', 3],
  [/(720p|hd\b)/i, '720p', 2],
  [/(480p|sd\b)/i, '480p', 1],
  [/(360p|240p|low)/i, '360p', 0]
];

function parseQuality() {
  const parts = Array.prototype.slice.call(arguments).filter(Boolean).map(String);
  const text = parts.join(' ');
  for (const [rx, label, score] of QUALITY_RX) {
    if (rx.test(text)) return { label, score };
  }
  return { label: 'Auto', score: 0 };
}

function cleanUrl(url) {
  const s = String(url || '').trim();
  if (!/^https?:\/\//i.test(s)) return null;
  return s;
}

// Convierte un resultado crudo de proveedor ({name,title,url,quality,language,headers}) a stream Stremio.
function normalizeStream(raw, provider, context) {
  if (!raw || typeof raw !== 'object') return null;
  const url = cleanUrl(raw.url);
  if (!url) return null;
  const formatInfo = analyzeUrl(url);
  const quality = parseQuality(raw.quality, raw.title, raw.name, url);
  const language = inferLanguage(raw);
  const providerName = provider && provider.name ? provider.name : 'Proveedor';
  const proxyHeaders = raw.behaviorHints && raw.behaviorHints.proxyHeaders ? raw.behaviorHints.proxyHeaders : null;
  const proxyRequestHeaders = proxyHeaders && proxyHeaders.request && typeof proxyHeaders.request === 'object'
    ? proxyHeaders.request
    : {};
  const rawHeaders = raw.headers && typeof raw.headers === 'object' && !Array.isArray(raw.headers)
    ? raw.headers
    : {};
  const headers = { ...proxyRequestHeaders, ...rawHeaders };
  // Algunos proveedores entregan el Referer por separado. Conservarlo para el
  // reproductor Roku sin inventar cabeceras ni aceptar valores que no sean URL HTTP(S).
  if (!Object.keys(headers).some((key) => key.toLowerCase() === 'referer') && raw.referer) {
    try {
      const referer = new URL(String(raw.referer));
      if (referer.protocol === 'http:' || referer.protocol === 'https:') headers.Referer = referer.toString();
    } catch (e) { /* Referer inválido: se ignora */ }
  }
  const hasHeaders = Object.keys(headers).length > 0;

  const stream = {
    name: `JINCHO • ${providerName}`,
    title: `${providerName} · ${language.label} · ${quality.label}${raw.title && String(raw.title).trim() ? '\n' + String(raw.title).trim() : ''}`,
    url,
    behaviorHints: {}
  };
  if (raw.behaviorHints && typeof raw.behaviorHints === 'object') {
    for (const [k, v] of Object.entries(raw.behaviorHints)) {
      if (v !== undefined && v !== null) stream.behaviorHints[k] = v;
    }
  }
  if (hasHeaders) stream.behaviorHints.proxyHeaders = { request: headers };
  const needsProxy = Boolean(stream.behaviorHints.proxyHeaders && Object.keys(stream.behaviorHints.proxyHeaders.request || {}).length);
  if (needsProxy) stream.behaviorHints.notWebReady = true;
  stream.behaviorHints.bingeGroup = `jincho-${provider && provider.id ? provider.id : 'generic'}-${quality.label}`;

  const roku = classify({ ...raw, url, behaviorHints: stream.behaviorHints });

  stream._jincho = {
    provider: { id: provider && provider.id, name: providerName, category: provider && provider.category, version: provider && provider.version },
    format: formatInfo.format,
    quality: quality.label,
    qualityScore: quality.score,
    language,
    roku,
    rawTitle: raw.title || raw.name || null,
    fromTmdb: Boolean(context)
  };
  return stream;
}

module.exports = { normalizeStream, parseQuality };