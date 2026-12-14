export function montar({ seccion, tl }) {
  const p = seccion.querySelector('.problema__texto');
  p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');

  /* palabra por palabra, mientras la escena sube */
  gsap.to(p.querySelectorAll('span'), {
    opacity: 1, stagger: .05, ease: 'none',
    scrollTrigger: { trigger: seccion, start: 'top 60%', end: 'top -5%', scrub: true },
  });
  tl.to({}, { duration: 1 });
}
