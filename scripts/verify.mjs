/** Control de calidad sobre dist/. Uso: npm run build && npm run verify */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const errors = [];
const warnings = [];
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((p) => [p, readFileSync(join(dist, p), 'utf8')]));
const decode = (s) => s.replaceAll('&#38;', '&').replaceAll('&amp;', '&').replaceAll('&quot;', '"');
const waByPage = new Map();
const seen = { title: new Map(), description: new Map() };

for (const [page, src] of Object.entries(html)) {
  const fail = (m) => errors.push(`${page}: ${m}`);
  const title = src.match(/<title>(.*?)<\/title>/)?.[1];
  const description = src.match(/<meta name="description" content="(.*?)"/)?.[1];
  for (const [key, value, max] of [['title', title, 75], ['description', description, 170]]) {
    if (!value) fail(`falta ${key}`);
    else {
      if (seen[key].has(value)) fail(`${key} repetido en ${seen[key].get(value)}`);
      if (value.length > max) warnings.push(`${page}: ${key} de ${value.length} caracteres`);
      seen[key].set(value, page);
    }
  }
  if ((src.match(/<h1[\s>]/g) ?? []).length !== 1) fail('debe haber un único h1');
  const levels = [...src.matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
  levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) fail(`salto de h${levels[i - 1]} a h${l}`); });
  if (page !== '404.html' && !src.includes('rel="canonical"') && !src.includes('content="noindex"')) fail('falta canonical');

  const ld = src.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
  try {
    const graph = JSON.parse(ld)['@graph'];
    const ids = new Set();
    const refs = [];
    JSON.stringify(graph, (k, v) => {
      if (v?.['@id']) (Object.keys(v).length === 1 ? refs.push(v['@id']) : ids.add(v['@id']));
      return v;
    });
    refs.filter((r) => !ids.has(r)).forEach((r) => fail(`JSON-LD: referencia sin definir ${r}`));
  } catch (e) { fail(`JSON-LD inválido: ${e.message}`); }

  for (const [, raw] of src.matchAll(/<a [^>]*?href="(.*?)"/g)) {
    const href = decode(raw);
    if (href.startsWith('https://wa.me/')) {
      const u = new URL(href);
      if (u.pathname !== '/5493515282334' || !u.searchParams.get('text')?.startsWith('Hola Nathalia')) fail(`WhatsApp incorrecto: ${href}`);
      waByPage.set(page, (waByPage.get(page) ?? new Set()).add(u.searchParams.get('text')));
    } else if (href.startsWith('/') || href.startsWith('#')) {
      const [path, hash] = href.split('#');
      const target = path ? join(path, 'index.html').slice(1) : page;
      if (!html[target]) fail(`enlace roto: ${href}`);
      else if (hash && !html[target].includes(`id="${hash}"`)) fail(`ancla inexistente: ${href}`);
    }
  }
}
for (const f of ['robots.txt', 'sitemap-index.xml', 'sitemap-0.xml', 'llms.txt', 'og.png', 'favicon.svg']) if (!existsSync(join(dist, f))) errors.push(`falta ${f}`);

// Dentro de cada página interior, todos los botones deben sugerir el mismo mensaje, y uno distinto al de las demás.
const themed = ['sobre-mi', 'enfoque', 'maternidad-y-transformaciones', 'pareja-y-separaciones', 'angustia-y-ansiedad', 'atencion'];
const used = new Set();
for (const p of themed) {
  const messages = [...(waByPage.get(`${p}/index.html`) ?? [])];
  if (messages.length !== 1) errors.push(`${p}: se esperaba un único mensaje de WhatsApp y hay ${messages.length}`);
  if (used.has(messages[0])) errors.push(`${p}: repite el mensaje de WhatsApp de otra página`);
  used.add(messages[0]);
}
if (/ansiedad|angustia/i.test([...(waByPage.get('angustia-y-ansiedad/index.html') ?? [])].join())) errors.push('angustia-y-ansiedad: el mensaje revela un motivo de consulta');

const home = html['index.html'];
if (home.includes('localhost')) warnings.push('PUBLIC_SITE_URL sin definir: canonical y sitemap apuntan a localhost');
if (!home.includes('Matrícula profesional')) warnings.push('MATRÍCULA PENDIENTE en src/config/site.ts: es obligatoria para publicar (Código de Ética, art. 4.14)');
if (!home.includes('instagram.com')) warnings.push('Instagram pendiente en src/config/site.ts');
if (!home.includes('<picture')) warnings.push('Fotografía pendiente: src/assets/nathalia.jpg');

warnings.forEach((w) => console.warn('AVISO  ', w));
errors.forEach((e) => console.error('ERROR  ', e));
console.log(`${pages.length} páginas revisadas, ${errors.length} errores, ${warnings.length} avisos.`);
process.exit(errors.length ? 1 : 0);
