/* Contact sheet de prueba: node scripts/origami_test.js */
const fs = require('fs');
const path = require('path');
const D = require('../origami/js/diagrama.js');
const DIAGRAMAS = require('../origami/data/diagramas.js');

let html = `<!doctype html><meta charset="utf-8"><style>
body{font:14px system-ui;background:#f7f2e7;margin:24px;color:#241f1a}
h2{font-size:15px;margin:26px 0 6px}
.row{display:flex;gap:12px;flex-wrap:wrap}
.cell{background:#fffdf7;border:1px solid #e5dcc9;border-radius:14px;padding:8px;width:160px}
.cell svg{display:block;width:100%;height:auto;background:#fffdf7;border-radius:8px}
.cell small{display:block;margin-top:6px;color:#6f665a;line-height:1.3;font-size:10.5px}
</style><body>`;

for (const [id, model] of Object.entries(DIAGRAMAS)) {
  html += `<h2>${model.nombre} <small style="font-weight:400;color:#8a7f70">(${id})</small></h2><div class="row">`;
  for (let i = 0; i <= model.ops.length; i++) {
    html += `<div class="cell">${D.stepSvg(model, i, { size: 160, front: '#cf4b34' })}<small>${i + 1}. ${(model.ops[i] && model.ops[i].txt) || 'Figura terminada'}</small></div>`;
  }
  html += '</div>';
}
html += '</body>';
const out = path.join(__dirname, '..', 'origami', '_test.html');
fs.writeFileSync(out, html, 'utf8');
console.log(out);
