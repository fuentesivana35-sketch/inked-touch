import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { iniciarTrazo } from './trazo.js';
import { iniciarEstilos } from './estilos.js';
import { iniciarPrueba } from './prueba.js';
import { iniciarGaleria, iniciarEstudio, iniciarCita } from './resto.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

// Cede el hilo entre secciones para que la página responda mientras se arma
const respiro = () => new Promise((r) => setTimeout(r));

export async function iniciarApp(humo, quieto) {
  let lenis = null;
  if (!quieto) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const irA = (destino) => {
    const meta = document.querySelector(destino);
    lenis?.resize(); // la altura cambia al fijar las secciones
    if (lenis) lenis.scrollTo(meta, { duration: 1.4 });
    else meta.scrollIntoView();
    history.replaceState(null, '', destino);
    if (!meta.hasAttribute('tabindex')) meta.setAttribute('tabindex', '-1');
    meta.focus({ preventScroll: true });
  };

  // El orden importa: cada sección fijada desplaza a las siguientes
  iniciarTrazo(humo, quieto);
  await respiro();
  iniciarEstilos(humo, quieto, lenis);
  await respiro();
  const elegir = iniciarCita(humo, quieto, irA);
  iniciarPrueba(humo, quieto, elegir);
  await respiro();
  iniciarGaleria(quieto);
  iniciarEstudio(quieto);
  await respiro();

  if (!quieto) {
    // Los títulos de capítulo suben como tinta; la cinta avanza con el desplazamiento
    gsap.utils.toArray('.capitulo h2').forEach((t) => gsap.fromTo(t, { clipPath: 'inset(100% -5% -10% -5%)', y: 60 },
      { clipPath: 'inset(-10% -5% -10% -5%)', y: 0, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: t, start: 'top 90%' } }));
    gsap.fromTo('.cinta p', { xPercent: 0 }, { xPercent: -45, ease: 'none', scrollTrigger: { trigger: '.cinta', start: 'top bottom', end: 'bottom top', scrub: 0.5 } });
  }

  // Densidad del humo: según la sección, y más denso en las transiciones
  const secciones = [...document.querySelectorAll('[data-humo]')];
  function densidad() {
    const alto = innerHeight;
    let actual = secciones[0], borde = 0;
    secciones.forEach((sec, i) => {
      const r = sec.getBoundingClientRect();
      if ((sec.parentElement.classList.contains('pin-spacer') ? sec.parentElement : sec).getBoundingClientRect().top <= alto * 0.5) actual = sec;
      if (i) borde = Math.max(borde, 1 - Math.abs(r.top - alto * 0.5) / (alto * 0.5));
    });
    const [fondo, frente] = actual.dataset.humo.split(',').map(Number);
    const s = humo.estado;
    s.metaFondo = fondo + (0.6 - fondo) * borde;
    s.metaFrente = frente + (0.2 - frente) * borde;
    humo.pintar();
  }
  addEventListener('scroll', densidad, { passive: true });
  densidad();

  document.fonts.ready.then(() => ScrollTrigger.refresh());
  ScrollTrigger.refresh();

  return irA;
}
