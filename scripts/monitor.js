'use strict';

// Monitor externo: comprueba /health y refresca la cache con /monitor/warm.
// Uso: node scripts/monitor.js [--url https://jincho-golden-multisource.vercel.app] [--interval 10] [--level 1] [--once]
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
function arg(name, def) { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : def; }
const URL_BASE = String(arg('url', process.env.ADDON_URL || 'https://jincho-golden-multisource.vercel.app')).replace(/\/+$/, '');
const INTERVAL_MIN = Math.max(1, Number(arg('interval', 10)));
const LEVEL = Number(arg('level', 1));
const ONCE = args.includes('--once');
const STATE_FILE = path.join(__dirname, '..', '.monitor-state.json');

async function getJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs || 30000);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json', 'User-Agent': 'JinchoMonitor/1.0' }, signal: ctrl.signal });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch (e) { json = null; }
    return { ok: res.ok, status: res.status, json, text };
  } catch (err) {
    return { ok: false, status: 0, json: null, text: String(err && err.message ? err.message : err) };
  } finally {
    clearTimeout(timer);
  }
}

function log(msg) { console.log(`[monitor ${new Date().toISOString()}] ${msg}`); }

function saveState(state) {
  try { fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8'); } catch (e) { /* opcional */ }
}

async function cycle() {
  const state = { lastRun: new Date().toISOString(), url: URL_BASE, checks: [], healthy: false, refreshes: 0, failures: 0 };
  let health = null;
  for (let attempt = 1; attempt <= 3; attempt++) {
    health = await getJson(`${URL_BASE}/health`, 25000);
    state.checks.push({ attempt, status: health.status, ok: health.ok });
    if (health.ok) break;
    if (attempt < 3) await new Promise((r) => setTimeout(r, 5000 * attempt));
  }
  if (!health.ok) {
    state.failures = 1;
    log(`ALERTA: /health fallo tras 3 intentos (status ${health.status}): ${health.text.slice(0, 160)}`);
    saveState(state);
    return state;
  }
  state.healthy = true;
  const warm = await getJson(`${URL_BASE}/monitor/warm?level=${LEVEL}`, 240000);
  if (warm.ok && warm.json) {
    state.refreshes = 1;
    state.warm = { catalogs: (warm.json.catalogs || []).map((c) => `${c.id}:${c.count != null ? c.count : 'ERR'}`), metas: warm.json.metas, streams: warm.json.streams, ms: warm.json.ms };
    log(`OK | /health ${health.status} | cacheados: catalogos=${state.warm.catalogs.join(',')} metas=${warm.json.metas.ok}/${warm.json.metas.total} streams=${(warm.json.streams || []).length} | ${warm.json.ms} ms`);
  } else {
    state.failures = 1;
    log(`ALERTA: /monitor/warm fallo (status ${warm.status}): ${warm.text.slice(0, 160)}`);
  }
  saveState(state);
  return state;
}

(async () => {
  if (ONCE) {
    const s = await cycle();
    process.exit(s.healthy && !s.failures ? 0 : 1);
  }
  log(`iniciando monitor -> ${URL_BASE} cada ${INTERVAL_MIN} min (level ${LEVEL})`);
  await cycle();
  setInterval(() => { cycle().catch((err) => log('error ciclo: ' + (err && err.message ? err.message : err))); }, INTERVAL_MIN * 60000);
})();