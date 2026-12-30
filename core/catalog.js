'use strict';

// Catalogos y metadatos (para que Nuvio/Tavo TV/Stremio muestren contenido dentro del addon).
// Los datos de catalogo vienen de TMDB (misma clave publica que usan los scrapers); los streams
// se resuelven con core/provider-manager igual que con IDs IMDb.
const { tmdbFetch } = require('./tmdb');
const { TtlCache } = require('./cache');

const IMG = 'https://image.tmdb.org/t/p';
const cache = new TtlCache({ ttlMs: 30 * 60 * 1000, maxEntries: 400 });

const GENRE_OPTIONS = {
  movie: ['Acción', 'Aventura', 'Animación', 'Comedia', 'Crimen', 'Documental', 'Drama', 'Fantasía', 'Terror', 'Misterio', 'Romance', 'Ciencia ficción', 'Suspenso', 'Guerra', 'Western'],
  series: ['Acción y aventura', 'Animación', 'Comedia', 'Crimen', 'Documental', 'Drama', 'Ciencia ficción y fantasía', 'Misterio', 'Romance', 'Western']
};
const GENRE_IDS = {
  movie: { 'acción': 28, 'aventura': 12, 'animación': 16, 'comedia': 35, 'crimen': 80, 'documental': 99, 'drama': 18, 'fantasía': 14, 'terror': 27, 'misterio': 9648, 'romance': 10749, 'ciencia ficción': 878, 'suspenso': 53, 'guerra': 10752, 'western': 37 },
  tv: { 'acción y aventura': 10759, 'animación': 16, 'comedia': 35, 'crimen': 80, 'documental': 99, 'drama': 18, 'ciencia ficción y fantasía': 10765, 'misterio': 9648, 'romance': 10749, 'western': 37 }
};
const GENRE_NAMES = {};
for (const [kind, map] of Object.entries(GENRE_IDS)) {
  GENRE_NAMES[kind] = {};
  for (const [name, id] of Object.entries(map)) GENRE_NAMES[kind][id] = name.charAt(0).toUpperCase() + name.slice(1);
}

const CATALOGS = {
  jincho_peliculas: { type: 'movie', tmdb: 'movie', kind: 'popular' },
  jincho_series: { type: 'series', tmdb: 'tv', kind: 'popular' },
  jincho_anime: { type: 'series', tmdb: 'tv', kind: 'discover', params: 'with_genres=16&with_original_language=ja&sort_by=popularity.desc' },
  jincho_donghua: { type: 'series', tmdb: 'tv', kind: 'discover', params: 'with_genres=16&with_original_language=zh&sort_by=popularity.desc' }
};

function strip(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined && v !== null && v !== '') out[k] = v;
  return out;
}

function yearOf(date) { return date ? String(date).slice(0, 4) : undefined; }

function toPreview(type, r) {
  const isTv = type === 'series';
  const kind = isTv ? 'tv' : 'movie';
  const genres = (r.genre_ids || []).map((id) => GENRE_NAMES[kind][id]).filter(Boolean);
  return strip({
    id: `tmdb:${r.id}`,
    type,
    name: isTv ? r.name : r.title,
    poster: r.poster_path ? `${IMG}/w500${r.poster_path}` : undefined,
    background: r.backdrop_path ? `${IMG}/w780${r.backdrop_path}` : undefined,
    description: r.overview || undefined,
    releaseInfo: yearOf(isTv ? r.first_air_date : r.release_date),
    imdbRating: r.vote_average ? Number(r.vote_average).toFixed(1) : undefined,
    genres: genres.length ? genres : undefined
  });
}

function catalogDefinitions() {
  const extraBase = [{ name: 'search', isRequired: false }, { name: 'skip', isRequired: false }];
  return [
    { type: 'movie', id: 'jincho_peliculas', name: 'JINCHO · Películas (español)', pageSize: 20, extra: [{ name: 'genre', isRequired: false, options: GENRE_OPTIONS.movie }, ...extraBase] },
    { type: 'series', id: 'jincho_series', name: 'JINCHO · Series (español)', pageSize: 20, extra: [{ name: 'genre', isRequired: false, options: GENRE_OPTIONS.series }, ...extraBase] },
    { type: 'series', id: 'jincho_anime', name: 'JINCHO · Anime', pageSize: 20, extra: extraBase },
    { type: 'series', id: 'jincho_donghua', name: 'JINCHO · Donghua', pageSize: 20, extra: extraBase }
  ];
}

