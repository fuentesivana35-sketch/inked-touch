// Arranque mínimo: la portada se ve con HTML y CSS; lo demás llega después.
import '@fontsource/grenze-gotisch/800.css';
import '@fontsource/grenze/400.css';
import '@fontsource/grenze/600.css';
import './estilos.css';
import 'lenis/dist/lenis.css';
import { crearHumo } from './humo.js';

const raiz = document.documentElement;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
raiz.classList.toggle('quieto', quieto);

// Humo y tinta de la portada, en cuanto el navegador queda libre
let humo = null;
function prenderHumo() {
  if (humo) return humo;
  humo = crearHumo({ quieto });
  const s = humo.estado;
  const r = document.querySelector('.portada__logo').getBoundingClientRect();
  s.tx = (r.left + r.width / 2) / innerWidth;
  s.ty = 1 - (r.top + scrollY + r.height / 2) / innerHeight;
  [s.metaFondo, s.metaFrente] = [0.75, 0.3];
  if (quieto) s.tinta = 1.1;
  else {
    const t0 = performance.now();
    const crecer = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 1800));
      s.tinta = 1.6 * (1 - (1 - p) ** 3);
      if (p < 1) requestAnimationFrame(crecer);
    };
    requestAnimationFrame(crecer);
  }
  humo.pintar();
  return humo;
}
const enReposo = () => (window.requestIdleCallback || setTimeout)(prenderHumo, { timeout: 1500 });
if (document.readyState === 'complete') enReposo();
else addEventListener('load', enReposo);

// Las demás secciones se arman al primer gesto (o solas a los 12 s)
const GESTOS = ['pointerdown', 'pointermove', 'touchstart', 'wheel', 'keydown', 'scroll'];
let app = null;
function cargar() {
  if (app) return app;
  GESTOS.forEach((ev) => removeEventListener(ev, cargar));
  document.querySelector('main').classList.remove('aun');
  app = import('./app.js').then((m) => m.iniciarApp(prenderHumo(), quieto));
  return app;
}
GESTOS.forEach((ev) => addEventListener(ev, cargar, { passive: true }));
if (document.getElementById(location.hash.slice(1))) cargar().then((irA) => irA(location.hash));
else if (scrollY > 40) cargar();
else setTimeout(cargar, 12000);

// Si la persona no quiere esperar, la portada se completa de inmediato
const portada = document.querySelector('.portada');
['wheel', 'touchstart', 'keydown'].forEach((ev) => addEventListener(ev, () => portada.classList.add('ya'), { once: true, passive: true }));

// Menú
const menu = document.querySelector('.barra__menu');
const barra = document.querySelector('.barra');
const abrir = (si) => {
  barra.classList.toggle('abierta', si);
  menu.setAttribute('aria-expanded', si);
  menu.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú');
};
menu.addEventListener('click', () => abrir(!barra.classList.contains('abierta')));
addEventListener('keydown', (e) => e.key === 'Escape' && abrir(false));
document.querySelectorAll('a[href^="#"]:not(.salto)').forEach((a) => a.addEventListener('click', (e) => {
  e.preventDefault();
  abrir(false);
  cargar().then((irA) => irA(a.getAttribute('href')));
}));
addEventListener('scroll', () => barra.classList.toggle('bajada', scrollY > 30), { passive: true });
