/**
 * El hilo de la portada: al hacer scroll, el nudo se afloja. La apertura previa está en overture.ts.
 * El SVG final ya viene en el HTML: si esto no corre, no falta nada.
 */
import { clamp, fromControls, morph, overpasses, shape, toPath, type Line } from '~/lib/thread';
import { playOverture } from './overture';

const svg = document.querySelector<SVGSVGElement>('[data-hero-art]');
const root = document.documentElement;

if (svg) {
  const pick = <T extends Element>(q: string) => svg.querySelector<T>(q)!;
  const thread = pick('[data-thread]');
  const halo = pick('[data-halo]');
  const over = pick('[data-over]');
  const links = pick('[data-links]');
  const nodes = [...svg.querySelectorAll<SVGCircleElement>('[data-node]')].map((el) => ({ el, i: Number(el.dataset['node']) }));

  const render = (line: Line) => {
    thread.setAttribute('d', toPath(line));
    const o = overpasses(line);
    halo.setAttribute('d', o);
    over.setAttribute('d', o);
    let arcs = '';
    nodes.forEach(({ el, i }, k) => {
      const p = line[i]!;
      el.setAttribute('cx', p[0].toFixed(1));
      el.setAttribute('cy', p[1].toFixed(1));
      const q = line[nodes[(k + 1) % nodes.length]!.i]!;
      arcs += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}L${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    });
    links.setAttribute('d', arcs);
  };

  const knot = shape('nudo');
  const fall = fromControls([[900, -260], [880, 40], [700, 240], [420, 420], [330, 640], [520, 830], [800, 980], [880, 1280]]);
  // Ambas líneas deben recorrerse en el mismo sentido; si no, el hilo se cruza al transformarse.
  const loose = knot[0]![1] > knot[knot.length - 1]![1] ? fall.toReversed() : fall;

  const enableLoosening = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let queued = false;
    const update = () => {
      queued = false;
      render(morph(knot, loose, clamp((scrollY / innerHeight) * 1.15), 0.4));
    };
    addEventListener('scroll', () => {
      if (queued || scrollY > innerHeight * 1.3) return;
      queued = true;
      requestAnimationFrame(update);
    }, { passive: true });
    if (scrollY > 0) update();
  };

  if (!root.classList.contains('intro') || !playOverture(svg, enableLoosening)) enableLoosening();
}
