'use strict';

// Resuelve únicamente páginas públicas VIDS.ST /v/{id} y /e/{id}.
// No ejecuta JavaScript del reproductor, no descifra tokens ni intenta
// eludir restricciones de dominio, CAPTCHA, autenticación o geobloqueo.

const UA = 'Mozilla/5.0 (compatible; JinchoGoldenMultisource/1.0)';
const TIMEOUT_MS = 7000;

function decodeEntities(value) {
  return String(value || '')
    .replace(/&amp;/gi, '&')
    .replace(/&#x2f;/gi, '/')
    .replace(/&#47;/g, '/')
    .replace(/\\\\\//g, '/')
    .replace(/\\u0026/gi, '&')
    .replace(/\\u003d/gi, '=');
}

function extractMediaUrls(html) {
  const text = decodeEntities(html);
  const found = [];
  const patterns = [
    /<(?:source|video)\\b[^>]*?\\bsrc\\s*=\\s*["']([^"']+)["']/gi,
    /["'](?:file|src|hls|url|source)\\s*["']?\\s*:\\s*["']([^"']+)["']/gi,
    /(?:file|src|hls)\\s*:\\s*["']([^"']+)["']/gi,
    /https?:\\/\\/[^"'\\s<>\\\\]+?\\.(?:m3u8|mp4)(?:\\?[^"'\\s<>\\\\]*)?/gi
  ];
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text))) {
      const candidate = decodeEntities(match[1] || match[0]).trim().replace(/\\\\\//g, '/');
      try {
        const url = new URL(candidate);
        if (url.protocol === 'https:' && /\\.(?:m3u8|mp4)$/i.test(url.pathname)) found.push(url.toString());
      } catch (e) { /* ignora referencias relativas o URLs inválidas */ }
    }
  }
  return [...new Set(found)];
}

async function resolveVidsStStream(stream) {
  if (!stream || typeof stream.url !== 'string') return stream;
  let page;
  try { page = new URL(stream.url); } catch (e) { return stream; }
  if (!['vids.st', 'www.vids.st'].includes(page.hostname.toLowerCase())) return stream;
  if (!/^\\/(?:v|e)\\/[A-Za-z0-9_-]+\\/?$/i.test(page.pathname)) return stream;

  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), TIMEOUT_MS) : null;
  try {
    const response = await fetch(page.toString(), {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': UA, Accept: 'text/html,application/xhtml+xml' },
      ...(controller ? { signal: controller.signal } : {})
    });
    if (!response.ok) return null;
    const html = await response.text();
    if (!html || html.length > 5_000_000) return null;
    const media = extractMediaUrls(html);
    if (!media.length) return null;
    const selected = media.find((url) => /\\.m3u8(?:$|\\?)/i.test(url)) || media.find((url) => /\\.mp4(?:$|\\?)/i.test(url));
    if (!selected) return null;
    return {
      ...stream,
      url: selected,
      title: [stream.title || 'Video', 'VIDS.ST', /\\.m3u8(?:$|\\?)/i.test(selected) ? 'HLS' : 'MP4'].join(' · ')
    };
  } catch (e) {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

module.exports = { resolveVidsStStream, extractMediaUrls };
