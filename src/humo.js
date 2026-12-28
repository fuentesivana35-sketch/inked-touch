// Humo y tinta con un shader de ruido. Dos capas: fondo y frente.
const VERT = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';

const FRAG = `
precision mediump float;
uniform vec2 uRes, uMouse;
uniform float uTime, uDensity, uScroll, uPush, uCover, uWave, uFront, uInk, uPuffT;
uniform vec2 uInkPos, uPuffPos;
uniform vec3 uTint;

float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < OCTAVAS; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float asp = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * asp, uv.y);

  // El cursor aparta el humo
  vec2 m = vec2(uMouse.x * asp, uMouse.y);
  vec2 d = p - m;
  float near = exp(-dot(d, d) * 22.0) * uPush;
  p += normalize(d + 0.0001) * near * 0.12;

  float t = uTime * 0.045;
  vec2 q = p * (uFront > 0.5 ? 1.7 : 2.3) + vec2(0.0, uScroll * (uFront > 0.5 ? 0.9 : 0.45));
  vec2 w = vec2(fbm(q + vec2(0.0, -t)), fbm(q + vec2(5.2, 1.3) + vec2(t * 0.7, -t)));
  float n = fbm(q + 2.4 * w + vec2(0.0, -t * 1.6));

  float body = smoothstep(0.38, 0.82, n);
  float a = body * uDensity * (1.0 - near * 0.7);
  if (uFront > 0.5) {
    // En el frente el centro queda despejado para leer
    float edge = max(smoothstep(0.42, 0.0, uv.y), smoothstep(0.2, 0.52, abs(uv.x - 0.5)) * 0.7);
    a *= edge * 0.75;
  } else {
    a *= 0.95;
  }
  vec3 col = mix(vec3(0.11, 0.094, 0.106), uTint, smoothstep(0.45, 0.78, w.x));
  col = mix(col, vec3(0.54, 0.51, 0.53), smoothstep(0.68, 0.95, n) * 0.35);

  // Tinta que se expande en agua (portada)
  if (uInk > 0.001) {
    vec2 k = p - vec2(uInkPos.x * asp, uInkPos.y);
    float r = length(k) + (fbm(k * 5.0 + w * 1.5) - 0.5) * 0.42;
    float rad = uInk * 0.62;
    float blot = smoothstep(rad, rad - 0.14, r);
    float rim = smoothstep(0.12, 0.0, abs(r - rad + 0.05));
    float fade = 1.0 - smoothstep(0.75, 1.6, uInk) * 0.55;
    vec3 ink = mix(vec3(0.353, 0.043, 0.078), vec3(0.769, 0.086, 0.122), rim * 0.7);
    float ia = clamp(blot * (0.55 + n * 0.55) + rim * 0.45, 0.0, 1.0) * fade * min(uInk * 6.0, 1.0);
    col = mix(col, ink, ia);
    a = max(a, ia * 0.9);
  }

  // Cortina de humo entre secciones
  if (uCover > 0.001) {
    float c = smoothstep(0.0, 0.3, uCover * 1.9 - 0.25 - uv.y * 0.55 + (n - 0.5) * 0.9);
    vec3 velo = mix(vec3(0.047, 0.039, 0.047), uTint * 0.8, smoothstep(0.38, 0.8, n));
    col = mix(col, mix(velo, vec3(0.3, 0.27, 0.29), smoothstep(0.6, 0.92, n)), c);
    a = max(a, c);
  }
  // Ola que cambia el estilo
  if (uWave > -0.45 && uWave < 1.45) {
    float x = uv.x - uWave + (n - 0.5) * 0.55;
    float band = smoothstep(0.42, 0.05, abs(x));
    col = mix(col, mix(vec3(0.11, 0.094, 0.106), uTint, smoothstep(0.35, 0.8, n)), band);
    a = max(a, band * 0.97);
  }
  // Soplo al soltar el diseño
  if (uPuffT > 0.0 && uPuffT < 1.0) {
    vec2 k = p - vec2(uPuffPos.x * asp, uPuffPos.y);
    float r = length(k) + (n - 0.5) * 0.25;
    float ring = smoothstep(0.1, 0.0, abs(r - 0.04 - uPuffT * 0.22)) * (1.0 - uPuffT);
    col = mix(col, vec3(0.6, 0.57, 0.58), ring);
    a = max(a, ring * 0.6);
  }

  // Trama mínima para evitar bandas
  a += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  a = clamp(a, 0.0, 1.0);
  gl_FragColor = vec4(col * a, a);
}`;

const NOMBRES = ['uRes', 'uMouse', 'uTime', 'uDensity', 'uScroll', 'uPush', 'uCover', 'uWave', 'uFront', 'uInk', 'uInkPos', 'uPuffT', 'uPuffPos', 'uTint'];

