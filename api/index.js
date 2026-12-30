'use strict';

// Entrada serverless para Vercel (mismo router que el servidor Node local).
const { handle } = require('../src/router');

module.exports = async function handler(req, res) {
  try {
    const result = await handle({ method: req.method, url: req.url, headers: req.headers });
    res.writeHead(result.status, result.headers);
    res.end(req.method === 'HEAD' ? undefined : result.body);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ error: 'Error interno', detail: String(err && err.message ? err.message : err) }));
  }
};