async function getCatalog(type, id, extra) {
  const def = CATALOGS[id];
  if (!def || def.type !== type) return [];
  const e = extra || {};
  const skip = Math.max(0, Number(e.skip) || 0);
  const page = Math.floor(skip / 20) + 1;
  const lang = 'language=es-MX';
  let path;
  if (e.search) {
    path = `/search/${def.tmdb}?query=${encodeURIComponent(e.search)}&${lang}&page=${page}&include_adult=false`;
  } else if (def.kind === 'discover') {
    path = `/discover/${def.tmdb}?${def.params}&${lang}&page=${page}`;
  } else {
    const gid = e.genre ? (GENRE_IDS[def.tmdb] || {})[String(e.genre).toLowerCase()] : null;
    path = gid
      ? `/discover/${def.tmdb}?with_genres=${gid}&sort_by=popularity.desc&vote_count.gte=20&${lang}&page=${page}`
      : `/${def.tmdb}/popular?${lang}&page=${page}`;
  }
  const key = `cat|${type}|${id}|${e.search || ''}|${e.genre || ''}|${page}`;
  return cache.getOrSet(key, async () => {
    const json = await tmdbFetch(path);
    return (json.results || []).map((r) => toPreview(type, r));
  });
}

function parseTmdbId(id) {
  const m = String(id || '').match(/^(?:tmdb:)?(\d+)$/);
  return m ? m[1] : null;
}

async function getEpisodes(metaId, tmdbId, detail) {
  const seasons = (detail.seasons || []).filter((s) => Number(s.season_number) > 0).sort((a, b) => a.season_number - b.season_number).slice(0, 12);
  const results = await Promise.all(seasons.map((s) => tmdbFetch(`/tv/${tmdbId}/season/${s.season_number}?language=es-MX`).catch(() => null)));
  const videos = [];
  for (const season of results) {
    if (!season || !Array.isArray(season.episodes)) continue;
    for (const ep of season.episodes) {
      videos.push(strip({
        id: `${metaId}:${season.season_number}:${ep.episode_number}`,
        season: season.season_number,
        episode: ep.episode_number,
        title: ep.name || `Episodio ${ep.episode_number}`,
        overview: ep.overview || undefined,
        released: ep.air_date ? `${ep.air_date}T00:00:00.000Z` : undefined,
        thumbnail: ep.still_path ? `${IMG}/w300${ep.still_path}` : undefined,
        rating: ep.vote_average ? Number(ep.vote_average).toFixed(1) : undefined
      }));
    }
  }
  return videos;
}

async function getMeta(type, id) {
  const tmdbId = parseTmdbId(id);
  if (!tmdbId) return null;
  const isTv = type === 'series';
  const key = `meta|${type}|${tmdbId}`;
  return cache.getOrSet(key, async () => {
    const detail = await tmdbFetch(`/${isTv ? 'tv' : 'movie'}/${tmdbId}?language=es-MX&append_to_response=credits,external_ids`);
    const metaId = String(id).includes(':') ? String(id) : `tmdb:${tmdbId}`;
    const meta = strip({
      id: metaId,
      type,
      name: isTv ? detail.name : detail.title,
      poster: detail.poster_path ? `${IMG}/w500${detail.poster_path}` : undefined,
      background: detail.backdrop_path ? `${IMG}/w780${detail.backdrop_path}` : undefined,
      description: detail.overview || undefined,
      releaseInfo: yearOf(isTv ? detail.first_air_date : detail.release_date),
      imdbRating: detail.vote_average ? Number(detail.vote_average).toFixed(1) : undefined,
      genres: (detail.genres || []).map((g) => g.name),
      cast: ((detail.credits && detail.credits.cast) || []).slice(0, 8).map((c) => c.name),
      director: !isTv && detail.credits ? ((detail.credits.crew || []).find((c) => c.job === 'Director') || {}).name : undefined,
      runtime: !isTv && detail.runtime ? `${detail.runtime} min` : undefined,
      status: detail.status || undefined,
      imdb_id: detail.imdb_id || (detail.external_ids && detail.external_ids.imdb_id) || undefined
    });
    if (isTv) meta.videos = await getEpisodes(metaId, tmdbId, detail);
    return meta;
  });
}

module.exports = { getCatalog, getMeta, catalogDefinitions, CATALOGS, GENRE_OPTIONS, parseTmdbId };