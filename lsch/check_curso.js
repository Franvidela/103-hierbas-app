global.window = {};
require("./data/senas.js");
require("./data/curso.js");
const S = window.LSCH_DATA.senas;
const C = window.SENARIO_CURSO;
const names = new Set(S.map(s => s.glosa));
let bad = 0;
for (const l of C.lecciones) {
  for (const g of l.senas) if (!names.has(g)) { console.log("FALTA", l.id, g); bad++; }
  for (const g of (l.frase.glosas || [])) if (!/^[A-Z]$/.test(g) && !names.has(g)) { console.log("FALTA frase", l.id, g); bad++; }
}
console.log("lecciones", C.lecciones.length, "etapas", C.etapas.length, "errores", bad);
const ids = C.lecciones.map(l=>l.id); console.log("ids duplicados", ids.length - new Set(ids).size);
console.log("senas unicas usadas", new Set(C.lecciones.flatMap(l=>l.senas)).size);
