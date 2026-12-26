import gsap from 'gsap';

// La gota cae, la tinta se abre y revela el logo. Todo en menos de 3 segundos.
export function iniciarPortada(humo, quieto) {
  const s = humo.estado;
  const sec = document.querySelector('.portada');
  const gota = sec.querySelector('.gota');
  const aguja = sec.querySelector('.aguja');
  const logo = sec.querySelector('.portada__logo');

  const centrar = () => {
    const r = logo.getBoundingClientRect();
    s.tx = (r.left + r.width / 2) / innerWidth;
    s.ty = 1 - (r.top + scrollY + r.height / 2) / innerHeight;
  };
  centrar();

  if (quieto || scrollY > 40) {
    logo.style.setProperty('--r', '160%');
    gsap.set([aguja, gota], { display: 'none' });
    s.tinta = 1.1;
    humo.pintar();
    return;
  }

  const punta = () => aguja.getBoundingClientRect().bottom - sec.getBoundingClientRect().top;
  const impacto = () => logo.offsetTop + logo.offsetHeight / 2;

  gsap.set(logo, { '--r': '0%' });
  gsap.set(['.portada__frase', '.portada__boton', '.portada__baja'], { opacity: 0 });

  const tl = gsap.timeline();
  tl.fromTo(aguja, { yPercent: -100 }, { yPercent: 0, duration: 0.45, ease: 'power2.out' }, 0)
    .fromTo(gota, { y: punta, scale: 0.2, opacity: 1 }, { scale: 1, duration: 0.25, ease: 'power1.in' }, 0.3)
    .to(gota, { y: impacto, scaleY: 1.5, duration: 0.45, ease: 'power3.in' }, 0.55)
    .to(gota, { opacity: 0, scale: 5, duration: 0.22, ease: 'power2.out' }, 1.0)
    .to(aguja, { yPercent: -100, opacity: 0, duration: 0.6, ease: 'power2.in' }, 1.0)
    .to(s, { tinta: 1.6, duration: 1.8, ease: 'power3.out' }, 1.0)
    .to(logo, { '--r': '130%', duration: 1.3, ease: 'power2.inOut' }, 1.12)
    .to('.portada__frase', { opacity: 1, duration: 0.7, ease: 'power2.out' }, 1.95)
    .to(['.portada__boton', '.portada__baja'], { opacity: 1, duration: 0.7, ease: 'power2.out' }, 2.2);

  // Si la persona no quiere esperar, la portada se completa de inmediato
  const saltar = () => tl.progress() < 1 && tl.progress(1);
  ['wheel', 'touchstart', 'keydown'].forEach((ev) => addEventListener(ev, saltar, { once: true, passive: true }));
  sec.querySelector('.portada__boton').addEventListener('focus', saltar);
}
