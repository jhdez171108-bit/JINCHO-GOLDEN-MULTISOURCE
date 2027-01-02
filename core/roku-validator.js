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
const RESTRICTED_CODECS = /hev1|hvc1|hevc|h\.?265|av01|vp09/i;

function attrMap(line) {
  const out = {};
  const re = /([A-Z0-9-]+)=("[^"]*"|[^,]*)/g;
  let m;
  while ((m = re.exec(line))) out[m[1]] = String(m[2] || '').replace(/^"|"$/g, '');
  return out;
}

async function fetchText(url, headers, timeoutMs, range) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const hdrs = Object.assign(
      { Accept: '*/*', 'User-Agent': 'Roku/DVP-12.5 (12.5.0.4178-46)' },
      range ? { Range: range } : {},
      headers || {}
    );
    const res = await fetch(url, { method: 'GET', headers: hdrs, redirect: 'follow', signal: ctrl.signal });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    // Nunca descargar un MP4 completo para validar disponibilidad. Leer como máximo 64 KiB
    // del manifiesto/archivo y cancelar el resto del cuerpo.
    const chunks = [];
    let total = 0;
    const maxBytes = range ? 4096 : 65536;
    try {
      if (res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader();
        while (total < maxBytes) {
          const part = await reader.read();
          if (part.done) break;
          const value = part.value;
          const take = value.byteLength > maxBytes - total ? value.subarray(0, maxBytes - total) : value;
          chunks.push(take);
          total += take.byteLength;
          if (take.byteLength < value.byteLength || total >= maxBytes) {
            try { await reader.cancel(); } catch (e) { /* ya cerrado */ }
            break;
          }
        }
      } else {
        const buffer = await res.arrayBuffer();
        chunks.push(new Uint8Array(buffer.slice(0, maxBytes)));
        total = Math.min(buffer.byteLength, maxBytes);
      }
    } catch (e) { /* un cuerpo parcial puede bastar para clasificar */ }
    const joined = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) { joined.set(chunk, offset); offset += chunk.byteLength; }
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(joined);
    const text = range ? decoded.slice(0, 400) : decoded;
    return { ok: res.status >= 200 && res.status < 400, status: res.status, contentType, text: String(text || ''), finalUrl: res.url || url };
  } catch (err) {
    return { ok: false, status: 0, contentType: '', text: '', error: err && err.name ? err.name : String(err && err.message ? err.message : err) };
  } finally {
    clearTimeout(timer);
  }
}

