'use strict';

// Validador de compatibilidad con Roku OS.
// Se basa en formato/protocolo/codecs declarados o deducibles de la URL y metadatos; nunca asume que
// "HTTP 200" o "termina en .m3u8" basten. La comprobacion HTTP en vivo es opcional (validateAvailability).
const CLASS = {
  A: 'ROKU COMPATIBLE',
  B: 'ROKU COMPATIBLE CON RESTRICCIONES',
  C: 'NO COMPATIBLE CON ROKU',
  D: 'ENLACE NO DISPONIBLE',
  E: 'FORMATO NO IDENTIFICADO'
};
const CLASS_ORDER = { A: 0, B: 1, E: 2, C: 3, D: 4 };

// Hosts de reproductores web / embeds que dependen de JavaScript del navegador (no son enlaces directos).
const EMBED_HOSTS = [
  'voe.sx', 'voe.', 'streamwish', 'swishsrv', 'filemoon', 'vidhide', 'streamtape', 'streamtape.to', 'doodstream', 'dood.',
  'uqload', 'ok.ru', 'waaw', 'netu.', 'fastream', 'streamhg', 'mixdrop', 'streamlare', 'mp4upload', 'yourupload',
  'sendvid', 'hqq.', 'player.', 'embed', 'vidsrc', '2embed', 'vimeos', 'powvideo', 'streamable', 'filelions',
  'luluvdo', 'gupload', 'dsvplay', 'abyss', 'vidlink', 'vixsrc', 'vidmoly', 'moonplayer', 'vimeo.com', 'youtube.com', 'youtu.be'
];

function safeUrl(url) {
  try { return new URL(String(url)); } catch (e) { return null; }
}

function isEmbedHost(host) {
  const h = String(host || '').toLowerCase();
  return EMBED_HOSTS.some((e) => h === e || h.includes(e));
}

