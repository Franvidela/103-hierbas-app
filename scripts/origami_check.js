/* Valida las secuencias y genera una hoja de contacto de todos los diagramas. */
const fs = require('fs');
const path = require('path');
const base = path.resolve(__dirname, '..', 'origami');
const D = require(path.join(base, 'js', 'diagrama.js'));
const DIAGRAMAS = require(path.join(base, 'data', 'diagramas.js'));
globalThis.window = globalThis;
require(path.join(base, 'data', 'modelos.js'));
const MODELOS = globalThis.MODELOS;

let errores = 0;
function check(cond, msg) { if (!cond) { errores++; console.log('ERROR:', msg); } }

// 0. Las claves C.* y A.* usadas en las secuencias deben existir.
const src = fs.readFileSync(path.join(base, 'data', 'diagramas.js'), 'utf8');
const used = new Set();
for (const m of src.matchAll(/\b([CA])\.([a-zA-Z0-9_]+)/g)) used.add(m[1] + '.' + m[2]);
const cBlock = src.slice(src.indexOf('var C = {'), src.indexOf('var A = {'));
const aBlock = src.slice(src.indexOf('var A = {'), src.indexOf('/* ---------- formas'));
const defined = new Set();
for (const m of cBlock.matchAll(/^\s*([a-zA-Z0-9_]+):/gm)) defined.add('C.' + m[1]);
for (const m of aBlock.matchAll(/^\s*([a-zA-Z0-9_]+):/gm)) defined.add('A.' + m[1]);
for (const u of used) check(defined.has(u), 'clave de doblez sin definir: ' + u);

function validSegment(seg) {
  return Array.isArray(seg) && seg.length === 2 &&
    seg.every(function (p) { return Array.isArray(p) && p.length === 2 && p.every(Number.isFinite); });
}

// 1. Cada modelo con diagrama debe tener la secuencia.
for (const m of MODELOS) {
  if (!m.diagrama) { console.log('SIN DIAGRAMA:', m.id); continue; }
  const d = DIAGRAMAS[m.diagrama];
  check(!!d, `falta la secuencia ${m.diagrama} del modelo ${m.id}`);
  if (!d) continue;
  check(d.ops.length >= 3, `${m.diagrama}: muy pocos pasos`);
  for (let i = 0; i < d.ops.length; i++) {
    const op = d.ops[i];
    check(!!op.txt, `${m.diagrama} paso ${i + 1}: sin texto`);
    if (op.t === 'state') {
      check(Array.isArray(op.facets) && op.facets.length > 0, `${m.diagrama} paso ${i + 1}: forma vacía`);
      if (op.crease) check(validSegment(op.crease), `${m.diagrama} paso ${i + 1}: línea de doblez inválida`);
      if (op.arrow) check(validSegment(op.arrow), `${m.diagrama} paso ${i + 1}: flecha inválida`);
      for (const f of op.facets) {
        check(f.p.length >= 3, `${m.diagrama} paso ${i + 1}: polígono con menos de 3 puntos`);
        for (const p of f.p) {
          check(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${m.diagrama} paso ${i + 1}: coordenada inválida`);
          check(p[0] >= -0.02 && p[0] <= 1.02 && p[1] >= -0.02 && p[1] <= 1.02, `${m.diagrama} paso ${i + 1}: punto fuera del marco (${p})`);
        }
      }
    }
    if (op.t === 'fold') {
      const before = D.buildFacets(d, i);
      const after = D.buildFacets(d, i + 1);
      const areaB = before.reduce((s, f) => s + Math.abs(D._geom.area(f.p)), 0);
      const areaA = after.reduce((s, f) => s + Math.abs(D._geom.area(f.p)), 0);
      check(areaB > 0.01 && areaA > 0.01, `${m.diagrama} paso ${i + 1}: el papel desaparece`);
      check(Math.abs(areaB - areaA) / areaB < 0.25, `${m.diagrama} paso ${i + 1}: cambio de área raro ${areaB.toFixed(2)} -> ${areaA.toFixed(2)}`);
    }
    // Renderiza sin lanzar.
    const svg = D.stepSvg(d, i, { size: 200, front: '#e8c9a0', back: '#c08b5c' });
    check(svg.startsWith('<svg') && svg.includes('</svg>'), `${m.diagrama} paso ${i + 1}: svg inválido`);
  }
  D.stepSvg(d, d.ops.length, { size: 200, front: '#e8c9a0', back: '#c08b5c' });
}

// 2. Hoja de contacto.
let html = `<!doctype html><meta charset="utf-8"><style>
body{font:14px system-ui;background:#f7f2e7;margin:20px;color:#241f1a}
h2{font-size:15px;margin:24px 0 6px}
.row{display:flex;gap:10px;flex-wrap:wrap}
.cell{background:#fffdf7;border:1px solid #e5dcc9;border-radius:12px;padding:6px;width:150px}
.cell svg{display:block;width:100%;height:auto;background:#fffdf7;border-radius:8px}
.cell small{display:block;margin-top:5px;color:#6f665a;line-height:1.25;font-size:10px}
</style><body>`;

for (const m of MODELOS) {
  if (!m.diagrama || !DIAGRAMAS[m.diagrama]) continue;
  const d = DIAGRAMAS[m.diagrama];
  html += `<h2>${m.id} <small>(${m.nombre} · ${d.ops.length} pasos)</small></h2><div class="row">`;
  for (let i = 0; i <= d.ops.length; i++) {
    html += `<div class="cell">${D.stepSvg(d, i, { size: 150, front: '#e8c9a0', back: '#c08b5c', frame: d.frame || null })}<small>${i + 1}. ${(d.ops[i] && d.ops[i].txt) || 'Figura terminada'}</small></div>`;
  }
  html += '</div>';
}
html += '</body>';
fs.writeFileSync(path.join(base, '_test.html'), html, 'utf8');

// Hojas por categoría, más cómodas para revisar en capturas.
for (const cat of globalThis.CATEGORIAS || []) {
  let page = html.slice(0, html.indexOf('<body>') + 6);
  for (const m of MODELOS.filter((x) => x.cat === cat.id && x.diagrama && DIAGRAMAS[x.diagrama])) {
    const d = DIAGRAMAS[m.diagrama];
    page += `<h2>${m.id} <small>(${m.nombre} · ${d.ops.length} pasos)</small></h2><div class="row">`;
    for (let i = 0; i <= d.ops.length; i++) {
      page += `<div class="cell">${D.stepSvg(d, i, { size: 150, front: '#e8c9a0', back: '#c08b5c', frame: d.frame || null })}<small>${i + 1}. ${(d.ops[i] && d.ops[i].txt) || 'Figura terminada'}</small></div>`;
    }
    page += '</div>';
  }
  page += '</body>';
  fs.writeFileSync(path.join(base, '_test-' + cat.id + '.html'), page, 'utf8');
}

console.log('errores:', errores);
console.log('html:', path.join(base, '_test.html'));
