import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const ESTILOS = [
  { id: 'fineline', nombre: 'Fine line', texto: 'Línea delgada y paciente. Piezas íntimas que se leen de cerca.',
    alt: 'Tatuaje fine line de una polilla con luna en un antebrazo' },
  { id: 'tradicional', nombre: 'Tradicional', texto: 'Contorno grueso, rojo plano y sombra negra. Se entiende de lejos.',
    alt: 'Tatuaje tradicional de serpiente y daga en un brazo' },
  { id: 'realismo', nombre: 'Realismo', texto: 'Volumen en negro y gris, con un brillo mínimo donde hace falta.',
    alt: 'Tatuaje realista de calavera y rosa en un hombro' },
  { id: 'blackwork', nombre: 'Blackwork', texto: 'Masas de negro sólido y remates en punta que siguen la forma del cuerpo.',
    alt: 'Tatuaje blackwork de una serpiente ornamental en la espalda' },
];

const VERT = 'attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';
// Una foto se disuelve en la siguiente como tinta en agua
const FRAG = `
precision mediump float;
varying vec2 v;
uniform sampler2D uA, uB;
uniform vec2 uRes, uTamA, uTamB, uRaton;
uniform float uT, uTime;
float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6,1.2,-1.2,1.6) * p; a *= 0.5; } return s; }
vec2 cubrir(vec2 uv, vec2 tam, float zoom){
  float r = (uRes.x / uRes.y) / (tam.x / tam.y);
  vec2 e = r > 1.0 ? vec2(1.0, 1.0 / r) : vec2(r, 1.0);
  return (uv - 0.5) * e / zoom + 0.5;
}
void main(){
  vec2 uv = v;
  vec2 q = uv * vec2(uRes.x / uRes.y, 1.0) * 2.6;
  float w = fbm(q + vec2(uTime * 0.05, -uTime * 0.03));
  float n = fbm(q + w * 2.2);
  float frente = uT * 1.7 - 0.35;
  float campo = n * 0.9 + (1.0 - uv.y) * 0.25 + uv.x * 0.15 - 0.1;
  float m = smoothstep(-0.05, 0.05, frente - campo);
  float borde = smoothstep(0.2, 0.0, abs(frente - campo)) * step(0.001, uT) * step(uT, 0.999);
  float zoom = 1.04 + sin(uTime * 0.16) * 0.025;
  vec2 d = vec2(w - 0.5, n - 0.5);
  vec2 par = uRaton * 0.008;
  vec3 a = texture2D(uA, cubrir(uv + d * uT * 0.28 + par, uTamA, zoom + uT * 0.12)).rgb;
  vec3 b = texture2D(uB, cubrir(uv - d * (1.0 - uT) * 0.28 + par, uTamB, zoom + (1.0 - uT) * 0.12)).rgb;
  vec3 col = mix(a, b, m);
  vec3 tinta = mix(vec3(0.047,0.039,0.047), vec3(0.77,0.09,0.12), smoothstep(0.55, 1.0, borde));
  col = mix(col, tinta, smoothstep(0.0, 0.75, borde));
  gl_FragColor = vec4(col, 1.0);
}`;

function crearGL(lienzo) {
  const gl = lienzo.getContext('webgl', { antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const sh = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['uA', 'uB', 'uRes', 'uTamA', 'uTamB', 'uRaton', 'uT', 'uTime'].map((n) => [n, gl.getUniformLocation(prog, n)]));
  gl.uniform1i(u.uA, 0);
  gl.uniform1i(u.uB, 1);
  const textura = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([12, 10, 12]));
    for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    return { t, tam: [1, 1] };
  };
  return { gl, u, textura };
}

