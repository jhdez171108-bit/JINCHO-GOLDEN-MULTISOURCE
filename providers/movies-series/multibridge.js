'use strict';

// Multi Bridge (mb-addon-test.worker-vidhide.workers.dev): agrega 15 canales latinos (Cuevana2, PoseidonHD,
// SeriesKao, CineCalidad, PelisForte, EntrePeliculas, LaMovie, RepelisHD, Kindor, HomeCine, HackTorrent,
// AresHD, RetroTV, CineClasico, YouTube). Usa IDs IMDb; aqui se convierte TMDB -> IMDb.
const MB = process.env.MULTIBRIDGE_URL || 'https://mb-addon-test.worker-vidhide.workers.dev';
const TMDB_KEY = process.env.TMDB_API_KEY || '439c478a771f35c05022f9feabcca01c';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36';

async function jget(url, headers) {
  try {
    const r = await fetch(url, { headers: Object.assign({ Accept: 'application/json', 'User-Agent': UA }, headers || {}) });
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}

function cleanTitle(t) {
  return String(t || '').split('\n').map((x) => x.replace(/^[^\p{L}\p{N}]+/u, '').trim()).filter(Boolean);
}

function qualityFrom(text) {
  const m = String(text || '').match(/\b(2160p|4k|1080p|720p|480p|360p)\b/i);
  return m ? m[1].toLowerCase().replace('4k', '2160p') : undefined;
}

async function getStreams(tmdbId, tipo, temporada, episodio) {
  const esSerie = tipo === 'tv' || tipo === 'series';
  const detail = await jget(`https://api.themoviedb.org/3/${esSerie ? 'tv' : 'movie'}/${tmdbId}?api_key=${TMDB_KEY}&append_to_response=external_ids&language=es-MX`);
  const imdb = detail && detail.external_ids && detail.external_ids.imdb_id;
  if (!imdb) return [];
  const id = esSerie ? `${imdb}:${Number(temporada) || 1}:${Number(episodio) || 1}` : imdb;
  const data = await jget(`${MB}/stream/${esSerie ? 'series' : 'movie'}/${encodeURIComponent(id)}.json`);
  if (!data || !Array.isArray(data.streams)) return [];
  const out = [];
  for (const s of data.streams) {
    if (!s || !s.url || !/^https?:\/\//.test(s.url)) continue; // descarta externos, YouTube y torrents
    const parts = cleanTitle(s.title);
    const channel = parts.find((p) => !/^\d{3,4}p$/i.test(p) && !/^(HLS|MP4|Torrent)$/i.test(p)) || 'MultiBridge';
    const name = String(s.name || '');
    const language = /latino|🇲🇽|🇦🇷|🇨🇴|🇨🇱|🇵🇪/i.test(name) ? 'Latino'
      : /castellano|🇪🇸/i.test(name) ? 'Castellano'
      : /sub|vose/i.test(name) ? 'Subtitulado' : undefined;
    const headers = s.behaviorHints && s.behaviorHints.proxyHeaders && s.behaviorHints.proxyHeaders.request ? s.behaviorHints.proxyHeaders.request : undefined;
    out.push({
      name: 'MultiBridge · ' + channel,
      title: `${channel} · ${parts.join(' · ')}`.slice(0, 90),
      url: s.url,
      quality: qualityFrom(s.title) || qualityFrom(parts.join(' ')),
      language,
      headers
    });
  }
  return out;
}

module.exports = { getStreams };