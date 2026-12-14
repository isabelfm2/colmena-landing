/* 03 · QUÉ ES COLMENA — primero el título solo; después las tres
   identidades se construyen arista por arista, de abajo hacia arriba:
   contorno, relleno y nombre. Todo atado al scroll. */
export function montar({ seccion, tl }) {
  const intro = seccion.querySelector('.concepto__intro');
  const cuerpo = seccion.querySelector('.concepto__cuerpo');
  const items = [...seccion.querySelectorAll('.identidad')];
  const texto = seccion.querySelector('.identidades__texto');
  const poligonos = items.map(i => i.querySelector('polygon'));

  /* el trazo mide 1 px en pantalla sea cual sea el tamaño del hexágono
     (con non-scaling-stroke Chrome desarma el stroke-dashoffset) */
  const afinar = () => poligonos.forEach(p => {
    const alto = p.ownerSVGElement.clientHeight;
    if (alto) p.style.strokeWidth = 100 / alto;
  });
  new ResizeObserver(afinar).observe(items[0]);
  afinar();

  gsap.set(cuerpo, { autoAlpha: 0 });
  gsap.set(poligonos, { strokeDasharray: 1, strokeDashoffset: 1, fillOpacity: 0, strokeOpacity: 0 });
  gsap.set([...items.map(i => i.querySelectorAll('.identidad__num, .identidad__nombre')), texto], { opacity: 0 });

  /* 0 → .32: el título queda fijo (0,7 pantallas) */
  tl.to(intro, { autoAlpha: 0, duration: .05 }, .28)
    .to(cuerpo, { autoAlpha: 1, duration: .02 }, .32);

  items.forEach((item, i) => {
    const t = .34 + i * .2;
    tl.set(poligonos[i], { strokeOpacity: 1 }, t)
      .to(poligonos[i], { strokeDashoffset: 0, duration: .12, ease: 'none' }, t)
      .to(poligonos[i], { fillOpacity: 1, duration: .035 }, t + .12)
      .to(item.querySelectorAll('.identidad__num, .identidad__nombre'), { opacity: 1, duration: .04 }, t + .14);
  });

  tl.to(texto, { opacity: 1, duration: .04 }, .93)
    .to({}, { duration: .03 }, .97);
}
