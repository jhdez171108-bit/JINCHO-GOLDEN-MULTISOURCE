'use strict';

const assert = require('assert');
const { strictProbePasses } = require('../core/availability');

const hls = { _jincho: { roku: { format: 'hls' } } };
const mp4Known = { _jincho: { roku: { format: 'mp4', codecs: { video: ['H.264/AVC'], audio: ['AAC'] } } } };
const mp4Unknown = { _jincho: { roku: { format: 'mp4', codecs: { video: [], audio: [] } } } };

const tests = [
  ['HLS directo AVC + AAC', hls, { ok: true, mode: 'none', kind: 'hls', codec: 'avc1.64001f,mp4a.40.2' }, true],
  ['HLS sin codecs identificados', hls, { ok: true, mode: 'none', kind: 'hls', codec: null }, false],
  ['HLS HEVC', hls, { ok: true, mode: 'none', kind: 'hls', codec: 'hvc1.1.6.L93.B0,mp4a.40.2', codecRestricted: true }, false],
  ['HLS requiere cabeceras', hls, { ok: true, mode: 'headers', kind: 'hls', codec: 'avc1.64001f,mp4a.40.2' }, false],
  ['HLS caído', hls, { ok: false, mode: 'none', kind: 'hls' }, false],
  ['MP4 con H.264 + AAC declarados', mp4Known, { ok: true, mode: 'none', kind: 'mp4' }, true],
  ['MP4 sin codecs conocidos', mp4Unknown, { ok: true, mode: 'none', kind: 'mp4' }, false],
  ['DASH no verificado', hls, { ok: true, mode: 'none', kind: 'dash' }, false]
];

for (const [name, stream, probe, expected] of tests) {
  const actual = strictProbePasses(stream, probe);
  assert.strictEqual(actual, expected, name + ': esperado ' + expected + ', recibido ' + actual);
  process.stdout.write('[OK] ' + name + '\n');
}
process.stdout.write('\n' + tests.length + ' pruebas estrictas Roku superadas.\n');
