import potrace from 'potrace';
import fs from 'fs';
import { promisify } from 'util';
const trace = (file) => new Promise((ok, ko) => {
  const t = new potrace.Potrace({ threshold: 128, turdSize: 14, optTolerance: 0.25 });
  t.loadImage(file, (e) => e ? ko(e) : ok({ d: t.getPathTag().match(/ d="([^"]+)"/)[1], w: t._luminanceData.width, h: t._luminanceData.height }));
});
const round = (d) => d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n * 10) / 10));
const arte = {};
for (const f of fs.readdirSync('fonte/mask').sort()) {
  const [name, color] = f.replace('.png', '').split('-');
  const r = await trace('fonte/mask/' + f);
  arte[name] ??= { w: r.w, h: r.h, capas: [] };
  arte[name].capas.push({ c: color || 'mono', d: name === 'emblema' ? r.d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n))) : round(r.d) });
}
const C = { mono: 'currentColor', negro: '#0C0A0C', rojo: '#C4161F' };
for (const [name, a] of Object.entries(arte)) {
  const paths = a.capas.map((p) => `<path fill="${p.c === 'mono' ? '#D8CFBF' : C[p.c]}" fill-rule="evenodd" d="${p.d}"/>`).join('');
  fs.writeFileSync(`public/brand/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}">${paths}</svg>`);
}
fs.writeFileSync('src/arte.js', '// Generado por tools/vectorizar.mjs desde el book de marca\nexport const ARTE = ' + JSON.stringify({ emblema: arte.emblema }) + ';\n');
for (const [n, a] of Object.entries(arte)) console.log(n, a.w, a.h, a.capas.map((p) => p.c + ':' + p.d.length + 'b/' + p.d.split('M').length));
