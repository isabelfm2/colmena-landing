/* Transición: la frase y los hashtags en diagonal, que se corren con el
   scroll (como la página 34 de la bitácora). Sin pin. */
import { REDUCIDO } from '../config.js';

export const propio = true;

export function montar({ seccion }) {
  if (REDUCIDO) return {};
  seccion.querySelectorAll('.diagonal p').forEach((fila, i) => {
    const s = i % 2 ? 1 : -1;
    gsap.fromTo(fila, { xPercent: -14 - s * 6 }, {
      xPercent: -14 + s * 6, ease: 'none',
      scrollTrigger: { trigger: seccion, start: 'top bottom', end: 'bottom top', scrub: 1 },
    });
  });
  return {};
}
