/* Portada: la construcción de hexágonos del proyecto web.
   La lógica está en ../construccion.js; acá solo el ciclo de vida
   (equivalente a web/src/componentes/ConstruccionCanvas.jsx). */
import { Construccion } from '../construccion.js';
import { REDUCIDO } from '../config.js';

export const propio = true;          // una pantalla normal, sin pin

export function montar({ seccion }) {
  const cv = seccion.querySelector('.portada__construccion');
  const contenedor = cv.parentElement;
  const ctx = cv.getContext('2d');
  const sim = new Construccion({ reducido: REDUCIDO });
  /* trazos finos, amarillo pálido, sobre el fondo oscuro y la grilla */
  sim.setColores({ ink: '#F7F5BC', marca: '#F7F5BC' });

  const e = { visible: true, raf: 0, ultimo: 0, corriendo: false };

  function medir() {
    const r = contenedor.getBoundingClientRect();
    const W = Math.max(1, Math.round(r.width));
    const H = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sim.resize(W, H);
    if (REDUCIDO) { sim.construirEstatico(); sim.draw(ctx); }
  }

  function cuadro(t) {
    const dt = Math.max(0, Math.min(0.05, (t - e.ultimo) / 1000));
    e.ultimo = t;
    sim.update(dt);
    sim.draw(ctx);
    e.raf = requestAnimationFrame(cuadro);
  }
  function arrancar() {
    if (e.corriendo || REDUCIDO || !e.visible || document.hidden) return;
    e.corriendo = true;
    e.ultimo = performance.now();
    e.raf = requestAnimationFrame(cuadro);
  }
  function frenar() {
    e.corriendo = false;
    cancelAnimationFrame(e.raf);
  }

  /* puntero (mouse o dedo), en coordenadas del canvas */
  const apuntar = (clientX, clientY) => {
    const r = cv.getBoundingClientRect();
    const x = clientX - r.left, y = clientY - r.top;
    sim.setMouse(x, y, x >= 0 && y >= 0 && x <= r.width && y <= r.height);
  };
  const alMover = ev => apuntar(ev.clientX, ev.clientY);
  const alTocar = ev => { const d = ev.touches[0]; if (d) apuntar(d.clientX, d.clientY); };
  const alSalir = () => sim.setMouse(sim.mouse.x, sim.mouse.y, false);
  const alSoltar = ev => ev.pointerType === 'touch' && alSalir();
  if (!REDUCIDO) {
    addEventListener('pointermove', alMover);
    addEventListener('pointerdown', alMover);
    addEventListener('pointerup', alSoltar);
    addEventListener('pointercancel', alSoltar);
    addEventListener('touchmove', alTocar, { passive: true });
    addEventListener('touchend', alSalir);
    document.documentElement.addEventListener('pointerleave', alSalir);
    addEventListener('blur', alSalir);
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? frenar() : arrancar()));
  new IntersectionObserver(([entrada]) => {
    e.visible = entrada.isIntersecting;
    if (e.visible) arrancar(); else frenar();
  }).observe(contenedor);
  new ResizeObserver(medir).observe(contenedor);

  medir();
  arrancar();
  return { estado: e };
}
