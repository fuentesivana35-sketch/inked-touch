import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ARTE } from './arte.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, padre) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  padre?.appendChild(n);
  return n;
};
const tramo = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

export function iniciarTrazo(humo, quieto) {
  const svg = document.querySelector('.trazo__svg');
  const { w, h, capas } = ARTE.emblema;
  const M = 90;
  svg.setAttribute('viewBox', `${-M} ${-M * 3} ${w + M * 2} ${h + M * 6}`);
  const d = capas[0].d;
  const partes = d.split(/(?=M)/).filter((x) => x.trim());

  // Máscara de sombras: manchas que crecen
  const defs = el('defs', {}, svg);
  const grad = el('radialGradient', { id: 'mancha' }, defs);
  el('stop', { offset: '0.55', 'stop-color': '#fff' }, grad);
  el('stop', { offset: '1', 'stop-color': '#fff', 'stop-opacity': '0' }, grad);
  const mascara = el('mask', { id: 'sombras', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: w, height: h }, defs);
  const PUNTOS = [[.5,.36],[.34,.5],[.66,.52],[.5,.66],[.22,.24],[.3,.12],[.18,.7],[.36,.86],[.62,.88],[.82,.74],[.9,.6],[.55,.2],[.12,.55],[.75,.35]];
  const manchas = PUNTOS.map(([x, y]) => el('circle', { cx: x * w, cy: y * h, r: 0, fill: 'url(#mancha)' }, mascara));

  const sombra = el('path', { d, class: 'tz-sombra', 'fill-rule': 'evenodd', mask: 'url(#sombras)' }, svg);
  const pleno = el('path', { d, class: 'tz-pleno', 'fill-rule': 'evenodd' }, svg);

  // Guía: la tinta de la portada baja hasta el diseño
  const guia = el('path', { d: `M${w / 2} ${-M * 3}C${w * .75} ${-M} ${w * .05} ${-M} ${w * .2} ${h * .16}`, class: 'tz-linea tz-guia' }, svg);

  // Contorno: las formas más grandes, una por una. Detalles: el resto, en grupos.
  const sonda = el('path', { d: '' }, svg);
  const medidas = partes.map((p) => {
    sonda.setAttribute('d', p);
    const b = sonda.getBBox();
    return { p, tam: b.width + b.height, y: b.y };
  });
  sonda.remove();
  medidas.sort((a, b) => b.tam - a.tam);
  const contorno = medidas.slice(0, 34).sort((a, b) => a.y - b.y).map((m) => el('path', { d: m.p, class: 'tz-linea' }, svg));
  const resto = medidas.slice(34).sort((a, b) => a.y - b.y);
  const detalles = [];
  const porGrupo = Math.ceil(resto.length / 14);
  for (let i = 0; i < resto.length; i += porGrupo) {
    detalles.push(el('path', { d: resto.slice(i, i + porGrupo).map((m) => m.p).join(''), class: 'tz-detalle' }, svg));
  }
  const punto = el('circle', { r: 11, class: 'tz-punto' }, svg);

  const largos = contorno.map((c) => c.getTotalLength());
  const total = largos.reduce((a, b) => a + b, 0);
  const largoGuia = guia.getTotalLength();
  [...contorno, guia].forEach((c, i) => {
    const l = i < largos.length ? largos[i] : largoGuia;
    c.style.strokeDasharray = `${l} ${l + 2}`;
    c.style.strokeDashoffset = l;
  });

  const frases = [...document.querySelectorAll('.trazo__frases li')];
  const avance = document.querySelector('.trazo__avance i');
  const previo = new Array(contorno.length).fill(-1);

  function dibujar(p) {
    const g = tramo(p, 0, 0.1);
    guia.style.strokeDashoffset = largoGuia * (1 - g);
    guia.style.opacity = 1 - tramo(p, 0.28, 0.4);

    let resta = tramo(p, 0.09, 0.42) * total;
    let actual = null, en = 0;
    contorno.forEach((c, i) => {
      const hecho = Math.min(largos[i], Math.max(0, resta));
      resta -= largos[i];
      if (hecho !== previo[i]) { c.style.strokeDashoffset = largos[i] - hecho; previo[i] = hecho; }
      if (hecho > 0 && hecho < largos[i]) { actual = c; en = hecho; }
    });
    if (g > 0 && g < 1) { actual = guia; en = g * largoGuia; }
    if (actual) {
      const q = actual.getPointAtLength(en);
      punto.setAttribute('cx', q.x);
      punto.setAttribute('cy', q.y);
    }
    punto.style.opacity = actual ? 1 : 0;

    const s = tramo(p, 0.4, 0.68);
    manchas.forEach((c, i) => c.setAttribute('r', tramo(s, i / manchas.length * 0.7, i / manchas.length * 0.7 + 0.3) * w * 0.3));
    const det = tramo(p, 0.66, 0.82) * detalles.length;
    detalles.forEach((n, i) => (n.style.opacity = tramo(det, i, i + 1) * (1 - tramo(p, 0.84, 0.9))));
    const fin = tramo(p, 0.8, 0.88);
    pleno.style.opacity = fin * 0.94;
    contorno.forEach((c) => (c.style.opacity = 1 - fin * 0.6));
    svg.parentElement.style.setProperty('--luz', 1 + tramo(p, 0.84, 0.9) * 0.18);

    const n = p < 0.4 ? 0 : p < 0.7 ? 1 : 2;
    frases.forEach((f, i) => f.classList.toggle('activa', i === n && p > 0.02 && p < 0.95));
    avance.style.transform = `scaleX(${p})`;
  }

  if (quieto) {
    dibujar(0.9);
    document.querySelector('.trazo').classList.add('trazo--quieto');
    return;
  }

  dibujar(0);
  const estado = { p: 0 };
  const s = humo.estado;
  let fin = 0;
  const cortina = () => {
    // La cortina cierra al final del trazo y se abre al entrar en Estilos
    const y = scrollY;
    s.cortina = y <= fin ? tramo(estado.p, 0.9, 1) : 1 - tramo(y - fin, innerHeight * 0.15, innerHeight * 0.95);
  };

  gsap.to(estado, {
    p: 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '.trazo',
      start: 'top top',
      end: () => '+=' + innerHeight * 3.4,
      pin: '.trazo__escena',
      scrub: 0.6,
      invalidateOnRefresh: true,
      onRefresh: (st) => (fin = st.end),
    },
    onUpdate: () => { dibujar(estado.p); cortina(); },
  });
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: cortina });
}
