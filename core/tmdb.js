'use strict';

const { TtlCache } = require('./cache');

// Clave publica de TMDB que usan los proveedores de la comunidad; puede sobreescribirse con TMDB_API_KEY.
const TMDB_KEY = process.env.TMDB_API_KEY || '439c478a771f35c05022f9feabcca01c';
const TMDB_BASE = 'https://api.themoviedb.org/3';
const cache = new TtlCache({ ttlMs: 24 * 3600 * 1000, maxEntries: 4000 });

async function tmdbFetch(path) {
  const sep = path.includes('?') ? '&' : '?';
  const url = `${TMDB_BASE}${path}${sep}api_key=${TMDB_KEY}`;
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'JinchoGoldenMultisource/1.0' }, signal: AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined });
      if (res.ok) return await res.json();
      lastErr = new Error(`TMDB ${res.status} en ${path}`);
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) { lastErr = err; }
    await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
  }
  throw lastErr || new Error('TMDB sin respuesta');
}

// Convierte el id que envia Stremio/Nuvio (tt1234567, tt1234567:1:2, tmdb:550) al id numerico de TMDB.
async function resolveTmdb(id, typeHint) {
  const raw = String(id || '').trim();
  const type = typeHint === 'tv' || typeHint === 'series' ? 'tv' : 'movie';
  if (/^tmdb:\d+$/.test(raw)) return { tmdbId: raw.slice(5), type: resolveType(raw.slice(5), type) };
  if (/^\d+$/.test(raw)) return { tmdbId: raw, type };
  const imdb = (raw.match(/^(tt\d+)/) || [])[1];
  if (!imdb) return null;
  const key = `${imdb}|${type}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const json = await tmdbFetch(`/find/${imdb}?external_source=imdb_id&language=es-MX`);
  let result = null;
  const movie = (json.movie_results || [])[0];
  const tv = (json.tv_results || [])[0];
  if (type === 'tv' && tv) result = { tmdbId: String(tv.id), type: 'tv', title: tv.name, originalTitle: tv.original_name, originalLanguage: tv.original_language, date: tv.first_air_date || null };
  else if (movie) result = { tmdbId: String(movie.id), type: 'movie', title: movie.title, originalTitle: movie.original_title, originalLanguage: movie.original_language, date: movie.release_date || null };
  else if (tv) result = { tmdbId: String(tv.id), type: 'tv', title: tv.name, originalTitle: tv.original_name, originalLanguage: tv.original_language, date: tv.first_air_date || null };
  cache.set(key, result);
  return result;
}

function resolveType(tmdbId, hint) {
  return hint === 'tv' || hint === 'series' ? 'tv' : hint === 'movie' ? 'movie' : 'movie';
}

module.exports = { resolveTmdb, tmdbFetch, TMDB_KEY };