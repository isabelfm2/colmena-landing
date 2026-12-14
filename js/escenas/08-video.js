/* 08 · VIDEO y CIERRE — controles propios; el autoplay es un extra:
   si el navegador lo bloquea, el botón de play funciona igual. El <video>
   trae `controls` en el HTML por si este script no llega a cargar.
   Al final de la escena, un hexágono naranja crece desde el centro mientras
   el video se achica hacia ahí, y sobre él aparece el cierre. */
import { PLATAFORMA } from '../config.js';

export function montar({ seccion, tl }) {
  const marco = seccion.querySelector('.video__marco');
  const video = marco.querySelector('video');
  const play = marco.querySelector('.video__play');
  const sonido = seccion.querySelector('.video__sonido');
  const barra = seccion.querySelector('.video__barra');
  const avance = barra.firstElementChild;

  const reproducir = () => video.play().catch(err => {
    if (err.name !== 'AbortError') console.warn('[video] no se pudo reproducir:', err.message);
  });

  function estado() {
    const sonando = !video.paused && !video.ended;
    marco.classList.toggle('sonando', sonando);
    play.setAttribute('aria-label', sonando ? 'Pausar' : 'Reproducir');
    sonido.textContent = video.muted ? 'Activar sonido' : 'Silenciar';
  }
  function progreso() {
    const p = video.duration ? video.currentTime / video.duration : 0;
    avance.style.width = `${p * 100}%`;
    barra.setAttribute('aria-valuenow', Math.round(p * 100));
  }
  function saltar(p) {
    if (video.duration) video.currentTime = Math.max(0, Math.min(1, p)) * video.duration;
  }

  const alternar = () => (video.paused ? reproducir() : video.pause());

  /* mientras reproduce, el botón está oculto; aparece con el mouse (o un
     toque) y se vuelve a ir después de un rato sin actividad */
  let reloj = 0;
  const ocultar = () => { clearTimeout(reloj); marco.classList.remove('mostrar'); };
  const mostrar = ms => {
    marco.classList.add('mostrar');
    clearTimeout(reloj);
    reloj = setTimeout(ocultar, ms);
  };
  let tactil = false, veiaBoton = false;
  marco.addEventListener('pointerdown', e => {
    tactil = e.pointerType === 'touch';
    veiaBoton = marco.classList.contains('mostrar');
  });
  marco.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mostrar(1500); });
  marco.addEventListener('click', () => {
    /* en táctil, el primer toque sobre el video en marcha solo trae el botón */
    if (tactil && !video.paused && !veiaBoton) return mostrar(2000);
    alternar();
  });
  video.addEventListener('play', ocultar);

  sonido.addEventListener('click', () => {
    video.muted = !video.muted;
    if (!video.muted && video.paused) reproducir();
  });
  barra.addEventListener('click', e => {
    const r = barra.getBoundingClientRect();
    saltar((e.clientX - r.left) / r.width);
  });
  barra.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') saltar((video.currentTime + 5) / video.duration);
    if (e.key === 'ArrowLeft') saltar((video.currentTime - 5) / video.duration);
  });
  ['play', 'pause', 'ended', 'volumechange'].forEach(n => video.addEventListener(n, estado));
  video.addEventListener('timeupdate', progreso);
  video.addEventListener('error', () => console.warn('[video] no cargó', video.currentSrc));

  /* los botones propios están listos: se van los nativos */
  video.controls = false;
  seccion.querySelector('.video').classList.add('con-controles');
  estado();

  /* ───────── transición al cierre ───────── */

  const pin = seccion.querySelector('.pin');
  const caja = seccion.querySelector('.video');
  const rotulo = seccion.querySelector('.rotulo');
  const cierre = seccion.querySelector('.cierre');
  const hex = cierre.querySelector('.cierre__hex');
  const contenido = [...cierre.children].filter(el => el !== hex);
  seccion.querySelector('.cierre__link').href = PLATAFORMA;

  /* hexágono de lado plano (ancho/alto = 1,155) apenas más grande que lo
     necesario para tapar las cuatro esquinas */
  const medir = () => {
    const ancho = (pin.clientWidth + pin.clientHeight / Math.sqrt(3)) * 1.02;
    hex.style.width = `${ancho}px`;
    hex.style.height = `${ancho / (2 / Math.sqrt(3))}px`;
  };
  new ResizeObserver(medir).observe(pin);
  medir();

  gsap.set(hex, { xPercent: -50, yPercent: -50, scale: 0 });
  gsap.set(contenido, { autoAlpha: 0, y: 24 });

  /* con el naranja encima no tiene sentido que el video siga sonando */
  let tapado = false, seguia = false;
  function cubrir(si) {
    if (si === tapado) return;
    tapado = si;
    if (si) { seguia = !video.paused; video.pause(); }
    else if (seguia) reproducir();
  }

  /* 1,15 pantallas: el video quieto (0,2), el hexágono (0,8) y el título */
  const transicion = { p: 0 };
  tl.to(transicion, { p: 1, duration: 1, ease: 'none', onUpdate: () => cubrir(transicion.p > .6) }, 0)
    .to(hex, { scale: 1, duration: .7, ease: 'power2.inOut' }, .17)
    .to(caja, {
      scale: .2, autoAlpha: 0, transformOrigin: '50% 50%', duration: .5, ease: 'power1.in',
      y: () => pin.clientHeight / 2 - (caja.offsetTop + caja.offsetHeight / 2),
    }, .17)
    .to(rotulo, { opacity: 0, duration: .15 }, .17)
    .to(contenido, { autoAlpha: 1, y: 0, duration: .07, ease: 'power2.out' }, .88);

  return {
    entrar() { if (!tapado) reproducir(); },
    salir() { video.pause(); },
  };
}
