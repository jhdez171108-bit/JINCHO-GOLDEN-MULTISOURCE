'use strict';

const http = require('http');
const { handle } = require('./router');

const PORT = Number(process.env.PORT || 7000);
const HOST = process.env.HOST || '0.0.0.0';

const server = http.createServer(async (req, res) => {
  try {
    const result = await handle({ method: req.method, url: req.url, headers: req.headers, baseUrl: `http://${req.headers.host || 'localhost:' + PORT}` });
    res.writeHead(result.status, result.headers);
    if (req.method === 'HEAD') res.end();
    else res.end(result.body);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify({ error: 'Error interno', detail: String(err && err.message ? err.message : err) }));
  }
});

server.listen(PORT, HOST, () => {
  console.log(`[JINCHO GOLDEN MULTISOURCE] Addon escuchando en http://localhost:${PORT}`);
  console.log(`  Manifest:  http://localhost:${PORT}/manifest.json`);
  console.log(`  Configurar: http://localhost:${PORT}/configure`);
});

module.exports = server;