// Comprueba la cadena real que reproduce el reproductor: master -> variante -> audio -> primer segmento.
// Devuelve ok, tipo, codec (restricted si HEVC/AV1) y motivo.
async function runChain(url, headers, timeoutMs) {
  const first = await fetchText(url, headers, timeoutMs, '');
  if (!first.ok) return { ok: false, status: first.status, contentType: first.contentType, kind: 'other', error: first.error };
  const isHls = /mpegurl|m3u8/.test(first.contentType) || first.text.replace(/^\uFEFF/, '').trimStart().startsWith('#EXTM3U');
  if (isHls) {
    const playlist = first.text;
    const lines = playlist.split(/\r?\n/).map((l) => l.trim());
    let mediaUrl = url;
    let mediaText = playlist;
    let codecLine = '';
    const variantIdx = lines.findIndex((l) => l.startsWith('#EXT-X-STREAM-INF'));
    if (variantIdx >= 0) {
      // elegir la primera variante (o una H.264 si aparece)
      let pick = null;
      for (let i = 0; i < lines.length; i++) {
        if (!lines[i].startsWith('#EXT-X-STREAM-INF')) continue;
        const uri = (lines.slice(i + 1).find((x) => x && !x.startsWith('#')) || '').trim();
        if (!uri) continue;
        const attrs = attrMap(lines[i]);
        if (!pick) pick = { uri, attrs };
        if (attrs.CODECS && /avc1/i.test(attrs.CODECS)) { pick = { uri, attrs }; break; }
      }
      if (!pick) return { ok: false, status: first.status, contentType: first.contentType, kind: 'hls', error: 'sin variante' };
      codecLine = pick.attrs.CODECS || '';
      try { mediaUrl = new URL(pick.uri, url).toString(); } catch (e) { return { ok: false, status: 0, kind: 'hls', error: 'uri invalida' }; }
      const variant = await fetchText(mediaUrl, headers, timeoutMs, '');
      if (!variant.ok || !variant.text.includes('#EXTM3U')) return { ok: false, status: variant.status, contentType: variant.contentType, kind: 'hls', error: 'variante fallo' };
      mediaText = variant.text;
    }
    // pista de audio separada (si existe)
    const audioLine = lines.find((l) => l.startsWith('#EXT-X-MEDIA') && /TYPE=AUDIO/i.test(l) && /URI=/.test(l));
    if (audioLine) {
      const auri = attrMap(audioLine).URI;
      if (auri) {
        try {
          const ares = await fetchText(new URL(auri, url).toString(), headers, timeoutMs, '');
          if (!ares.ok || !ares.text.includes('#EXTM3U')) return { ok: false, status: ares.status, kind: 'hls', error: 'audio fallo' };
        } catch (e) { return { ok: false, status: 0, kind: 'hls', error: 'audio uri' }; }
      }
    }
    // primer segmento (o init-map)
    const mlines = mediaText.split(/\r?\n/).map((l) => l.trim());
    const seg = mlines.find((l) => l && !l.startsWith('#'));
    const mapLine = mlines.find((l) => l.startsWith('#EXT-X-MAP'));
    if (!seg && !mapLine) return { ok: false, status: 200, kind: 'hls', error: 'sin segmentos' };
    const target = mapLine ? attrMap(mapLine).URI : seg;
    try {
      const segUrl = new URL(target, mediaUrl).toString();
      const sr = await fetchText(segUrl, headers, timeoutMs, 'bytes=0-1023');
      if (!sr.ok) return { ok: false, status: sr.status, contentType: sr.contentType, kind: 'hls', error: 'segmento fallo' };
    } catch (e) { return { ok: false, status: 0, kind: 'hls', error: 'segmento uri' }; }
    const restricted = RESTRICTED_CODECS.test(codecLine);
    return { ok: true, status: first.status, contentType: first.contentType, kind: 'hls', codec: codecLine || null, codecRestricted: restricted, audioOnly: false };
  }
  if (/dash\+xml/.test(first.contentType)) return { ok: true, status: first.status, contentType: first.contentType, kind: 'dash', codecRestricted: false };
  if (/^video\//.test(first.contentType) || /octet-stream|binary/.test(first.contentType)) {
    // mp4: comprobar tambien una peticion parcial pequena
    const r = await fetchText(url, headers, timeoutMs, 'bytes=0-1023');
    if (!r.ok) return { ok: false, status: r.status, contentType: r.contentType, kind: 'mp4' };
    return { ok: true, status: r.status, contentType: r.contentType, kind: /mp4/.test(r.contentType) ? 'mp4' : 'video', codecRestricted: false };
  }
  if (/text\/html/.test(first.contentType) || /^\s*<(!doctype|html)/i.test(first.text)) return { ok: false, status: first.status, contentType: first.contentType, kind: 'html' };
  return { ok: false, status: first.status, contentType: first.contentType, kind: 'other' };
}

// Verificacion Roku real y profunda: sin cabeceras (clase A) y, si falla, con las del proveedor (clase B).
function isTransientProbeFailure(result) {
  if (!result || result.ok) return false;
  const status = Number(result.status || 0);
  return status === 0 || status === 408 || status === 425 || status === 429 || status >= 500 ||
    /AbortError|TimeoutError|timeout|timed out|network/i.test(String(result.error || ''));
}

