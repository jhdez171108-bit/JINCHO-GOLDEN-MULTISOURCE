'use strict';

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderPage(data) {
  const baseUrl = String(data.baseUrl || '').replace(/\/+$/, '');
  const providers = data.providers || [];
  const labels = data.labels || {};
  const categories = data.categories || [];
  const safeJson = JSON.stringify({ providers, categories, labels, baseUrl }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>JINCHO GOLDEN MULTISOURCE · Proveedores</title>
<style>
:root{--bg:#0b0d12;--panel:#141823;--panel2:#1b2130;--line:#28303f;--txt:#edf1f7;--mut:#93a0b4;--gold:#f5c451;--gold2:#d9a52e;--ok:#3ddc84;--bad:#ff5c6c;--blue:#4da3ff}
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:radial-gradient(1200px 500px at 50% -100px,#241f10 0,var(--bg) 60%);color:var(--txt)}
header{padding:28px 20px 10px;max-width:1180px;margin:0 auto;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
header img{width:64px;height:64px;border-radius:16px;box-shadow:0 0 30px rgba(245,196,81,.35)}
h1{margin:0;font-size:26px;letter-spacing:.5px}h1 span{color:var(--gold)}
.sub{color:var(--mut);font-size:14px;margin-top:4px}
main{max-width:1180px;margin:0 auto;padding:10px 20px 60px}
.bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:16px 0;position:sticky;top:0;z-index:5;background:rgba(11,13,18,.92);backdrop-filter:blur(6px);padding:12px 0;border-bottom:1px solid var(--line)}
button{cursor:pointer;border:1px solid var(--line);background:var(--panel2);color:var(--txt);border-radius:10px;padding:9px 14px;font-size:14px;font-weight:600;transition:.15s}
button:hover{border-color:var(--gold);color:var(--gold)}button.primary{background:linear-gradient(180deg,var(--gold),var(--gold2));color:#191300;border:0}button.primary:hover{filter:brightness(1.08);color:#191300}
.pill{margin-left:auto;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:8px 14px;font-size:14px;font-weight:700}.pill b{color:var(--gold)}
h2{font-size:15px;letter-spacing:1.5px;color:var(--gold);margin:28px 0 12px;display:flex;gap:10px;align-items:center}h2 i{flex:1;height:1px;background:var(--line);display:block}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(255px,1fr));gap:12px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;gap:12px;align-items:flex-start;transition:.15s}
.card.on{border-color:rgba(245,196,81,.55);box-shadow:0 0 0 1px rgba(245,196,81,.15) inset}
.card .ic{width:42px;height:42px;border-radius:11px;flex:0 0 42px}
.card .t{flex:1;min-width:0}.card .nm{font-weight:700;font-size:15px;display:flex;gap:6px;align-items:center}
.card .ds{color:var(--mut);font-size:12px;line-height:1.35;margin-top:3px;max-height:50px;overflow:hidden}
.tags{display:flex;gap:5px;flex-wrap:wrap;margin-top:8px}
.tag{font-size:10.5px;font-weight:700;padding:2px 7px;border-radius:999px;border:1px solid var(--line);color:var(--mut);background:var(--panel2)}
.tag.l{color:var(--blue);border-color:rgba(77,163,255,.4)}.tag.f{color:var(--ok);border-color:rgba(61,220,132,.35)}.tag.v{color:var(--mut)}
.sw{position:relative;width:44px;height:24px;flex:0 0 44px;border-radius:999px;background:#2a3242;cursor:pointer;transition:.15s;border:1px solid var(--line)}
.sw::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#8a96a8;transition:.15s}
.card.on .sw{background:rgba(245,196,81,.28);border-color:var(--gold)}.card.on .sw::after{left:22px;background:var(--gold)}
.opt{display:flex;gap:18px;flex-wrap:wrap;margin:14px 0;color:var(--mut);font-size:13.5px}.opt label{display:flex;gap:7px;align-items:center;cursor:pointer}
.out{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:22px}
.out code{display:block;background:#0d1017;border:1px solid var(--line);border-radius:9px;padding:11px;color:var(--gold);word-break:break-all;font-size:13px;margin:10px 0}
.out .row{display:flex;gap:10px;flex-wrap:wrap}
footer{color:var(--mut);text-align:center;font-size:12px;padding:20px}
a{color:var(--gold)}
</style>
</head>
<body>
<header>
  <img src="assets/logos/jincho.svg" alt="JINCHO">
  <div>
    <h1>JINCHO <span>GOLDEN</span> MULTISOURCE</h1>
    <div class="sub">Administrador de proveedores · Películas, series, anime y donghua en español · Compatibilidad Roku OS</div>
  </div>
</header>
<main>
  <div class="bar">
    <button id="all">Seleccionar todos</button>
    <button id="none">Desactivar todos</button>
    <button id="latino">Orden idioma: Latino primero</button>
    <div class="pill">Proveedores activos: <b id="cnt">0</b> / <span id="tot">0</span></div>
  </div>
  <div class="opt">
    <label><input type="checkbox" id="other"> Incluir otros idiomas (además de español / subtitulado)</label>
    <label><input type="checkbox" id="validate"> Validar enlaces por HTTP antes de devolverlos (más lento)</label>
    <label><input type="checkbox" id="roku" checked> Filtrar catálogo: ocultar títulos sin enlace Roku OS verificado</label>
  </div>
  <div id="cats"></div>
  <div class="out">
    <b>URL del addon con tu selección</b>
    <code id="url">—</code>
    <div class="row">
      <button class="primary" id="copy">Copiar URL</button>
      <button id="stremio">Abrir en Stremio</button>
      <button id="nuvio">Copiar para Nuvio (Addons)</button>
      <button id="base">Usar URL sin configuración (todos por defecto)</button>
    </div>
    <div class="sub" style="margin-top:10px">Stremio: Addons → Instalar desde URL. Nuvio: Ajustes → Addons → añadir repositorio/endpoint con la URL del manifest.</div>
  </div>
</main>
<footer>JINCHO GOLDEN MULTISOURCE · Interfaz de administración separada del motor de búsqueda</footer>
<script>
const DATA = ${safeJson};
const state = new Set(DATA.providers.filter(p => p.enabled).map(p => p.id));
const catsEl = document.getElementById('cats');
const esc = s => String(s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function tagList(p){
  const lang = (p.languages||[]).map(l => '<span class="tag l">'+(l==='es'?'ES':esc(l))+'</span>').join('');
  const fmt = (p.formats||[]).map(f => '<span class="tag f">'+esc(f).toUpperCase()+'</span>').join('');
  const typ = (p.supportedTypes||[]).map(t => '<span class="tag v">'+(t==='tv'?'SERIE':'PELI')+'</span>').join('');
  return '<span class="tag v">v'+esc(p.version)+'</span>'+lang+fmt+typ;
}
function render(){
  catsEl.innerHTML = DATA.categories.map(cat => {
    const list = DATA.providers.filter(p => p.category === cat);
    return '<h2>'+esc(DATA.labels[cat]||cat)+'<i></i><small style="color:var(--mut);font-weight:500">'+list.length+' proveedores</small></h2>' +
      '<div class="grid">' + list.map(p =>
        '<div class="card'+(state.has(p.id)?' on':'')+'" data-id="'+esc(p.id)+'">' +
        '<img class="ic" src="'+esc(p.logo)+'" onerror="this.src=\\'assets/logos/jincho.svg\\'" alt="">' +
        '<div class="t"><div class="nm">'+esc(p.name)+'</div><div class="ds">'+esc(p.description)+'</div><div class="tags">'+tagList(p)+'</div></div>' +
        '<div class="sw" role="switch" aria-checked="'+(state.has(p.id))+'"></div></div>').join('') +
      '</div>';
  }).join('');
  document.getElementById('cnt').textContent = state.size;
  document.getElementById('tot').textContent = DATA.providers.length;
  updateUrl();
}
function b64url(obj){ return btoa(unescape(encodeURIComponent(JSON.stringify(obj)))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,''); }
function currentCfg(){
  const cfg = { v: 1, p: Array.from(state) };
  cfg.other = document.getElementById('other').checked;
  cfg.validate = document.getElementById('validate').checked;
  cfg.roku = document.getElementById('roku').checked;
  cfg.prefer = 'es';
  return cfg;
}
function updateUrl(){
  const u = DATA.baseUrl + '/c/' + b64url(currentCfg()) + '/manifest.json';
  document.getElementById('url').textContent = u;
  return u;
}
catsEl.addEventListener('click', e => {
  const card = e.target.closest('.card'); if(!card) return;
  const id = card.dataset.id;
  if (state.has(id)) state.delete(id); else state.add(id);
  render();
});
document.getElementById('all').onclick = () => { DATA.providers.forEach(p => state.add(p.id)); render(); };
document.getElementById('none').onclick = () => { state.clear(); render(); };
document.getElementById('other').onchange = updateUrl;
document.getElementById('validate').onchange = updateUrl;
document.getElementById('roku').onchange = updateUrl;
document.getElementById('copy').onclick = async () => { const u = updateUrl(); try{ await navigator.clipboard.writeText(u); }catch(e){} document.getElementById('copy').textContent='Copiado'; setTimeout(()=>document.getElementById('copy').textContent='Copiar URL',1500); };
document.getElementById('nuvio').onclick = async () => { const u = updateUrl(); try{ await navigator.clipboard.writeText(u); }catch(e){} };
document.getElementById('stremio').onclick = () => { const u = updateUrl().replace(/^https?:\\/\\//,'stremio://'); window.location.href = u; };
document.getElementById('base').onclick = () => { document.getElementById('url').textContent = DATA.baseUrl + '/manifest.json'; };
render();
</script>
</body>
</html>`;
}

module.exports = { renderPage, escapeHtml };