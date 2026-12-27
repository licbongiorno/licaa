/**
 * El hilo: motor gráfico del sitio.
 * Cada forma es una única línea continua con la misma cantidad de puntos, de modo que
 * cualquier forma puede transformarse en otra. Se usa en el build (SVG estático) y en el
 * navegador (animación), sin dependencias.
 * Todas las formas viven en una caja de 1000 × 1000.
 */
export type Pt = readonly [number, number];
export type Line = readonly Pt[];

export const POINTS = 280;
const TAU = Math.PI * 2;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** Muestrea una función paramétrica. */
const plot = (fn: (t: number) => Pt, steps = 240): Pt[] =>
  Array.from({ length: steps + 1 }, (_, i) => fn(i / steps));

/** Suaviza puntos de control con Catmull-Rom. */
const spline = (c: Line, per = 24): Pt[] => {
  const out: Pt[] = [];
  const at = (i: number) => c[clamp(i, 0, c.length - 1)]!;
  for (let i = 0; i < c.length - 1; i++) {
    const [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < per; s++) {
      const t = s / per;
      const f = (k: 0 | 1) =>
        0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t ** 3);
      out.push([f(0), f(1)]);
    }
  }
  out.push(at(c.length - 1));
  return out;
};

/** Redistribuye los puntos a distancias iguales para que el trazo avance a velocidad constante. */
export const resample = (src: Line, n = POINTS): Pt[] => {
  const acc = [0];
  for (let i = 1; i < src.length; i++) {
    acc.push(acc[i - 1]! + Math.hypot(src[i]![0] - src[i - 1]![0], src[i]![1] - src[i - 1]![1]));
  }
  const total = acc[acc.length - 1]!;
  let j = 1;
  return Array.from({ length: n }, (_, i) => {
    const target = (total * i) / (n - 1);
    while (j < src.length - 1 && acc[j]! < target) j++;
    const span = acc[j]! - acc[j - 1]! || 1;
    const t = (target - acc[j - 1]!) / span;
    const [a, b] = [src[j - 1]!, src[j]!];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  });
};

/** Relaja la curva para que todas las uniones queden continuas; los extremos no se mueven. */
const relax = (src: Line, passes: number): Pt[] => {
  let line = src;
  for (let k = 0; k < passes; k++) {
    line = line.map((p, i) => {
      const a = line[i - 1];
      const b = line[i + 1];
      return a && b ? [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4] : p;
    });
  }
  return resample(line);
};

const trefoil = (): Pt[] => {
  // Nudo simple, abierto a la derecha: un cabo sube y el otro baja hacia la página.
  const gap = 0.66;
  const core = plot((p) => {
    const t = Math.PI + gap + p * (TAU - gap * 2);
    const x = Math.sin(t) + 2 * Math.sin(2 * t);
    const y = Math.cos(t) - 2 * Math.cos(2 * t);
    const [rx, ry] = [-y, x];
    const warp = 1 + 0.1 * Math.sin(t * 2 + 0.6);
    return [440 + rx * 152 * warp + ry * 16, 500 + ry * 150 * (2 - warp) - rx * 14];
  }, 60);
  const first = core[0]!;
  const upper = first[1] < 500;
  const up: Pt[] = [[900, -260], [905, -80], [860, 90]];
  const down: Pt[] = [[850, 900], [905, 1080], [880, 1280]];
  return upper
    ? spline([...up, ...core, ...down], 8)
    : spline([...down.toReversed(), ...core, ...up.toReversed()], 8);
};

