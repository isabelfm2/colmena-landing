/* ═══════════════════════════════════════════════════════════
   06 · EL KIT — cinta de piezas ligada al scroll.
   posición = progreso del scroll × (piezas - 1). No tiene movimiento
   propio: si el scroll para, la cinta para.
   Como máximo 5 .glb vivos (la del centro y dos a cada lado).
   ═══════════════════════════════════════════════════════════ */

import { PIEZAS, VISOR, REDUCIDO, DURACION } from '../config.js';

const N = PIEZAS.length;
const suave = t => t * t * (3 - 2 * t);
const mezcla = (a, b, t) => a + (b - a) * t;

/* px de scroll que dura la escena fija: DURACION pantallas, pero nunca menos
   de VISOR.pxPorPieza por pieza (en pantallas bajas pasarían muy rápido) */
export const largo = () => Math.max(DURACION.e06 * innerHeight, (N - 1) * VISOR.pxPorPieza);

export function montar({ seccion, tl, visor }) {
  const escenario = seccion.querySelector('.escenario');
  const capa = seccion.querySelector('.fichas');
  /* una ficha por pieza: cuadrado amarillo detrás y "+[01] NOMBRE" debajo */
  capa.innerHTML = PIEZAS.map(p =>
    `<div class="ficha-pieza"><i></i><span>+[${p.num}] ${p.nombre}</span></div>`).join('');
  const fichas = [...capa.children];

  const puestas = new Map();           // índice -> grupo (null = cargando)
  let pos = 0, centro = -1, dibujada = -1;
  let antes = performance.now(), yAntes = -1, movio = 0;

  /* dónde dice el scroll que tiene que estar, sin ningún suavizado previo */
  const meta = () => {
    const recorrido = Math.max(1, seccion.offsetHeight - innerHeight);
    return Math.max(0, Math.min(1, -seccion.getBoundingClientRect().top / recorrido)) * (N - 1);
  };

  /* materiales propios del .glb, clonados para poder apagar cada pieza */
  function preparar(raiz) {
    const copia = raiz.clone(true);
    const mats = new Map();
    copia.traverse(o => {
      if (!o.isMesh) return;
      if (!mats.has(o.material)) {
        const m = o.material.clone();
        if (m.transmission > 0) {       // acrílicos: translúcidos sin pase extra
          m.transmission = 0;
          m.transparent = true;
          m.opacity = .42;
        }
        m.userData = { base: m.opacity, transparente: m.transparent, escribe: m.depthWrite };
        mats.set(o.material, m);
      }
      o.material = mats.get(o.material);
    });
    const env = visor.normalizar(copia, VISOR.radioPieza);
    env.userData.mats = [...mats.values()];
    env.visible = false;
    return env;
  }

  function pedir(i) {
    if (puestas.has(i)) return;
    puestas.set(i, null);
    visor.cargar(PIEZAS[i].archivo).then(raiz => {
      if (puestas.get(i) !== null) return;     // ya se soltó o ya está
      const env = preparar(raiz);
      puestas.set(i, env);
      visor.grupoPiezas.add(env);
      pintar();
    }).catch(err => console.warn('[kit] no cargó', PIEZAS[i].archivo, err));
  }

  function soltar(i) {
    const env = puestas.get(i);
    puestas.delete(i);
    if (env) {
      visor.grupoPiezas.remove(env);
      env.userData.mats.forEach(m => m.dispose());
    }
    visor.liberar(PIEZAS[i].archivo);
  }

  /* primero se sueltan las que quedaron lejos, después se piden las nuevas:
     nunca hay más de cinco. Primero la del centro, luego las de adelante. */
  function ventana(c) {
    for (const k of [...puestas.keys()]) if (Math.abs(k - c) > VISOR.ventana) soltar(k);
    for (const salto of [0, 1, -1, 2, -2]) {
      const k = c + salto;
      if (k >= 0 && k < N) pedir(k);
    }
  }

  function pintar() {
    // cinco a lo ancho, se acomodan a la pantalla
    const medio = VISOR.radioPieza * VISOR.margen * visor.camara.aspect;
    for (const [k, env] of puestas) {
      if (!env) continue;
      const d = k - pos;                        // 0 = al centro
      const a = Math.abs(d);
      env.visible = a < 2.5;
      if (!env.visible) continue;
      const cerca = suave(Math.min(a, 1));      // 0 centro → 1 vecina
      env.position.x = Math.sign(d) * medio * (.56 * a - .06 * a * a);
      env.scale.setScalar(a < 1 ? mezcla(1, VISOR.escalaVecina, cerca)
        : VISOR.escalaVecina - .06 * (a - 1));
      env.rotation.y = -0.6 + d * VISOR.giro;
      const luz = mezcla(1, VISOR.opacidadVecina, cerca) *
        Math.max(0, Math.min(1, (2.5 - a) * 2));   // se desvanece al salir
      for (const m of env.userData.mats) {
        m.opacity = m.userData.base * luz;
        m.transparent = m.userData.transparente || luz < .999;
        m.depthWrite = m.userData.escribe && luz > .9;
      }
    }
    visor.pedirDibujo();
  }

  /* las fichas siguen a las piezas: misma posición y escala */
  function acomodar() {
    const W = escenario.clientWidth, H = escenario.clientHeight;
    const unidad = H / (2 * VISOR.radioPieza * VISOR.margen);   // px por unidad 3D
    const medio = VISOR.radioPieza * VISOR.margen * (W / H);
    fichas.forEach((el, k) => {
      const d = k - pos, a = Math.abs(d);
      el.style.visibility = a < 2.5 ? 'visible' : 'hidden';
      if (a >= 2.5) return;
      const cerca = suave(Math.min(a, 1));
      const escala = a < 1 ? mezcla(1, VISOR.escalaVecina, cerca) : VISOR.escalaVecina - .06 * (a - 1);
      const lado = 1.5 * escala * unidad;
      const x = W / 2 + Math.sign(d) * medio * (.56 * a - .06 * a * a) * unidad;
      el.style.width = el.style.height = `${lado}px`;
      el.style.transform = `translate(${x - lado / 2}px, ${H / 2 - lado / 2}px)`;
      el.style.opacity = a < .5 ? 1 : .45;
      el.lastElementChild.style.opacity = a < 1.5 ? 1 : 0;
    });
  }

  function cuadro() {
    const ahora = performance.now();
    const dt = Math.min(.1, (ahora - antes) / 1000);
    antes = ahora;
    if (scrollY !== yAntes) { yAntes = scrollY; movio = ahora; }

    const objetivo = meta();
    const parado = ahora - movio > VISOR.quietoMs;
    if (parado || REDUCIDO) {
      pos = objetivo;                  // nada sigue corriendo con el scroll quieto
    } else {
      /* suavizado corto, con tope por cuadro para no saltear piezas */
      const paso = (objetivo - pos) * (1 - Math.exp(-dt / VISOR.suavizado));
      pos += Math.max(-VISOR.topePorCuadro, Math.min(VISOR.topePorCuadro, paso));
      if (Math.abs(objetivo - pos) < .002) pos = objetivo;
    }
    if (pos === dibujada && centro >= 0) return;
    dibujada = pos;
    const c = Math.round(pos);
    if (c !== centro) { centro = c; ventana(c); }
    pintar();
    acomodar();
  }

  tl.to({}, { duration: 1 });
  acomodar();
  window.__kit = { get pos() { return pos; } };   // para medir desde la consola

  return {
    entrar() {
      visor.ubicar(escenario);
      visor.usarModo('piezas');
      visor.camaraPieza();
      centro = -1;
      pos = meta();                    // se entra donde dice el scroll, sin barrido
      antes = performance.now();
      cuadro();
      gsap.ticker.add(cuadro);
    },
    salir() {
      gsap.ticker.remove(cuadro);
      for (const k of [...puestas.keys()]) soltar(k);
      visor.grupoPiezas.clear();
    },
    /* baja los archivos a la caché del navegador (no crea modelos) */
    async precargar() {
      if (this.pedido) return;
      this.pedido = true;
      for (const p of PIEZAS) await fetch(p.archivo).then(r => r.blob()).catch(() => {});
    },
  };
}
