'use strict';

// Orden de prioridad exigido: 1) espanol latino 2) espanol castellano 3) audio original subtitulado en espanol 4) otros.
// Solo se etiqueta "latino" cuando hay evidencia textual en los datos devueltos por el proveedor.
const LATINO_RX = /\b(latino|latina|latam|es[-_]419|es[-_](mx|ar|co|cl|pe|ve|uy|py|bo|ec|do|gt|hn|ni|cr|pa|pr)|spanish[-_ ]?lat|audio latino|dual latino)\b/i;
const CASTELLANO_RX = /\b(castellano|es[-_]es|espa[nñ]a|spain|peninsular)\b/i;
const SUB_RX = /\b(sub(titulado|titulada|titles?|s)?|vose|subt[ií]tulos?|original)\b/i;
const OTHER_RX = /\b(english|ingl[eé]s|portugu[eê]s|portugues|french|franc[eé]s|german|alem[aá]n|italian|italiano|japanese|japon[eé]s|korean|coreano|hindi|turkish|turco|russian|ruso|arabic|[aá]rabe|multi|dual audio)\b/i;
const ES_GENERIC_RX = /\b(espa[nñ]ol|spanish|spa|esp|es)\b/i;

const TIER = { latino: 0, castellano: 1, subtitulado: 2, es: 3, desconocido: 3, otro: 4 };
const LABEL = {
  latino: 'Español latino',
  castellano: 'Español castellano',
  subtitulado: 'Audio original + subtítulos en español',
  es: 'Español (variante no declarada)',
  desconocido: 'Idioma no declarado',
  otro: 'Otro idioma'
};

function detectCode(text) {
  const t = String(text || '');
  if (/portugu/i.test(t)) return 'pt';
  if (/ingles|english/i.test(t)) return 'en';
  if (/japon|japanese/i.test(t)) return 'ja';
  if (/coreano|korean/i.test(t)) return 'ko';
  return null;
}

function classifyText(text) {
  const t = String(text || '');
  if (!t.trim()) return null;
  if (LATINO_RX.test(t)) return { tier: 'latino', code: 'es-419', evidence: (t.match(LATINO_RX) || [])[0] };
  if (CASTELLANO_RX.test(t)) return { tier: 'castellano', code: 'es-ES', evidence: (t.match(CASTELLANO_RX) || [])[0] };
  if (SUB_RX.test(t) && /\b(sub|vose|subt)/i.test(t)) return { tier: 'subtitulado', code: 'es-sub', evidence: (t.match(SUB_RX) || [])[0] };
  if (OTHER_RX.test(t)) return { tier: 'otro', code: detectCode(t) || 'other', evidence: (t.match(OTHER_RX) || [])[0] };
  if (ES_GENERIC_RX.test(t)) return { tier: 'es', code: 'es', evidence: (t.match(ES_GENERIC_RX) || [])[0] };
  return null;
}

// Campos revisados en orden: idioma explicito del proveedor, luego titulo/descripcion.
function inferLanguage(stream) {
  const s = stream || {};
  const fields = [s.language, s.lang, s.languageLabel, s.audio, s.title, s.name, s.description].filter(Boolean).map(String);
  for (const field of fields) {
    const res = classifyText(field);
    if (res) return { tier: res.tier, code: res.code, label: LABEL[res.tier], evidence: res.evidence, tierIndex: TIER[res.tier] };
  }
  return { tier: 'desconocido', code: 'und', label: LABEL.desconocido, evidence: null, tierIndex: TIER.desconocido };
}

function filterAndSort(streams, options) {
  const o = options || {};
  const allowOther = o.allowOther !== false;
  const kept = [];
  let filteredOut = 0;
  for (const s of streams || []) {
    const lang = s._jincho && s._jincho.language ? s._jincho.language : inferLanguage(s);
    if (lang.tier === 'otro' && !allowOther) { filteredOut++; continue; }
    kept.push({ stream: s, lang });
  }
  const priorKnown = o.preferCode ? String(o.preferCode).toLowerCase() : null;
  kept.sort((a, b) => {
    const ta = a.lang.tierIndex, tb = b.lang.tierIndex;
    if (ta !== tb) return ta - tb;
    if (priorKnown) {
      const pa = String(a.lang.code || '').toLowerCase().startsWith(priorKnown) ? 0 : 1;
      const pb = String(b.lang.code || '').toLowerCase().startsWith(priorKnown) ? 0 : 1;
      if (pa !== pb) return pa - pb;
    }
    return 0;
  });
  return { streams: kept.map((k) => k.stream), filteredOut };
}

module.exports = { inferLanguage, classifyText, filterAndSort, TIER, LABEL };