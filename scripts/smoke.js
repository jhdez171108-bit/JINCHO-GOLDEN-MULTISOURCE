'use strict';

// Prueba rapida manual: node scripts/smoke.js [movie|tv|anime|donghua] [tmdbId]
const manager = require('../core/provider-manager');
const PRESETS = {
  movie: { tmdbId: '550', type: 'movie' },
  tv: { tmdbId: '1396', type: 'tv', season: 1, episode: 1 },
  anime: { tmdbId: '1429', type: 'tv', season: 1, episode: 1 },
  donghua: { tmdbId: '7120', type: 'tv', season: 1, episode: 1 }
};
(async () => {
  const preset = PRESETS[process.argv[2]] || PRESETS.movie;
  const r = await manager.search({ ...preset, allowOther: true, timeoutMs: 30000 });
  console.log(`\n${r.streams.length} streams en ${r.report.ms} ms`);
  for (const p of r.report.providers) if (p.count || !p.ok) console.log(`  ${p.id}: ${p.ok ? p.count + ' resultados' : 'ERROR ' + p.error.message} (${p.ms} ms)`);
  for (const s of r.streams.slice(0, 20)) {
    console.log(`- [${s._jincho.roku.class}] ${s._jincho.format} ${s._jincho.quality} | ${s._jincho.language.label} | ${s.url.slice(0, 110)}`);
  }
  process.exit(0);
})();