// Analiza la URL y devuelve el formato real del recurso.
function analyzeUrl(url) {
  const u = safeUrl(url);
  if (!u) return { valid: false, format: 'invalid', ext: '', host: '', path: '', isHtml: false, isM3uPlaylist: false, isEmbed: false, signed: false, reason: 'URL invalida o vacia' };
  const path = u.pathname.toLowerCase();
  const q = u.search.toLowerCase();
  const host = u.hostname.toLowerCase();
  const extMatch = path.match(/\.([a-z0-9]{2,5})$/);
  const ext = extMatch ? extMatch[1] : '';
  const signed = /[?&](sig|signature|token|expires|exp|hash|md5|e|t)=/i.test(u.search);
  let format = 'unknown';
  if (/\.m3u8($|\/)/.test(path) || /\.m3u8/.test(q) || /(^|[?&])(format|type)=(hls|m3u8)/.test(q) || /\/hls\//.test(path)) format = 'hls';
  else if (/\.m3u($|\/)/.test(path) || /\.m3u/.test(q)) format = 'm3u-playlist';
  else if (/\.mpd($|\/)/.test(path) || /\.mpd/.test(q)) format = 'dash';
  else if (/\.mp4($|\/)/.test(path)) format = 'mp4';
  else if (/\.mkv($|\/)/.test(path)) format = 'mkv';
  else if (/\.(ts|mp2t)($|\/)/.test(path)) format = 'mpegts';
  else if (/\.(m4v|mov)($|\/)/.test(path)) format = 'm4v';
  else if (/\.(webm|avi|flv|wmv|3gp)($|\/)/.test(path)) format = ext;
  else if (/\.(html?|php|aspx?)$/.test(path) || path === '/' || path === '') format = 'html';
  const isEmbed = (format === 'html' || format === 'unknown') && isEmbedHost(host);
  const isHtml = format === 'html' || isEmbed;
  const isM3uPlaylist = format === 'm3u-playlist';
  return { valid: true, format, ext, host, path, isHtml, isM3uPlaylist, isEmbed, signed, query: u.search };
}

function detectCodecs(text) {
  const t = String(text || '').toLowerCase();
  const video = [];
  if (/\b(hevc|h\.?265|x265)\b/.test(t)) video.push('HEVC/H.265');
  if (/\bav1\b/.test(t)) video.push('AV1');
  if (/\b(h\.?264|avc|x264)\b/.test(t)) video.push('H.264/AVC');
  const audio = [];
  if (/\b(eac3|e-ac-3|ddp|dolby digital plus)\b/.test(t)) audio.push('EAC3');
  if (/\bac3\b/.test(t)) audio.push('AC3');
  if (/\b(aac)\b/.test(t)) audio.push('AAC');
  const subs = [];
  if (/\bsrt\b/.test(t)) subs.push('SRT');
  if (/\b(vtt|webvtt)\b/.test(t)) subs.push('WebVTT');
  if (/\bttml\b/.test(t)) subs.push('TTML');
  return { video, audio, subs };
}

function classify(stream) {
  const s = stream || {};
  const url = typeof s === 'string' ? s : s.url;
  const text = [s.title, s.name, s.description, s.quality, url].filter(Boolean).join(' ');
  const info = analyzeUrl(url);
  const reasons = [];
  const codecs = detectCodecs(text);
  const headers = collectHeaders(s);
  const headersRequired = Object.keys(headers).length > 0;
  if (!info.valid) return finish('D', ['URL invalida o vacia'], info.format, codecs, headers, reasons);
  if (info.isEmbed) {
    reasons.push(`Host de reproductor web (${info.host}); depende de JavaScript del navegador`);
    return finish('C', reasons, 'embed', codecs, headers, reasons);
  }
  if (info.isM3uPlaylist) {
    reasons.push('Archivo .m3u: lista de canales/playlist, no es un stream HLS (.m3u8)');
    return finish('C', reasons, info.format, codecs, headers, reasons);
  }
  if (info.isHtml) {
    reasons.push('La URL apunta a una pagina HTML, no a un video directo');
    return finish('C', reasons, 'html', codecs, headers, reasons);
  }
  let klass = null;
  if (info.format === 'hls') {
    klass = 'A';
    reasons.push('HLS (.m3u8) soportado por Roku OS');
    reasons.push('Verificar codecs del manifiesto (H.264/AAC recomendado; HEVC segun modelo)');
  } else if (info.format === 'mp4') {
    klass = 'A';
    reasons.push('MP4 progresivo soportado por Roku OS (H.264/AAC recomendado)');
  } else if (info.format === 'dash') {
    klass = 'B';
    reasons.push('DASH (.mpd): soportado solo en dispositivos/aplicaciones compatibles');
  } else if (info.format === 'mkv') {
    klass = 'B';
    reasons.push('MKV: soporte de contenedor limitado; requiere reproductor/implementacion compatible');
  } else if (info.format === 'mpegts' || info.format === 'm4v') {
    klass = 'B';
    reasons.push(`${info.format.toUpperCase()}: soporte restringido en Roku OS`);
  } else if (info.format === 'webm' || info.format === 'avi' || info.format === 'flv' || info.format === 'wmv' || info.format === '3gp') {
    klass = 'C';
    reasons.push(`${info.format.toUpperCase()}: formato no reproducido de forma nativa por Roku OS`);
  } else {
    reasons.push('Extension/protocolo de video no identificado en la URL');
    return finish('E', reasons, 'unknown', codecs, headers, reasons);
  }
  if (codecs.video.some((v) => v === 'HEVC/H.265' || v === 'AV1')) {
    if (klass === 'A') klass = 'B';
    reasons.push(`Codec ${codecs.video.join('/')} solo admitido en modelos/dispositivos compatibles`);
  }
  if (headersRequired) {
    if (klass === 'A') klass = 'B';
    reasons.push('Requiere cabeceras HTTP documentadas (Referer/User-Agent/Cookie) que el reproductor debe enviar');
  }
  return finish(klass, reasons, info.format, codecs, headers, reasons);
}

function collectHeaders(stream) {
  const out = {};
  const s = stream || {};
  const src = (s.behaviorHints && s.behaviorHints.proxyHeaders && s.behaviorHints.proxyHeaders.request) || s.headers || s.proxyHeaders || null;
  if (src && typeof src === 'object') {
    for (const [k, v] of Object.entries(src)) {
      const lk = k.toLowerCase();
      if (lk === 'referer' || lk === 'user-agent' || lk === 'cookie' || lk === 'origin') out[k] = v;
    }
  }
  return out;
}

function finish(klass, reasons, format, codecs, headers, outReasons) {
  return {
    class: klass,
    label: CLASS[klass],
    order: CLASS_ORDER[klass],
    format,
    codecs,
    headers,
    headersRequired: Object.keys(headers).length > 0,
    reasons: outReasons
  };
}

// Comprobacion HTTP opcional. No se usa por defecto para no ralentizar cada busqueda.
async function validateAvailability(url, opts) {
  const o = opts || {};
  const timeoutMs = o.timeoutMs || 8000;
  const headers = o.headers || {};
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    let res;
    try {
      res = await fetch(url, { method: 'HEAD', headers, redirect: 'follow', signal: ctrl.signal });
    } catch (e) {
      res = await fetch(url, { method: 'GET', headers: { ...headers, Range: 'bytes=0-1023' }, redirect: 'follow', signal: ctrl.signal });
    }
    const status = res.status;
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const finalUrl = res.url || url;
    const ok = status >= 200 && status < 400;
    let klass = null;
    if (!ok) klass = 'D';
    else if (contentType.includes('text/html')) klass = 'C';
    return {
      ok,
      status,
      contentType,
      finalUrl,
      class: klass,
      classLabel: klass ? CLASS[klass] : null,
      expired: /expires|exp=/i.test(url) ? new Date() : null
    };
  } catch (err) {
    return { ok: false, status: 0, contentType: '', finalUrl: url, class: 'D', classLabel: CLASS.D, error: String(err && err.message ? err.message : err) };
  } finally {
    clearTimeout(timer);
  }
}