export function iniciarEstilos(humo, quieto, lenis) {
  const sec = document.querySelector('.estilos');
  const escena = sec.querySelector('.estilos__escena');
  const h3 = sec.querySelector('h3');
  const p = sec.querySelector('.estilos__texto p');
  const num = sec.querySelector('.estilos__num');
  const lista = sec.querySelector('.estilos__lista');
  const respaldo = sec.querySelector('.estilos__respaldo');
  const lienzo = sec.querySelector('canvas');
  const horizontal = innerWidth > innerHeight;
  const ruta = (e) => `/img/${horizontal ? 'h-' : ''}${e.id}.webp`;
  const M = ESTILOS.length;
  let actual = -1, visible = false, valor = 0, st = null;

  const botones = ESTILOS.map((e, i) => {
    const b = document.createElement('button');
    b.textContent = e.nombre;
    b.addEventListener('click', () => ir(i));
    lista.appendChild(b);
    return b;
  });

  function rotular(i) {
    if (i === actual) return;
    actual = i;
    const e = ESTILOS[i];
    h3.textContent = e.nombre;
    p.textContent = e.texto;
    num.textContent = `${i + 1} / ${M}`;
    lienzo.setAttribute('aria-label', e.alt);
    respaldo.src = ruta(e);
    respaldo.alt = e.alt;
    botones.forEach((b, j) => b.setAttribute('aria-pressed', j === i));
    if (!quieto) gsap.fromTo([h3, p], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'power4.out', stagger: 0.08, overwrite: true });
  }

  // Cada estilo descansa en pantalla y la tinta actúa entre uno y otro
  const fraccion = (i) => i / (M - 1);
  function ir(i) {
    i = Math.max(0, Math.min(M - 1, i));
    if (!st) return rotular(i);
    const y = st.start + (st.end - st.start) * fraccion(i);
    if (lenis) lenis.scrollTo(y, { duration: 1.3 });
    else scrollTo(0, y);
  }

  const G = quieto ? null : crearGL(lienzo);
  if (!G) sec.classList.add('estilos--simple');
  else {
    const { gl, u, textura } = G;
    const texturas = ESTILOS.map((e) => {
      const tx = textura();
      const img = new Image();
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tx.t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        tx.tam = [img.width, img.height];
      };
      img.src = ruta(e);
      return tx;
    });
    const raton = [0, 0];
    addEventListener('pointermove', (e) => { raton[0] = e.clientX / innerWidth - 0.5; raton[1] = 0.5 - e.clientY / innerHeight; }, { passive: true });
    const dibujar = (ahora) => {
      requestAnimationFrame(dibujar);
      if (!visible || document.hidden) return;
      const esc = Math.min(devicePixelRatio || 1, 1.25) * 0.85;
      const w = Math.round(lienzo.clientWidth * esc), h = Math.round(lienzo.clientHeight * esc);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; gl.viewport(0, 0, w, h); }
      const i = Math.min(M - 2, Math.floor(valor));
      const x = Math.min(1, Math.max(0, (valor - i - 0.18) / 0.64));
      const a = texturas[i], b = texturas[i + 1];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a.t);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t);
      gl.uniform2f(u.uRes, w, h);
      gl.uniform2fv(u.uTamA, a.tam);
      gl.uniform2fv(u.uTamB, b.tam);
      gl.uniform2fv(u.uRaton, raton);
      gl.uniform1f(u.uT, x);
      gl.uniform1f(u.uTime, ahora / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    requestAnimationFrame(dibujar);
  }

  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(escena);

  if (!quieto) {
    st = ScrollTrigger.create({
      trigger: sec, start: 'top top', end: () => '+=' + innerHeight * 3.2,
      pin: escena, invalidateOnRefresh: true,
      onUpdate: (s) => { valor = s.progress * (M - 1); rotular(Math.round(valor)); },
    });
  }

  sec.querySelectorAll('.flecha').forEach((b) => b.addEventListener('click', () => ir(actual + +b.dataset.dir)));
  addEventListener('keydown', (e) => {
    if (!visible || e.target.closest('input, textarea, .diseno')) return;
    if (e.key === 'ArrowRight') ir(actual + 1);
    if (e.key === 'ArrowLeft') ir(actual - 1);
  });
  let x0 = null, y0 = 0;
  escena.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; });
  escena.addEventListener('pointerup', (e) => {
    if (x0 === null || e.target.closest('button')) return;
    const dx = e.clientX - x0;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - y0) * 1.4) ir(actual + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  rotular(0);
}
