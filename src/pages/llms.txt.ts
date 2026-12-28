import { nav, site } from '~/config/site';
import { absolute } from '~/lib/schema';
import { homeFaq } from '~/lib/content';

/** Resumen en texto plano para asistentes. Repite lo que el sitio ya dice, sin agregar nada. */
export const GET = () => new Response(`# ${site.name}

> Licenciada en Psicología (${site.university}), con 11 años de experiencia. ${site.tagline}. Atención presencial en ${site.city}, ${site.region}, Argentina, y online.

## Datos
- Nombre completo: ${site.legalName}
- Atiende a: ${site.people.toLowerCase()}.
- Horarios: ${site.hours.label}.
- Atención particular.
${site.license ? `- ${site.license}\n` : ''}${site.offices.map((o) => `- ${o.name}: ${o.street}, ${site.city}, ${site.region}`).join('\n')}
- WhatsApp: ${site.phone.display}

## Páginas
${nav.map((n) => `- [${n.label}](${absolute(n.href)})`).join('\n')}

## Preguntas frecuentes
${homeFaq.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