// Prueba real del enlace: primero SIN cabeceras (Roku reproduce directo) y luego CON las cabeceras
// del proveedor. Verifica estado HTTP, Content-Type y que el cuerpo sea HLS (#EXTM3U) o video.
async function fetchSnippet(url, headers, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: Object.assign({ Range: 'bytes=0-1023', Accept: '*/*', 'User-Agent': 'Roku/DVP-12.5 (12.5.0.4178-46)' }, headers || {}),
      redirect: 'follow',
      signal: ctrl.signal
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    let body = '';
    try { body = await res.text(); } catch (e) { /* cuerpo opcional */ }
    const head = String(body || '').slice(0, 240);
    let kind = 'other';
    if (/mpegurl|m3u8/.test(contentType) || head.replace(/^\uFEFF/, '').trimStart().startsWith('#EXTM3U')) kind = 'hls';
    else if (/dash\+xml/.test(contentType)) kind = 'dash';
    else if (/^video\//.test(contentType)) kind = /mp4/.test(contentType) ? 'mp4' : 'video';
    else if (/text\/html/.test(contentType) || /^\s*<(!doctype|html)/i.test(head)) kind = 'html';
    else if (/octet-stream|binary/.test(contentType)) kind = /\.mp4(\?|$)/i.test(url) ? 'mp4' : (/\.m3u8/i.test(url) ? 'hls' : 'binary');
    return { ok: res.status >= 200 && res.status < 400, status: res.status, contentType, kind, finalUrl: res.url || url };
  } catch (err) {
    return { ok: false, status: 0, contentType: '', kind: 'error', error: err && err.name ? err.name : String(err && err.message ? err.message : err) };
  } finally {
    clearTimeout(timer);
  }
}

const MEDIA_KINDS = ['hls', 'mp4', 'video', 'binary', 'dash'];

async function probeRoku(url, headers, timeoutMs) {
  const opts = timeoutMs || 4500;
  const h = headers || {};
  const hasHeaders = Object.keys(h).length > 0;
  let first = await fetchSnippet(url, {}, opts);
  if (first.ok && MEDIA_KINDS.includes(first.kind)) return Object.assign({ ok: true, mode: 'none' }, first);
  if (hasHeaders) {
    const second = await fetchSnippet(url, h, opts);
    if (second.ok && MEDIA_KINDS.includes(second.kind)) return Object.assign({ ok: true, mode: 'headers' }, second);
    if (!first.ok || first.kind === 'html' || first.kind === 'other') first = second;
  }
  return Object.assign({ ok: false, mode: hasHeaders ? 'headers' : 'none' }, first);
}

// Aplica el resultado de probeRoku al stream: reclasifica (A/B/D), ajusta formato y limpia cabeceras si no hacen falta.
function applyProbe(stream, probe) {
  const j = stream && stream._jincho;
  if (!j || !j.roku) return stream;
  const rk = j.roku;
  rk.probe = { status: probe.status, contentType: probe.contentType, kind: probe.kind, headersMode: probe.mode, checked: true, error: probe.error || null };
  if (!probe.ok) {
    rk.class = 'D'; rk.label = CLASS.D; rk.order = 4; rk.headersRequired = false;
    rk.reasons = [`Verificacion real fallida: HTTP ${probe.status || 'sin respuesta'} ${probe.contentType || ''}${probe.error ? ' (' + probe.error + ')' : ''}`];
    return stream;
  }
  let fmt = rk.format;
  if (probe.kind === 'hls') fmt = 'hls'; else if (probe.kind === 'mp4') fmt = 'mp4'; else if (probe.kind === 'dash') fmt = 'dash';
  j.format = fmt; rk.format = fmt;
  if (probe.mode === 'none') {
    rk.class = 'A'; rk.label = CLASS.A; rk.order = 0; rk.headersRequired = false;
    rk.reasons = [`Verificado por HTTP sin cabeceras: ${fmt === 'hls' ? 'HLS (#EXTM3U)' : fmt.toUpperCase()} reproducido por Roku OS directo`];
    if (stream.behaviorHints) { delete stream.behaviorHints.proxyHeaders; delete stream.behaviorHints.notWebReady; }
    rk.headers = {};
  } else {
    if (fmt === 'dash' || fmt === 'mkv' || fmt === 'mpegts' || fmt === 'm4v') { rk.class = 'B'; rk.label = CLASS.B; rk.order = 1; }
    else { rk.class = 'B'; rk.label = CLASS.B; rk.order = 1; }
    rk.headersRequired = true;
    rk.reasons = [`Verificado con cabeceras (${Object.keys(rk.headers || {}).join(', ')}): ${fmt === 'hls' ? 'HLS (#EXTM3U)' : fmt.toUpperCase()}${rk.headers && Object.keys(rk.headers).length ? '; requiere proxyHeaders en el reproductor' : ''}`];
  }
  return stream;
}

module.exports = { classify, analyzeUrl, detectCodecs, validateAvailability, probeRoku, applyProbe, fetchSnippet, CLASS, CLASS_ORDER, EMBED_HOSTS };