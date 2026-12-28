/**
 * Apertura: detenerse, escucharse, encontrarse. El hilo hace lo que cada verbo dice y después
 * ocupa su lugar en la portada, que ya está compuesta debajo.
 */
import { POINTS, clamp, easeInOut, easeOut, morph, overpasses, shape, toPath, type Line, type Pt } from '~/lib/thread';

// Escenas, en milisegundos.
const LISTEN = 1950;
const MEET = 3750;
const REVEAL = 5250;
const REVEAL_MS = 1350;
const SKIP_MS = 650;
const VOICES = [-3, -2, -1, 1, 2, 3];

const TAU = Math.PI * 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Sube y baja una vez entre `from` y `to`. */
const swell = (t: number, from: number, to: number) => Math.sin(Math.PI * clamp((t - from) / (to - from))) ** 2;
const mix = (a: readonly number[], b: readonly number[], t: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i]!, t))).join(' ')})`;

export const playOverture = (heroArt: SVGSVGElement, done: () => void): boolean => {
  const root = document.documentElement;
  const stage = document.querySelector<HTMLElement>('[data-overture]');
  if (!stage) return false;
  const find = <T extends Element>(q: string) => stage.querySelector<T>(q)!;
  const art = find<SVGSVGElement>('[data-overture-art]');
  const night = find<HTMLElement>('[data-night]');
  const [thread, halo, over, voices] = ['[data-ov-thread]', '[data-ov-halo]', '[data-ov-over]', '[data-voices]'].map((q) => find<SVGPathElement>(q)) as [SVGPathElement, SVGPathElement, SVGPathElement, SVGPathElement];
  const words = [...stage.querySelectorAll<HTMLElement>('[data-word]')];
  const header = document.querySelector('.site-header');
  const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const paper = theme?.content ?? '';
  if (theme) theme.content = '#2f352a';

  let w = 0;
  let h = 0;
  const measure = () => {
    w = stage.clientWidth;
    h = stage.clientHeight;
    art.setAttribute('viewBox', `0 0 ${w} ${h}`);
  };
  measure();
  addEventListener('resize', measure);

  const knot = shape('nudo');
  // Dónde terminan los cabos y empiezan los lazos.
  const firstLoop = knot.findIndex(([x]) => x < 760);
  const lastLoop = knot.findLastIndex(([x]) => x < 760);
  const base = () => h * 0.42;

  /** Hilo tendido: inquieto al principio, en reposo después. */
  const strand = (t: number): Pt[] => {
    const unrest = 1 - easeOut(clamp((t - 250) / 1350));
    const amp = Math.min(h * 0.15, w * 0.2) * unrest;
    const phase = 9 * easeOut(clamp(t / 1700));
    const breath = swell(t, LISTEN, MEET) * h * 0.012;
    return Array.from({ length: POINTS }, (_, i) => {
      // De derecha a izquierda, igual que el nudo.
      const u = 1 - i / (POINTS - 1);
      const y = 0.5 * Math.sin(u * TAU * 2.3 + phase) + 0.34 * Math.sin(u * TAU * 5.1 - phase * 1.7 + 1) + 0.2 * Math.sin(u * TAU * 9.7 + phase * 2.3);
      return [lerp(-0.04 * w, 1.04 * w, u), base() + amp * y + breath * Math.sin(u * TAU * 2 - t / 160)];
    });
  };
  /**
   * El nudo entre dos lugares. En 0 cuelga del hilo tendido, en el centro de la pantalla y con los
   * cabos hasta los bordes; en 1 ocupa el sitio exacto que tiene en la portada.
   */
  const pose = (q: number): Pt[] => {
    const box = heroArt.getBoundingClientRect();
    const k = lerp(Math.min(w * 0.72, h * 0.44) / 900, box.width / 1000, q);
    const cx = lerp(w / 2, box.left + box.width * 0.47, q);
    const cy = lerp(h * 0.41, box.top + box.height * 0.5, q);
    const angle = (-Math.PI / 2) * (1 - q);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const extra = Math.max(0, (w * 0.56) / k - 740) * (1 - q);
    return knot.map(([x, y], i) => {
      const side = y - 500;
      const tail = i < firstLoop ? (firstLoop - i) / firstLoop : Math.max(0, (i - lastLoop) / (POINTS - 1 - lastLoop));
      const dx = (x - 470) * k;
      const dy = (side + Math.sign(side) * extra * tail ** 2.4) * k;
      return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
    });
  };

  const drawVoices = (t: number) => {
    const open = swell(t, LISTEN - 50, MEET + 250);
    voices.style.opacity = String(open * 0.75);
    if (open < 0.004) return void voices.setAttribute('d', '');
    const reach = Math.min(h * 0.19, w * 0.34);
    let d = '';
    for (const v of VOICES) {
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        const envelope = Math.sin(Math.PI * u) ** 2;
        const ripple = 1 + 0.16 * Math.sin(u * TAU * 3 - t / 210 + v);
        d += `${i ? 'L' : 'M'}${lerp(-0.04 * w, 1.04 * w, u).toFixed(1)} ${(base() + (v / 3) * reach * envelope * ripple * open).toFixed(1)}`;
      }
    }
    voices.setAttribute('d', d);
  };

  const draw = (line: Line, crossings: boolean) => {
    thread.setAttribute('d', toPath(line));
    const o = crossings ? overpasses(line) : '';
    halo.setAttribute('d', o);
    over.setAttribute('d', o);
  };

  /** Abre un claro orgánico en la noche, con centro en el nudo. */
  const clearing = (p: number, x: number, y: number) => {
    if (p <= 0) return void (night.style.clipPath = 'none');
    const far = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 1.16;
    let d = `M0 0H${w}V${h}H0Z`;
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TAU;
      const r = far * p * (1 + 0.07 * Math.sin(a * 2 + 0.7) + 0.045 * Math.sin(a * 3 - 1 + p * 2));
      d += `${i ? 'L' : 'M'}${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
    }
    night.style.clipPath = `path(evenodd, "${d}Z")`;
  };

  const speak = (index: number) => words.forEach((el, i) => {
    el.classList.toggle('is-in', i === index);
    if (i < index) el.classList.add('is-out');
  });

  let last = 0;
  let t = 0;
  let line: Line = strand(0);
  let origin: Line | null = null;
  let opened = 0;
  let openMs = REVEAL_MS;

  const open = (ms: number) => {
    if (origin) return;
    origin = line;
    opened = t;
    openMs = ms;
    speak(words.length);
    root.classList.add('overture-opening');
  };
  const skip = () => open(SKIP_MS);
  const signals = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
  signals.forEach((s) => addEventListener(s, skip, { passive: true }));
  // Para tecnologías de asistencia, que activan el botón sin puntero ni teclado.
  find('[data-skip]').addEventListener('click', skip);

  const frame = (now: number) => {
    // En una pestaña en segundo plano el tiempo no corre.
    t += last ? Math.min(now - last, 80) : 0;
    last = now;

    if (!origin) {
      speak(t < 350 ? -1 : t < LISTEN ? 0 : t < MEET - 150 ? 1 : 2);
      line = t < MEET ? strand(t) : morph(strand(MEET), pose(0), clamp((t - MEET) / 1350), 0.45);
      drawVoices(t);
      draw(line, t > MEET + 250);
      if (t >= REVEAL) open(REVEAL_MS);
      return void requestAnimationFrame(frame);
    }

    const p = clamp((t - opened) / openMs);
    const move = easeInOut(p);
    line = openMs === SKIP_MS ? morph(origin, pose(1), move) : pose(move);
    drawVoices(openMs === SKIP_MS ? 0 : t);
    draw(line, p < 0.3);
    halo.style.opacity = String(clamp(1 - p * 4));
    const tone = mix([224, 176, 156], [169, 103, 78], clamp(p * 1.6));
    thread.style.stroke = tone;
    over.style.stroke = tone;
    const box = heroArt.getBoundingClientRect();
    clearing(p ** 1.7, lerp(w / 2, box.left + box.width * 0.44, move), lerp(h * 0.41, box.top + box.height * 0.5, move));
    // En pantallas chicas el encabezado es opaco y tapa el cabo superior: se anticipa ese recorte.
    if (header && innerWidth < 1056) art.style.clipPath = `inset(${(header.getBoundingClientRect().bottom * move).toFixed(1)}px 0 0 0)`;
    if (p < 1) return void requestAnimationFrame(frame);

    signals.forEach((s) => removeEventListener(s, skip));
    removeEventListener('resize', measure);
    if (theme) theme.content = paper;
    root.classList.remove('intro', 'overture-opening');
    root.classList.add('intro-done');
    stage.remove();
    done();
  };
  draw(line, false);
  requestAnimationFrame(frame);
  return true;
};
