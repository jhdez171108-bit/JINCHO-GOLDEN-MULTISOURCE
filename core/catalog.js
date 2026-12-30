'use strict';

// Catalogos y metadatos del addon. Los catalogos se alimentan de TMDB (clave publica compartida con
// los scrapers) y los streams se resuelven con core/provider-manager usando el id tmdb:<id>.
const { tmdbFetch, resolveTmdb } = require('./tmdb');
const { TtlCache } = require('./cache');

const IMG = 'https://image.tmdb.org/t/p';
const cache = new TtlCache({ ttlMs: 30 * 60 * 1000, maxEntries: 800 });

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

// Cada catalogo: type (movie|series), tmdb (movie|tv), name visible, y origen (path, discover o genre).
const CATALOGS = {
  jincho_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Películas populares', path: '/movie/popular', genre: true },
  jincho_peliculas_tendencias: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Películas en tendencia', path: '/trending/movie/week' },
  jincho_peliculas_top: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Películas mejor valoradas', path: '/movie/top_rated' },
  jincho_peliculas_estrenos: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Películas en cartelera', path: '/movie/now_playing' },
  jincho_peliculas_proximos: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Próximos estrenos', path: '/movie/upcoming' },
  jincho_peliculas_es: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Películas en español', discover: 'with_original_language=es&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_peliculas_animacion: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Películas de animación', discover: 'with_genres=16&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_accion: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Acción', discover: 'with_genres=28&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_comedia: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Comedia', discover: 'with_genres=35&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_terror: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Terror', discover: 'with_genres=27&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_drama: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Drama', discover: 'with_genres=18&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_scifi: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Ciencia ficción', discover: 'with_genres=878&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_romance: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Romance', discover: 'with_genres=10749&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_suspenso: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Suspenso', discover: 'with_genres=53&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_peliculas_infantil: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Infantil y familiar', discover: 'with_genres=10751&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series populares', path: '/tv/popular', genre: true },
  jincho_series_tendencias: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series en tendencia', path: '/trending/tv/week' },
  jincho_series_top: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series mejor valoradas', path: '/tv/top_rated' },
  jincho_series_hoy: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series en emisión', path: '/tv/on_the_air' },
  jincho_series_es: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series en español', discover: 'with_original_language=es&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_doramas: { type: 'series', tmdb: 'tv', name: 'JINCHO · Doramas (Corea)', discover: 'with_genres=18&with_original_language=ko&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_anime: { type: 'series', tmdb: 'tv', name: 'JINCHO · Anime', discover: 'with_genres=16&with_original_language=ja&sort_by=popularity.desc' },
  jincho_donghua: { type: 'series', tmdb: 'tv', name: 'JINCHO · Donghua', discover: 'with_genres=16&with_original_language=zh&without_genres=10762&sort_by=popularity.desc' },
  jincho_series_animacion: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series de animación', discover: 'with_genres=16&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_series_accion: { type: 'series', tmdb: 'tv', name: 'JINCHO · Acción y aventura (series)', discover: 'with_genres=10759&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_series_comedia: { type: 'series', tmdb: 'tv', name: 'JINCHO · Comedia (series)', discover: 'with_genres=35&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_series_drama: { type: 'series', tmdb: 'tv', name: 'JINCHO · Drama (series)', discover: 'with_genres=18&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_series_misterio: { type: 'series', tmdb: 'tv', name: 'JINCHO · Misterio (series)', discover: 'with_genres=9648&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_series_scifi: { type: 'series', tmdb: 'tv', name: 'JINCHO · Ciencia ficción y fantasía (series)', discover: 'with_genres=10765&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_cine_mexicano: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Cine mexicano', discover: 'with_origin_country=MX&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_cine_mexicano_comedia: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Comedia mexicana (cine)', discover: 'with_origin_country=MX&with_genres=35&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_cine_mexicano_clasico: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Cine mexicano clásico', discover: 'with_origin_country=MX&primary_release_date.lte=1989-12-31&sort_by=vote_count.desc&vote_count.gte=2' },
  jincho_telemundo: { type: 'series', tmdb: 'tv', name: 'JINCHO · Telemundo', discover: 'with_networks=193&sort_by=popularity.desc' },
  jincho_televisa: { type: 'series', tmdb: 'tv', name: 'JINCHO · Televisa / Las Estrellas', discover: 'with_networks=487&sort_by=popularity.desc' },
  jincho_telenovelas: { type: 'series', tmdb: 'tv', name: 'JINCHO · Telenovelas', discover: 'with_genres=18&with_origin_country=MX|CO|VE&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_series_mexicanas: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series mexicanas', discover: 'with_origin_country=MX&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_comedia_mexicana: { type: 'series', tmdb: 'tv', name: 'JINCHO · Comedia mexicana (series)', discover: 'with_origin_country=MX&with_genres=35&without_genres=16,10764,10767&sort_by=popularity.desc' },
  jincho_familia_peluche: { type: 'series', tmdb: 'tv', name: 'JINCHO · La familia P. Luche', query: 'La familia P. Luche' },
  jincho_40_y_20: { type: 'series', tmdb: 'tv', name: 'JINCHO · 40 y 20', query: '40 y 20' },
  jincho_sin_senos: { type: 'series', tmdb: 'tv', name: 'JINCHO · Sin senos sí hay paraíso', query: 'Sin senos sí hay paraíso' },
  jincho_animacion_retro: { type: 'series', tmdb: 'tv', name: 'JINCHO · Animación retro (antes de 2000)', discover: 'with_genres=16&first_air_date.lte=1999-12-31&sort_by=popularity.desc&vote_count.gte=30' },
  jincho_anime_retro: { type: 'series', tmdb: 'tv', name: 'JINCHO · Anime retro (antes de 2000)', discover: 'with_genres=16&with_original_language=ja&first_air_date.lte=1999-12-31&sort_by=popularity.desc&vote_count.gte=30' },
  jincho_thundercats: { type: 'series', tmdb: 'tv', name: 'JINCHO · ThunderCats', query: 'ThunderCats' },
  jincho_tortugas_ninja: { type: 'series', tmdb: 'tv', name: 'JINCHO · Tortugas Ninja', query: 'Teenage Mutant Ninja Turtles' },
  jincho_caballeros_zodiaco: { type: 'series', tmdb: 'tv', name: 'JINCHO · Caballeros del Zodiaco', query: 'Saint Seiya' },
  jincho_heman: { type: 'series', tmdb: 'tv', name: 'JINCHO · He-Man y los Amos del Universo', query: 'He-Man and the Masters of the Universe' },
  jincho_dragon_ball: { type: 'series', tmdb: 'tv', name: 'JINCHO · Dragon Ball', query: 'Dragon Ball' },
  jincho_chavo: { type: 'series', tmdb: 'tv', name: 'JINCHO · El Chavo del Ocho', query: 'El Chavo del Ocho' },
  jincho_chapulin: { type: 'series', tmdb: 'tv', name: 'JINCHO · El Chapulín Colorado', query: 'El Chapulín Colorado' },
  jincho_netflix_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Netflix (películas)', discover: 'with_watch_providers=8&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_netflix_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Netflix (series)', discover: 'with_watch_providers=8&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_disney_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Disney+ (películas)', discover: 'with_watch_providers=337&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_disney_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Disney+ (series)', discover: 'with_watch_providers=337&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_prime_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Prime Video (películas)', discover: 'with_watch_providers=119&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_prime_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Prime Video (series)', discover: 'with_watch_providers=119&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_max_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Max (películas)', discover: 'with_watch_providers=1899&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_max_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Max (series)', discover: 'with_watch_providers=1899&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_paramount_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Paramount+ (películas)', discover: 'with_watch_providers=531&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_paramount_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Paramount+ (series)', discover: 'with_watch_providers=531&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_appletv_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Apple TV+ (películas)', discover: 'with_watch_providers=350&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_appletv_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Apple TV+ (series)', discover: 'with_watch_providers=350&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_vix_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · ViX (películas)', discover: 'with_watch_providers=457&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_vix_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · ViX (series)', discover: 'with_watch_providers=457&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc&vote_count.gte=5&without_genres=10764,10767' },
  jincho_crunchyroll: { type: 'series', tmdb: 'tv', name: 'JINCHO · Crunchyroll (anime)', discover: 'with_watch_providers=283&watch_region=MX&with_watch_monetization_types=flatrate&sort_by=popularity.desc' },
  jincho_cine_latinoamericano: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Cine latinoamericano', discover: 'with_origin_country=AR|CO|CL|PE|VE|EC|UY|PY|BO&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_series_latinoamericanas: { type: 'series', tmdb: 'tv', name: 'JINCHO · Series latinoamericanas', discover: 'with_origin_country=AR|CO|CL|PE|VE|EC|UY|PY|BO&without_genres=16,10764,10767&sort_by=popularity.desc&vote_count.gte=5' },
  jincho_documentales: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Documentales', discover: 'with_genres=99&sort_by=popularity.desc&vote_count.gte=20' },
  jincho_documentales_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Documentales (series)', discover: 'with_genres=99&sort_by=popularity.desc&vote_count.gte=10' },
  jincho_latam_peliculas: { type: 'movie', tmdb: 'movie', name: 'JINCHO · Latam Stream (películas)', source: 'latam' },
  jincho_latam_series: { type: 'series', tmdb: 'tv', name: 'JINCHO · Latam Stream (series)', source: 'latam' }
};

const LATAM_URL = process.env.LATAM_CATALOG_URL || 'https://latam-stream.onrender.com/catalogo.json';
let latamCache = null;
async function latamTitles() {
  if (latamCache && latamCache.expires > Date.now()) return latamCache.titulos;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(LATAM_URL, { headers: { Accept: 'application/json', 'User-Agent': 'JinchoGoldenMultisource/1.0' }, signal: ctrl.signal });
    if (!res.ok) return [];
    const json = await res.json();
    const titulos = Array.isArray(json.titulos) ? json.titulos : [];
    latamCache = { expires: Date.now() + 6 * 3600 * 1000, titulos };
    return titulos;
  } catch (e) { return []; } finally { clearTimeout(timer); }
}
function latamPreview(type, t) {
  const poster = t.poster ? (String(t.poster).startsWith('http') ? t.poster : IMG + '/w500' + t.poster) : undefined;
  const back = t.fondo ? (String(t.fondo).startsWith('http') ? t.fondo : IMG + '/w780' + t.fondo) : undefined;
  return strip({ id: String(t.id), type, name: t.titulo || t.original, poster, background: back, description: t.sinopsis || undefined, releaseInfo: t.anio ? String(t.anio) : undefined, imdbRating: t.rating ? String(t.rating) : undefined });
}

function catalogDefinitions() {
  const extraBase = [{ name: 'search', isRequired: false }, { name: 'skip', isRequired: false }];
  return Object.entries(CATALOGS).map(([id, def]) => {
    const extra = def.genre
      ? [{ name: 'genre', isRequired: false, options: GENRE_OPTIONS[def.tmdb] }, ...extraBase]
      : extraBase;
    return { type: def.type, id, name: def.name, pageSize: 20, extra };
  });
}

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

async function getCatalog(type, id, extra) {
  const def = CATALOGS[id];
  if (!def || def.type !== type) return [];
  const e = extra || {};
  if (def.source === 'latam') {
    const todos = await latamTitles();
    let lista = todos.filter((t) => t && (t.tipo === type || (type === 'series' && t.tipo === 'tv')));
    if (e.search) { const q = String(e.search).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); lista = lista.filter((t) => String(t.titulo || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) || String(t.original || '').toLowerCase().includes(q)); }
    const skip = Math.max(0, Number(e.skip) || 0);
    return lista.slice(skip, skip + 20).map((t) => latamPreview(type, t));
  }
  const skip = Math.max(0, Number(e.skip) || 0);
  const page = Math.floor(skip / 20) + 1;
  const lang = 'language=es-MX';
  let path;
  const fixedQuery = e.search || def.query;
  if (fixedQuery) {
    path = `/search/${def.tmdb}?query=${encodeURIComponent(fixedQuery)}&${lang}&page=${page}&include_adult=false`;
  } else if (def.path) {
    path = `${def.path}?${lang}&page=${page}`;
    if (e.genre && def.genre) {
      const gid = (GENRE_IDS[def.tmdb] || {})[String(e.genre).toLowerCase()];
      if (gid) path = `/discover/${def.tmdb}?with_genres=${gid}&sort_by=popularity.desc&vote_count.gte=20&${lang}&page=${page}`;
    }
  } else if (def.discover) {
    path = `/discover/${def.tmdb}?${def.discover}&${lang}&page=${page}`;
  } else {
    path = `/${def.tmdb}/popular?${lang}&page=${page}`;
  }
  const key = `cat|${type}|${id}|${e.search || def.query || ''}|${e.genre || ''}|${page}`;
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
  let tmdbId = parseTmdbId(id);
  if (!tmdbId && /^tt\d+$/i.test(String(id || ''))) {
    try { const r = await resolveTmdb(String(id), type === 'series' ? 'tv' : 'movie'); if (r && r.tmdbId) tmdbId = r.tmdbId; } catch (e) { /* sin tmdb */ }
  }
  if (!tmdbId) return null;
  const isTv = type === 'series';
  const key = `meta|${type}|${tmdbId}`;
  return cache.getOrSet(key, async () => {
    const detail = await tmdbFetch(`/${isTv ? 'tv' : 'movie'}/${tmdbId}?language=es-MX&append_to_response=credits,external_ids`);
    const metaId = (/^tt\d+$/i.test(String(id)) || String(id).includes(':')) ? String(id) : `tmdb:${tmdbId}`;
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