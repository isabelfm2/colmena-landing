/* ═══════════════════════════════════════════════════════════
   COLMENA · landing — armado del relato
   Lenis (scroll suave) + GSAP/ScrollTrigger (timelines scrubeados).
   Un solo canvas WebGL de fondo para las escenas 3D.
   ═══════════════════════════════════════════════════════════ */

import { DURACION, REDUCIDO, VISOR } from './config.js';
import { crearVisor } from './visor3d.js';

import { cargarImagenes } from './media.js';
import * as e01 from './escenas/01-portada.js';
import * as e02 from './escenas/02-problema.js';
import * as e03 from './escenas/03-concepto.js';
import * as e04 from './escenas/04-constelacion.js';
import * as e04b from './escenas/04b-diagonal.js';
import { armarReja } from './reja.js';
import * as e05 from './escenas/05-espacios.js';
import * as e06 from './escenas/06-carrusel.js';
import * as e07 from './escenas/07-experiencias.js';
import * as e08 from './escenas/08-video.js';

const MONTAJES = { e01, e02, e03, e04, e04b, e05, e06, e07, e08 };

/* Espera a que estén gsap, ScrollTrigger y Lenis (vienen con defer). */
function listo() {
  return new Promise(ok => {
    const ver = () => (window.gsap && window.ScrollTrigger && window.Lenis)
      ? ok() : requestAnimationFrame(ver);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ver, { once: true });
    } else ver();
  });
}

await listo();

gsap.registerPlugin(ScrollTrigger);

/* ───────── scroll suave ───────── */

let lenis = null;
if (!REDUCIDO) {
  lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 1.4,

  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  window.__lenis = lenis;
  gsap.ticker.lagSmoothing(0);
}

/* ───────── visor 3D ───────── */

const visor = crearVisor(document.getElementById('lienzo3d'));
gsap.ticker.add(() => visor.dibujar());
window.__visor = visor;   // para mirar el 3D desde la consola

const secciones = [...document.querySelectorAll('.escena')];

armarReja();

/* ───────── montaje de las escenas ───────── */

const vivas = new Map();

secciones.forEach(seccion => {
  const id = seccion.id;
  const modulo = MONTAJES[id];

  if (modulo.propio) {
    vivas.set(id, modulo.montar({ seccion, visor }) || {});
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: seccion,
      start: 'top top',
      /* una escena puede fijar su largo en px (el kit) */
      end: () => (modulo.largo ? `+=${modulo.largo()}` : `+=${Math.round(DURACION[id] * 100)}%`),
      pin: seccion.querySelector('.pin'),
      scrub: REDUCIDO ? true : 0.6,
      invalidateOnRefresh: true,
    },
  });
  vivas.set(id, modulo.montar({ seccion, tl, visor }) || {});
});

cargarImagenes();

/* ───────── escena actual y progreso ───────── */

let actual = null;

function entrar(seccion) {
  if (actual === seccion.id) return;
  visor.congelar();
  if (actual) vivas.get(actual)?.salir?.();
  /* en el kit el scroll casi no tiene inercia: la cinta frena con la rueda */
  if (lenis) lenis.options.duration = seccion.id === 'e06' ? VISOR.inerciaScroll : 1.15;
  actual = seccion.id;
  visor.apagar();
  vivas.get(actual)?.entrar?.();
}

/* La escena actual es la que ocupa el centro de la pantalla. Se calcula en
   cada cuadro desde el scroll, así un salto o un refresh no la desfasan. */
const tope = s => s.getBoundingClientRect().top;

function seguirScroll() {
  let cual = secciones[0];
  for (const sec of secciones) if (tope(sec) <= innerHeight * .5) cual = sec;
  entrar(cual);
  vivas.get(actual)?.seguir?.();

  if (actual === 'e05') vivas.get('e06').precargar();
  if (actual === 'e06' && tope(document.getElementById('e07')) < innerHeight * 1.5) vivas.get('e07').precargar();
}
entrar(secciones[0]);
gsap.ticker.add(seguirScroll);

/* ───────── remedidas ───────── */

addEventListener('resize', () => {
  visor.medir();
  ScrollTrigger.refresh();
});

/* Las fuentes cambian de alto los textos: refrescar cuando terminan. */
document.fonts?.ready.then(() => ScrollTrigger.refresh());

/* Avisos útiles mientras se prueba el pitch. */
console.info(
  `[colmena] relato montado · ${secciones.length} escenas · ` +
  `${Object.values(DURACION).reduce((a, b) => a + b, 0).toFixed(1)} pantallas de scroll`
);