// Verificación escalonada: primero sin cabeceras, después con las originales
// del proveedor y un único reintento ante fallos transitorios. No inventa headers.
async function probeRoku(url, headers, timeoutMs) {
  const opts = Math.max(1500, Number(timeoutMs) || 4000);
  const h = headers || {};
  const hasHeaders = Object.keys(h).length > 0;
  const attempts = [];
  const noH = await runChain(url, {}, opts);
  attempts.push({ mode: 'none', ok: Boolean(noH.ok), status: noH.status || 0, error: noH.error || null });
  if (noH.ok) return Object.assign({ mode: 'none', attempts }, noH);
  if (hasHeaders) {
    const withH = await runChain(url, h, opts);
    attempts.push({ mode: 'headers', ok: Boolean(withH.ok), status: withH.status || 0, error: withH.error || null });
    if (withH.ok) return Object.assign({ mode: 'headers', attempts }, withH);
    if (isTransientProbeFailure(withH)) {
      const retryTimeout = Math.min(5000, Math.max(opts, Math.round(opts * 1.5)));
      const retry = await runChain(url, h, retryTimeout);
      attempts.push({ mode: 'headers-retry', timeoutMs: retryTimeout, ok: Boolean(retry.ok), status: retry.status || 0, error: retry.error || null });
      return Object.assign({ mode: 'headers', attempts }, retry);
    }
    return Object.assign({ mode: 'headers', attempts }, withH);
  }
  if (isTransientProbeFailure(noH)) {
    const retryTimeout = Math.min(5000, Math.max(opts, Math.round(opts * 1.5)));
    const retry = await runChain(url, {}, retryTimeout);
    attempts.push({ mode: 'none-retry', timeoutMs: retryTimeout, ok: Boolean(retry.ok), status: retry.status || 0, error: retry.error || null });
    return Object.assign({ mode: 'none', attempts }, retry);
  }
  return Object.assign({ mode: 'none', attempts }, noH);
}

// Aplica el resultado del probe al stream: A = cadena completa sin cabeceras y codec compatible (H.264/AAC);
// B = con cabeceras o codec restringido (HEVC/AV1) o contenedor limitado; D = fallo la cadena.
function applyProbe(stream, probe) {
  const j = stream && stream._jincho;
  if (!j || !j.roku) return stream;
  const rk = j.roku;
  rk.probe = { status: probe.status, contentType: probe.contentType, kind: probe.kind, headersMode: probe.mode, codec: probe.codec || null, codecRestricted: Boolean(probe.codecRestricted), checked: true, error: probe.error || null };
  if (!probe.ok) {
    rk.class = 'D'; rk.label = CLASS.D; rk.order = 4; rk.headersRequired = false;
    rk.reasons = ['Verificacion real fallida: ' + (probe.error || ('HTTP ' + (probe.status || 'sin respuesta'))) + (probe.status ? ' (HTTP ' + probe.status + ')' : '')];
    return stream;
  }
  let fmt = rk.format;
  if (probe.kind === 'hls') fmt = 'hls'; else if (probe.kind === 'mp4') fmt = 'mp4'; else if (probe.kind === 'dash') fmt = 'dash';
  j.format = fmt; rk.format = fmt;
  const restrictedCodec = Boolean(probe.codecRestricted);
  const limitedContainer = fmt === 'dash' || fmt === 'mkv' || fmt === 'mpegts' || fmt === 'm4v';
  if (probe.mode === 'none' && !restrictedCodec && !limitedContainer) {
    rk.class = 'A'; rk.label = CLASS.A; rk.order = 0; rk.headersRequired = false;
    rk.reasons = ['Cadena verificada sin cabeceras: ' + (fmt === 'hls' ? 'HLS (' + (probe.codec || 'H.264/AAC') + ')' : fmt.toUpperCase()) + ' + segmento OK'];
    if (stream.behaviorHints) { delete stream.behaviorHints.proxyHeaders; delete stream.behaviorHints.notWebReady; }
    rk.headers = {};
  } else {
    rk.class = 'B'; rk.label = CLASS.B; rk.order = 1;
    rk.headersRequired = probe.mode === 'headers';
    const why = [];
    if (probe.mode === 'headers') why.push('requiere cabeceras');
    if (restrictedCodec) why.push('codec ' + (probe.codec || 'HEVC/AV1'));
    if (limitedContainer) why.push('contenedor ' + fmt);
    rk.reasons = ['Cadena OK con restricciones: ' + why.join(', ' )];
  }
  return stream;
}

module.exports = { classify, analyzeUrl, detectCodecs, validateAvailability, probeRoku, applyProbe, fetchSnippet, CLASS, CLASS_ORDER, EMBED_HOSTS };