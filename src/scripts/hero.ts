/**
 * «Lo que nos habita»: una línea entra, se enreda, forma un nudo flojo y deja lugar a las palabras.
 * Al hacer scroll, el nudo se afloja. El SVG final ya viene en el HTML: si esto no corre, no falta nada.
 */
import { clamp, easeInOut, fromControls, morph, overpasses, shape, toPath, type Line, type Pt } from '~/lib/thread';

const INTRO_MS = 3400;
const svg = document.querySelector<SVGSVGElement>('[data-hero-art]');
const root = document.documentElement;

if (svg) {
  const pick = <T extends Element>(q: string) => svg.querySelector<T>(q)!;
  const thread = pick('[data-thread]');
  const halo = pick('[data-halo]');
  const over = pick('[data-over]');
  const links = pick('[data-links]');
  const nodes = [...svg.querySelectorAll<SVGCircleElement>('[data-node]')].map((el) => ({ el, i: Number(el.dataset['node']) }));

  const render = (line: Line, drawn = 1) => {
    thread.setAttribute('d', toPath(line, drawn));
    const o = overpasses(line, drawn);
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

  if (!root.classList.contains('intro')) {
    enableLoosening();
  } else {
    const box = svg.getBoundingClientRect();
    const scale = 1000 / box.width;
    const at = (x: number, y: number): Pt => [(x - box.left) * scale, (y - box.top) * scale];
    const [w, h] = [innerWidth, innerHeight];
    const opening = fromControls(
      [[-0.06, 0.56], [0.12, 0.5], [0.3, 0.6], [0.48, 0.47], [0.66, 0.57], [0.84, 0.46], [1.06, 0.53]].map(([x, y]) => at(x! * w, y! * h)),
    );
    // El enredo se forma en el lugar del dibujo, para no cruzarse con las palabras.
    const tangle = shape('enredo');

    // Al terminar su entrada, cada texto deja de animarse sin esperar al dibujo.
    document.querySelector('.hero-copy')?.addEventListener('animationend', (e) => (e.target as Element).classList.add('has-entered'));

    let start = 0;
    let last = 0;
    let elapsed = 0;
    let speed = 1;
    const hurry = () => {
      speed = 5;
      document.getAnimations().forEach((a) => { a.playbackRate = 5; });
    };
    const signals = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
    signals.forEach((s) => addEventListener(s, hurry, { passive: true, once: true }));

    const frame = (now: number) => {
      if (!start) { start = now; last = now; }
      elapsed += Math.min(now - last, 64) * speed;
      last = now;
      const drawn = easeInOut(clamp(elapsed / 1000));
      const gather = clamp((elapsed - 350) / 1250);
      const settle = clamp((elapsed - 1400) / 2000);
      let line: Line = morph(opening, tangle, gather, 0.5);
      if (settle > 0) line = morph(line, knot, settle, 0.35);
      render(line, drawn);
      if (elapsed < INTRO_MS) return void requestAnimationFrame(frame);
      signals.forEach((s) => removeEventListener(s, hurry));
      root.classList.remove('intro');
      render(knot);
      enableLoosening();
    };
    root.classList.add('intro-running');
    render(opening, 0.001);
    requestAnimationFrame(frame);
  }
}
