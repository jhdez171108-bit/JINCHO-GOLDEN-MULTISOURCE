'use strict';

// Entrada serverless para Vercel (mismo router que el servidor Node local).
const { handle } = require('../src/router');

module.exports = async function handler(req, res) {
  const started = Date.now();
  try {
    const result = await handle({ method: req.method, url: req.url, headers: req.headers });
    let count = '';
    try {
      if (typeof result.body === 'string' && result.body.startsWith('{"streams"')) {
        const parsed = JSON.parse(result.body);
        count = ` streams=${Array.isArray(parsed.streams) ? parsed.streams.length : '?'}`;
      }
    } catch (e) { /* ignora */ }
    console.log(`[req] ${req.method} ${req.url} -> ${result.status} ${Date.now() - started}ms${count}`);
    res.writeHead(result.status, result.headers);
    res.end(req.method === 'HEAD' ? undefined : result.body);
  } catch (err) {
    console.error(`[req] ${req.method} ${req.url} -> 500 ${Date.now() - started}ms ${err && err.message ? err.message : err}`);
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ error: 'Error interno', detail: String(err && err.message ? err.message : err) }));
  }
};