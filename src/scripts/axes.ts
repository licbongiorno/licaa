/** En pantallas anchas, un único hilo cambia de forma a medida que se leen los cuatro ejes. */
import { clamp, easeInOut, morph, overpasses, shape, toPath, type Line, type ShapeName } from '~/lib/thread';

const stage = document.querySelector<SVGSVGElement>('[data-axes-stage]');
if (stage) {
  const [thread, halo, over] = ['[data-thread]', '[data-halo]', '[data-over]'].map((q) => stage.querySelector(q)!);
  const items = [...document.querySelectorAll<HTMLElement>('[data-axis]')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let current: Line = shape(items[0]!.dataset['axis'] as ShapeName);
  let raf = 0;

  const render = () => {
    thread!.setAttribute('d', toPath(current));
    const o = overpasses(current);
    halo!.setAttribute('d', o);
    over!.setAttribute('d', o);
  };
  const go = (item: HTMLElement) => {
    items.forEach((i) => i.classList.toggle('is-active', i === item));
    stage.dataset['tone'] = String(items.indexOf(item));
    cancelAnimationFrame(raf);
    const from = current;
    const to = shape(item.dataset['axis'] as ShapeName);
    if (still.matches) { current = to; return render(); }
    let start = 0;
    const step = (now: number) => {
      start ||= now;
      const p = clamp((now - start) / 1100);
      current = morph(from, to, easeInOut(p));
      render();
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    const hit = entries.find((e) => e.isIntersecting);
    if (hit) go(hit.target as HTMLElement);
  }, { rootMargin: '-48% 0px -48% 0px' });
  items.forEach((i) => io.observe(i));
}
