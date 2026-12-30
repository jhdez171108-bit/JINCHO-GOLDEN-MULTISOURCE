'use strict';

// Clave de deduplicacion: host + ruta + query en minusculas. El enlace entregado NUNCA se modifica.
function dedupeKey(url) {
  try {
    const u = new URL(String(url));
    return (u.hostname.replace(/^www\./i, '') + u.pathname + u.search).toLowerCase();
  } catch (e) {
    return String(url || '').toLowerCase();
  }
}

function dedupe(streams) {
  const seen = new Map();
  const out = [];
  let removed = 0;
  for (const s of streams || []) {
    if (!s || !s.url) continue;
    const key = dedupeKey(s.url);
    if (seen.has(key)) {
      // Si el duplicado aporta mejor calidad o idioma, se conserva la primera aparicion (ya priorizada).
      removed++;
      continue;
    }
    seen.set(key, s);
    out.push(s);
  }
  return { streams: out, removed };
}

module.exports = { dedupe, dedupeKey };