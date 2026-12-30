'use strict';

// Solver de CineFlix (pasa Cloudflare Turnstile con Chrome real). Uso:
//   npm i puppeteer-core
//   set CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe
//   node scripts/cineflix-solver.cjs            (escucha en http://localhost:8795)
// Luego en el addon (Vercel o local): CINEFLIX_SOLVER_URL=http://TU-IP:8795
// GET /?type=movie&id=603  ->  { "streams": [ { name, title, url, quality, language } ] }
const http = require('http');
const path = require('path');

let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) { console.error('Error puppeteer-core:', e && e.message); process.exit(1); }
const fsMod = require('fs');
const CHROME = process.env.CHROME_PATH || (fsMod.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : (fsMod.existsSync('/usr/bin/google-chrome-stable') ? '/usr/bin/google-chrome-stable' : 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'));
const PORT = Number(process.env.SOLVER_PORT || 8795);
const HEADLESS = String(process.env.SOLVER_HEADLESS || '') === '1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let browserPromise = null;
async function getBrowser() {
  if (!browserPromise) {
    browserPromise = puppeteer.launch({
      executablePath: CHROME,
      headless: HEADLESS ? 'new' : false,
      userDataDir: path.join(process.env.TEMP || '/tmp', 'jincho-cineflix-profile'),
      args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--disable-extensions', '--no-first-run', '--disable-background-networking', '--disable-sync', '--disable-software-rasterizer', '--blink-settings=imagesEnabled=false', '--disable-blink-features=AutomationControlled', '--lang=es-MX', '--window-size=900,650', '--window-position=60,60']
    });
  }
  return browserPromise;
}

async function resolve(type, id, season, episode) {
  const browser = await getBrowser();
  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    const of = window.fetch.bind(window);
    window.__cfLog = [];
    window.__cfDone = false;
    window.fetch = async function (...a) {
      const res = await of(...a);
      try {
        const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
        if (u.includes('/fuentes')) {
          const c = res.clone();
          (async () => {
            try { const r = c.body.getReader(); const d = new TextDecoder(); while (true) { const x = await r.read(); if (x.done) break; window.__cfLog.push(d.decode(x.value, { stream: true })); } } catch (e) {}
            window.__cfDone = true;
          })();
        }
      } catch (e) {}
      return res;
    };
  });
  try {
    const url = type === 'tv' ? 'https://cineflix.click/embed/tv/' + id + '/' + (season || 1) + '/' + (episode || 1) : 'https://cineflix.click/embed/movie/' + id;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    for (let i = 0; i < 26; i++) {
      await sleep(1500);
      if (await page.evaluate(() => window.__cfDone)) break;
      if (i >= 2 && i % 3 === 0) {
        try {
          for (const f of page.frames()) {
            if (f.url().includes('challenges.cloudflare.com')) {
              const el = await f.$('input[type=checkbox], label, input');
              if (el) await el.click().catch(() => {});
            }
          }
        } catch (e) {}
      }
    }
    const log = await page.evaluate(() => window.__cfLog.join(''));
    const re = /data: (\{"sources":\[.*?\]\})/g;
    let m; const streams = [];
    while ((m = re.exec(log))) {
      try {
        for (const s of JSON.parse(m[1]).sources) {
          if (!s || !s.url) continue;
          let meta = {};
          try { meta = JSON.parse(Buffer.from(String(s.url).split('/sp/hls/')[1].split('.')[0].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')); } catch (e) {}
          const audio = Array.isArray(s.audio) ? s.audio : (meta.a ? [meta.a.toUpperCase()] : []);
          const lang = audio.some((a) => /ES-419|LAT/i.test(a)) ? 'Latino' : (audio.includes('ES') ? 'Castellano' : undefined);
          streams.push({ name: 'CineFlix', title: 'CineFlix ' + (s.quality || '') + ' (' + audio.join('/') + ')', url: 'https://cineflix.click' + s.url, quality: s.quality || undefined, language: lang });
        }
      } catch (e) {}
    }
    return streams;
  } finally {
    await page.close().catch(() => {});
  }
}

async function cliOnce() {
  const type = process.argv[3] === 'tv' ? 'tv' : 'movie';
  const id = String(process.argv[4] || '').replace(/[^0-9]/g, '');
  const season = Number(process.argv[5]) || 1;
  const episode = Number(process.argv[6]) || 1;
  try {
    const streams = await resolve(type, id, season, episode);
    console.log('CINEFLIX_JSON:' + JSON.stringify({ streams }));
  } catch (e) {
    console.log('CINEFLIX_JSON:' + JSON.stringify({ streams: [], error: String(e && e.message ? e.message : e) }));
  }
  try { const b = await getBrowser(); await b.close(); } catch (e) {}
  process.exit(0);
}
if (process.argv[2] === '--once') { cliOnce(); } else {
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost');
  const type = u.searchParams.get('type') === 'tv' ? 'tv' : 'movie';
  const id = String(u.searchParams.get('id') || '').replace(/[^0-9]/g, '');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');
  if (!id) { res.writeHead(400); return res.end(JSON.stringify({ error: 'id requerido' })); }
  try {
    const streams = await resolve(type, id, Number(u.searchParams.get('season')) || 1, Number(u.searchParams.get('episode')) || 1);
    res.writeHead(200);
    res.end(JSON.stringify({ streams }));
  } catch (e) {
    res.writeHead(502);
    res.end(JSON.stringify({ error: String(e && e.message ? e.message : e), streams: [] }));
  }
}).listen(PORT, () => console.log('[cineflix-solver] http://localhost:' + PORT));
}