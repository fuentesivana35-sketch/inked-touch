import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ponerImagen } from './imagenes.js';

const PIEZAS = [
  ['g-calavera', 'Calavera grabada', 'Tatuaje de calavera grabada en mano y muñeca'],
  ['g-serpiente', 'Víbora en la pierna', 'Tatuaje de víbora que recorre una pierna'],
  ['g-polilla', 'Polilla en puntillismo', 'Tatuaje de polilla en el pecho'],
  ['g-daga', 'Daga y serpiente', 'Tatuaje de daga y serpiente en el antebrazo'],
  ['g-rosa', 'Rosa negra y roja', 'Tatuaje de rosa en el cuello y el hombro'],
  ['g-ojo', 'El ojo', 'Tatuaje de un ojo con gotas de tinta en el antebrazo'],
];

export function iniciarGaleria(quieto) {
  const rejilla = document.querySelector('.galeria__rejilla');
  const figuras = PIEZAS.map(([id, nombre, alt]) => {
    const f = document.createElement('figure');
    f.innerHTML = `<div class="galeria__marco"><img alt="${alt}" loading="lazy" data-sizes="(max-width: 800px) 100vw, 40vw"></div><figcaption><span>${nombre}</span><small>Pieza conceptual</small></figcaption>`;
    ponerImagen(f.querySelector('img'), id);
    rejilla.appendChild(f);
    return f;
  });
  if (quieto) return figuras.forEach((f) => f.classList.add('visible'));
  // Exposición a oscuras: al bajar se recorre de lado
  const sec = document.querySelector('.galeria');
  sec.classList.add('galeria--sala');
  const recorrido = () => Math.max(0, rejilla.scrollWidth - innerWidth);
  const giro = gsap.to(rejilla, {
    x: () => -recorrido(), ease: 'none',
    scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + recorrido(), pin: '.galeria__escena', scrub: 0.6, invalidateOnRefresh: true },
  });
  figuras.forEach((f) => gsap.fromTo(f.querySelector('img'), { xPercent: -5 }, {
    xPercent: 5, ease: 'none',
    scrollTrigger: { trigger: f, containerAnimation: giro, start: 'left right', end: 'right left', scrub: true },
  }));
  // Teclado: traer a la vista la pieza enfocada
  const ver = new IntersectionObserver((entradas) => entradas.forEach((en) => {
    if (!en.isIntersecting) return;
    en.target.classList.add('visible');
    ver.unobserve(en.target);
  }), { threshold: 0.2 });
  figuras.forEach((f) => ver.observe(f));
}

export function iniciarEstudio(quieto) {
  const pasos = [...document.querySelectorAll('.pasos ol > li')];
  if (quieto) return pasos.forEach((p) => p.classList.add('activo'));
  // La línea de tinta se dibuja al bajar (horizontal en computadora, vertical en celular)
  gsap.fromTo('.pasos__linea path', { strokeDashoffset: 1 }, {
    strokeDashoffset: 0, ease: 'none',
    scrollTrigger: { trigger: '.pasos', start: 'top 80%', end: 'center 50%', scrub: 0.5 },
  });
  pasos.forEach((li, i) => ScrollTrigger.create({
    trigger: li, start: 'top 85%',
    onEnter: () => gsap.delayedCall(innerWidth >= 1050 ? i * 0.18 : 0, () => li.classList.add('activo')),
    onLeaveBack: () => li.classList.remove('activo'),
  }));
}

export function iniciarCita(humo, quieto, irA) {
  const ficha = document.querySelector('.ficha');
  const forma = document.querySelector('#forma');
  const listo = document.querySelector('.ficha__listo');
  const sello = document.querySelector('.ficha__sello');
  const s = humo.estado;
  const hoy = new Date();
  forma.fecha.min = new Date(hoy - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  forma.addEventListener('submit', (ev) => {
    ev.preventDefault(); // Demostración: nada sale de esta página
    forma.reset();
    ficha.classList.add('sellada');
    listo.hidden = false;
    if (quieto) s.metaFondo = s.calma = 0;
    else {
      gsap.to(s, { calma: 0.08, duration: 2.2, ease: 'power2.out' });
      gsap.fromTo(sello, { scale: 2.4, opacity: 0, rotate: -24 }, { scale: 1, opacity: 1, rotate: -9, duration: 0.55, ease: 'power4.in' });
      gsap.fromTo(ficha, { y: 0 }, { y: 6, duration: 0.09, delay: 0.55, yoyo: true, repeat: 1 });
    }
    humo.pintar();
    irA('#cita');
    listo.querySelector('button').focus({ preventScroll: true });
  });

  document.querySelector('#otra').addEventListener('click', () => {
    ficha.classList.remove('sellada');
    listo.hidden = true;
    gsap.set(sello, { clearProps: 'all' });
    s.calma = 1;
    forma.nombre.focus({ preventScroll: true });
  });

  // Recibe la selección de "Pruebe su tatuaje"
  return ({ id, diseno, zona, tam }) => {
    document.querySelector('#f-diseno').textContent = diseno;
    document.querySelector('#f-zona').textContent = zona;
    document.querySelector('#f-tam').textContent = tam;
    const img = document.querySelector('#f-img');
    img.src = `/brand/${id}.svg`;
    img.alt = diseno;
    img.hidden = false;
    if (!forma.idea.value) forma.idea.value = `Quiero el diseño ${diseno.toLowerCase()}, tamaño ${tam.toLowerCase()}, en ${zona.toLowerCase()}.`;
    irA('#cita');
  };
}