class Capa {
  constructor(canvas, frente) {
    this.canvas = canvas;
    this.frente = frente;
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
    if (!gl) throw new Error('sin webgl');
    this.gl = gl;
    const sh = (tipo, src) => {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG.replaceAll('OCTAVAS', frente ? '3' : '4')));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.u = Object.fromEntries(NOMBRES.map((n) => [n, gl.getUniformLocation(prog, n)]));
  }
  medir(escala) {
    const w = Math.max(2, Math.round(this.canvas.clientWidth * escala));
    const h = Math.max(2, Math.round(this.canvas.clientHeight * escala));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
    }
  }
  pintar(s, escala) {
    const { gl, u } = this;
    this.medir(escala);
    gl.uniform2f(u.uRes, this.canvas.width, this.canvas.height);
    gl.uniform1f(u.uFront, this.frente ? 1 : 0);
    gl.uniform1f(u.uTime, s.tiempo);
    gl.uniform1f(u.uDensity, this.frente ? s.frente : s.fondo);
    gl.uniform1f(u.uScroll, s.scroll);
    gl.uniform2f(u.uMouse, s.mx, s.my);
    gl.uniform1f(u.uPush, s.empuje);
    gl.uniform1f(u.uCover, this.frente ? s.cortina : 0);
    gl.uniform1f(u.uWave, this.frente ? s.ola : -1);
    gl.uniform1f(u.uInk, this.frente ? 0 : s.tinta);
    gl.uniform2f(u.uInkPos, s.tx, s.ty);
    gl.uniform1f(u.uPuffT, this.frente ? s.soplo : 0);
    gl.uniform2f(u.uPuffPos, s.sx, s.sy);
    gl.uniform3fv(u.uTint, s.color);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

export function crearHumo({ quieto }) {
  // Estado que las secciones modifican
  const s = {
    tiempo: 14, scroll: 0, fondo: 1, frente: 0.55, metaFondo: 1, metaFrente: 0.55, calma: 1,
    mx: 0.5, my: 0.5, empuje: 0, cortina: 0, ola: -1, tinta: 0, tx: 0.5, ty: 0.6,
    soplo: 0, sx: 0.5, sy: 0.5, color: [0.353, 0.043, 0.078],
  };
  const lienzoFondo = document.querySelector('.humo--fondo');
  const lienzoFrente = document.querySelector('.humo--frente');
  let fondo, frente;
  try {
    fondo = new Capa(lienzoFondo, false);
    frente = new Capa(lienzoFrente, true);
  } catch (e) {
    console.warn('Humo estático:', e.message);
    document.documentElement.classList.add('sin-webgl');
    return { estado: s, pintar() {}, soplar() {} };
  }

  const tactil = matchMedia('(pointer: coarse)').matches;
  const flojo = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  let escala = flojo ? 0.3 : tactil ? 0.38 : 0.5;
  let sinFrente = false;
  let raton = { x: 0.5, y: 0.5, fuerza: 0 };
  let ultimoScroll = scrollY;

  if (!tactil && !quieto) {
    addEventListener('pointermove', (e) => {
      raton = { x: e.clientX / innerWidth, y: 1 - e.clientY / innerHeight, fuerza: 1 };
    }, { passive: true });
  }

  let antes = performance.now();
  let lento = 0, cuadros = 0, acumulado = 0, ultimoPintado = 0, intervalo = 0;

  function pintarYa() {
    if (quieto) { s.fondo = s.metaFondo * 0.7; s.frente = 0; }
    fondo.pintar(s, escala);
    const activo = !sinFrente && !quieto && (s.frente > 0.02 || s.cortina > 0.001 || (s.ola > -0.45 && s.ola < 1.45) || (s.soplo > 0 && s.soplo < 1));
    // La cortina y la ola se muestran aunque el equipo sea lento
    const imprescindible = !quieto && (s.cortina > 0.001 || (s.ola > -0.45 && s.ola < 1.45));
    lienzoFrente.style.visibility = activo || imprescindible ? 'visible' : 'hidden';
    if (activo || imprescindible) frente.pintar(s, escala * 0.8);
  }

  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    if (document.hidden) { antes = ahora; return; }
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    const bruto = ahora - antes;
    antes = ahora;

    // Calidad adaptable
    acumulado += bruto; cuadros++;
    if (cuadros === 60) {
      const media = acumulado / cuadros;
      lento = media > 23 ? lento + 1 : 0;
      if (lento >= 2) {
        if (escala > 0.24) escala -= 0.07;
        else if (!sinFrente) sinFrente = true;
        else intervalo = 33;
        lento = 0;
      }
      cuadros = 0; acumulado = 0;
    }
    if (intervalo && ahora - ultimoPintado < intervalo) return;
    ultimoPintado = ahora;

    s.tiempo += dt;
    const delta = scrollY - ultimoScroll;
    ultimoScroll = scrollY;
    s.scroll = scrollY / innerHeight;
    if (tactil) s.tiempo += Math.min(Math.abs(delta), 80) * 0.004; // en celular reacciona al scroll
    s.fondo += (s.metaFondo * s.calma - s.fondo) * 0.05;
    s.frente += (s.metaFrente * s.calma - s.frente) * 0.05;
    s.mx += (raton.x - s.mx) * 0.06;
    s.my += (raton.y - s.my) * 0.06;
    s.empuje += (raton.fuerza - s.empuje) * 0.04;
    raton.fuerza *= 0.985;
    pintarYa();
  }

  if (quieto) {
    requestAnimationFrame(pintarYa);
    addEventListener('resize', pintarYa);
  } else {
    requestAnimationFrame(cuadro);
  }
  lienzoFondo.addEventListener('webglcontextlost', () => document.documentElement.classList.add('sin-webgl'));

  return {
    estado: s,
    pintar: () => quieto && pintarYa(),
    soplar(x, y) { s.sx = x / innerWidth; s.sy = 1 - y / innerHeight; },
  };
}
