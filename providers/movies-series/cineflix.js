'use strict';

// CineFlix (cineflix.click): busqueda por sugerencias (JSON, ids TMDB) + /api/reproducir.
// Nota: la resolucion de URLs de fuentes usa Cloudflare Turnstile (POST /fuentes); aqui se usan
// las fuentes ya resueltas que el endpoint devuelva (known_sources[].url).
const BASE = 'https://cineflix.click';
const TMDB_KEY = process.env.TMDB_API_KEY || '439c478a771f35c05022f9feabcca01c';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36';

async function jget(url, referer) {
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json', Referer: referer || BASE + '/' } });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}

async function getStreams(tmdbId, tipo, temporada, episodio) {
  const solverUrl = process.env.CINEFLIX_SOLVER_URL;
  if (solverUrl) {
    try {
      const esT = tipo === 'tv' || tipo === 'series';
      const su = solverUrl.replace(/\/+$/, '') + '/?type=' + (esT ? 'tv' : 'movie') + '&id=' + encodeURIComponent(tmdbId) + '&season=' + (Number(temporada) || 1) + '&episode=' + (Number(episodio) || 1);
      const r = await fetch(su, { headers: { Accept: 'application/json' } });
      if (r.ok) { const j = await r.json(); if (Array.isArray(j.streams) && j.streams.length) return j.streams; }
    } catch (e) {}
  }
  const esSerie = tipo === 'tv' || tipo === 'series';
  const t = await jget(`https://api.themoviedb.org/3/${esSerie ? 'tv' : 'movie'}/${tmdbId}?api_key=${TMDB_KEY}&language=es-MX&append_to_response=alternative_titles`);
  const titulos = [t && (t.title || t.name), t && (t.original_title || t.original_name), ...(((t && t.alternative_titles && (t.alternative_titles.titles || t.alternative_titles.results)) || []).map((x) => x.title))].filter(Boolean);
  let item = null;
  for (const q of [...new Set(titulos)].slice(0, 4)) {
    const sug = await jget(`${BASE}/buscar/sugerencias?q=${encodeURIComponent(q)}`, BASE + '/');
    const items = (sug && sug.items) || [];
    item = items.find((i) => String(i.id) === String(tmdbId));
    if (item) break;
  }
  const id = item ? item.id : tmdbId;
  const path = esSerie ? `/api/reproducir/serie/${id}/${Number(temporada) || 1}/${Number(episodio) || 1}` : `/api/reproducir/pelicula/${id}`;
  const j = await jget(BASE + path, BASE + '/ver/' + (esSerie ? 'serie' : 'pelicula') + '/' + id);
  if (!j) return [];
  const out = [];
  for (const s of j.known_sources || []) {
    if (!s || !s.url || !/^https?:\/\//.test(s.url)) continue;
    const audio = Array.isArray(s.audio) ? s.audio : [];
    out.push({
      name: 'CineFlix',
      title: `${j.title || (t && (t.title || t.name)) || ''} (${audio.join('/') || 'audio'})`.trim(),
      url: s.url,
      quality: s.quality || undefined,
      language: audio.includes('ES-419') ? 'Latino' : (audio.includes('ES') ? 'Castellano' : undefined),
      headers: { Referer: BASE + '/', 'User-Agent': UA }
    });
  }
  return out;
}

module.exports = { getStreams };