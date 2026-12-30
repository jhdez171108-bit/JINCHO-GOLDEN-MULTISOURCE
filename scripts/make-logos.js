'use strict';

// Genera iconos SVG locales (iniciales + color estable) para cada proveedor y el logo principal.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets', 'logos');
fs.mkdirSync(OUT, { recursive: true });
const providers = JSON.parse(fs.readFileSync(path.join(ROOT, 'config', 'providers.json'), 'utf8'));

function hslToHex(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function initials(name) {
  const words = String(name).replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

for (const p of providers) {
  const hue = hash(p.id) % 360;
  const c1 = hslToHex(hue, 72, 56);
  const c2 = hslToHex((hue + 40) % 360, 72, 38);
  const txt = initials(p.name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="96" height="96" rx="22" fill="url(#g)"/><rect x="4" y="4" width="88" height="88" rx="19" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/><text x="48" y="60" text-anchor="middle" font-family="Segoe UI,Arial,sans-serif" font-weight="800" font-size="${txt.length > 2 ? 30 : 38}" fill="#fff">${txt}</text></svg>`;
  fs.writeFileSync(path.join(OUT, `${p.id}.svg`), svg, 'utf8');
}

const main = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f5c451"/><stop offset="1" stop-color="#b7791f"/></linearGradient></defs><rect width="128" height="128" rx="28" fill="#0b0d12"/><rect x="6" y="6" width="116" height="116" rx="24" fill="none" stroke="url(#a)" stroke-width="4"/><rect x="22" y="30" width="84" height="56" rx="10" fill="url(#a)"/><polygon points="54,44 54,72 80,58" fill="#0b0d12"/><rect x="34" y="96" width="60" height="8" rx="4" fill="#f5c451"/></svg>`;
fs.writeFileSync(path.join(OUT, 'jincho.svg'), main, 'utf8');
const bg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><radialGradient id="r" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="#3a2d0e"/><stop offset="1" stop-color="#0b0d12"/></radialGradient></defs><rect width="1280" height="720" fill="url(#r)"/><circle cx="640" cy="300" r="150" fill="none" stroke="#f5c451" stroke-opacity=".25" stroke-width="2"/><circle cx="640" cy="300" r="220" fill="none" stroke="#f5c451" stroke-opacity=".12" stroke-width="2"/></svg>`;
fs.writeFileSync(path.join(OUT, 'jincho-bg.svg'), bg, 'utf8');
console.log(`logos generados: ${providers.length + 2}`);