'use strict';

// Bateria de pruebas de JINCHO GOLDEN MULTISOURCE. Escribe docs/REPORTE-PRUEBAS.md con resultados reales.
const fs = require('fs');
const path = require('path');
const http = require('http');

const out = (...args) => process.stdout.write(args.join(' ') + '\n');
console.log = () => {}; // silencia los logs internos de los scrapers
const ROOT = path.join(__dirname, '..');
const results = [];
let failed = 0;

function check(group, name, fn) {
  return (async () => {
    try {
      const detail = await fn();
      results.push({ group, name, ok: true, detail: detail === undefined ? '' : String(detail) });
      out(`  [OK]   ${group} :: ${name}${detail ? ' -> ' + detail : ''}`);
    } catch (err) {
      failed++;
      results.push({ group, name, ok: false, detail: String(err && err.message ? err.message : err) });
      out(`  [FAIL] ${group} :: ${name} -> ${err && err.message ? err.message : err}`);
    }
  })();
}

function assert(cond, msg) { if (!cond) throw new Error(msg); }

(async () => {
  const manager = require('../core/provider-manager');
  const addon = require('../src/addon');
  const router = require('../src/router');
  const { dedupe, dedupeKey } = require('../core/deduplicator');
  const lang = require('../core/language-filter');
  const roku = require('../core/roku-validator');
  const { normalizeStream } = require('../core/result-normalizer');
  const { extractMediaUrls, resolveVidsStStream } = require('../core/vidsst-resolver');
  const { safeRun } = require('../core/error-handler');
  const { renderPage } = require('../src/ui');

  out('\n== 1. Manifiesto y estructura ==');
  let manifestJson = null;
  await check('Manifiesto', 'manifest.json es JSON valido y tiene campos Stremio', () => {
    const raw = fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8').replace(/^\uFEFF/, '');
    manifestJson = JSON.parse(raw);
    assert(manifestJson.id === 'com.jincho.goldenmultisource', 'id incorrecto');
    assert(manifestJson.name === 'JINCHO GOLDEN MULTISOURCE', 'name incorrecto');
    assert(/^\d+\.\d+\.\d+/.test(manifestJson.version), 'version no semver');
    assert(Array.isArray(manifestJson.resources) && manifestJson.resources.includes('stream'), 'resources sin stream');
    assert(manifestJson.resources.includes('catalog') && manifestJson.resources.includes('meta'), 'resources sin catalog/meta');
    assert(Array.isArray(manifestJson.catalogs) && manifestJson.catalogs.length >= 25, 'catalogs insuficientes: ' + (manifestJson.catalogs && manifestJson.catalogs.length));
    assert(Array.isArray(manifestJson.types) && manifestJson.types.includes('movie') && manifestJson.types.includes('series'), 'types');
    assert(Array.isArray(manifestJson.providers) && manifestJson.providers.length === 56, 'providers != 56: ' + (manifestJson.providers && manifestJson.providers.length));
    assert(manifestJson.catalogs.filter((c) => c.type === 'movie').length >= 10 && manifestJson.catalogs.filter((c) => c.type === 'series').length >= 10, 'catalogos por tipo insuficientes');
    assert(Array.isArray(manifestJson.categories) && manifestJson.categories.length === 3, 'categories != 3');
    return `${manifestJson.providers.length} proveedores, ${manifestJson.categories.length} categorias, v${manifestJson.version}`;
  });

  await check('Estructura', 'todos los archivos de proveedores existen', () => {
    const list = manager.listProviders();
    const missing = list.filter((p) => !p.available).map((p) => p.file);
    assert(missing.length === 0, 'faltan: ' + missing.join(', '));
    return `${list.length} archivos verificados`;
  });

  await check('Estructura', 'archivos core/ y docs/ presentes', () => {
    const need = ['core/provider-manager.js', 'core/result-normalizer.js', 'core/language-filter.js', 'core/roku-validator.js', 'core/deduplicator.js', 'core/error-handler.js', 'docs/INSTALLATION.md', 'docs/PROVIDERS.md', 'docs/COMPATIBILITY.md', 'README.md', 'assets/logos/jincho.svg'];
    const missing = need.filter((f) => !fs.existsSync(path.join(ROOT, f)));
    assert(missing.length === 0, 'faltan: ' + missing.join(', '));
    return need.length + ' archivos';
  });

  out('\n== 2. Carga de modulos ==');
  await check('Modulos', 'los 56 proveedores cargan y exportan getStreams', () => {
    const list = manager.listProviders();
    const bad = [];
    for (const p of list) {
      try {
        const mod = manager.getProvider(p.id);
        if (typeof mod.getStreams !== 'function') bad.push(p.id + ': sin getStreams');
      } catch (err) { bad.push(p.id + ': ' + err.message); }
    }
    assert(bad.length === 0, bad.join(' | '));
    return `${list.length}/${list.length} cargados`;
  });

  out('\n== 3. Unitarias: deduplicacion, idioma, Roku, errores ==');
  await check('Normalizador', 'conserva Referer explícito y combina cabeceras proxy', () => {
    const s = normalizeStream({
      url: 'https://cdn.example.com/master.m3u8',
      referer: 'https://player.example/watch/123',
      behaviorHints: { proxyHeaders: { request: { Origin: 'https://player.example', 'X-Test': 'proxy' } } },
      headers: { 'User-Agent': 'JinchoTest/1.0' }
    }, { id: 'test', name: 'Test', category: 'movies-series', version: '1.0.0' }, {});
    const h = s && s.behaviorHints && s.behaviorHints.proxyHeaders && s.behaviorHints.proxyHeaders.request;
    assert(h && h.Referer === 'https://player.example/watch/123', 'no conservó raw.referer');
    assert(h.Origin === 'https://player.example' && h['X-Test'] === 'proxy', 'no conservó proxyHeaders');
    assert(h['User-Agent'] === 'JinchoTest/1.0', 'no conservó raw.headers');
    const invalid = normalizeStream({ url: 'https://cdn.example.com/a.m3u8', referer: 'javascript:alert(1)' }, { id: 'test', name: 'Test' }, {});
    assert(!invalid.behaviorHints.proxyHeaders, 'aceptó un Referer no HTTP(S)');
    return 'Referer + Origin + proxy headers; Referer inválido rechazado';
  });
  await check('VIDS.ST', 'extrae solo URLs HTTPS HLS/MP4 visibles en HTML público', () => {
    const html = '<video><source src="https://cdn.example.org/movie/master.m3u8?token=abc"></video>' +
      '<script>var file = "http://inseguro.example/movie.mp4";</script>' +
      '<script>var poster = "https://cdn.example.org/poster.jpg";</script>';
    const urls = extractMediaUrls(html);
    assert(urls.length === 1 && urls[0] === 'https://cdn.example.org/movie/master.m3u8?token=abc',
      'extracción incorrecta: ' + JSON.stringify(urls));
    return 'HLS HTTPS detectado; HTTP y JPG descartados';
  });

  await check('VIDS.ST', 'no altera enlaces de otros hosts', async () => {
    const original = { url: 'https://cdn.example.org/master.m3u8', title: 'Prueba' };
    const resolved = await resolveVidsStStream(original);
    assert(resolved === original, 'modificó stream ajeno a VIDS.ST');
    return 'stream externo conservado sin cambios';
  });

  await check('Deduplicador', 'elimina URLs duplicadas y conserva la primera', () => {
    const list = [
      { url: 'https://cdn.example.com/a/master.m3u8?t=1', name: 'uno' },
      { url: 'https://cdn.example.com/a/master.m3u8?t=1', name: 'dos' },
      { url: 'https://CDN.example.com/a/master.m3u8?t=1', name: 'tres' },
      { url: 'https://cdn.example.com/b/master.m3u8?t=1', name: 'cuatro' }
    ];
    const r = dedupe(list);
    assert(r.streams.length === 2 && r.removed === 2, `quedaron ${r.streams.length}, removidos ${r.removed}`);
    assert(r.streams[0].name === 'uno', 'no conservo la primera');
    assert(dedupeKey('https://cdn.example.com/a/master.m3u8?t=1') === 'cdn.example.com/a/master.m3u8?t=1', 'clave');
    return '4 -> 2 streams';
  });

  await check('Idioma', 'prioridad latino > castellano > subtitulado > otro y nunca latino sin evidencia', () => {
    const mk = (id, extra) => ({ name: 'X', title: id, url: `https://cdn.example.com/${id}.m3u8`, _jincho: { language: lang.inferLanguage({ title: extra, name: 'X' }) } });
    const streams = [
      mk('otro', 'English'),
      mk('sub', 'Subtitulado'),
      mk('cast', 'Castellano'),
      mk('lat', 'Español Latino'),
      mk('gen', 'Español')
    ];
    const generic = lang.inferLanguage({ title: 'Pelicula en Español', language: 'Español' });
    assert(generic.tier === 'es', 'generico no debe ser latino, fue: ' + generic.tier + ' (' + generic.evidence + ')');
    const latino = lang.inferLanguage({ language: 'Latino' });
    assert(latino.tier === 'latino' && latino.evidence, 'latino debe tener evidencia');
    const unknown = lang.inferLanguage({ title: 'Pelicula 1080p' });
    assert(unknown.tier === 'desconocido', 'sin texto debe ser desconocido');
    const res = lang.filterAndSort(streams, { allowOther: false });
    const order = res.streams.map((s) => s.title);
    assert(order[0] === 'lat' && order[1] === 'cast' && order[2] === 'sub', 'orden incorrecto: ' + order.join(','));
    assert(!order.includes('otro'), 'otro idioma debio filtrarse');
    assert(res.filteredOut === 1, 'filteredOut');
    const withOther = lang.filterAndSort(streams, { allowOther: true });
    assert(withOther.streams.length === 5, 'con allowOther deben quedar 5');
    return 'orden: ' + order.join(' > ') + ' (otro filtrado)';
  });

  await check('Roku', 'clasificacion A/B/C/D/E por formato', () => {
    const cases = [
      ['https://cdn.example.com/live/master.m3u8', {}, 'A'],
      ['https://cdn.example.com/movie/1080.mp4', {}, 'A'],
      ['https://cdn.example.com/movie/1080.mkv', {}, 'B'],
      ['https://cdn.example.com/dash/manifest.mpd', {}, 'B'],
      ['https://cdn.example.com/hls/master.m3u8', { headers: { Referer: 'https://site.example/' } }, 'B'],
      ['https://cdn.example.com/movie/trailer.mp4', { title: '1080p HEVC' }, 'B'],
      ['https://streamwish.to/e/abc123', {}, 'C'],
      ['https://cdn.example.com/lista.m3u', {}, 'C'],
      ['https://site.example/ver/pelicula.html', {}, 'C'],
      ['https://cdn.example.com/player/embed/abc', {}, 'E'],
      [`https://cdn.example.com/video/${'a'.repeat(10)}/stream?id=1`, {}, 'E'],
      ['not-a-url', {}, 'D']
    ];
    const bad = [];
    for (const [url, extra, expected] of cases) {
      const c = roku.classify({ url, ...extra });
      if (c.class !== expected) bad.push(`${url} -> ${c.class} (esperado ${expected})`);
    }
    assert(bad.length === 0, bad.join(' | '));
    const c = roku.classify({ url: 'https://cdn.example.com/live/master.m3u8' });
    assert(c.label === 'ROKU COMPATIBLE' && c.reasons.length > 0, 'etiqueta A');
    return cases.length + ' casos verificados';
  });

  await check('Errores', 'un proveedor que lanza excepcion no interrumpe a los demas', async () => {
    const broken = { id: 'roto', name: 'Roto', module: { getStreams: () => { throw new Error('fallo simulado'); } } };
    const slow = { id: 'lento', name: 'Lento', module: { getStreams: () => new Promise((r) => setTimeout(() => r([]), 5000)) } };
    const okMod = { id: 'falso_ok', name: 'Falso OK', module: { getStreams: () => [{ name: 'Falso', title: 'Falso', url: 'https://cdn.example.com/test/master.m3u8', quality: '1080p', language: 'Latino' }] } };
    const r = await manager.search({ tmdbId: '550', type: 'movie', enabled: [], extraProviders: [broken, slow, okMod], timeoutMs: 1500, useCache: false, verify: false, rokuOnly: false });
    const rep = (id) => r.report.providers.find((p) => p.id === id);
    assert(rep('roto') && rep('roto').ok === false && /fallo simulado/.test(rep('roto').error.message), 'roto no reporto error');
    assert(rep('lento') && rep('lento').ok === false && rep('lento').error.code === 'TIMEOUT', 'lento no dio timeout');
    assert(r.streams.length === 1 && r.streams[0].url.includes('test/master.m3u8'), 'el proveedor sano no devolvio resultado');
    return 'excepcion y timeout aislados; proveedor sano respondio';
  });

  await check('Errores', 'safeRun captura errores sincronos y asincronos', async () => {
    const a = await safeRun(() => { throw new Error('sync'); }, { label: 't' });
    const b = await safeRun(async () => { throw new Error('async'); }, { label: 't' });
    assert(!a.ok && !b.ok && a.error.message === 'sync' && b.error.message === 'async', 'safeRun');
    return 'ok';
  });

  out('\n== 4. Busquedas en vivo (los 32 proveedores) ==');
  const liveCases = [
    { key: 'Pelicula', query: 'Fight Club (TMDB 550)', tmdbId: '550', type: 'movie' },
    { key: 'Serie', query: 'Breaking Bad T1E1 (TMDB 1396)', tmdbId: '1396', type: 'tv', season: 1, episode: 1 },
    { key: 'Anime', query: 'Attack on Titan T1E1 (TMDB 1429)', tmdbId: '1429', type: 'tv', season: 1, episode: 1 },
    { key: 'Donghua', query: 'Perfect World T1E1 (TMDB 7120)', tmdbId: '7120', type: 'tv', season: 1, episode: 1 }
  ];
  const liveReports = {};
  for (const c of liveCases) {
    await check('En vivo', `${c.key}: ${c.query}`, async () => {
      const r = await manager.search({ tmdbId: c.tmdbId, type: c.type, season: c.season, episode: c.episode, allowOther: true, timeoutMs: 30000, useCache: false });
      liveReports[c.key] = { query: c.query, report: r.report, streams: r.streams };
      const withResults = r.report.providers.filter((p) => p.count > 0).map((p) => `${p.id}:${p.count}`);
      const errors = r.report.providers.filter((p) => !p.ok).map((p) => `${p.id}:${p.error.message}`);
      assert(r.streams.length > 0, 'sin streams');
      const rokuClasses = {};
      for (const s of r.streams) { const k = s._jincho.roku.class; rokuClasses[k] = (rokuClasses[k] || 0) + 1; }
      return `${r.streams.length} streams en ${r.report.ms} ms | con resultados: ${withResults.join(', ') || 'ninguno'} | Roku: ${JSON.stringify(rokuClasses)}${errors.length ? ' | errores: ' + errors.join(', ') : ''}`;
    });
  }

  await check('En vivo', 'filtrado de espanol latino (allowOther=false)', async () => {
    const r = await manager.search({ tmdbId: '550', type: 'movie', allowOther: false, timeoutMs: 30000, useCache: true });
    const tiers = new Set(r.streams.map((s) => s._jincho.language.tier));
    assert(!tiers.has('otro'), 'se colo un stream de otro idioma');
    return `${r.streams.length} streams, idiomas: ${Array.from(tiers).join(', ')}`;
  });

  out('\n== 5. HTTP (router + servidor) ==');
  const server = http.createServer(async (req, res) => {
    const r = await router.handle({ method: req.method, url: req.url, headers: req.headers });
    res.writeHead(r.status, r.headers);
    res.end(r.body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  const get = async (p) => { const res = await fetch(base + p); const text = await res.text(); return { status: res.status, type: res.headers.get('content-type') || '', text }; };

  await check('HTTP', 'GET /manifest.json', async () => {
    const r = await get('/manifest.json');
    assert(r.status === 200 && r.type.includes('json'), 'status/tipo');
    const j = JSON.parse(r.text);
    assert(j.name === 'JINCHO GOLDEN MULTISOURCE' && j.providers.length === 56, 'contenido');
    return `200, ${j.providers.length} proveedores`;
  });

  await check('HTTP', 'GET /configure (UI de administracion)', async () => {
    const r = await get('/configure');
    assert(r.status === 200 && r.type.includes('text/html'), 'status/tipo');
    assert(r.text.includes('Seleccionar todos') && r.text.includes('Desactivar todos') && r.text.includes('Proveedores activos'), 'faltan controles UI');
    assert(r.text.includes('A. PELÍCULAS Y SERIES') && r.text.includes('B. ANIME') && r.text.includes('C. DONGHUA'), 'faltan categorias UI');
    return `200, HTML ${r.text.length} bytes`;
  });

  await check('HTTP', 'GET /monitor', async () => {
    const r = await get('/monitor');
    const j = JSON.parse(r.text);
    assert(r.status === 200 && j.status === 'ok' && j.providers.available === 56 && j.cache, 'monitor');
    return 'ok, ' + j.providers.available + '/' + j.providers.total + ' proveedores, peticiones=' + j.requests.sinceInstanceStart;
  });

  await check('HTTP', 'GET /api/providers', async () => {
    const r = await get('/api/providers');
    const j = JSON.parse(r.text);
    assert(r.status === 200 && j.providers.length === 56, 'proveedores');
    return `200, ${j.providers.length} proveedores`;
  });

  await check('HTTP', 'GET /health', async () => {
    const r = await get('/health');
    const j = JSON.parse(r.text);
    assert(r.status === 200 && j.status === 'ok' && j.available === 56, 'health');
    return `ok, disponibles ${j.available}/32`;
  });

  await check('HTTP', 'GET /stream/movie/tt0137523.json (Fight Club, solo Roku A/B)', async () => {
    const r = await get('/stream/movie/tt0137523.json?debug=1');
    assert(r.status === 200, 'status ' + r.status);
    const j = JSON.parse(r.text);
    assert(Array.isArray(j.streams) && j.streams.length > 0, 'sin streams');
    const classes = (j.report && j.report.classes) || {};
    assert(Object.keys(classes).every((k) => k === 'A' || k === 'B'), 'clases no Roku entregadas: ' + JSON.stringify(classes));
    assert(classes.A > 0, 'sin enlaces Roku A verificados: ' + JSON.stringify(classes));
    for (const s of j.streams) {
      assert(typeof s.name === 'string' && typeof s.title === 'string' && /^https?:\/\//.test(s.url), 'stream invalido: ' + JSON.stringify(s).slice(0, 120));
      assert(!s._jincho, 'campo interno filtrado');
    }
    return `${j.streams.length} streams (A:${classes.A} B:${classes.B}), primer enlace: ${j.streams[0].url.slice(0, 70)}...`;
  });

  await check('HTTP', 'config por ruta /c/<cfg>/stream/movie/tt0137523.json (solo gnula)', async () => {
    const cfg = addon.encodeConfig({ p: ['gnula'], other: false });
    const m = await get(`/c/${cfg}/manifest.json`);
    const mj = JSON.parse(m.text);
    assert(mj.providers.filter((p) => p.enabled).length === 1, 'manifest configurado debe tener 1 proveedor activo');
    const r = await get(`/c/${cfg}/stream/movie/tt0137523.json?debug=1`);
    const j = JSON.parse(r.text);
    assert(Array.isArray(j.streams), 'streams');
    assert(j.report.totalProviders === 1, 'debio consultar solo 1 proveedor, fueron ' + j.report.totalProviders);
    assert(j.streams.length > 0, 'sin streams verificados de gnula');
    assert(j.streams.every((s) => s.name.includes('Gnula')), 'stream de otro proveedor');
    return `${j.streams.length} streams solo de Gnula`;
  });

  await check('HTTP', 'GET /stream/series/tt0903747:1:1.json (Breaking Bad)', async () => {
    const r = await get('/stream/series/tt0903747:1:1.json');
    const j = JSON.parse(r.text);
    assert(r.status === 200 && Array.isArray(j.streams), 'respuesta');
    return `${j.streams.length} streams`;
  });

  await check('HTTP', 'GET /catalog/movie/jincho_peliculas.json', async () => {
    const r = await get('/catalog/movie/jincho_peliculas.json?roku=0');
    const j = JSON.parse(r.text);
    assert(r.status === 200 && Array.isArray(j.metas) && j.metas.length === 20, 'metas: ' + (j.metas && j.metas.length));
    assert(/^tmdb:\d+$/.test(j.metas[0].id) && j.metas[0].poster && j.metas[0].name, 'meta preview incompleto');
    const extra = [];
    for (const p of ['/catalog/movie/jincho_peliculas_tendencias.json?roku=0', '/catalog/series/jincho_series.json?roku=0', '/catalog/series/jincho_doramas.json?roku=0', '/catalog/series/jincho_anime.json?roku=0', '/catalog/series/jincho_donghua.json?roku=0', '/catalog/movie/jincho_peliculas_es.json?roku=0', '/catalog/movie/jincho_peliculas_terror.json?roku=0']) {
      const rr = await get(p);
      const jj = JSON.parse(rr.text);
      assert(jj.metas.length > 0, 'vacio: ' + p);
      extra.push(p.split('/').pop().replace('.json', '') + ':' + jj.metas.length);
    }
    return j.metas.length + ' metas, primero: ' + j.metas[0].id + ' ' + j.metas[0].name + ' | ' + extra.join(' ');
  });

  await check('HTTP', 'GET /catalog/movie/jincho_peliculas/search=matrix.json', async () => {
    const r = await get('/catalog/movie/jincho_peliculas/search=matrix.json');
    const j = JSON.parse(r.text);
    assert(j.metas.length > 0 && /matrix/i.test(j.metas[0].name), 'busqueda sin resultados');
    return j.metas.length + ' metas, primero: ' + j.metas[0].name;
  });

  await check('HTTP', 'filtro Roku de catalogo (?roku=1)', async () => {
    const all = JSON.parse((await get('/catalog/movie/jincho_peliculas/search=matrix.json?roku=0')).text).metas;
    const r = await get('/catalog/movie/jincho_peliculas/search=matrix.json?roku=1');
    const j = JSON.parse(r.text);
    assert(j.metas.length > 0 && j.metas.length <= all.length, 'filtro invalido');
    const ids = new Set(all.map((m) => m.id));
    assert(j.metas.every((m) => ids.has(m.id)), 'metas ajenos al catalogo');
    return all.length + ' -> ' + j.metas.length + ' titulos con enlace Roku verificado';
  });

  await check('HTTP', 'GET /meta/movie/tmdb:550.json', async () => {
    const r = await get('/meta/movie/tmdb:550.json');
    const j = JSON.parse(r.text);
    assert(j.meta && j.meta.id === 'tmdb:550' && j.meta.name && j.meta.poster && Array.isArray(j.meta.genres), 'meta incompleto');
    return j.meta.name + ' | generos: ' + j.meta.genres.join(', ');
  });

  await check('HTTP', 'GET /meta/series/tmdb:1396.json (videos/episodios)', async () => {
    const r = await get('/meta/series/tmdb:1396.json');
    const j = JSON.parse(r.text);
    assert(j.meta && Array.isArray(j.meta.videos) && j.meta.videos.length > 10, 'sin videos');
    assert(j.meta.videos[0].id === 'tmdb:1396:1:1', 'id de episodio: ' + j.meta.videos[0].id);
    return j.meta.videos.length + ' episodios, primero: ' + j.meta.videos[0].id;
  });

  await check('HTTP', 'GET /stream/movie/tmdb:550.json y /c/<cfg>/catalog/series/jincho_series.json', async () => {
    const a = await get('/stream/movie/tmdb:550.json');
    const ja = JSON.parse(a.text);
    assert(a.status === 200 && ja.streams.length > 0, 'stream por id tmdb vacio');
    const cfg = addon.encodeConfig({ p: ['lamovie'] });
    const b = await get('/c/' + cfg + '/catalog/series/jincho_series.json?roku=0');
    const jb = JSON.parse(b.text);
    assert(jb.metas.length === 20, 'catalogo via /c: ' + jb.metas.length);
    return ja.streams.length + ' streams por tmdb:550; catalogo /c OK (' + jb.metas.length + ')';
  });

  await check('HTTP', 'rutas inexistentes y estaticos', async () => {
    const a = await get('/no-existe');
    assert(a.status === 404, '404 esperado');
    const b = await get('/assets/logos/jincho.svg');
    assert(b.status === 200 && b.type.includes('svg'), 'logo');
    return '404 y logo OK';
  });

  server.close();

  // Guardar reporte de proveedores de la busqueda de pelicula
  const reportPath = path.join(ROOT, 'docs', 'REPORTE-PRUEBAS.md');
  const now = new Date().toISOString();
  const lines = [];
  lines.push('# Reporte de pruebas — JINCHO GOLDEN MULTISOURCE', '');
  lines.push(`- Fecha (UTC): ${now}`);
  lines.push(`- Entorno: Node ${process.version} en ${process.platform}`);
  lines.push(`- Resultado global: ${failed === 0 ? '**TODO OK**' : `**${failed} fallo(s)**`} (${results.filter((r) => r.ok).length}/${results.length})`, '');
  lines.push('## Pruebas ejecutadas', '', '| Grupo | Prueba | Resultado | Detalle |', '|---|---|---|---|');
  for (const r of results) lines.push(`| ${r.group} | ${r.name} | ${r.ok ? 'OK' : 'FALLO'} | ${String(r.detail).replace(/\|/g, '\\|').replace(/\n/g, ' ')} |`);
  lines.push('', '## Detalle por proveedor (consultas en vivo)', '');
  for (const [key, data] of Object.entries(liveReports)) {
    lines.push(`### ${key}: ${data.query}`, '', `Total: ${data.streams.length} streams · duplicados eliminados: ${data.report.duplicatesRemoved} · tiempo: ${data.report.ms} ms`, '', '| Proveedor | Consultados | Resultados | Tiempo (ms) | Error |', '|---|---|---|---|---|');
    for (const p of data.report.providers) lines.push(`| ${p.id} | ${p.ok ? 'OK' : 'ERROR'} | ${p.count} | ${p.ms} | ${p.error ? p.error.message : ''} |`);
    lines.push('');
  }
  lines.push('## Pruebas pendientes (requieren dispositivo o despliegue)', '');
  lines.push('- [ ] Instalacion real en la app Nuvio (seccion Addons) desde URL publica HTTPS.');
  lines.push('- [ ] Instalacion real en Stremio y reproduccion en Roku OS (H.264/AAC en MP4/HLS).');
  lines.push('- [ ] Reproduccion efectiva de cada enlace (las pruebas de este reporte verifican disponibilidad de streams y clasificacion, no la reproduccion en Roku).');
  lines.push('- [ ] Despliegue en Vercel/Render (el codigo serverless esta incluido pero no se ha desplegado en esta sesion).');
  lines.push('');
  fs.writeFileSync(reportPath, lines.join('\n'), 'utf8');

  out(`\nResultado: ${results.filter((r) => r.ok).length}/${results.length} OK, ${failed} fallos`);
  out('Reporte: docs/REPORTE-PRUEBAS.md');
  process.exit(failed === 0 ? 0 : 1);
})().catch((err) => {
  console.error('Error fatal en pruebas:', err);
  process.exit(2);
});