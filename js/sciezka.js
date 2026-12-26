// Ścieżka terapii: linia wypełnia się kolorem w miarę przewijania, a etapy, do których dojdzie, się podświetlają.
// Przy ograniczonym ruchu (i bez JS) cała ścieżka jest od razu wypełniona.
const sciezka = document.querySelector('[data-sciezka]');
if (sciezka && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const etapy = [...sciezka.children];
  let czeka = false;
  const licz = () => {
    czeka = false;
    const r = sciezka.getBoundingClientRect(), linia = innerHeight * 0.62;
    const p = Math.min(1, Math.max(0, (linia - r.top) / r.height));
    sciezka.style.setProperty('--p', p.toFixed(3));
    etapy.forEach((e) => e.classList.toggle('jest', e.offsetTop <= p * r.height + 8));
  };
  addEventListener('scroll', () => { if (!czeka) { czeka = true; requestAnimationFrame(licz); } }, { passive: true });
  addEventListener('resize', licz);
  licz();
}
