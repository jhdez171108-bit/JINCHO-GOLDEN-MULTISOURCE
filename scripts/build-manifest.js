'use strict';

// Genera el manifest.json estatico (configuracion por defecto: todos los proveedores habilitados).
const fs = require('fs');
const path = require('path');
const addon = require('../src/addon');

const ROOT = path.join(__dirname, '..');
const manifest = addon.buildManifest(process.env.ADDON_BASE_URL || '', addon.normalizeConfig({}));
fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`manifest.json generado: ${manifest.providers.length} proveedores, ${manifest.categories.length} categorias`);