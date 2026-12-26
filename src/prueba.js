import gsap from 'gsap';
import { ponerImagen } from './imagenes.js';

const DISENOS = [
  ['calavera', 'Calavera'], ['serpiente', 'Serpiente'], ['daga', 'Daga'],
  ['polilla', 'Polilla'], ['rosa', 'Rosa'], ['ojo', 'Ojo'],
];
// Posiciones en % sobre la foto del brazo
export const ZONAS = [
  { id: 'muneca', nombre: 'Muñeca', x: 50, y: 33 },
  { id: 'medio', nombre: 'Antebrazo', x: 50, y: 57 },
  { id: 'codo', nombre: 'Cerca del codo', x: 49, y: 83 },
  { id: 'mano', nombre: 'Palma', x: 51, y: 13 },
];

export function iniciarPrueba(humo, quieto, alElegir) {
  const caja = document.querySelector('.prueba__brazo');
  const marca = caja.querySelector('.diseno');
  const img = marca.querySelector('img');
  const rTam = document.querySelector('#r-tam');
  const rGiro = document.querySelector('#r-giro');
  const e = { diseno: 'calavera', nombre: 'Calavera', x: 50, y: 57, tam: 25, giro: 0, zona: 'Antebrazo' };
  ponerImagen(caja.querySelector('.prueba__foto'), 'brazo');

  const nombreTam = () => (e.tam < 22 ? 'Pequeño' : e.tam < 34 ? 'Mediano' : 'Grande');
  const zonaDe = () => ZONAS.reduce((a, z) => (Math.abs(z.y - e.y) < Math.abs(a.y - e.y) ? z : a)).nombre;
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

  function pintar() {
    marca.style.left = e.x + '%';
    marca.style.top = e.y + '%';
    marca.style.width = e.tam + '%';
    marca.style.setProperty('--giro', e.giro + 'deg');
    rTam.value = e.tam;
    rGiro.value = e.giro;
    document.querySelector('#o-tam').textContent = nombreTam();
    document.querySelector('#o-giro').textContent = `${Math.round(e.giro)}°`;
    marca.setAttribute('aria-label', `${e.nombre}, ${nombreTam()}, zona ${e.zona}. Flechas para mover, más y menos para el tamaño, R para girar.`);
    botonesZona.forEach((b) => b.setAttribute('aria-pressed', b.textContent === e.zona));
  }

  // Vibración corta, tinta que se asienta y soplo de humo
  function asentar() {
    if (quieto) return;
    gsap.fromTo(caja, { x: -3 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.4, 0.18)', overwrite: true });
    gsap.fromTo(img, { filter: 'blur(3px)', opacity: 0.4, scale: 1.05 }, { filter: 'blur(0.3px)', opacity: 0.9, scale: 1, duration: 0.9, ease: 'power3.out', overwrite: true });
    const r = marca.getBoundingClientRect();
    humo.soplar(r.left + r.width / 2, r.top + r.height / 2);
    gsap.fromTo(humo.estado, { soplo: 0.01 }, { soplo: 1, duration: 1.3, ease: 'power2.out', overwrite: 'auto' });
  }

  const listaD = document.querySelector('.prueba__disenos');
  const botonesD = DISENOS.map(([id, nombre]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<img src="/brand/${id}.svg" alt="" loading="lazy"><span>${nombre}</span>`;
    b.addEventListener('click', () => {
      e.diseno = id;
      e.nombre = nombre;
      img.src = `/brand/${id}.svg`;
      botonesD.forEach((o) => o.setAttribute('aria-pressed', o === b));
      pintar();
      asentar();
    });
    listaD.appendChild(b);
    return b;
  });
  botonesD[0].setAttribute('aria-pressed', 'true');
  img.src = '/brand/calavera.svg';

  const listaZ = document.querySelector('.prueba__zonas');
  const botonesZona = ZONAS.map((z) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = z.nombre;
    b.addEventListener('click', () => {
      Object.assign(e, { x: z.x, y: z.y, zona: z.nombre });
      pintar();
      asentar();
    });
    listaZ.appendChild(b);
    return b;
  });

  rTam.addEventListener('input', () => { e.tam = +rTam.value; pintar(); });
  rGiro.addEventListener('input', () => { e.giro = +rGiro.value; pintar(); });
  rTam.addEventListener('change', asentar);
  rGiro.addEventListener('change', asentar);

  const aPorciento = (ev) => {
    const r = caja.getBoundingClientRect();
    return { x: limitar(((ev.clientX - r.left) / r.width) * 100, 36, 64), y: limitar(((ev.clientY - r.top) / r.height) * 100, 6, 94) };
  };

  // Computadora: arrastrar. En pantallas táctiles no se captura el gesto, así la página sigue bajando.
  let arrastre = null;
  marca.addEventListener('pointerdown', (ev) => {
    if (ev.pointerType === 'touch') return;
    ev.preventDefault();
    const p = aPorciento(ev);
    arrastre = { dx: e.x - p.x, dy: e.y - p.y };
    marca.setPointerCapture(ev.pointerId);
    marca.classList.add('tomado');
    marca.focus({ preventScroll: true });
  });
  marca.addEventListener('pointermove', (ev) => {
    if (!arrastre) return;
    const p = aPorciento(ev);
    e.x = limitar(p.x + arrastre.dx, 36, 64);
    e.y = limitar(p.y + arrastre.dy, 6, 94);
    e.zona = zonaDe();
    pintar();
  });
  const soltar = () => {
    if (!arrastre) return;
    arrastre = null;
    marca.classList.remove('tomado');
    asentar();
  };
  marca.addEventListener('pointerup', soltar);
  marca.addEventListener('pointercancel', soltar);

  // Tocar (o hacer clic en) otra parte del brazo lleva el diseño ahí
  caja.addEventListener('click', (ev) => {
    if (ev.target.closest('.diseno')) return;
    Object.assign(e, aPorciento(ev));
    e.zona = zonaDe();
    pintar();
    asentar();
  });

  marca.addEventListener('keydown', (ev) => {
    const mov = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[ev.key];
    if (mov) {
      e.x = limitar(e.x + mov[0], 36, 64);
      e.y = limitar(e.y + mov[1], 6, 94);
      e.zona = zonaDe();
    } else if (ev.key === '+' || ev.key === '=') e.tam = limitar(e.tam + 2, 12, 44);
    else if (ev.key === '-') e.tam = limitar(e.tam - 2, 12, 44);
    else if (ev.key.toLowerCase() === 'r') e.giro = ((e.giro + (ev.shiftKey ? -15 : 15) + 540) % 360) - 180;
    else return;
    ev.preventDefault();
    pintar();
  });

  document.querySelector('#quiero').addEventListener('click', () => {
    alElegir({ id: e.diseno, diseno: e.nombre, zona: e.zona, tam: nombreTam() });
  });

  pintar();
}