const builders = {
  /** Nudo flojo: imagen principal de la identidad. */
  nudo: trefoil,
  /** El mundo emocional: una marea que crece, se pliega y vuelve a la calma. */
  marea: () => plot((t) => {
    const env = Math.exp(-(((t - 0.52) / 0.24) ** 2));
    const a = t * TAU * 3.5;
    return [10 + 980 * t - 62 * env * Math.sin(a * 2), 500 - 250 * env * Math.sin(a) + 24 * Math.sin(t * TAU)];
  }, 400),
  /** El cuerpo: perfil de hombro, espalda y cadera que se pliega hacia adentro. */
  cuerpo: () => spline([
    [560, 20], [520, 130], [545, 230], [500, 310], [350, 370], [235, 490], [250, 640], [335, 740], [330, 860],
    [430, 960], [620, 950], [755, 840], [770, 670], [680, 540], [530, 520], [430, 610], [455, 740], [570, 790], [650, 710], [590, 630],
  ]),
  /** La historia personal: vueltas que se repiten hasta encontrar una salida. */
  espiral: () => [
    ...plot((t) => {
      const a = 0.4 + t * TAU * 3.686;
      const r = 36 + 330 * t;
      return [430 + r * Math.cos(a), 540 + r * Math.sin(a) * 0.96];
    }, 300),
    ...spline([[600, 172], [800, 120], [1000, 0]]),
  ],
  /** Los vínculos: dos vueltas que comparten un territorio. */
  lazos: () => [
    ...spline([[0, 800], [140, 790], [300, 765]]).slice(0, -8),
    ...plot((t) => [300 + 400 * t + 235 * Math.sin(t * TAU * 2), 505 + 260 * Math.cos(t * TAU * 2)], 300),
    ...spline([[700, 765], [860, 790], [1000, 800]]).slice(8),
  ],
  /** Angustia: línea enredada sobre sí misma. */
  enredo: () => plot((t) => {
    const a = t * TAU;
    const r = 265 + 85 * Math.sin(a * 2.3 + 0.8);
    return [
      500 + r * Math.cos(a * 5.2 + 0.7) + 110 * Math.sin(a * 1.7),
      500 + r * Math.sin(a * 5.2 + 0.7) * 0.95 + 80 * Math.cos(a * 2.9),
    ];
  }, 700),
  /** Crisis: una caída y una línea que sigue. */
  quiebre: () => spline([
    [10, 240], [200, 225], [370, 250], [450, 380], [440, 580], [480, 770], [610, 830], [710, 740], [650, 630],
    [530, 680], [560, 830], [740, 860], [880, 740], [1000, 700],
  ]),
  /** Maternidad: una vuelta dentro de otra. */
  nido: () => [
    ...spline([[90, 1010], [100, 860], [115, 700]]),
    ...plot((t) => {
      const a = Math.PI * 0.92 + t * TAU * 1.9;
      const k = easeInOut(clamp((t - 0.42) / 0.26));
      const r = 385 - 215 * k;
      return [500 + 20 * k + r * Math.cos(a), 480 + 120 * k + r * Math.sin(a)];
    }, 300),
  ],
  /** Pareja: dos trayectos que se cruzan y toman distancia. */
  distancia: () => spline([
    [150, 10], [210, 190], [400, 340], [600, 490], [620, 690], [460, 780], [310, 680], [330, 500], [520, 350],
    [740, 370], [830, 560], [800, 780], [870, 1000],
  ]),
  /** Vínculos: cadena de vueltas. */
  cadena: () => plot((t) => [90 + 820 * t - 150 * Math.sin(t * TAU * 3), 500 - 210 * Math.cos(t * TAU * 3) + 120 * (t - 0.5)], 300),
  /** Proyectos: una línea que se abre camino. */
  horizonte: () => spline([
    [10, 850], [220, 850], [410, 790], [470, 650], [370, 550], [240, 620], [270, 770], [460, 830], [650, 700], [810, 450], [1000, 190],
  ]),
} satisfies Record<string, () => Pt[]>;

export type ShapeName = keyof typeof builders;
export const shape = (name: ShapeName): Pt[] => relax(resample(builders[name]()), name === 'espiral' ? 10 : 24);
export const fromControls = (controls: Line): Pt[] => resample(spline(controls));

/** Interpola dos líneas. `stagger` hace que un extremo se mueva antes que el otro. */
export const morph = (a: Line, b: Line, p: number, stagger = 0): Pt[] =>
  a.map((pt, i) => {
    const local = stagger ? easeInOut(clamp(p * (1 + stagger) - (stagger * i) / a.length)) : p;
    const to = b[i]!;
    return [pt[0] + (to[0] - pt[0]) * local, pt[1] + (to[1] - pt[1]) * local];
  });

const seg = (line: Line, from: number, to: number) => {
  let d = '';
  for (let i = from; i <= to; i++) d += `${i === from ? 'M' : 'L'}${line[i]![0].toFixed(1)} ${line[i]![1].toFixed(1)}`;
  return d;
};

export const toPath = (line: Line, upTo = 1): string => seg(line, 0, Math.max(1, Math.round((line.length - 1) * clamp(upTo))));

/** Altura ficticia del hilo: decide qué tramo pasa por encima en cada cruce. */
const height = (i: number, n: number) => Math.sin((i / n) * TAU * 3.02 + 0.9);

/** Tramos que pasan por encima en cada cruce del hilo consigo mismo. */
export const overpasses = (line: Line, upTo = 1, reach = 3): string => {
  const n = line.length;
  const end = Math.round((n - 1) * clamp(upTo));
  let d = '';
  for (let i = 0; i < end; i++) {
    const [ax, ay] = line[i]!;
    const [bx, by] = line[i + 1]!;
    for (let j = i + 3; j < end; j++) {
      const [cx, cy] = line[j]!;
      const [ex, ey] = line[j + 1]!;
      if (Math.max(ax, bx) < Math.min(cx, ex) || Math.min(ax, bx) > Math.max(cx, ex)) continue;
      const den = (bx - ax) * (ey - cy) - (by - ay) * (ex - cx);
      if (!den) continue;
      const s = ((cx - ax) * (ey - cy) - (cy - ay) * (ex - cx)) / den;
      const u = ((cx - ax) * (by - ay) - (cy - ay) * (bx - ax)) / den;
      if (s < 0 || s > 1 || u < 0 || u > 1) continue;
      const k = height(i, n) > height(j, n) ? i : j;
      d += seg(line, Math.max(0, k - reach + 1), Math.min(end, k + reach));
    }
  }
  return d;
};
